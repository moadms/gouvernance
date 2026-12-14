import Image from "next/image";
import { ArrowRight, BookOpen, ChevronDown, ExternalLink, Lightbulb, Maximize2 } from "lucide-react";
import type { ThemeSlug } from "@/content/types";
import type { VisualLesson } from "@/content/visual-lessons";

export function LessonVisuals({ slug, lesson }: { slug: ThemeSlug; lesson: VisualLesson }) {
  const imageSrc = `/illustrations/${slug}.svg`;

  return (
    <section className="lesson-visual" id="en-images" aria-labelledby="visual-title">
      <header className="visual-heading">
        <div className="eyebrow"><span className="eyebrow-dash" /> LE COURS EN IMAGES</div>
        <h2 id="visual-title">{lesson.title}</h2>
        <p>Un dessin pour voir l’ensemble. Des exemples pour comprendre chaque mot.</p>
      </header>
      <div className="visual-content-layout">
        <figure className="visual-figure">
          <Image src={imageSrc} alt={lesson.imageAlt} width={800} height={480} loading="lazy" unoptimized />
          <figcaption>
            <div className="visual-caption-top">
              <span>ILLUSTRATION ORIGINALE</span>
              <a href={imageSrc} target="_blank" rel="noreferrer" aria-label="Agrandir l’illustration dans un nouvel onglet"><Maximize2 size={15} aria-hidden="true" /> Agrandir</a>
            </div>
            <p>{lesson.caption}</p>
          </figcaption>
        </figure>
        <div className="visual-examples">
          <h3>Les notions en situation</h3>
          <p className="visual-examples-note">Exemples simplifiés et fictifs, distincts du cas réel plus bas.</p>
          <dl>
            {lesson.examples.map(({ term, example }) => (
              <div className="visual-term" key={term}>
                <dt>{term}</dt>
                <dd>{example}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <section className="concept-diagram" id="schema" aria-labelledby="diagram-title">
        <div className="diagram-heading">
          <div>
            <span className="visual-label">LE SCHÉMA PAS À PAS</span>
            <h3 id="diagram-title">{lesson.diagram.title}</h3>
          </div>
          <p>Ouvre une étape pour découvrir qui agit et pourquoi.</p>
        </div>
        <ol className="diagram-steps">
          {lesson.diagram.steps.map((step, index) => (
            <li key={step.title}>
              <details name={`schema-${slug}`} open={index === 0}>
                <summary>
                  <span className="diagram-step-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <span>{step.title}</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <div className="diagram-explanation">
                  <strong>{step.actor}</strong>
                  <p>{step.explanation}</p>
                </div>
              </details>
              {index < lesson.diagram.steps.length - 1 && <ArrowRight className="diagram-connector" size={18} aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <p className="diagram-takeaway"><Lightbulb size={20} aria-hidden="true" /><span>{lesson.diagram.takeaway}</span></p>
      </section>
    </section>
  );
}

export function DocumentedCase({ study }: { study: VisualLesson["realCase"] }) {
  return (
    <section className="documented-case" id="exemple-reel" aria-labelledby="real-case-title">
      <div className="documented-case-label"><BookOpen size={16} aria-hidden="true" /> EXEMPLE RÉEL DOCUMENTÉ</div>
      <p className="documented-case-context">{study.context}</p>
      <h2 id="real-case-title">{study.title}</h2>
      <div className="documented-case-facts">
        <h3>Ce que la source décrit</h3>
        <p>{study.facts}</p>
      </div>
      <div className="documented-case-lesson">
        <h3>Ce qu’on peut en comprendre</h3>
        <p>{study.lesson}</p>
      </div>
      {study.caveat && <p className="documented-case-caveat">{study.caveat}</p>}
      <a className="documented-case-source" href={study.source.url} target="_blank" rel="noreferrer">
        <span>{study.source.label}<small>Source officielle · nouvel onglet</small></span>
        <ExternalLink size={17} aria-hidden="true" />
      </a>
      <p className="documented-case-note">Synthèse originale, pas une citation. Ce cas ne prouve pas que l’organisation utilise les référentiels cités dans le cours.</p>
    </section>
  );
}
