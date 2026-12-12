"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CircleSlash, List, Rows3, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Question, AnswerSheet } from "@/types/quiz";
import { optionLetter } from "@/lib/scoring";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/primitives";

interface Props {
  questions: Question[];
  answers: AnswerSheet;
  /** Already reviewed earlier (persisted). */
  alreadyViewed: boolean;
  /** Fired once every question has been seen. */
  onAllViewed: () => void;
}

function QuestionReview({ q, index, selected }: { q: Question; index: number; selected: number | null }) {
  const isCorrect = selected === q.correct;
  const unanswered = selected === null;
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="num text-xs text-muted">QUESTION {String(index + 1).padStart(2, "0")}</p>
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", isCorrect ? "bg-success-light text-success" : "bg-danger-light text-[#9d4f4a]")}>
          {isCorrect ? <Check className="h-3.5 w-3.5" aria-hidden /> : unanswered ? <CircleSlash className="h-3.5 w-3.5" aria-hidden /> : <X className="h-3.5 w-3.5" aria-hidden />}
          {isCorrect ? "Correct" : unanswered ? "Unanswered" : "Incorrect"}
        </span>
      </div>
      <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight">{q.prompt}</h3>

      <ul className="mt-4 grid gap-2" aria-label="Answer choices">
        {q.options.map((opt, i) => {
          const right = i === q.correct;
          const wrongPick = i === selected && !right;
          return (
            <li
              key={i}
              className={cn(
                "flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-sm",
                right ? "border-success/40 bg-success-light" : wrongPick ? "border-danger/40 bg-danger-light" : "border-line bg-surface text-muted",
              )}
            >
              <span className="num mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded border border-current/20 text-[11px]">{optionLetter(i)}</span>
              <span className="flex-1 text-ink">{opt}</span>
              {right && <span className="shrink-0 text-xs font-medium text-success">Correct answer</span>}
              {wrongPick && <span className="shrink-0 text-xs font-medium text-[#9d4f4a]">Your answer</span>}
              {right && selected === i && <span className="sr-only"> (your answer)</span>}
            </li>
          );
        })}
      </ul>

      <dl className="mt-5 grid gap-x-6 gap-y-2 border-t border-line pt-4 text-sm sm:grid-cols-[8rem_1fr]">
        <dt className="text-muted">Your Answer</dt>
        <dd className={cn("font-medium", isCorrect ? "text-success" : "text-[#9d4f4a]")}>
          {unanswered ? "No answer selected" : `${optionLetter(selected!)}. ${q.options[selected!]}`}
        </dd>
        <dt className="text-muted">Correct Answer</dt>
        <dd className="font-medium text-success">{optionLetter(q.correct)}. {q.options[q.correct]}</dd>
        <dt className="text-muted">Status</dt>
        <dd className="font-medium">{isCorrect ? "Correct" : "Incorrect"}</dd>
      </dl>
      <div className="mt-4 rounded-lg bg-canvas px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Explanation</p>
        <p className="mt-1 text-sm leading-relaxed text-ink/85">{q.explanation}</p>
      </div>
    </Card>
  );
}

export function AnswerReview({ questions, answers, alreadyViewed, onAllViewed }: Props) {
  const [mode, setMode] = useState<"single" | "all">("single");
  const [index, setIndex] = useState(0);
  const [viewed, setViewed] = useState<Set<number>>(() => new Set([0]));

  const total = questions.length;
  const allViewed = alreadyViewed || viewed.size >= total;

  useEffect(() => {
    setViewed((prev) => {
      if (mode === "all") return new Set(questions.map((_, i) => i));
      if (prev.has(index)) return prev;
      return new Set(prev).add(index);
    });
  }, [index, mode, questions]);

  useEffect(() => { if (viewed.size >= total) onAllViewed(); }, [viewed, total, onAllViewed]);

  const statuses = useMemo(() => questions.map((q, i) => answers[i] === q.correct), [questions, answers]);

  return (
    <section aria-labelledby="review-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="review-title" className="text-2xl font-semibold tracking-tight">Answer review</h2>
          <p className="mt-1 text-sm text-muted">
            {allViewed ? "You’ve seen every question." : `Look through all ${total} questions (${viewed.size}/${total} viewed).`}
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-line bg-surface p-0.5" role="group" aria-label="Review layout">
          {([["single", "One at a time", Rows3], ["all", "All questions", List]] as const).map(([k, label, Icon]) => (
            <button
              key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)}
              className={cn("flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150", mode === k ? "bg-accent-light text-accent-dark" : "text-muted hover:text-ink")}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
            </button>
          ))}
        </div>
      </div>

      <ol className="mt-5 flex flex-wrap gap-1.5" aria-label="Question results">
        {questions.map((q, i) => (
          <li key={q.id}>
            <button
              type="button"
              onClick={() => { setMode("single"); setIndex(i); }}
              aria-label={`Question ${i + 1}: ${statuses[i] ? "correct" : "incorrect"}${i === index && mode === "single" ? ", showing" : ""}`}
              aria-current={mode === "single" && i === index ? "true" : undefined}
              className={cn(
                "num flex h-9 w-9 items-center justify-center rounded-md border text-xs font-medium transition-all duration-150",
                statuses[i] ? "border-success/30 bg-success-light text-success" : "border-danger/30 bg-danger-light text-[#9d4f4a]",
                mode === "single" && i === index && "ring-2 ring-ink/70 ring-offset-2 ring-offset-canvas",
              )}
            >
              {i + 1}
            </button>
          </li>
        ))}
      </ol>

      {mode === "single" ? (
        <>
          <div className="mt-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={index} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <QuestionReview q={questions[index]} index={index} selected={answers[index] ?? null} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-4 flex justify-between">
            <Button variant="secondary" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}><ArrowLeft className="h-4 w-4" aria-hidden /> Previous</Button>
            <Button variant="secondary" disabled={index === total - 1} onClick={() => setIndex((i) => i + 1)}>Next <ArrowRight className="h-4 w-4" aria-hidden /></Button>
          </div>
        </>
      ) : (
        <div className="mt-6 space-y-4">
          {questions.map((q, i) => <QuestionReview key={q.id} q={q} index={i} selected={answers[i] ?? null} />)}
        </div>
      )}
    </section>
  );
}
