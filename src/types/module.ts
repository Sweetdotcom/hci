import type { KnowledgeCheck } from "./quiz";

export type DemoKind = "velocity" | "acceleration" | "path" | "force" | "gravity";
export type IconName = "gauge" | "trending-up" | "route" | "scale" | "orbit";

export interface ConceptSection {
  heading: string;
  paragraphs: string[];
  /** Optional highlighted takeaway. */
  keyIdea?: string;
}

export interface Definition {
  term: string;
  meaning: string;
}

export interface Formula {
  name: string;
  /** Plain-text expression, rendered in a monospace formula block. */
  expression: string;
  variables: string[];
}

export interface WorkedExample {
  title: string;
  context: string;
  problem: string;
  steps: string[];
  answer: string;
}

export interface PracticalExample {
  label: string;
  text: string;
}

export interface ModuleContent {
  id: number;
  title: string;
  summary: string;
  icon: IconName;
  minutes: number;
  intro: string[];
  objectives: string[];
  concepts: ConceptSection[];
  definitions: Definition[];
  formulas: Formula[];
  practical: PracticalExample[];
  examples: WorkedExample[];
  demo: { kind: DemoKind; title: string; description: string };
  checks: KnowledgeCheck[];
}
