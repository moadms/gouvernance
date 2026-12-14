import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Award, BookOpen, CheckCircle2, Clock3, ShieldCheck } from "lucide-react";
import { themes } from "@/content/themes";
import { currentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export default async function ProfilePage() {
  const user = await currentUser();
  if (!user) redirect("/connexion");
  const db = await getDb();
  const progressRows = await db.all("SELECT theme_slug AS slug, completed_at AS completedAt FROM progress WHERE user_id = ? ORDER BY completed_at DESC", user.id) as { slug: string; completedAt: string }[];
  const attempts = await db.all("SELECT quiz_key AS quizKey, score, max_score AS maxScore, created_at AS createdAt FROM attempts WHERE user_id = ? ORDER BY created_at DESC LIMIT 20", user.id) as { quizKey: string; score: number; maxScore: number; createdAt: string }[];
  const completed = new Set(progressRows.map((row) => row.slug));
  const best = attempts.filter((attempt) => attempt.quizKey === "final").reduce<{ score: number; maxScore: number } | null>((current, item) => !current || item.score > current.score ? item : current, null);
  return <main className="profile-page page-container">
    <div className="breadcrumb"><Link href="/"><ArrowRight size={14} /> Mon espace</Link><span>/</span><span>Mon profil</span></div>
    <header className="profile-header"><div className="profile-avatar">{user.name.slice(0, 1).toUpperCase()}</div><div><div className="eyebrow">ESPACE PERSONNEL</div><h1>{user.name}</h1><p>{user.email}</p></div><div className="profile-privacy"><ShieldCheck size={17} /> Tes résultats sont visibles uniquement par toi.</div></header>
    <section className="profile-stats">
      <article className="profile-stat-card"><BookOpen size={19} /><span>Thèmes parcourus</span><strong>{completed.size} <small>/ {themes.length}</small></strong></article>
      <article className="profile-stat-card"><Award size={19} /><span>Meilleur défi transversal</span><strong>{best ? `${best.score} / ${best.maxScore}` : "Pas encore passé"}</strong></article>
      <article className="profile-stat-card"><Clock3 size={19} /><span>Quiz enregistrés</span><strong>{attempts.length}</strong></article>
    </section>
    <section className="profile-grid">
      <div className="profile-panel"><div className="profile-panel-header"><div><div className="eyebrow">TON PARCOURS</div><h2>Progression des thèmes</h2></div><span className="progress-count">{completed.size} / {themes.length}</span></div>
        <div className="profile-theme-list">{themes.map((theme) => <Link className="profile-theme-row" key={theme.slug} href={`/cours/${theme.slug}`}><span className="profile-theme-number">{String(theme.number).padStart(2, "0")}</span><span className="profile-theme-title">{theme.title}</span>{completed.has(theme.slug) ? <span className="progress-done"><CheckCircle2 size={15} /> Parcouru</span> : <span className="progress-todo">À découvrir</span>}<ArrowRight size={15} /></Link>)}</div>
      </div>
      <div className="profile-panel"><div className="profile-panel-header"><div><div className="eyebrow">TES RÉSULTATS</div><h2>Activité récente</h2></div></div>
        {attempts.length ? <div className="attempt-list">{attempts.map((attempt) => <div className="attempt-row" key={attempt.createdAt + attempt.quizKey}><span className="attempt-icon"><Award size={16} /></span><span className="attempt-name">{attempt.quizKey === "final" ? "Défi transversal" : `Quiz · ${themes.find((theme) => `theme:${theme.slug}` === attempt.quizKey)?.shortTitle ?? "Thème"}`}<small>{new Date(attempt.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</small></span><strong>{attempt.score}<small>/{attempt.maxScore}</small></strong></div>)}</div> : <div className="empty-activity"><Award size={24} /><p>Aucun quiz enregistré pour le moment.</p><Link className="button button-outline button-small" href="/quiz/final">Découvrir le défi <ArrowRight size={14} /></Link></div>}
      </div>
    </section>
  </main>;
}
