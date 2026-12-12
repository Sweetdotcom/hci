export type QuestionKind = "concept" | "formula" | "application" | "analytical";

export type OptionIndex = 0 | 1 | 2 | 3;

export interface Question {
  id: string;
  moduleId: number;
  kind: QuestionKind;
  /** Sub-topic used to tell students what to revisit after a failed attempt. */
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  /** Index (0-3) of the single correct option. */
  correct: OptionIndex;
  explanation: string;
}

export interface KnowledgeCheck {
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
}

/** One answer per question; null = unanswered. */
export type AnswerSheet = (number | null)[];

export interface QuestionResult {
  questionId: string;
  selected: number | null;
  correct: number;
  isCorrect: boolean;
}

export interface ScoreSummary {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  correctCount: number;
  incorrectCount: number;
  results: QuestionResult[];
  /** Topics of missed questions with miss counts, most missed first. */
  weakTopics: { topic: string; missed: number }[];
}
