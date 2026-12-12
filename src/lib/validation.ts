import { QUESTIONS, getQuestions } from "@/data/questions";
import { MODULES, QUESTIONS_PER_MODULE } from "@/data/modules";
import type { AnswerSheet, Question } from "@/types/quiz";

export interface ValidationIssue { moduleId?: number; message: string }

/** Content integrity check used by the test script (and usable at dev time). */
export function validateQuestionBank(questions: Question[] = QUESTIONS): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();

  for (const m of MODULES) {
    const qs = questions.filter((q) => q.moduleId === m.id);
    if (qs.length !== QUESTIONS_PER_MODULE) issues.push({ moduleId: m.id, message: `Expected ${QUESTIONS_PER_MODULE} questions, found ${qs.length}` });
    const kinds = { concept: 0, formula: 0, application: 0, analytical: 0 };
    qs.forEach((q) => kinds[q.kind]++);
    if (kinds.concept !== 3 || kinds.formula !== 3 || kinds.application !== 2 || kinds.analytical !== 2)
      issues.push({ moduleId: m.id, message: `Bad kind distribution ${JSON.stringify(kinds)}` });
  }
  for (const q of questions) {
    if (seenIds.has(q.id)) issues.push({ moduleId: q.moduleId, message: `Duplicate id ${q.id}` });
    seenIds.add(q.id);
    if (seenPrompts.has(q.prompt)) issues.push({ moduleId: q.moduleId, message: `Duplicate prompt ${q.id}` });
    seenPrompts.add(q.prompt);
    if (q.options.length !== 4) issues.push({ moduleId: q.moduleId, message: `${q.id}: needs 4 options` });
    if (new Set(q.options).size !== 4) issues.push({ moduleId: q.moduleId, message: `${q.id}: duplicate options` });
    if (![0, 1, 2, 3].includes(q.correct)) issues.push({ moduleId: q.moduleId, message: `${q.id}: invalid correct index` });
    if (!q.explanation.trim()) issues.push({ moduleId: q.moduleId, message: `${q.id}: missing explanation` });
  }
  return issues;
}

/** Sanitises a stored answer sheet so corrupted data can never crash the UI. */
export function normaliseAnswers(raw: unknown, moduleId: number): AnswerSheet {
  const n = getQuestions(moduleId).length;
  const arr = Array.isArray(raw) ? raw : [];
  return Array.from({ length: n }, (_, i) => {
    const v = arr[i];
    return typeof v === "number" && v >= 0 && v <= 3 ? v : null;
  });
}

export function parseModuleId(raw: string | string[] | undefined): number | null {
  const s = Array.isArray(raw) ? raw[0] : raw;
  if (!s || !/^\d+$/.test(s)) return null;
  const id = Number(s);
  return MODULES.some((m) => m.id === id) ? id : null;
}
