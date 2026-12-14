"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Circle, ShieldCheck, XCircle } from "lucide-react";
import type { PublicQuestion } from "@/content/types";

interface QuizPayload {
  attemptId: string;
  quizKey: string;
  questions: PublicQuestion[];
}

interface QuizResult {
  score: number;
  maxScore: number;
  results: { id: string; correct: boolean; correctAnswers: string[]; explanation: string }[];
  duplicate?: boolean;
}

export function QuizRunner({ quizKey, title, backHref }: { quizKey: string; title: string; backHref: string }) {
  const [payload, setPayload] = useState<QuizPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/quizzes/${encodeURIComponent(quizKey)}`)
      .then(async (response) => {
        const data = await response.json() as QuizPayload & { error?: string };
        if (!response.ok) throw new Error(data.error ?? "Impossible de charger le questionnaire.");
        if (active) setPayload(data);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Impossible de charger le questionnaire.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [quizKey]);

  function select(question: PublicQuestion, optionId: string) {
    setAnswers((previous) => {
      const selected = previous[question.id] ?? [];
      if (question.type === "single") return { ...previous, [question.id]: selected.includes(optionId) ? [] : [optionId] };
      return { ...previous, [question.id]: selected.includes(optionId) ? selected.filter((id) => id !== optionId) : [...selected, optionId] };
    });
  }

  async function submit() {
    if (!payload) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(`/api/quizzes/${encodeURIComponent(quizKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: payload.attemptId, edition: "v2", answers }),
      });
      const data = await response.json() as QuizResult & { error?: string };
      if (!response.ok) throw new Error(data.error ?? "L’enregistrement a échoué.");
      setResult(data);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "L’enregistrement a échoué. Vérifie ta connexion puis réessaie.");
    } finally {
      setSubmitting(false);
    }
  }

  const answered = payload?.questions.filter((question) => (answers[question.id]?.length ?? 0) > 0).length ?? 0;

  if (loading) return <div className="loading-panel" role="status">Préparation de ton questionnaire…</div>;
  if (error && !payload) return <div className="notice notice-error" role="alert">{error}<p><Link href="/connexion">Connecte-toi</Link> puis réessaie.</p></div>;
  if (!payload) return null;

  return (
    <main className="quiz-page page-container">
      <div className="breadcrumb"><Link href={backHref}><ArrowLeft size={14} /> Retour au cours</Link><span>/</span><span>Questionnaire</span></div>
      <div className="quiz-heading">
        <div><div className="eyebrow">ÉVALUATION · {payload.questions.length} QUESTIONS</div><h1>{title}</h1><p>Un point par question, sans pénalité. Plusieurs choix possibles sont indiqués.</p></div>
        <div className="quiz-score-pill"><Circle size={15} /><span>{answered} / {payload.questions.length} répondues</span></div>
      </div>
      {result ? (
        <section className="result-panel">
          <div className="result-score">
            <div className="result-seal"><span>{result.score}</span><small>sur {result.maxScore}</small></div>
            <div><div className="eyebrow">TON RÉSULTAT</div><h2>{result.score === result.maxScore ? "Excellent travail !" : result.score / result.maxScore >= 0.7 ? "Très belle progression." : "Chaque réponse t’apprend quelque chose."}</h2><p>Ton score est enregistré dans ton espace personnel.</p></div>
          </div>
          <div className="result-list">
            {payload.questions.map((question, index) => {
              const answer = result.results.find((item) => item.id === question.id);
              return <article className={`result-row${answer?.correct ? " right" : " wrong"}`} key={question.id}>
                <div className="result-status">{answer?.correct ? <CheckCircle2 size={19} /> : <XCircle size={19} />}</div>
                <div className="result-answer"><div className="result-q-title">Question {index + 1} · {question.kind === "vocabulaire" ? "Vocabulaire" : "Compréhension"}</div><h3>{question.prompt}</h3><p className="result-correct-answer">Réponse attendue : {question.options.filter((option) => answer?.correctAnswers.includes(option.id)).map((option) => option.text).join(" · ")}</p><p>{answer?.explanation}</p></div>
              </article>;
            })}
          </div>
          <div className="result-actions"><Link href={backHref} className="button button-outline"><ArrowLeft size={15} /> Revoir le thème</Link><Link href="/" className="button button-primary">Retour à mon espace <ArrowRight size={15} /></Link></div>
        </section>
      ) : (
        <form className="quiz-form" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
          {payload.questions.map((question, index) => {
            const selected = answers[question.id] ?? [];
            return <fieldset className="question-card" key={question.id}>
              <legend className="sr-only">Question {index + 1}</legend>
              <div className="question-meta"><span className="question-number">QUESTION {String(index + 1).padStart(2, "0")}</span><span className="question-kind">{question.kind === "vocabulaire" ? "Vocabulaire" : "Compréhension"}</span><span className="question-type">{question.type === "multiple" ? "Plusieurs réponses" : "Une réponse"}</span></div>
              <h2 className="question-prompt">{question.prompt}</h2>
              <div className="answer-grid">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selected.includes(option.id);
                  return <button type="button" key={option.id} aria-pressed={isSelected} onClick={() => select(question, option.id)} className={`answer-option${isSelected ? " answer-selected" : ""}`}>
                    <span className="answer-key">{String.fromCharCode(65 + optionIndex)}</span><span className="answer-copy">{option.text}</span><span className="answer-indicator">{isSelected ? <Check size={16} /> : null}</span>
                  </button>;
                })}
              </div>
            </fieldset>;
          })}
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="quiz-submit-bar"><div><ShieldCheck size={18} /><span>Les corrections apparaissent après validation.</span></div><button className="button button-primary" type="submit" disabled={submitting}>{submitting ? "Enregistrement…" : "Valider mes réponses"} <ArrowRight size={16} /></button></div>
        </form>
      )}
    </main>
  );
}
