"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2, CircleCheck, RotateCcw, Sparkles } from "lucide-react";
import type { DecisionChoice, DecisionStep, ThemeSlug } from "@/content/types";

export function CourseActions({ slug, game, quizCount }: { slug: ThemeSlug; game: { title: string; role: string; intro: string; steps: DecisionStep[] }; quizCount: number }) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<DecisionChoice | null>(null);
  const [points, setPoints] = useState(0);
  const [complete, setComplete] = useState(false);
  const [saving, setSaving] = useState(false);
  const current = game.steps[step];

  function choose(choice: DecisionChoice) {
    if (selected) return;
    setSelected(choice);
    setPoints((score) => score + choice.score);
  }

  function next() {
    if (step < game.steps.length - 1) {
      setStep((value) => value + 1);
      setSelected(null);
    } else {
      setComplete(true);
    }
  }

  function restart() {
    setStep(0);
    setSelected(null);
    setPoints(0);
    setComplete(false);
  }

  async function markComplete() {
    setSaving(true);
    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      if (!response.ok) throw new Error("Ton avancement n’a pas pu être enregistré.");
      setComplete(true);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Ton avancement n’a pas pu être enregistré.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <section className="game-card" aria-labelledby="game-title">
        <div className="game-intro">
          <div className="game-symbol"><Sparkles size={20} /></div>
          <div className="game-intro-copy">
            <div className="eyebrow eyebrow-on-dark">MISE EN SITUATION · SIMULATION</div>
            <h2 id="game-title">{game.title}</h2>
            <p>{game.intro}</p>
          </div>
          <span className="game-role">{game.role}</span>
        </div>
        {!complete ? (
          <div className="game-body">
            <div className="game-progress"><span>Décision {step + 1} sur {game.steps.length}</span><span>{points} / {game.steps.length * 2} points de décision</span></div>
            <div className="game-meter" role="progressbar" aria-label="Progression du jeu" aria-valuenow={step + 1} aria-valuemin={0} aria-valuemax={game.steps.length}><span style={{ width: `${((step + 1) / game.steps.length) * 100}%` }} /></div>
            <h3 className="game-situation">{current.situation}</h3>
            <div className="game-choices">
              {current.choices.map((choice, index) => (
                <button key={choice.id} disabled={Boolean(selected)} onClick={() => choose(choice)} className={`game-choice${selected?.id === choice.id ? ` chosen score-${choice.score}` : ""}`}>
                  <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                  <span className="game-choice-copy"><span>{choice.label}</span>{selected?.id === choice.id && <small>{choice.consequence}</small>}</span>
                  {selected?.id === choice.id && <CircleCheck size={19} className="choice-check" />}
                </button>
              ))}
            </div>
            {selected && <div className={`feedback-line feedback-${selected.score}`} role="status">{selected.consequence}</div>}
            <div className="game-controls">
              <span className="game-step-count">À toi de décider</span>
              <button className="button button-white" disabled={!selected} onClick={next}>{step < game.steps.length - 1 ? "Décision suivante" : "Voir mon résultat"} <ArrowRight size={16} /></button>
            </div>
          </div>
        ) : (
          <div className="game-result">
            <div className="game-result-icon"><CheckCircle2 size={26} /></div>
            <div><h3>Bien joué, la décision fait partie de l’apprentissage.</h3><p>Ton parcours est terminé. Recommence pour comparer d’autres choix ou passe au quiz du thème.</p></div>
            <button className="button button-light" onClick={restart}><RotateCcw size={15} /> Rejouer</button>
          </div>
        )}
      </section>
      <div className="course-end-card">
        <div className="course-end-copy"><div className="eyebrow">À TOI DE JOUER</div><h2>Tu as parcouru ce thème.</h2><p>Teste ta compréhension avec {quizCount} questions. Ton score sera enregistré dans ton espace.</p></div>
        <button className="button button-outline" onClick={markComplete} disabled={saving}>{saving ? "Enregistrement…" : "Marquer comme parcouru"} <CheckCircle2 size={16} /></button>
        <Link className="button button-primary" href={`/quiz/${slug}`}>Passer le quiz <ArrowRight size={16} /></Link>
      </div>
    </>
  );
}
