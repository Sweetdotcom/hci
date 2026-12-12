import type { ProgressState } from "@/types/progress";
import { MODULES } from "@/data/modules";
import { createInitialState, emptyModuleProgress } from "./quiz-engine";
import { normaliseAnswers } from "./validation";

/**
 * Persistence boundary. Everything the UI knows about storage goes through here,
 * so swapping localStorage for a REST/DB adapter later only touches this file.
 */
export const STORAGE_KEY = "motion-mechanics:progress:v1";

const hasStorage = () => {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
};

/** Rebuilds a safe state from untrusted JSON. */
export function sanitize(raw: unknown): ProgressState {
  const base = createInitialState();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<ProgressState>;
  if (r.version !== 1 || !r.modules || typeof r.modules !== "object") return base;

  for (const m of MODULES) {
    const src = (r.modules as Record<string, unknown>)[m.id] as Record<string, unknown> | undefined;
    if (!src || typeof src !== "object") continue;
    const attemptsRaw = Array.isArray(src.attempts) ? src.attempts : [];
    const attempts = attemptsRaw
      .filter((a): a is Record<string, unknown> => !!a && typeof a === "object")
      .map((a) => ({
        submittedAt: typeof a.submittedAt === "string" ? a.submittedAt : new Date(0).toISOString(),
        score: Math.max(0, Math.min(10, Number(a.score) || 0)),
        total: 10,
        passed: Number(a.score) >= 8,
        answers: normaliseAnswers(a.answers, m.id),
      }));
    const draftRaw = src.draft as Record<string, unknown> | null | undefined;
    base.modules[m.id] = {
      ...emptyModuleProgress(),
      lessonStep: Math.max(0, Math.min(4, Number(src.lessonStep) || 0)),
      lessonCompleted: src.lessonCompleted === true,
      attempts,
      reviewed: src.reviewed === true && attempts.some((a) => a.passed),
      draft: draftRaw && typeof draftRaw === "object"
        ? { answers: normaliseAnswers(draftRaw.answers, m.id), index: Math.max(0, Math.min(9, Number(draftRaw.index) || 0)) }
        : null,
    };
  }
  base.updatedAt = typeof r.updatedAt === "string" ? r.updatedAt : base.updatedAt;
  return base;
}

export function loadProgress(): ProgressState {
  if (!hasStorage()) return createInitialState();
  try {
    const text = window.localStorage.getItem(STORAGE_KEY);
    return text ? sanitize(JSON.parse(text)) : createInitialState();
  } catch {
    return createInitialState(); // corrupted JSON or blocked storage
  }
}

/** Returns false if the write failed (quota, private mode). */
export function saveProgress(state: ProgressState): boolean {
  if (!hasStorage()) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
