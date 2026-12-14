"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight, Award, Check, CheckCircle2, Clock3, Copy, DoorOpen,
  Flag, LoaderCircle, LockKeyhole, Play, Plus, Radio, RefreshCw, ShieldCheck,
  Sparkles, UsersRound,
} from "lucide-react";
import type { PublicQuestion } from "@/content/types";

interface LiveState {
  room: { code: string; state: "lobby" | "active" | "finished"; currentIndex: number; questionCount: number; questionSeconds: number; secondsRemaining: number };
  participants: { alias: string; name: string; isYou: boolean }[];
  answeredCount: number;
  currentQuestion: PublicQuestion | null;
  answered: boolean;
  standings: { rank: number; alias: string; name: string; points: number; isYou: boolean }[];
  corrections: { id: string; prompt: string; correctAnswers: string[]; explanation: string }[];
  canManage: boolean;
}

export function LiveRoom({ user }: { user: { name: string; role: "student" | "teacher" } }) {
  const searchParams = useSearchParams();
  const [codeInput, setCodeInput] = useState(searchParams.get("code")?.toUpperCase() ?? "");
  const [roomCode, setRoomCode] = useState(searchParams.get("code")?.toUpperCase() ?? "");
  const [room, setRoom] = useState<LiveState | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const lastQuestion = useRef("");

  const loadRoom = useCallback(async (code: string, silent = false) => {
    try {
      const response = await fetch(`/api/live?code=${encodeURIComponent(code)}`, { cache: "no-store" });
      const data = await response.json() as LiveState & { error?: string };
      if (!response.ok) {
        if (!silent) setError(data.error ?? "Impossible d’actualiser la salle.");
        return;
      }
      if (data.currentQuestion?.id !== lastQuestion.current) {
        lastQuestion.current = data.currentQuestion?.id ?? "";
        setSelected([]);
      }
      setRoom(data);
      setSeconds(data.room.secondsRemaining);
      setError("");
    } catch {
      if (!silent) setError("Connexion interrompue. La salle se reconnectera dès que le serveur répondra.");
    }
  }, []);

  useEffect(() => {
    if (!roomCode) return;
    const initialLoad = window.setTimeout(() => void loadRoom(roomCode, true), 0);
    const timer = window.setInterval(() => void loadRoom(roomCode, true), 1800);
    return () => {
      window.clearTimeout(initialLoad);
      window.clearInterval(timer);
    };
  }, [roomCode, loadRoom]);

  const roomState = room?.room.state;
  const currentIndex = room?.room.currentIndex;
  useEffect(() => {
    if (roomState !== "active") return;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [currentIndex, roomState]);

  async function send(action: string, payload: Record<string, unknown> = {}) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, code: roomCode || codeInput, ...payload }),
      });
      const data = await response.json() as { code?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "La demande n’a pas abouti.");
      if (data.code) {
        setRoomCode(data.code);
        setCodeInput(data.code);
        window.history.replaceState(null, "", `/direct?code=${data.code}`);
      }
      await loadRoom(data.code ?? roomCode ?? codeInput);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "La demande n’a pas abouti.");
    } finally {
      setBusy(false);
    }
  }

  function toggleAnswer(optionId: string) {
    if (!room?.currentQuestion || room.answered) return;
    setSelected((previous) => room.currentQuestion?.type === "single"
      ? previous.includes(optionId) ? [] : [optionId]
      : previous.includes(optionId) ? previous.filter((id) => id !== optionId) : [...previous, optionId]);
  }

  async function submitAnswer() {
    if (!room?.currentQuestion || !selected.length) return;
    await send("answer", { questionId: room.currentQuestion.id, answers: selected });
    setSelected([]);
  }

  async function copyCode() {
    if (!roomCode) return;
    await navigator.clipboard.writeText(roomCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  const isTeacher = user.role === "teacher";

  return <main className="live-page page-container">
    <header className="live-page-header"><div><div className="eyebrow"><span className="eyebrow-dash" /> LE QUIZ EN DIRECT</div><h1>La salle de <em>décision.</em></h1><p>Un enseignant lance la partie. Les réponses et le chrono sont contrôlés par le serveur.</p></div><div className="live-badge"><span /> SYNCHRONISÉE</div></header>
    {isTeacher && <p className="live-office-link"><Link href="/back-office"><Clock3 size={16} /> Régler les chronomètres ou importer un QCM Excel <ArrowRight size={15} /></Link></p>}
    {!roomCode ? (
      isTeacher ? <section className="live-start-card"><div className="live-start-icon"><Radio size={23} /></div><div><div className="eyebrow">ENSEIGNANT·E</div><h2>Prêt·e à lancer la partie ?</h2><p>La salle est créée avec le défi transversal de 14 questions. Partage son code aux étudiants.</p><button className="button button-primary" disabled={busy} onClick={() => void send("create")}>{busy ? <LoaderCircle size={16} className="spin" /> : <Plus size={16} />} Créer une salle</button></div><div className="live-start-decoration"><UsersRound size={73} /></div></section> : <section className="live-join-card"><div className="join-card-symbol"><DoorOpen size={24} /></div><div className="eyebrow">REJOINDRE UNE PARTIE</div><h2>Entre dans la salle.</h2><p>Demande le code à six caractères à ton enseignant·e.</p><form className="join-code-form" onSubmit={(event) => { event.preventDefault(); void send("join"); }}><label className="sr-only" htmlFor="room-code">Code de la salle</label><input id="room-code" className="join-code-input" value={codeInput} onChange={(event) => setCodeInput(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))} placeholder="A B C 2 3 4" autoComplete="off" maxLength={6} required /><button className="button button-primary" disabled={busy || codeInput.length !== 6}>{busy ? "Connexion…" : "Rejoindre"} <ArrowRight size={16} /></button></form></section>
    ) : (
      <>
        <div className="live-room-toolbar"><div><div className="eyebrow">CODE DE LA SALLE</div><button className="live-code-button" onClick={() => void copyCode()} aria-label={copied ? "Code copié" : "Copier le code de la salle"}>{roomCode}{copied ? <Check size={16} /> : <Copy size={16} />}</button></div><div className="live-room-actions">{room && <span className={`live-state-pill live-state-${room.room.state}`}>{room.room.state === "lobby" ? "En attente" : room.room.state === "active" ? "En direct" : "Terminée"}</span>}<button className="button button-outline button-small" onClick={() => void loadRoom(roomCode)}><RefreshCw size={14} /> Actualiser</button></div></div>
        {room?.room.state === "lobby" && <section className="live-lobby">
          <div className="lobby-copy"><div className="lobby-icon"><UsersRound size={22} /></div><div className="eyebrow">LA SALLE EST OUVERTE</div><h2>On t’attend.</h2><p>{isTeacher ? "Les étudiants peuvent rejoindre la partie avec le code affiché." : "Tu as rejoint la salle. Tu peux fermer puis rouvrir cette page ; la partie te retrouvera."}</p>{isTeacher && <button className="button button-primary" disabled={busy || !room.participants.length} onClick={() => void send("start")}>{busy ? "Préparation…" : <><Play size={16} /> Commencer la partie</>}</button>}</div>
          <div className="participant-panel"><div className="participant-panel-heading"><span>PARTICIPANTS</span><strong>{room?.participants.length ?? 0}</strong></div>{room?.participants.length ? <div className="participant-chips">{room.participants.map((participant, index) => <span className="participant-chip" key={`${participant.alias}-${index}`}><span className="participant-avatar" aria-hidden="true">{participant.name.slice(0, 1).toUpperCase()}</span><span className="participant-name">{participant.name}{participant.isYou ? " (toi)" : ""}</span></span>)}</div> : <div className="lobby-empty"><UsersRound size={22} /><p>En attente des participants…</p></div>}</div>
        </section>}
        {room?.room.state === "active" && room.currentQuestion && <section className="live-question-panel">
          <div className="live-question-top"><div><div className="eyebrow">QUESTION {String(room.room.currentIndex + 1).padStart(2, "0")} / {String(room.room.questionCount).padStart(2, "0")}</div><div className="live-answer-count"><UsersRound size={14} /> {room.answeredCount} / {room.participants.length} réponses reçues</div></div><div className={`live-timer${seconds <= 5 ? " timer-urgent" : ""}`} aria-label={`${seconds} secondes restantes`}><Clock3 size={17} /> {seconds}<small>s</small></div></div>
          <div className="live-timer-track"><span style={{ width: `${Math.min(100, (seconds / room.room.questionSeconds) * 100)}%` }} /></div>
          <div className="live-prompt-type">{room.currentQuestion.type === "multiple" ? "PLUSIEURS RÉPONSES" : "UNE RÉPONSE"} · {room.currentQuestion.kind === "vocabulaire" ? "VOCABULAIRE" : "COMPRÉHENSION"}</div><h2>{room.currentQuestion.prompt}</h2>
          {isTeacher ? <div className="teacher-wait-panel"><LockKeyhole size={19} /><div><strong>La réponse reste cachée pendant la partie.</strong><p>Attends la fin du chrono pour passer à la question suivante.</p></div><button className="button button-outline button-small" disabled={busy || seconds > 0} onClick={() => void send("advance")}>{busy ? "…" : room.room.currentIndex === room.room.questionCount - 1 ? <><Flag size={14} /> Terminer</> : <>Question suivante <ArrowRight size={14} /></>}</button></div> : <><div className="live-answer-grid">{room.currentQuestion.options.map((option, index) => <button key={option.id} className={`live-answer-option${selected.includes(option.id) ? " selected" : ""}`} disabled={room.answered || seconds === 0} aria-pressed={selected.includes(option.id)} onClick={() => toggleAnswer(option.id)}><span>{String.fromCharCode(65 + index)}</span>{option.text}{selected.includes(option.id) && <Check size={16} />}</button>)}</div><div className="live-submit-row">{room.answered ? <span className="answer-received"><CheckCircle2 size={17} /> Réponse enregistrée. Patiente, la suite arrive.</span> : <><span className="answer-private"><ShieldCheck size={15} /> Ta réponse reste privée pendant la manche.</span><button className="button button-primary" disabled={busy || !selected.length || seconds === 0} onClick={() => void submitAnswer()}>{busy ? "Envoi…" : "Valider ma réponse"} <ArrowRight size={16} /></button></>}</div></>}
        </section>}
        {room?.room.state === "finished" && <section className="live-finish-panel"><div className="finish-icon"><Award size={28} /></div><div className="eyebrow">PARTIE TERMINÉE</div><h2>Le podium de la salle.</h2><p>Les points sont calculés par le serveur : une bonne réponse rapporte plus si elle arrive plus tôt.</p><div className="live-podium">{room.standings.slice(0, 3).map((standing) => <div key={standing.rank} className={`podium-person podium-place-${standing.rank}`}><div className="podium-medal">{standing.rank}</div><strong>{standing.name}{standing.isYou ? " (toi)" : ""}</strong><span>{standing.points} pts</span></div>)}</div><div className="live-full-standings">{room.standings.map((standing) => <div key={standing.rank} className="standing-row"><span className="standing-rank">{String(standing.rank).padStart(2, "0")}</span><span className="standing-name">{standing.name}{standing.isYou ? " (toi)" : ""}</span><strong>{standing.points} pts</strong></div>)}</div><div className="live-corrections"><div className="eyebrow">LES CORRECTIONS POUR COMPRENDRE</div>{room.corrections.map((correction, index) => <article key={correction.id}><span>Q{index + 1}</span><div><h3>{correction.prompt}</h3><p className="live-correct-answer">Réponse attendue : {correction.correctAnswers.join(" · ")}</p><p>{correction.explanation}</p></div></article>)}</div><Link className="button button-outline" href="/"><Sparkles size={15} /> Retour à mon espace</Link></section>}
      </>
    )}
    {error && <div className="notice notice-error" role="alert">{error}</div>}
    {roomCode && room?.room.state !== "finished" && <button className="leave-room-link" onClick={() => { setRoomCode(""); setRoom(null); setSelected([]); setError(""); }}>Quitter la vue de cette salle</button>}
    <div className="live-footnote"><ShieldCheck size={15} /> {isTeacher ? "Seul·e l’enseignant·e qui a créé la salle peut la piloter." : "Ton nom est visible par l’enseignant·e et les participants de cette salle ; les bonnes réponses n’apparaissent qu’à la fin."}</div>
  </main>;
}
