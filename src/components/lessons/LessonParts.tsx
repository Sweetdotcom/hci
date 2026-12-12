"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Eye, EyeOff } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import type { Definition, Formula, WorkedExample } from "@/types/module";
import type { KnowledgeCheck } from "@/types/quiz";
import { cn } from "@/lib/cn";
import { optionLetter } from "@/lib/scoring";
import { Card, Eyebrow } from "@/components/ui/primitives";

export const LESSON_STEPS = ["Introduction", "Concepts", "Examples", "Knowledge Check", "Assessment"] as const;

export function Stepper({
  current, reached, onSelect,
}: { current: number; reached: number; onSelect: (i: number) => void }) {
  return (
    <nav aria-label="Lesson steps">
      <ol className="flex items-center gap-1 overflow-x-auto pb-1 sm:gap-2">
        {LESSON_STEPS.map((label, i) => {
          const enabled = i <= reached;
          const done = i < reached;
          const active = i === current;
          return (
            <li key={label} className="flex shrink-0 items-center gap-1 sm:flex-1 sm:gap-2 last:flex-none">
              <button
                type="button" disabled={!enabled} onClick={() => onSelect(i)} aria-current={active ? "step" : undefined}
                className={cn(
                  "group flex items-center gap-2 rounded-md px-1.5 py-1.5 text-left text-sm transition-colors duration-150 disabled:cursor-not-allowed",
                  active ? "text-ink" : enabled ? "text-muted hover:text-ink" : "text-muted/60",
                )}
              >
                <span
                  className={cn(
                    "num flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs transition-colors duration-200",
                    active ? "border-accent bg-accent text-white" : done ? "border-accent/40 bg-accent-light text-accent-dark" : "border-line bg-surface",
                  )}
                >
                  {done && !active ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}
                </span>
                <span className={cn("hidden lg:inline", active && "font-medium")}>{label}</span>
                <span className={cn("sm:hidden", !active && "hidden", "font-medium")}>{label}</span>
              </button>
              {i < LESSON_STEPS.length - 1 && <span aria-hidden className={cn("hidden h-px flex-1 sm:block", done ? "bg-accent/40" : "bg-line")} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function SectionTitle({ eyebrow, children }: { eyebrow?: string; children: ReactNode }) {
  return (
    <div className="mb-4">
      {eyebrow && <Eyebrow className="mb-1.5">{eyebrow}</Eyebrow>}
      <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{children}</h2>
    </div>
  );
}

export function FormulaCard({ formula }: { formula: Formula }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-medium text-muted">{formula.name}</p>
      <p className="formula mt-2 overflow-x-auto whitespace-nowrap text-base sm:text-lg" aria-label={`Formula: ${formula.expression}`}>
        {formula.expression}
      </p>
      <ul className="mt-3 space-y-0.5 text-sm text-muted">
        {formula.variables.map((v) => <li key={v}>{v}</li>)}
      </ul>
    </Card>
  );
}

export function Callout({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border-l-2 border-accent bg-accent-light/70 px-4 py-3 text-sm font-medium leading-relaxed text-accent-dark">
      {children}
    </p>
  );
}

/** Collapsible definitions list (used where collapse genuinely helps scanning). */
export function Glossary({ items }: { items: Definition[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const base = useId();
  return (
    <Card className="divide-y divide-line overflow-hidden">
      {items.map((d, i) => {
        const open = openIdx === i;
        return (
          <div key={d.term}>
            <h3>
              <button
                type="button" aria-expanded={open} aria-controls={`${base}-${i}`}
                onClick={() => setOpenIdx(open ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-[15px] font-medium transition-colors hover:bg-black/[0.02]"
              >
                {d.term}
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted transition-transform duration-200", open && "rotate-180")} aria-hidden />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  id={`${base}-${i}`} role="region"
                  initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden"
                >
                  <p className="px-5 pb-4 text-sm leading-relaxed text-muted">{d.meaning}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </Card>
  );
}

export function WorkedExampleCard({ ex, index }: { ex: WorkedExample; index: number }) {
  const [show, setShow] = useState(false);
  const id = useId();
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="num">EXAMPLE {index + 1}</span>
        <span aria-hidden>·</span>
        <span>{ex.context}</span>
      </div>
      <h3 className="mt-2 text-lg font-semibold tracking-tight">{ex.title}</h3>
      <p className="mt-2 text-[15px] leading-7">{ex.problem}</p>
      <button
        type="button" onClick={() => setShow((v) => !v)} aria-expanded={show} aria-controls={id}
        className="mt-4 inline-flex items-center gap-2 rounded-md text-sm font-medium text-accent hover:text-accent-dark"
      >
        {show ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
        {show ? "Hide solution" : "Show solution"}
      </button>
      <AnimatePresence initial={false}>
        {show && (
          <motion.div
            id={id} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden"
          >
            <ol className="mt-3 space-y-1.5 border-l border-line pl-4 text-sm text-ink/80">
              {ex.steps.map((s) => <li key={s} className="font-mono text-[13px]">{s}</li>)}
            </ol>
            <p className="mt-3 rounded-lg bg-success-light px-4 py-2.5 text-sm font-medium text-success">Answer: {ex.answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

/** Ungraded practice question with instant feedback. Explicitly separate from the scored assessment. */
export function KnowledgeCheckCard({
  check, index, value, onChange,
}: { check: KnowledgeCheck; index: number; value: number | null; onChange: (v: number) => void }) {
  const answered = value !== null;
  const group = useId();
  return (
    <Card className="p-5 sm:p-6">
      <p className="num text-xs text-muted">CHECK {index + 1}</p>
      <p id={group} className="mt-1.5 text-base font-medium leading-snug">{check.prompt}</p>
      <div role="radiogroup" aria-labelledby={group} className="mt-4 grid gap-2">
        {check.options.map((opt, i) => {
          const isSel = value === i;
          const isRight = answered && i === check.correct;
          const isWrong = answered && isSel && i !== check.correct;
          return (
            <button
              key={opt} type="button" role="radio" aria-checked={isSel}
              onClick={() => onChange(i)}
              className={cn(
                "flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors duration-150",
                isRight ? "border-success/50 bg-success-light" : isWrong ? "border-danger/50 bg-danger-light" : isSel ? "border-accent bg-accent-light" : "border-line bg-surface hover:border-accent/40 hover:bg-black/[0.015]",
              )}
            >
              <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-xs">{optionLetter(i)}</span>
              {opt}
            </button>
          );
        })}
      </div>
      <AnimatePresence initial={false}>
        {answered && (
          <motion.p
            role="status" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
            className={cn("mt-3 text-sm leading-relaxed", value === check.correct ? "text-success" : "text-[#9d4f4a]")}
          >
            <strong>{value === check.correct ? "Correct. " : "Not quite. "}</strong>
            {check.explanation}
          </motion.p>
        )}
      </AnimatePresence>
    </Card>
  );
}
