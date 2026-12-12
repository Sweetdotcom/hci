"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getQuestions } from "@/data/questions";
import type { AnswerSheet } from "@/types/quiz";
import { useProgress } from "./useProgress";

/** Quiz UI state: answers, navigation and draft persistence. Scoring lives in lib/. */
export function useQuiz(moduleId: number) {
  const { state, ready, saveDraft, submitAssessment } = useProgress();
  const questions = useMemo(() => getQuestions(moduleId), [moduleId]);
  const blank = useMemo<AnswerSheet>(() => questions.map(() => null), [questions]);

  const [answers, setAnswers] = useState<AnswerSheet>(blank);
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [direction, setDirection] = useState(1);
  const hydrated = useRef(false);
  const [restored, setRestored] = useState(false);

  // Restore an unfinished attempt after refresh.
  useEffect(() => {
    if (!ready || hydrated.current) return;
    hydrated.current = true;
    const draft = state.modules[moduleId]?.draft;
    if (draft) {
      setAnswers(draft.answers);
      setIndex(draft.index);
      setStarted(true);
    }
    setRestored(true);
  }, [ready, state, moduleId]);

  const persist = useCallback(
    (a: AnswerSheet, i: number) => saveDraft(moduleId, { answers: a, index: i }),
    [saveDraft, moduleId],
  );

  const start = useCallback(() => {
    setAnswers(blank);
    setIndex(0);
    setStarted(true);
    persist(blank, 0);
  }, [blank, persist]);

  const select = useCallback(
    (option: number) => {
      const next = answers.map((v, i) => (i === index ? option : v));
      setAnswers(next);
      persist(next, index);
    },
    [answers, index, persist],
  );

  const goTo = useCallback(
    (i: number) => {
      const clamped = Math.max(0, Math.min(questions.length - 1, i));
      setDirection(clamped >= index ? 1 : -1);
      setIndex(clamped);
      persist(answers, clamped);
    },
    [answers, index, persist, questions.length],
  );

  const unanswered = useMemo(
    () => answers.map((a, i) => (a === null ? i : -1)).filter((i) => i >= 0),
    [answers],
  );

  /** Grades and stores the attempt; returns the attempt index for routing to results. */
  const submit = useCallback(() => submitAssessment(moduleId, answers), [submitAssessment, moduleId, answers]);

  return {
    ready: ready && restored, questions, answers, index, started, direction,
    current: questions[index], unanswered,
    answeredCount: answers.length - unanswered.length,
    start, select, goTo, submit,
  };
}
