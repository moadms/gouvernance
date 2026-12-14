import Link from "next/link";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Award, BookOpen, Check, ChevronRight,
  CirclePlay, Compass, Landmark, ShieldCheck, Sparkles, Target, UsersRound,
} from "lucide-react";
import { themes } from "@/content/themes";
import { currentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export default async function Home() {
  const user = await currentUser();
  const progressRows = user
    ? await (await getDb()).all("SELECT theme_slug AS slug FROM progress WHERE user_id = ?", user.id) as { slug: string }[]
    : [];
  const latestAttempt = user
    ? await (await getDb()).get("SELECT score, max_score AS maxScore FROM attempts WHERE user_id = ? AND quiz_key = 'final' ORDER BY created_at DESC LIMIT 1", user.id) as { score: number; maxScore: number } | undefined
    : undefined;
  const progress = new Set(progressRows.map((row) => row.slug));

  return (
    <main>
      <section className={`hero${user ? " hero-signed-in" : ""}`}>
        <div className="hero-grid-pattern" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="live-dot" /> L’ÉCOLE DE LA GOUVERNANCE NUMÉRIQUE</div>
            <h1>{user ? <>Ravi·e de te revoir,<br /><em>{user.name.split(" ")[0]}.</em></> : <>La gouvernance,<br /><em>enfin accessible.</em></>}</h1>
            <p className="hero-lede">{user ? "Chaque idée compte. Continue à explorer les décisions qui façonnent le numérique." : "14 sujets essentiels, expliqués simplement. Des décisions à prendre. Une vraie compréhension à la clé."}</p>
            <div className="hero-actions">
              <Link href={user ? `/cours/${themes[progress.size]?.slug ?? themes[0].slug}` : "/inscription"} className="button button-gold">
                {user ? "Reprendre mon parcours" : "Commencer gratuitement"} <ArrowRight size={17} />
              </Link>
              <a href="#parcours" className="hero-secondary"><span className="play-ring"><CirclePlay size={18} /></span> Découvrir le parcours <ArrowDown size={14} /></a>
            </div>
            <div className="hero-trust">
              <span><Check size={14} /> 100 % en français simple</span>
              <span><Check size={14} /> Cas pratiques simulés</span>
              <span><Check size={14} /> Progression à ton rythme</span>
            </div>
          </div>
          <div className="hero-visual" aria-label="Aperçu du parcours d'apprentissage">
            <div className="hero-glow" />
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="hero-illustration">
              <div className="illustration-top"><span className="illustration-logo"><Compass size={16} /></span><span>{user ? "TON ESPACE" : "APERÇU DU PARCOURS"}</span><span className="illustration-online"><span /> {user ? "EN APPRENTISSAGE" : "À TON RYTHME"}</span></div>
              <div className="illustration-heading"><span className="illustration-label">PARCOURS DE GOUVERNANCE</span><strong>Comprendre avant<br />de décider.</strong></div>
              <div className="illustration-cards">
                <div className="illustration-module"><span className="module-icon module-blue"><Landmark size={17} /></span><span><b>Gouvernance des SI</b><small>Objectifs & responsabilités</small></span>{user && progress.has(themes[0].slug) && <Check size={15} className="module-done" />}</div>
                <div className="illustration-module"><span className="module-icon module-teal"><ShieldCheck size={17} /></span><span><b>Sécurité de l’information</b><small>Confiance & maîtrise</small></span>{user && <span className="module-progress">{progress.has(themes[2].slug) ? "PARCOURU" : "À EXPLORER"}</span>}</div>
              </div>
              <div className="illustration-foot">{user ? <><div className="mini-progress"><span style={{ width: `${Math.min(100, (progress.size / themes.length) * 100)}%` }} /></div><div className="illustration-foot-text"><span>{progress.size} sur {themes.length} thèmes</span><span>{Math.round((progress.size / themes.length) * 100)}%</span></div></> : <div className="illustration-foot-text"><span>14 thèmes · cas simulés · quiz</span><span>FR</span></div>}</div>
            </div>
            <div className="float-note float-note-top"><div className="float-note-icon"><Target size={17} /></div><span><b>Apprendre en faisant</b><small>Décisions · conséquences · quiz</small></span></div>
            <div className="float-note float-note-bottom"><div className="float-note-icon gold-note"><Award size={17} /></div><span><b>Un vrai score, à toi</b><small>Gagne ta place au podium</small></span></div>
          </div>
        </div>
        <div className="hero-bottom-line"><div className="hero-bottom-inner"><span>DE LA COMPRÉHENSION À L’ACTION</span><span>Un pas, une décision, un progrès.<ArrowDown size={14} /></span></div></div>
      </section>

      <section className="stats-strip">
        <div className="stats-inner">
          <div className="stat-item"><span className="stat-number">{String(themes.length).padStart(2, "0")}</span><span className="stat-label">thèmes essentiels</span></div>
          <div className="stat-separator" />
          <div className="stat-item"><span className="stat-number">{String(themes.length)}</span><span className="stat-label">questions transversales</span></div>
          <div className="stat-separator" />
          <div className="stat-item"><span className="stat-number">100<small>%</small></span><span className="stat-label">cas pratiques fictifs</span></div>
          <div className="stat-separator" />
          <div className="stat-item"><span className="stat-number stat-text">À ton rythme</span><span className="stat-label">et à ton niveau</span></div>
          {user && <div className="stat-progress"><div className="stat-progress-label"><span>Ta progression</span><b>{progress.size} / {themes.length} thèmes</b></div><div className="progress-track"><span style={{ width: `${Math.min(100, (progress.size / themes.length) * 100)}%` }} /></div>{latestAttempt && <div className="last-score"><Award size={14} /> Dernier défi transversal : <strong>{latestAttempt.score}/{latestAttempt.maxScore}</strong></div>}</div>}
        </div>
      </section>

      <section id="parcours" className="path-section page-container">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-dash" /> LE PARCOURS D’APPRENTISSAGE</div><h2>Les bons sujets.<br /><em>Dans le bon ordre.</em></h2></div>
          <p>Chaque thème te donne les repères utiles, un cas concret à résoudre, puis un quiz pour vérifier ce que tu as retenu.</p>
        </div>
        <div className="path-steps">
          <article className="path-step"><span className="step-number">01</span><span className="step-icon"><BookOpen size={19} /></span><div><h3>Comprendre</h3><p>Une explication simple, sans jargon inutile.</p></div></article>
          <div className="path-connector"><ChevronRight size={17} /></div>
          <article className="path-step"><span className="step-number">02</span><span className="step-icon"><Compass size={19} /></span><div><h3>Décider</h3><p>Un cas simulé pour apprendre par l’action.</p></div></article>
          <div className="path-connector"><ChevronRight size={17} /></div>
          <article className="path-step"><span className="step-number">03</span><span className="step-icon"><Target size={19} /></span><div><h3>Progresser</h3><p>Un quiz, ton score et ta progression.</p></div></article>
        </div>

        <div className="themes-header"><div><div className="eyebrow"><span className="eyebrow-dash" /> LES 14 THÈMES</div><h2>Trouve ton prochain <em>repère.</em></h2></div><span className="themes-total">14 modules · à ton rythme</span></div>
        <div className="themes-grid">
          {themes.map((theme) => {
            const isDone = progress.has(theme.slug);
            return <Link key={theme.slug} href={user ? `/cours/${theme.slug}` : "/connexion"} className={`theme-card${isDone ? " theme-card-done" : ""}`}>
              <div className="theme-card-top"><span className="theme-card-number">{String(theme.number).padStart(2, "0")}</span>{isDone ? <span className="theme-check"><Check size={14} /> PARCOURU</span> : <ArrowUpRight size={17} className="theme-arrow" />}</div>
              <div className={`theme-icon theme-icon-${theme.number}`}><ThemeIconByName icon={theme.icon} /></div>
              <h3>{theme.title}</h3><p>{theme.summary}</p>
              <div className="theme-card-foot"><span>EXPLICATION · CAS · QUIZ</span><ChevronRight size={16} /></div>
            </Link>;
          })}
        </div>
      </section>
      <section className="closing-section"><div className="closing-inner"><div className="closing-ornament" aria-hidden="true"><div className="ornament-circle"><Sparkles size={26} /></div></div><div><div className="eyebrow eyebrow-on-dark">UN PAS À LA FOIS</div><h2>La prochaine bonne<br />décision commence ici.</h2><p>Pas besoin d’être expert pour comprendre. Il suffit de commencer.</p></div><Link href={user ? "/quiz/final" : "/inscription"} className="button button-gold">{user ? "Lancer le défi transversal" : "Créer mon espace"} <ArrowRight size={17} /></Link></div></section>
    </main>
  );
}

function ThemeIconByName({ icon }: { icon: string }) {
  switch (icon) {
    case "landmark": return <Landmark size={18} />;
    case "headset": return <UsersRound size={18} />;
    case "shield": return <ShieldCheck size={18} />;
    case "fingerprint": return <ShieldCheck size={18} />;
    case "scale": return <Target size={18} />;
    case "lifebuoy": return <ShieldCheck size={18} />;
    case "gauge": return <Target size={18} />;
    case "code": return <ArrowUpRight size={18} />;
    case "database": return <BookOpen size={18} />;
    case "kanban": return <Target size={18} />;
    case "cloud": return <Sparkles size={18} />;
    case "brain": return <Sparkles size={18} />;
    case "flag": return <Landmark size={18} />;
    default: return <Compass size={18} />;
  }
}
