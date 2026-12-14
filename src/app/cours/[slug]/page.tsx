import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Check, CircleHelp, Compass, Lightbulb, ShieldAlert, Sparkles } from "lucide-react";
import { CourseActions } from "@/components/course-actions";
import { DocumentedCase, LessonVisuals } from "@/components/lesson-visuals";
import { questionsForTheme } from "@/content/questions";
import { isThemeSlug, themeBySlug, themes } from "@/content/themes";
import { visualLessons } from "@/content/visual-lessons";
import { currentUser } from "@/lib/auth";

const officialSourceUrls: Record<string, string> = {
  COBIT: "https://www.isaca.org/resources/cobit",
  ITIL: "https://www.peoplecert.org/browse-certifications/it-governance-and-service-management/ITIL-1",
  "DAMA-DMBOK": "https://dama.org/learning-resources/dama-data-management-body-of-knowledge-dmbok/",
  TOGAF: "https://www.opengroup.org/togaf",
  "CNDP (Maroc)": "https://www.cndp.ma/",
  "Ministère de la Transition numérique": "https://www.mmsp.gov.ma/fr",
};

export default async function ThemePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isThemeSlug(slug)) notFound();
  const user = await currentUser();
  if (!user) redirect(`/connexion?retour=/cours/${slug}`);
  const theme = themeBySlug(slug);
  if (!theme) notFound();
  const questions = questionsForTheme(theme.slug);
  const visualLesson = visualLessons[theme.slug];

  return (
    <main className="course-page page-container">
      <div className="breadcrumb"><Link href="/"><ArrowLeft size={14} /> Tous les thèmes</Link><span>/</span><span>Module {String(theme.number).padStart(2, "0")}</span></div>
      <header className="course-hero">
        <div className="course-hero-copy">
          <div className="eyebrow"><span className="eyebrow-dash" /> MODULE {String(theme.number).padStart(2, "0")} · {String(14).padStart(2, "0")}</div>
          <h1>{theme.title}</h1>
          <p>{theme.summary}</p>
          <div className="course-pills"><span><BookOpen size={14} /> Cours illustré</span><span><Compass size={14} /> Cas réel + simulation</span><span><CircleHelp size={14} /> Quiz · {questions.length} questions</span></div>
        </div>
        <div className="course-illustration" aria-hidden="true"><div className="course-illustration-ring ring-a" /><div className="course-illustration-ring ring-b" /><div className="course-illustration-icon"><Sparkles size={31} /></div><span className="course-illustration-orbit orbit-a" /><span className="course-illustration-orbit orbit-b" /></div>
      </header>

      <section className="lesson-intro-card"><div className="lesson-intro-icon"><Lightbulb size={19} /></div><div><div className="eyebrow">UNE IMAGE POUR COMPRENDRE</div><p>{theme.analogy}</p></div></section>

      <nav className="course-view-links" aria-label="Repères du cours">
        <a href="#en-images">En images</a>
        <a href="#schema">Schéma pas à pas</a>
        <a href="#exemple-reel">Exemple réel sourcé</a>
        <a href="#simulation">Mise en pratique</a>
      </nav>
      <LessonVisuals slug={theme.slug} lesson={visualLesson} />

      <div className="course-columns">
        <article className="course-main-column">
          {theme.sections.map((section, index) => <section className="lesson-section" key={section.title}><div className="lesson-section-number">{String(index + 1).padStart(2, "0")}</div><div><h2>{section.title}</h2><p>{section.text}</p></div></section>)}
          <section className="split-comparison">
            <div className="comparison-panel comparison-governance"><div className="comparison-label"><span className="comparison-dot dot-gold" /> GOUVERNANCE · LE CAP</div><h3>Les décisions qui donnent la direction.</h3><ul>{theme.governance.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul></div>
            <div className="comparison-panel comparison-management"><div className="comparison-label"><span className="comparison-dot dot-blue" /> MANAGEMENT · L’ACTION</div><h3>Le travail qui met le cap en pratique.</h3><ul>{theme.management.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul></div>
          </section>

          <section className="before-after-section">
            <div className="subsection-title"><div className="eyebrow"><span className="eyebrow-dash" /> DU PROBLÈME À LA SOLUTION</div><h2>Avant. <em>Après.</em></h2></div>
            <div className="before-after-grid">
              <article className="state-card state-before"><div className="state-label"><span /> AVANT · QUAND C’EST MAL PILOTÉ</div><ul>{theme.before.map((item) => <li key={item}><ShieldAlert size={15} />{item}</li>)}</ul></article>
              <article className="state-card state-after"><div className="state-label"><span /> APRÈS · QUAND ON AGIT</div><ul>{theme.after.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul></article>
            </div>
          </section>

          <DocumentedCase study={visualLesson.realCase} />

          <section className="case-section" id="simulation">
            <div className="subsection-title"><div className="eyebrow"><span className="eyebrow-dash" /> MISE EN PRATIQUE · SCÉNARIO FICTIF</div><h2>Un cas pour <em>se projeter.</em></h2></div>
            <article className="case-card">
              <div className="case-top"><div><div className="case-sim-label"><span /> SIMULATION PÉDAGOGIQUE — ORGANISATION FICTIVE</div><h3>{theme.caseStudy.organisation}</h3><span className="case-sector">{theme.caseStudy.sector}</span></div><div className="case-stamp">CAS<br />{String(theme.number).padStart(2, "0")}</div></div>
              <div className="case-context"><span>LE CONTEXTE</span><p>{theme.caseStudy.context}</p></div>
              <div className="case-problem"><span>LE PROBLÈME</span><p>{theme.caseStudy.problem}</p></div>
              <div className="case-decisions"><span>LES DÉCISIONS</span><ol>{theme.caseStudy.decisions.map((decision) => <li key={decision}>{decision}</li>)}</ol></div>
              <div className="case-outcome"><div className="case-outcome-mark"><Check size={17} /></div><div><span>LE RÉSULTAT</span><p>{theme.caseStudy.outcome}</p></div></div>
              <div className="case-takeaway"><Sparkles size={15} /><span><b>À retenir :</b> {theme.caseStudy.takeaway}</span></div>
            </article>
          </section>

          <CourseActions slug={theme.slug} game={theme.game} quizCount={questions.length} />
        </article>

        <aside className="course-aside">
          <div className="aside-card"><div className="aside-title"><BookOpen size={16} /> LES MOTS À RETENIR</div><div className="glossary-list">{theme.keyTerms.map((term) => <div className="glossary-item" key={term.term}><strong>{term.term}</strong><p>{term.definition}</p></div>)}</div><Link href="/glossaire" className="aside-link">Tout le glossaire <ArrowRight size={14} /></Link></div>
          <div className="aside-card"><div className="aside-title"><Compass size={16} /> RÉFÉRENCES · BIEN LES LIRE</div><div className="references-list">{theme.references.map((reference) => <div className="reference-item" key={reference.name}><div className="reference-heading">{officialSourceUrls[reference.name] ? <a href={officialSourceUrls[reference.name]} target="_blank" rel="noreferrer" className="reference-link">{reference.name} <ArrowRight size={12} /></a> : <strong>{reference.name}</strong>}<span>{reference.kind}</span></div><p>{reference.role}</p></div>)}</div><p className="source-note">Résumé pédagogique original. Pour les règles applicables, consulte la source officielle et le texte à jour.</p></div>
          <div className="aside-reminder"><div className="reminder-icon"><Lightbulb size={17} /></div><div><strong>Le bon réflexe</strong><p>Un cadre aide à structurer la réflexion. Il ne remplace ni le jugement ni les exigences applicables.</p></div></div>
        </aside>
      </div>

      <nav className="course-pagination" aria-label="Navigation entre les thèmes">
        {theme.number > 1 ? <Link href={`/cours/${themes[theme.number - 2].slug}`}><ArrowLeft size={16} /><span><small>THÈME PRÉCÉDENT</small>{themes[theme.number - 2].shortTitle}</span></Link> : <span />}
        {theme.number < themes.length ? <Link className="next-theme" href={`/cours/${themes[theme.number].slug}`}><span><small>THÈME SUIVANT</small>{themes[theme.number].shortTitle}</span><ArrowRight size={16} /></Link> : <Link className="next-theme" href="/quiz/final"><span><small>DERNIÈRE ÉTAPE</small>Défi transversal</span><ArrowRight size={16} /></Link>}
      </nav>
    </main>
  );
}
