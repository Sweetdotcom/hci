import { PASS_MARK } from "@/data/modules";
import type { AnswerSheet, Question, ScoreSummary } from "@/types/quiz";

/** Pure scoring: 1 point per correct answer; unanswered counts as incorrect. */
export function scoreAnswers(questions: Question[], answers: AnswerSheet): ScoreSummary {
  const results = questions.map((q, i) => {
    const selected = answers[i] ?? null;
    return { questionId: q.id, selected, correct: q.correct as number, isCorrect: selected === q.correct };
  });
  const correctCount = results.filter((r) => r.isCorrect).length;
  const total = questions.length;

  const missed = new Map<string, number>();
  questions.forEach((q, i) => {
    if (!results[i].isCorrect) missed.set(q.topic, (missed.get(q.topic) ?? 0) + 1);
  });
  const weakTopics = [...missed.entries()]
    .map(([topic, count]) => ({ topic, missed: count }))
    .sort((a, b) => b.missed - a.missed || a.topic.localeCompare(b.topic));

  return {
    score: correctCount,
    total,
    percentage: total === 0 ? 0 : Math.round((correctCount / total) * 100),
    passed: correctCount >= PASS_MARK,
    correctCount,
    incorrectCount: total - correctCount,
    results,
    weakTopics,
  };
}

export function isPassingScore(score: number): boolean {
  return score >= PASS_MARK;
}

export const optionLetter = (i: number) => String.fromCharCode(65 + i);
