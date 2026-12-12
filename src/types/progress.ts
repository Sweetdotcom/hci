import type { AnswerSheet } from "./quiz";

export interface Attempt {
  /** ISO timestamp. */
  submittedAt: string;
  score: number;
  total: number;
  passed: boolean;
  answers: AnswerSheet;
}

export interface QuizDraft {
  answers: AnswerSheet;
  index: number;
}

export interface ModuleProgress {
  /** Furthest lesson step reached (0-4). */
  lessonStep: number;
  lessonCompleted: boolean;
  attempts: Attempt[];
  /** True once the student has seen the full answer review of a passing attempt. */
  reviewed: boolean;
  draft: QuizDraft | null;
}

/** Serializable shape; a backend can persist this document per student later. */
export interface ProgressState {
  version: 1;
  updatedAt: string;
  modules: Record<number, ModuleProgress>;
}

export type ModuleStatus = "locked" | "available" | "in-progress" | "completed";
