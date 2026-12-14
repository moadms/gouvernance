import ExcelJS from "exceljs";
import { zipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { EXCEL_HEADERS, parseQuizWorkbook, quizTemplate } from "../src/lib/excel-quiz";
import { MAX_UPLOAD_BYTES } from "../src/lib/quiz-settings";

async function workbookBytes(row: ExcelJS.CellValue[], headers = EXCEL_HEADERS) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("QCM");
  sheet.addRow(headers);
  sheet.addRow(row);
  return new Uint8Array(Buffer.from(await workbook.xlsx.writeBuffer()));
}

const validRow: ExcelJS.CellValue[] = [
  "gouvernance-si", "Quelle décision relève de la gouvernance ?", "comprehension", "unique",
  "Choisir les orientations et les responsables", "Installer les correctifs sur les ordinateurs",
  "Redémarrer les machines après maintenance", "Remplacer le matériel dans chaque salle",
  "A", "La gouvernance fixe les orientations, tandis que la gestion organise leur mise en œuvre.", 40,
];

describe("Excel quiz import", () => {
  it("round-trips the downloadable model with one single and one multiple choice and no formula cells", async () => {
    const bytes = await quizTemplate();
    const questions = await parseQuizWorkbook(bytes);
    expect(questions).toHaveLength(2);
    expect(questions.map((question) => question.type)).toEqual(["single", "multiple"]);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(new Uint8Array(bytes).buffer);
    for (const sheet of workbook.worksheets) {
      sheet.eachRow((row) => row.eachCell((cell) => expect(cell.formula).toBeUndefined()));
    }
  });

  it("keeps the authored answer IDs and uses the saved duration when the cell is empty", async () => {
    const row = [...validRow];
    row[3] = "multiple";
    row[8] = "A;C";
    row[10] = "";
    const [question] = await parseQuizWorkbook(await workbookBytes(row), 65);
    expect(question.seconds).toBe(65);
    expect(question.correct).toEqual(["a", "c"]);
    expect(question.options[2].text).toBe(row[6]);
  });

  it.each([
    { field: 8, value: "A;B", message: "exactement une réponse" },
    { field: 10, value: 0, message: "entre 5 et 300" },
    { field: 10, value: 301, message: "entre 5 et 300" },
    { field: 10, value: 5.5, message: "entier" },
    { field: 8, value: "Z", message: "lettres A" },
    { field: 9, value: "", message: "explication" },
    { field: 0, value: "theme-inconnu", message: "thème" },
    { field: 5, value: validRow[4], message: "textes différents" },
  ])("rejects invalid row field $field = $value with a line-specific error", async ({ field, value, message }) => {
    const row = [...validRow];
    row[field] = value;
    await expect(parseQuizWorkbook(await workbookBytes(row))).rejects.toThrow(`Ligne 2`);
    await expect(parseQuizWorkbook(await workbookBytes(row))).rejects.toThrow(message);
  });

  it("rejects formulas instead of trusting cached results", async () => {
    const row = [...validRow];
    row[10] = { formula: "20+20", result: 40 };
    await expect(parseQuizWorkbook(await workbookBytes(row))).rejects.toThrow("sans formule");
  });

  it("rejects missing headers, malformed files, oversized files and macro archives", async () => {
    await expect(parseQuizWorkbook(await workbookBytes(validRow, EXCEL_HEADERS.slice(1)))).rejects.toThrow("Colonnes manquantes");
    await expect(parseQuizWorkbook(new Uint8Array([1, 2, 3]))).rejects.toThrow("Classeur illisible");
    await expect(parseQuizWorkbook(new Uint8Array(MAX_UPLOAD_BYTES + 1))).rejects.toThrow("2 Mo");
    const macroArchive = zipSync({ "xl/vbaProject.bin": new Uint8Array([1]) });
    await expect(parseQuizWorkbook(macroArchive)).rejects.toThrow("macros");
  });
});
