"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock3, Download, FileSpreadsheet, LoaderCircle, Play, Save, ShieldCheck, SlidersHorizontal, Upload } from "lucide-react";
import { themes } from "@/content/themes";
import { MAX_SECONDS, MIN_SECONDS, type TeacherCatalog, type TeacherQuiz } from "@/lib/quiz-settings";

function quizDurations(quiz: TeacherQuiz): Record<string, string> {
  return Object.fromEntries(quiz.questions.map((question) => [question.id, String(question.seconds)]));
}

export function TeacherOffice({ initialCatalog }: { initialCatalog: TeacherCatalog }) {
  const router = useRouter();
  const [catalog, setCatalog] = useState(initialCatalog);
  const [selectedId, setSelectedId] = useState("builtin");
  const [defaultSeconds, setDefaultSeconds] = useState(String(initialCatalog.defaultSeconds));
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({});
  const [busy, setBusy] = useState<"save" | "import" | "create" | null>(null);
  const [error, setError] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const quiz = catalog.quizzes.find((item) => item.id === selectedId) ?? catalog.quizzes[0];
  const durations = drafts[quiz.id] ?? quizDurations(quiz);

  function applyDefault() {
    const value = Number(defaultSeconds);
    if (!Number.isInteger(value) || value < MIN_SECONDS || value > MAX_SECONDS) {
      setError(["La durée doit être un entier entre 5 et 300 secondes."]);
      return;
    }
    setError([]);
    setDrafts((previous) => ({ ...previous, [quiz.id]: Object.fromEntries(quiz.questions.map((question) => [question.id, defaultSeconds])) }));
    setNotice("Durée appliquée à la liste. Enregistre les réglages pour les prochaines salles.");
  }

  async function save(createRoom: boolean) {
    setBusy(createRoom ? "create" : "save");
    setError([]);
    setNotice("");
    try {
      const response = await fetch("/api/teacher/quizzes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: quiz.id,
          defaultSeconds: Number(defaultSeconds),
          durations: Object.fromEntries(Object.entries(durations).map(([id, seconds]) => [id, Number(seconds)])),
        }),
      });
      const data = await response.json() as TeacherCatalog & { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Impossible d'enregistrer les durées.");
      setCatalog(data);
      setDrafts((previous) => {
        const next = { ...previous };
        delete next[quiz.id];
        return next;
      });
      if (createRoom) {
        const roomResponse = await fetch("/api/live", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "create", quizId: quiz.id }),
        });
        const room = await roomResponse.json() as { code?: string; error?: string };
        if (!roomResponse.ok || !room.code) throw new Error(room.error ?? "Impossible de créer la salle.");
        router.push(`/direct?code=${encodeURIComponent(room.code)}`);
      } else {
        setNotice("Durées enregistrées. Les salles déjà créées restent inchangées.");
      }
    } catch (reason) {
      setError([reason instanceof Error ? reason.message : "Connexion interrompue. Réessaie l'enregistrement."]);
    } finally {
      setBusy(null);
    }
  }

  async function importWorkbook(form: HTMLFormElement) {
    setBusy("import");
    setError([]);
    setNotice("");
    try {
      const response = await fetch("/api/teacher/import", { method: "POST", body: new FormData(form) });
      const data = await response.json() as { quizId: string; count: number; catalog: TeacherCatalog; error?: string; issues?: string[] };
      if (!response.ok) {
        setError(data.issues?.length ? data.issues : [data.error ?? "L'import a échoué. Vérifie le format du modèle."]);
        return;
      }
      setCatalog(data.catalog);
      setSelectedId(data.quizId);
      setNotice(`${data.count} questions importées. Vérifie les choix, les corrections et les durées avant de créer une salle.`);
      form.reset();
    } catch {
      setError(["Connexion interrompue. Ton fichier n'a pas pu être confirmé ; consulte la liste avant de réessayer."]);
    } finally {
      setBusy(null);
    }
  }

  return <main className="office-page page-container">
    <header className="office-header">
      <div><div className="eyebrow"><span className="eyebrow-dash" /> BACK-OFFICE ENSEIGNANT</div><h1>Préparez la prochaine <em>partie.</em></h1><p>Vos questions, le bon rythme. Importez un QCM et adaptez le temps à votre classe.</p></div>
      <Link className="button button-outline" href="/direct">Ma salle <ArrowRight size={16} /></Link>
    </header>
    <div className="office-privacy"><ShieldCheck size={18} /><span>Les réglages sont figés à la création d’une salle. Une modification ici n’interrompt jamais une partie existante.</span></div>
    {error.length > 0 && <div className="notice notice-error office-message" role="alert"><strong>Vérifie ces informations</strong><ul>{error.map((message, index) => <li key={index}>{message}</li>)}</ul></div>}
    {notice && <div className="office-success office-message" role="status"><CheckCircle2 size={18} /><span>{notice}</span></div>}
    <div className="office-layout">
      <section className="office-card office-editor">
        <div className="office-card-heading"><div className="office-symbol"><SlidersHorizontal size={21} /></div><div><div className="eyebrow">01 · RÉGLER LE RYTHME</div><h2>Questionnaires & chronomètres</h2></div></div>
        <div className="office-field"><label htmlFor="office-quiz">Questionnaire à préparer</label><select id="office-quiz" value={quiz.id} disabled={busy !== null} onChange={(event) => { setSelectedId(event.target.value); setNotice(""); setError([]); }}>{catalog.quizzes.map((item) => <option key={item.id} value={item.id}>{item.title} ({item.questions.length} questions)</option>)}</select></div>
        <form onSubmit={(event) => {
          event.preventDefault();
          const submitter = (event.nativeEvent as SubmitEvent).submitter;
          void save(submitter?.getAttribute("value") === "create");
        }}>
          <div className="office-default-row">
            <div className="office-field"><label htmlFor="default-seconds">Durée par défaut (secondes)</label><input id="default-seconds" type="number" min={MIN_SECONDS} max={MAX_SECONDS} step={1} required value={defaultSeconds} disabled={busy !== null} onChange={(event) => setDefaultSeconds(event.target.value)} aria-describedby="default-help" /><small id="default-help">Utilisée pour les futures lignes Excel sans durée.</small></div>
            <button type="button" className="button button-outline" onClick={applyDefault} disabled={busy !== null}><Clock3 size={16} /> Appliquer à toutes</button>
          </div>
          <div className="office-list-heading"><span>{quiz.questions.length} questions · {quiz.source === "builtin" ? "Banque pédagogique" : "Import Excel"}</span><span>5 à 300 s</span></div>
          <div className="office-questions">
            {quiz.questions.map((question, index) => <article className="office-question" key={question.id}>
              <div className="office-question-number">{String(index + 1).padStart(2, "0")}</div>
              <div className="office-question-body"><div className="office-question-tags">{themes.find((theme) => theme.slug === question.theme)?.shortTitle} · {question.kind === "vocabulaire" ? "Vocabulaire" : "Compréhension"} · {question.type === "multiple" ? "Plusieurs réponses" : "Une réponse"}</div><h3>{question.prompt}</h3>
                <details><summary>Voir les choix et la correction</summary><ol className="office-options" type="A">{question.options.map((option) => <li key={option.id} className={question.correct.includes(option.id) ? "office-correct" : ""}>{option.text}{question.correct.includes(option.id) && <span>Réponse attendue</span>}</li>)}</ol><p>{question.explanation}</p></details>
              </div>
              <div className="office-duration"><label htmlFor={`duration-${question.id}`}><span className="sr-only">Durée de la question {index + 1}</span><Clock3 size={13} aria-hidden="true" /> secondes</label><input id={`duration-${question.id}`} type="number" min={MIN_SECONDS} max={MAX_SECONDS} step={1} required value={durations[question.id]} disabled={busy !== null} onChange={(event) => {
                const value = event.target.value;
                setDrafts((previous) => ({ ...previous, [quiz.id]: { ...durations, [question.id]: value } }));
              }} /></div>
            </article>)}
          </div>
          <div className="office-save-bar">
            <button className="button button-outline" type="submit" value="save" disabled={busy !== null}>{busy === "save" ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />} Enregistrer les durées</button>
            <button className="button button-primary" type="submit" value="create" disabled={busy !== null}>{busy === "create" ? <LoaderCircle className="spin" size={16} /> : <Play size={16} />} Créer une salle avec ce QCM</button>
          </div>
        </form>
      </section>
      <aside className="office-import-column">
        <section className="office-card office-import">
          <div className="office-card-heading"><div className="office-symbol office-symbol-gold"><FileSpreadsheet size={21} /></div><div><div className="eyebrow">02 · VOTRE CONTENU</div><h2>Importer depuis Excel</h2></div></div>
          <p>Un fichier, un questionnaire. Les imports sont privés à votre compte enseignant et utilisables dans vos salles.</p>
          <a className="button button-outline office-template-link" href="/api/teacher/template" download><Download size={17} /> Télécharger le modèle Excel</a>
          <div className="office-import-steps"><span><strong>1</strong> Remplacez les exemples dans l’onglet <b>QCM</b>.</span><span><strong>2</strong> Indiquez les réponses avec <b>A;C</b> pour un choix multiple.</span><span><strong>3</strong> Importez, vérifiez, puis créez votre salle.</span></div>
          <form onSubmit={(event) => { event.preventDefault(); void importWorkbook(event.currentTarget); }}>
            <div className="office-field"><label htmlFor="import-title">Titre du questionnaire</label><input id="import-title" name="title" minLength={3} maxLength={100} placeholder="Ex. Révision COBIT et ITIL" required disabled={busy !== null} /></div>
            <div className="office-field"><label htmlFor="import-file">Fichier Excel (.xlsx)</label><input id="import-file" className="office-file-input" name="file" type="file" accept=".xlsx" required disabled={busy !== null} aria-describedby="import-help" /><small id="import-help">2 Mo maximum · 1 à 100 questions · pas de macros ni de formules.</small></div>
            <button className="button button-primary office-import-button" disabled={busy !== null}>{busy === "import" ? <LoaderCircle className="spin" size={16} /> : <Upload size={16} />}{busy === "import" ? "Vérification du fichier…" : "Importer le QCM"}</button>
          </form>
        </section>
        <section className="office-hint"><ShieldCheck size={21} /><h3>Le serveur garde la main.</h3><p>Les durées, les réponses et les points sont vérifiés côté serveur. Les corrections de ce back-office ne sont jamais envoyées aux étudiants avant la fin de la partie.</p></section>
      </aside>
    </div>
  </main>;
}
