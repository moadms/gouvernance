import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Compass, Info, ShieldCheck } from "lucide-react";

const terms = [
  { term: "Gouvernance", category: "Pilotage", definition: "Le cadre de décision qui évalue les besoins, donne une direction et surveille les résultats." },
  { term: "Management / gestion", category: "Pilotage", definition: "L’organisation et la réalisation du travail nécessaire pour atteindre les objectifs décidés." },
  { term: "Système d’information (SI)", category: "Pilotage", definition: "L’ensemble des personnes, processus, données et technologies qui produisent ou utilisent de l’information." },
  { term: "COBIT", category: "Cadres", definition: "Un cadre publié par ISACA pour structurer la gouvernance et la gestion de l’information et des technologies. COBIT n’est pas une norme ISO." },
  { term: "ITIL", category: "Cadres", definition: "Un référentiel de pratiques de gestion des services IT. Les certifications ITIL s’adressent aux personnes, pas aux organisations comme une certification de système ISO." },
  { term: "DAMA-DMBOK", category: "Cadres", definition: "Un guide de connaissances de la gestion des données publié par DAMA International. C’est un guide non prescriptif, pas une loi, une norme ISO ni un programme de certification." },
  { term: "TOGAF", category: "Architecture", definition: "Un cadre et une méthode d’architecture d’entreprise publiés par The Open Group." },
  { term: "ArchiMate", category: "Architecture", definition: "Un langage de modélisation d’architecture d’entreprise, distinct du cadre et de la méthode TOGAF." },
  { term: "Norme ISO", category: "Références", definition: "Une norme publiée par l’Organisation internationale de normalisation. Un cadre ou guide qui cite une norme n’est pas lui-même automatiquement une norme ISO." },
  { term: "Certification ISO", category: "Références", definition: "Une évaluation formelle d’un système de management d’une organisation selon une norme de certification applicable. Ce n’est ni une certification ITIL, ni une garantie de résultat sans risque." },
  { term: "Système de management", category: "Références", definition: "Un ensemble organisé de responsabilités, pratiques et contrôles qu’une organisation utilise pour atteindre des objectifs." },
  { term: "Risque", category: "Risques", definition: "L’effet possible de l’incertitude sur un objectif. Il faut décrire le scénario, les conséquences et la vraisemblance." },
  { term: "Appétit pour le risque", category: "Risques", definition: "Le type et le niveau de risque qu’une organisation est prête à accepter pour poursuivre ses objectifs." },
  { term: "Risque résiduel", category: "Risques", definition: "Le risque qui reste après l’application des mesures de traitement retenues." },
  { term: "Contrôle", category: "Sécurité", definition: "Une mesure, procédure ou vérification qui modifie un risque ou aide à détecter un écart." },
  { term: "Authentification", category: "Sécurité", definition: "La vérification de l’identité déclarée d’un utilisateur ou d’un système." },
  { term: "Donnée personnelle", category: "Données", definition: "Une information qui concerne une personne identifiée ou identifiable, directement ou indirectement." },
  { term: "Finalité", category: "Données", definition: "La raison précise pour laquelle des données sont utilisées ou recueillies." },
  { term: "Minimisation", category: "Données", definition: "Le principe de ne demander et conserver que ce qui est nécessaire à une finalité définie." },
  { term: "Métadonnée", category: "Données", definition: "Une information qui décrit une donnée, son sens, son origine ou ses règles." },
  { term: "SLA", category: "Services", definition: "Un accord qui décrit les niveaux de service convenus et les façons de les mesurer." },
  { term: "Incident", category: "Services", definition: "Une interruption ou dégradation non prévue d’un service." },
  { term: "KPI", category: "Qualité", definition: "Un indicateur suivi parce qu’il éclaire un objectif ou une performance importante." },
  { term: "RTO", category: "Continuité", definition: "Le délai cible dans lequel une activité ou un service devrait être rétabli." },
  { term: "RPO", category: "Continuité", definition: "Le point de reprise qui borne la perte de données acceptable dans le temps." },
  { term: "PCA", category: "Continuité", definition: "Le plan qui organise comment maintenir ou reprendre les activités prioritaires pendant une perturbation." },
  { term: "Dette technique", category: "Logiciel", definition: "Le coût futur créé par des raccourcis ou choix techniques qui compliquent les modifications." },
  { term: "Sponsor", category: "Projets", definition: "Le responsable qui porte la justification et aide à prendre les décisions importantes d’un projet." },
  { term: "Interopérabilité", category: "Architecture", definition: "La capacité de systèmes différents à échanger et utiliser des informations de façon utile." },
  { term: "Réversibilité", category: "Cloud", definition: "La capacité à récupérer les données et quitter un fournisseur sans blocage disproportionné." },
  { term: "Biais algorithmique", category: "Intelligence artificielle", definition: "Une déviation systématique qui peut défavoriser des personnes ou conduire à des résultats injustes." },
  { term: "Supervision humaine", category: "Intelligence artificielle", definition: "Un contrôle exercé par une personne compétente qui a le temps et l’autorité d’intervenir." },
  { term: "Partie prenante", category: "Pilotage", definition: "Une personne ou un groupe concerné par une décision ou ses conséquences." },
  { term: "Portefeuille de projets", category: "Projets", definition: "La vue d’ensemble des investissements que l’organisation choisit et priorise pour atteindre ses objectifs." },
];

export default function GlossaryPage() {
  const groups = [...new Set(terms.map((item) => item.category))];
  return <main className="glossary-page page-container"><div className="breadcrumb"><Link href="/"><ArrowLeft size={14} /> Mon espace</Link><span>/</span><span>Glossaire</span></div>
    <header className="glossary-header"><div className="glossary-book"><BookOpen size={22} /></div><div className="eyebrow"><span className="eyebrow-dash" /> TON PETIT DICTIONNAIRE</div><h1>Les bons mots.<br /><em>Les bonnes idées.</em></h1><p>Des repères simples pour distinguer les cadres, les normes, les pratiques et le jargon technique.</p></header>
    <div className="glossary-notice"><Info size={17} /><p><strong>À retenir :</strong> un guide, un cadre, une méthode, un langage, une loi et une norme ISO ne sont pas la même chose. Leur nom seul ne prouve ni conformité ni certification.</p></div>
    {groups.map((group) => <section key={group} className="glossary-group"><div className="glossary-group-heading"><span>{group}</span><span>{String(terms.filter((term) => term.category === group).length).padStart(2, "0")} termes</span></div><div className="glossary-grid">{terms.filter((term) => term.category === group).map((term) => <article className="glossary-card" key={term.term}><h2>{term.term}</h2><p>{term.definition}</p></article>)}</div></section>)}
    <section className="glossary-source-panel"><div className="glossary-source-icon"><ShieldCheck size={19} /></div><div><h2>Une source, pas un slogan.</h2><p>Les résumés sont rédigés pour l’apprentissage. Pour connaître les obligations qui s’appliquent à ton organisation, vérifie les sources officielles et le texte juridique en vigueur. Aucune citation du texte propriétaire ISO n’est reproduite ici.</p><Link href="/cours/gouvernance-si">Explorer les thèmes <ArrowRight size={14} /></Link></div><Compass size={23} className="glossary-source-compass" /></section>
  </main>;
}
