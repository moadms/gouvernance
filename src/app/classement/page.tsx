import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Award, Medal, ShieldCheck, Trophy } from "lucide-react";
import { createHash } from "node:crypto";
import { currentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export default async function LeaderboardPage() {
  const user = await currentUser();
  if (!user) redirect("/connexion");
  const rows = await (await getDb()).all(`
    WITH ranked AS (
      SELECT user_id, score, max_score, created_at,
        ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY score DESC, created_at ASC) AS best
      FROM attempts WHERE quiz_key = 'final'
    )
    SELECT user_id AS userId, score, max_score AS maxScore, created_at AS createdAt
    FROM ranked WHERE best = 1 ORDER BY score DESC, created_at ASC LIMIT 50
  `) as { userId: string; score: number; maxScore: number; createdAt: string }[];
  const ownRank = rows.findIndex((row) => row.userId === user.id) + 1;
  const alias = (id: string) => `Apprenant ${createHash("sha256").update(id).digest("hex").slice(0, 4).toUpperCase()}`;
  const podium = rows.slice(0, 3);
  return <main className="leaderboard-page page-container">
    <div className="breadcrumb"><Link href="/"><ArrowLeft size={14} /> Mon espace</Link><span>/</span><span>Classement</span></div>
    <header className="leaderboard-heading"><div><div className="eyebrow"><span className="eyebrow-dash" /> LE PODIUM DE LA PROMOTION</div><h1>La connaissance<br /><em>se partage.</em></h1><p>Meilleur score au défi transversal. Un point par question, sans pénalité. Les égalités départagent les meilleurs scores les plus anciens.</p></div><div className="leaderboard-mark"><Trophy size={33} /><span>14</span><small>QUESTIONS</small></div></header>
    {rows.length ? <>
      <section className="podium-section" aria-label="Podium des trois premiers">
        <div className="podium-pedestal podium-second">{podium[1] && <PodiumCard rank={2} alias={alias(podium[1].userId)} score={podium[1].score} maxScore={podium[1].maxScore} isYou={podium[1].userId === user.id} />}</div>
        <div className="podium-pedestal podium-first">{podium[0] && <PodiumCard rank={1} alias={alias(podium[0].userId)} score={podium[0].score} maxScore={podium[0].maxScore} isYou={podium[0].userId === user.id} />}</div>
        <div className="podium-pedestal podium-third">{podium[2] && <PodiumCard rank={3} alias={alias(podium[2].userId)} score={podium[2].score} maxScore={podium[2].maxScore} isYou={podium[2].userId === user.id} />}</div>
      </section>
      <section className="leaderboard-table"><div className="leaderboard-table-header"><span>POSITION · PSEUDONYME</span><span>SCORE</span></div>{rows.map((row, index) => <div key={row.userId} className={`leaderboard-row${row.userId === user.id ? " leaderboard-row-you" : ""}`}><span className={`rank-badge rank-${index + 1}`}>{index < 3 ? <Medal size={16} /> : String(index + 1).padStart(2, "0")}</span><span className="leader-alias">{alias(row.userId)}{row.userId === user.id && <span className="you-tag">TOI</span>}</span><span className="leader-date">{new Date(row.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span><strong className="leader-score">{row.score}<small>/{row.maxScore}</small></strong></div>)}</section>
    </> : <section className="leaderboard-empty"><div className="empty-trophy"><Trophy size={25} /></div><div className="eyebrow">LE PODIUM EST ENCORE LIBRE</div><h2>À toi de jouer.</h2><p>Passe le défi transversal de 14 questions pour apparaître dans le classement, sous un pseudonyme.</p><Link className="button button-primary" href="/quiz/final">Commencer le défi <ArrowUpRight size={16} /></Link></section>}
    {ownRank > 0 && <div className="your-rank-banner"><span><Award size={17} /> Ta meilleure position au classement</span><strong>#{ownRank} <small>sur {rows.length}</small></strong></div>}
    <p className="leaderboard-privacy"><ShieldCheck size={15} /> Aucun nom ni adresse e-mail n’est publié. Les pseudonymes sont créés automatiquement.</p>
  </main>;
}

function PodiumCard({ rank, alias, score, maxScore, isYou }: { rank: number; alias: string; score: number; maxScore: number; isYou: boolean }) {
  return <div className={`podium-card podium-card-${rank}${isYou ? " podium-card-you" : ""}`}><div className="podium-medal-large">{rank === 1 ? <Trophy size={23} /> : <Medal size={21} />}</div><span className="podium-card-rank">{rank === 1 ? "PREMIÈRE PLACE" : rank === 2 ? "DEUXIÈME PLACE" : "TROISIÈME PLACE"}</span><strong>{isYou ? "Toi" : alias}</strong><span className="podium-score">{score}<small>/{maxScore}</small></span>{isYou && <span className="podium-you-tag">C’EST TOI</span>}</div>;
}
