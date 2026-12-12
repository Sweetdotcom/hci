"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ModuleProgress, ProgressState, QuizDraft } from "@/types/progress";
import type { AnswerSheet } from "@/types/quiz";
import { STORAGE_KEY, clearProgress, loadProgress, saveProgress } from "@/lib/storage";
import { createInitialState, emptyModuleProgress, recordAttempt } from "@/lib/quiz-engine";

interface ProgressContextValue {
  state: ProgressState;
  /** False during SSR / first paint; render loading states until true. */
  ready: boolean;
  /** True if the browser refused to persist (private mode, quota). */
  storageError: boolean;
  setLessonStep: (moduleId: number, step: number) => void;
  completeLesson: (moduleId: number) => void;
  saveDraft: (moduleId: number, draft: QuizDraft | null) => void;
  submitAssessment: (moduleId: number, answers: AnswerSheet) => number;
  markReviewed: (moduleId: number) => void;
  resetProgress: () => void;
}

const Ctx = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => createInitialState());
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const ref = useRef(state);

  const commit = useCallback((next: ProgressState) => {
    ref.current = next;
    setState(next);
    setStorageError(!saveProgress(next));
  }, []);

  useEffect(() => {
    const loaded = loadProgress();
    ref.current = loaded;
    setState(loaded);
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        const fresh = loadProgress();
        ref.current = fresh;
        setState(fresh);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const patchModule = useCallback(
    (id: number, patch: (m: ModuleProgress) => ModuleProgress) => {
      const s = ref.current;
      const prev = s.modules[id] ?? emptyModuleProgress();
      const next = patch(prev);
      if (next === prev) return; // no change: avoid needless writes and re-renders
      commit({ ...s, updatedAt: new Date().toISOString(), modules: { ...s.modules, [id]: next } });
    },
    [commit],
  );

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      ready,
      storageError,
      setLessonStep: (id, step) => patchModule(id, (m) => (step > m.lessonStep ? { ...m, lessonStep: step } : m)),
      completeLesson: (id) => patchModule(id, (m) => ({ ...m, lessonCompleted: true, lessonStep: Math.max(m.lessonStep, 4) })),
      saveDraft: (id, draft) => patchModule(id, (m) => ({ ...m, draft })),
      submitAssessment: (id, answers) => {
        const { state: next } = recordAttempt(ref.current, id, answers);
        commit(next);
        return next.modules[id].attempts.length - 1;
      },
      markReviewed: (id) =>
        patchModule(id, (m) => (m.reviewed || !m.attempts.some((a) => a.passed) ? m : { ...m, reviewed: true })),
      resetProgress: () => {
        clearProgress();
        const fresh = createInitialState();
        ref.current = fresh;
        setState(fresh);
        setStorageError(false);
      },
    }),
    [state, ready, storageError, patchModule, commit],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress(): ProgressContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useProgress must be used inside <ProgressProvider>");
  return v;
}
