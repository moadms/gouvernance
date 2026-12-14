export const THEME_SLUGS = [
  "gouvernance-si",
  "services-it",
  "securite-information",
  "vie-privee",
  "risques",
  "continuite",
  "qualite-performance",
  "cycle-de-vie-logiciel",
  "donnees-dama",
  "management-de-projet",
  "cloud",
  "intelligence-artificielle",
  "maroc-digital-2030",
  "architecture-entreprise",
] as const;

export type ThemeSlug = (typeof THEME_SLUGS)[number];
export type ThemeIcon =
  | "landmark"
  | "headset"
  | "shield"
  | "fingerprint"
  | "scale"
  | "lifebuoy"
  | "gauge"
  | "code"
  | "database"
  | "kanban"
  | "cloud"
  | "brain"
  | "flag"
  | "network";

export interface KeyTerm {
  term: string;
  definition: string;
}

export type ReferenceKind =
  | "Norme ISO"
  | "Cadre de référence"
  | "Guide de bonnes pratiques"
  | "Méthode"
  | "Modèle"
  | "Loi"
  | "Règlement"
  | "Stratégie publique"
  | "Langage de modélisation"
  | "Autorité publique"
  | "Pratique";

export interface ThemeReference {
  name: string;
  kind: ReferenceKind;
  role: string;
}

export interface DecisionChoice {
  id: string;
  label: string;
  consequence: string;
  score: 0 | 1 | 2;
}

export interface DecisionStep {
  id: string;
  situation: string;
  choices: DecisionChoice[];
}

export interface DecisionGame {
  title: string;
  role: string;
  intro: string;
  steps: DecisionStep[];
}

export interface CaseStudy {
  organisation: string;
  sector: string;
  context: string;
  problem: string;
  decisions: string[];
  outcome: string;
  takeaway: string;
}

export interface Theme {
  slug: ThemeSlug;
  number: number;
  title: string;
  shortTitle: string;
  icon: ThemeIcon;
  summary: string;
  analogy: string;
  importance: string[];
  sections: { title: string; text: string }[];
  governance: string[];
  management: string[];
  keyTerms: KeyTerm[];
  references: ThemeReference[];
  before: string[];
  after: string[];
  caseStudy: CaseStudy;
  game: DecisionGame;
}

export type QuestionType = "single" | "multiple";
export type QuestionKind = "comprehension" | "vocabulaire";

export interface QuestionOption {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  theme: ThemeSlug;
  kind: QuestionKind;
  type: QuestionType;
  prompt: string;
  options: QuestionOption[];
  correct: string[];
  explanation: string;
}

/** Question envoyée au navigateur : les réponses attendues en sont absentes. */
export type PublicQuestion = Omit<Question, "correct" | "explanation">;
