import { randomUUID } from "node:crypto";
import ExcelJS from "exceljs";
import { unzipSync, zipSync } from "fflate";
import { finalQuizQuestions } from "@/content/questions";
import { themes } from "@/content/themes";
import {
  DEFAULT_SECONDS, MAX_IMPORT_QUESTIONS, MAX_UPLOAD_BYTES, MAX_SECONDS, MIN_SECONDS,
  TeacherQuizError, timedQuestionSchema, type TimedQuestion,
} from "./quiz-settings";

export const EXCEL_HEADERS = [
  "Thème", "Question", "Catégorie", "Type", "Choix A", "Choix B",
  "Choix C", "Choix D", "Réponses", "Explication", "Durée (s)",
];
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const maxExpandedBytes = 20 * 1024 * 1024;

export class QuizImportError extends TeacherQuizError {
  constructor(public readonly issues: string[], status = 400) {
    super(issues[0], status);
  }
}

function safeWorkbookArchive(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  if (bytes.length > MAX_UPLOAD_BYTES) throw new QuizImportError(["Le fichier dépasse la limite de 2 Mo."], 413);
  let expandedBytes = 0;
  let entries = 0;
  try {
    const files = unzipSync(bytes, { filter: (file) => {
      expandedBytes += file.originalSize;
      entries++;
      if (expandedBytes > maxExpandedBytes || entries > 200) {
        throw new QuizImportError(["Classeur trop volumineux une fois décompressé."], 413);
      }
      if (/vbaProject|externalLinks|\.bin$/i.test(file.name)) {
        throw new QuizImportError(["Les macros, objets binaires et liens externes ne sont pas acceptés."]);
      }
      return true;
    } });
    if (!files["xl/workbook.xml"]) throw new QuizImportError(["Le fichier n'est pas un classeur Excel .xlsx valide."]);
    for (const [name, content] of Object.entries(files)) {
      if (!/\.(xml|rels)$/i.test(name)) continue;
      const xml = new TextDecoder().decode(content);
      if (/<!DOCTYPE|<!ENTITY|TargetMode\s*=\s*["']External["']|macroEnabled/i.test(xml)) {
        throw new QuizImportError(["Les liens externes, macros et déclarations XML personnalisées ne sont pas acceptés."]);
      }
      if (/^xl\/worksheets\//.test(name)) {
        for (const match of xml.matchAll(/<row\b[^>]*\br=["'](\d+)["']/g)) {
          if (Number(match[1]) > 1000) throw new QuizImportError(["Le classeur contient des lignes trop éloignées. Copie uniquement le tableau QCM dans le modèle."]);
        }
      }
    }
    // Repack bounded, decoded entries rather than passing an untrusted ZIP to the parser.
    return zipSync(files, { level: 0 });
  } catch (error) {
    if (error instanceof QuizImportError) throw error;
    throw new QuizImportError(["Classeur illisible ou endommagé. Utilise le modèle .xlsx proposé."]);
  }
}

function cellText(cell: ExcelJS.Cell): string {
  if (cell.value === null || cell.value === undefined) return "";
  if (typeof cell.value === "string" || typeof cell.value === "number") return String(cell.value).trim();
  if (typeof cell.value === "object" && "richText" in cell.value) {
    return cell.value.richText.map((part) => part.text).join("").trim();
  }
  throw new QuizImportError([`Cellule ${cell.address} : utilise du texte ou un nombre, sans formule, lien ni erreur Excel.`]);
}

export async function parseQuizWorkbook(bytes: Uint8Array, defaultSeconds = DEFAULT_SECONDS): Promise<TimedQuestion[]> {
  const workbook = new ExcelJS.Workbook();
  const archive = safeWorkbookArchive(bytes);
  try {
    await workbook.xlsx.load(archive.buffer);
  } catch {
    throw new QuizImportError(["Impossible de lire le classeur. Enregistre-le au format .xlsx à partir du modèle."]);
  }
  const sheet = workbook.getWorksheet("QCM");
  if (!sheet) throw new QuizImportError(["L'onglet « QCM » est introuvable. Télécharge le modèle et conserve le nom de cet onglet."]);
  if (sheet.rowCount > MAX_IMPORT_QUESTIONS + 1 || sheet.columnCount > EXCEL_HEADERS.length) {
    throw new QuizImportError([`Le tableau accepte au maximum ${MAX_IMPORT_QUESTIONS} questions et les ${EXCEL_HEADERS.length} colonnes du modèle.`]);
  }
  const columns = new Map<string, number>();
  sheet.getRow(1).eachCell((cell, index) => {
    const key = normalize(cellText(cell));
    if (columns.has(key)) throw new QuizImportError([`En-tête répété : ${cellText(cell)}.`]);
    columns.set(key, index);
  });
  const missing = EXCEL_HEADERS.filter((header) => !columns.has(normalize(header)));
  if (missing.length) throw new QuizImportError([`Colonnes manquantes : ${missing.join(", ")}.`]);
  const questions: TimedQuestion[] = [];
  const issues: string[] = [];
  for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber++) {
    const row = sheet.getRow(rowNumber);
    try {
      const cells = EXCEL_HEADERS.map((header) => cellText(row.getCell(columns.get(normalize(header))!)));
      if (cells.every((cell) => !cell)) continue;
      const [theme, prompt, kind, type, a, b, c, d, answers, explanation, seconds] = cells;
      const category = normalize(kind || "comprehension");
      const questionType = normalize(type);
      const parsed = timedQuestionSchema.safeParse({
        id: `import-${randomUUID()}`,
        theme,
        prompt,
        kind: category,
        type: questionType === "unique" ? "single" : questionType,
        options: [a, b, c, d].map((text, index) => ({ id: String.fromCharCode(97 + index), text })),
        correct: answers.toLowerCase().split(/[;,\s]+/).filter(Boolean),
        explanation,
        seconds: seconds === "" ? defaultSeconds : Number(seconds),
      });
      if (!parsed.success) {
        const details = parsed.error.issues.map((issue) => {
          if (issue.code === "custom") return issue.message;
          const field = String(issue.path[0]);
          return field === "seconds" ? `La durée doit être un entier entre ${MIN_SECONDS} et ${MAX_SECONDS} secondes.`
            : field === "theme" ? "Le thème doit être un identifiant de l'onglet Guide."
            : field === "correct" ? "Les réponses attendues utilisent les lettres A, B, C ou D, séparées par ;."
            : field === "kind" ? "La catégorie doit être comprehension ou vocabulaire."
            : field === "type" ? "Le type doit être unique ou multiple."
            : field === "explanation" ? "L'explication doit contenir entre 10 et 1 500 caractères."
            : field === "prompt" ? "La question doit contenir entre 10 et 600 caractères."
            : "Chaque choix doit contenir entre 1 et 250 caractères.";
        });
        issues.push(`Ligne ${rowNumber} : ${[...new Set(details)].join(" ")}`);
      } else {
        questions.push(parsed.data);
      }
    } catch (error) {
      if (!(error instanceof QuizImportError)) throw error;
      issues.push(...error.issues.map((issue) => `Ligne ${rowNumber} : ${issue}`));
    }
  }
  if (issues.length) throw new QuizImportError(issues.slice(0, 20));
  if (!questions.length) throw new QuizImportError(["Ajoute au moins une question sous les en-têtes de l'onglet QCM."]);
  return questions;
}

export async function quizTemplate(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Gouvernance Academy";
  const sheet = workbook.addWorksheet("QCM", { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.addRow(EXCEL_HEADERS);
  const sampleQuestions = finalQuizQuestions().filter((question) => ["gouvernance-si", "securite-information"].includes(question.theme));
  for (const question of sampleQuestions) {
    sheet.addRow([
      question.theme, question.prompt, question.kind, question.type === "single" ? "unique" : "multiple",
      ...question.options.map((option) => option.text),
      question.correct.map((id) => id.toUpperCase()).join(";"), question.explanation, DEFAULT_SECONDS,
    ]);
  }
  sheet.columns.forEach((column, index) => { column.width = [25, 65, 20, 14, 50, 50, 50, 50, 15, 85, 14][index]; });
  sheet.getRow(1).height = 28;
  sheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF14243C" } };
  });
  sheet.eachRow((row) => { row.alignment = { vertical: "top", wrapText: true }; });
  sheet.autoFilter = { from: "A1", to: "K3" };
  for (let row = 2; row <= MAX_IMPORT_QUESTIONS + 1; row++) {
    sheet.getCell(`D${row}`).dataValidation = { type: "list", allowBlank: false, formulae: ['"unique,multiple"'] };
    sheet.getCell(`C${row}`).dataValidation = { type: "list", allowBlank: true, formulae: ['"comprehension,vocabulaire"'] };
    sheet.getCell(`K${row}`).dataValidation = { type: "whole", operator: "between", allowBlank: true, formulae: [MIN_SECONDS, MAX_SECONDS] };
  }
  const guide = workbook.addWorksheet("Guide");
  guide.columns = [{ width: 30 }, { width: 105 }];
  guide.addRows([
    ["MODE D'EMPLOI", "Modèle original Gouvernance Academy. Remplace les exemples dans l'onglet QCM."],
    ["Format", "Fichier .xlsx, 2 Mo maximum, 1 à 100 questions. Conserve les onze en-têtes."],
    ["Catégorie", "comprehension ou vocabulaire ; une cellule vide signifie comprehension."],
    ["Type et réponses", "unique : une lettre ; multiple : au moins deux lettres parmi A;B;C;D."],
    ["Choix", "Quatre choix distincts. Préfère des textes de longueurs comparables, sans indice sur la bonne réponse."],
    ["Explication", "Correction pédagogique obligatoire, entre 10 et 1 500 caractères."],
    ["Durée (s)", "Entier de 5 à 300. Vide : durée par défaut de ton back-office."],
    ["Restrictions", "Texte et nombres uniquement ; pas de formules, macros, objets ni liens externes."],
    ["Utilisation", "Les imports restent dans ton espace enseignant et servent aux nouvelles salles."],
    ["THÈMES AUTORISÉS", "Utilise l'identifiant exact dans la colonne Thème."],
    ...themes.map((theme) => [theme.slug, theme.title]),
  ]);
  guide.eachRow((row) => { row.alignment = { vertical: "top", wrapText: true }; });
  guide.getRow(1).font = { bold: true, color: { argb: "FF2864B4" } };
  return Buffer.from(await workbook.xlsx.writeBuffer());
}
