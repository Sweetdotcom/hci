import { MODULES, PASS_MARK, TOTAL_MODULES, TOTAL_QUESTIONS } from "@/data/modules";
import type { Attempt, ModuleProgress, ModuleStatus, ProgressState } from "@/types/progress";
import type { AnswerSheet } from "@/types/quiz";
import { scoreAnswers } from "./scoring";
import { getQuestions } from "@/data/questions";

export const emptyModuleProgress = (): ModuleProgress => ({
  lessonStep: 0,
  lessonCompleted: false,
  attempts: [],
  reviewed: false,
  draft: null,
});

export function createInitialState(): ProgressState {
  const modules: Record<number, ModuleProgress> = {};
  MODULES.forEach((m) => (modules[m.id] = emptyModuleProgress()));
  return { version: 1, updatedAt: new Date().toISOString(), modules };
}

const mp = (s: ProgressState, id: number): ModuleProgress => s.modules[id] ?? emptyModuleProgress();

export const hasPassed = (s: ProgressState, id: number) => mp(s, id).attempts.some((a) => a.passed);
export const bestScore = (s: ProgressState, id: number) =>
  mp(s, id).attempts.reduce<number | null>((b, a) => (b === null || a.score > b ? a.score : b), null);
export const latestAttempt = (s: ProgressState, id: number): Attempt | undefined => mp(s, id).attempts.at(-1);

/** Module 1 is always open. Module n opens once module n-1 was passed AND its results review was viewed. */
export function isUnlocked(s: ProgressState, id: number): boolean {
  if (id <= 1) return true;
  return hasPassed(s, id - 1) && mp(s, id - 1).reviewed;
}

export function moduleStatus(s: ProgressState, id: number): ModuleStatus {
  if (!isUnlocked(s, id)) return "locked";
  const p = mp(s, id);
  if (p.attempts.some((a) => a.passed)) return "completed";
  if (p.lessonStep > 0 || p.attempts.length > 0 || p.draft) return "in-progress";
  return "available";
}

/** The module the student should work on next (first one not yet passed + reviewed). */
export function currentModuleId(s: ProgressState): number | null {
  for (const m of MODULES) {
    if (!(hasPassed(s, m.id) && mp(s, m.id).reviewed)) return isUnlocked(s, m.id) ? m.id : null;
  }
  return null;
}

export const isCourseComplete = (s: ProgressState) =>
  MODULES.every((m) => hasPassed(s, m.id) && mp(s, m.id).reviewed);

export function courseStats(s: ProgressState) {
  const completed = MODULES.filter((m) => moduleStatus(s, m.id) === "completed").length;
  const allAttempts = MODULES.flatMap((m) => mp(s, m.id).attempts);
  const questionsAnswered = allAttempts.reduce((n, a) => n + a.answers.filter((x) => x !== null).length, 0);
  const avg = allAttempts.length
    ? Math.round((allAttempts.reduce((n, a) => n + a.score / a.total, 0) / allAttempts.length) * 100)
    : null;
  return {
    completed,
    total: TOTAL_MODULES,
    percent: Math.round((completed / TOTAL_MODULES) * 100),
    locked: MODULES.filter((m) => moduleStatus(s, m.id) === "locked").length,
    attempts: allAttempts.length,
    questionsAnswered,
    totalQuestions: TOTAL_QUESTIONS,
    averagePercent: avg,
    current: currentModuleId(s),
  };
}

/** Grades and records a submission. Pure: returns the next state and the saved attempt. */
export function recordAttempt(s: ProgressState, id: number, answers: AnswerSheet, now = new Date()) {
  const summary = scoreAnswers(getQuestions(id), answers);
  const attempt: Attempt = {
    submittedAt: now.toISOString(),
    score: summary.score,
    total: summary.total,
    passed: summary.passed,
    answers: [...answers],
  };
  const prev = mp(s, id);
  const next: ProgressState = {
    ...s,
    updatedAt: now.toISOString(),
    modules: {
      ...s.modules,
      [id]: {
        ...prev,
        attempts: [...prev.attempts, attempt],
        draft: null,
        // Only set by viewing a passing attempt's review. Retakes never re-lock progress already earned.
        reviewed: prev.reviewed,
      },
    },
  };
  return { state: next, attempt, summary };
}

/** 0-100 indicator for one module: lesson steps count for 80%, a passed quiz completes it. */
export function modulePercent(s: ProgressState, id: number): number {
  const p = mp(s, id);
  if (p.attempts.some((a) => a.passed)) return 100;
  return Math.min(95, Math.round((Math.min(p.lessonStep, 4) / 4) * 80) + (p.attempts.length ? 10 : 0));
}

export { PASS_MARK };
