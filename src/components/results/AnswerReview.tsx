"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, CircleSlash, Eye, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Question, AnswerSheet } from "@/types/quiz";
import { optionLetter } from "@/lib/scoring";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";

interface Props {
  questions: Question[];
  answers: AnswerSheet;
  /** Already reviewed earlier (persisted). */
  alreadyViewed: boolean;
  /** Fired once every question has been seen. */
  onAllViewed: () => void;
}

export function AnswerReview({ questions, answers, alreadyViewed, onAllViewed }: Props) {
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set([0]));
  const [viewed, setViewed] = useState<Set<number>>(() => new Set([0]));

  const total = questions.length;
  const allExpanded = expanded.size >= total;

  useEffect(() => {
    if (viewed.size >= total) onAllViewed();
  }, [viewed, total, onAllViewed]);

  const statuses = useMemo(
    () => questions.map((q, i) => answers[i] === q.correct),
    [questions, answers],
  );

  const toggleRow = (i: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
    setViewed((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  };

  const openAndFocus = (i: number) => {
    setExpanded((prev) => new Set(prev).add(i));
    setViewed((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
    const el = document.getElementById(`review-q-${i}`);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const toggleAll = () => {
    if (allExpanded) {
      setExpanded(new Set());
    } else {
      const all = new Set(questions.map((_, i) => i));
      setExpanded(all);
      setViewed(all);
    }
  };

  return (
    <section aria-labelledby="review-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="review-title" className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            Answer review
          </h2>
          <p className="mt-1 text-sm text-muted">
            Select any question below to inspect your choice and the explanation.
          </p>
        </div>
        <Button type="button" size="sm" variant="secondary" onClick={toggleAll}>
          <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
          {allExpanded ? "Collapse all" : "Expand all questions"}
        </Button>
      </div>

      {/* Compact status jump strip */}
      <ol className="mt-4 flex flex-wrap gap-1.5" aria-label="Jump to question review">
        {questions.map((q, i) => {
          const ok = statuses[i];
          const isOpen = expanded.has(i);
          return (
            <li key={q.id}>
              <button
                type="button"
                onClick={() => openAndFocus(i)}
                aria-label={`Question ${i + 1}: ${ok ? "correct" : "incorrect"}`}
                className={cn(
                  "num flex h-8 w-8 items-center justify-center rounded border text-xs font-medium transition-colors",
                  ok
                    ? "border-success/30 bg-success-light text-success"
                    : "border-danger/30 bg-danger-light text-[#9d4f4a]",
                  isOpen && "ring-1 ring-ink/60 ring-offset-1 ring-offset-canvas",
                )}
              >
                {i + 1}
              </button>
            </li>
          );
        })}
      </ol>

      {/* Clean Gradebook expandable review rows */}
      <div className="mt-6 divide-y divide-line border-y border-line">
        {questions.map((q, i) => {
          const selected = answers[i] ?? null;
          const isCorrect = selected === q.correct;
          const unanswered = selected === null;
          const isOpen = expanded.has(i);
          return (
            <div key={q.id} id={`review-q-${i}`} className="scroll-mt-24">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleRow(i)}
                className="flex w-full items-start justify-between gap-4 py-4 text-left transition-colors hover:bg-black/[0.015]"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                      isCorrect ? "bg-success-light text-success" : "bg-danger-light text-[#9d4f4a]",
                    )}
                    aria-hidden
                  >
                    {isCorrect ? (
                      <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    ) : unanswered ? (
                      <CircleSlash className="h-3.5 w-3.5" strokeWidth={1.75} />
                    ) : (
                      <X className="h-3.5 w-3.5" strokeWidth={2} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <span className="num text-xs text-muted">
                      Q{String(i + 1).padStart(2, "0")} · {isCorrect ? "Correct" : unanswered ? "Unanswered" : "Incorrect"}
                    </span>
                    <p className="mt-0.5 text-[15px] font-medium leading-snug text-ink">{q.prompt}</p>
                  </div>
                </div>
                <ChevronDown
                  className={cn(
                    "mt-1 h-4 w-4 shrink-0 text-muted transition-transform duration-200",
                    isOpen && "rotate-180 text-ink",
                  )}
                  strokeWidth={1.75}
                  aria-hidden
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pb-5 pl-8">
                      <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface" aria-label="Answer choices">
                        {q.options.map((opt, oi) => {
                          const right = oi === q.correct;
                          const wrongPick = oi === selected && !right;
                          return (
                            <li
                              key={oi}
                              className={cn(
                                "flex items-start gap-3 px-3.5 py-2.5 text-sm",
                                right
                                  ? "bg-success-light/75"
                                  : wrongPick
                                    ? "bg-danger-light/75"
                                    : "text-muted",
                              )}
                            >
                              <span className="num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-line bg-surface text-[11px] text-ink">
                                {optionLetter(oi)}
                              </span>
                              <span className={cn("flex-1", (right || wrongPick) && "text-ink font-medium")}>{opt}</span>
                              {right && <span className="shrink-0 text-xs font-medium text-success">Correct</span>}
                              {wrongPick && <span className="shrink-0 text-xs font-medium text-[#9d4f4a]">Your choice</span>}
                              {right && selected === oi && <span className="sr-only"> (your choice)</span>}
                            </li>
                          );
                        })}
                      </ul>

                      <div className="mt-3.5 border-l-2 border-accent/50 pl-3.5">
                        <p className="text-xs font-medium text-muted">Explanation</p>
                        <p className="mt-1 text-sm leading-relaxed text-ink/85">{q.explanation}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
