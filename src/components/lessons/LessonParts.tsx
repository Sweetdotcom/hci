"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import type { Definition, Formula, WorkedExample } from "@/types/module";
import type { KnowledgeCheck } from "@/types/quiz";
import { cn } from "@/lib/cn";
import { optionLetter } from "@/lib/scoring";

export const LESSON_STEPS = [
  "Introduction",
  "Concepts & Lab",
  "Examples",
  "Check",
  "Assessment",
] as const;

/** Coursera-style structured step tabs with crisp underline indicator. */
export function Stepper({
  current,
  reached,
  onSelect,
}: {
  current: number;
  reached: number;
  onSelect: (i: number) => void;
}) {
  return (
    <nav aria-label="Lesson steps" className="-mb-px flex items-center gap-1 overflow-x-auto sm:gap-6">
      {LESSON_STEPS.map((label, i) => {
        const enabled = i <= reached;
        const done = i < reached;
        const active = i === current;
        return (
          <button
            key={label}
            type="button"
            disabled={!enabled}
            onClick={() => onSelect(i)}
            aria-current={active ? "step" : undefined}
            className={cn(
              "group relative flex shrink-0 items-center gap-2 border-b-2 px-2 py-2.5 text-sm transition-colors duration-150 disabled:cursor-not-allowed sm:px-0.5",
              active
                ? "border-accent font-medium text-ink"
                : enabled
                  ? "border-transparent text-muted hover:border-line hover:text-ink"
                  : "border-transparent text-muted/45",
            )}
          >
            <span
              className={cn(
                "num text-xs",
                active ? "text-accent-dark" : done ? "text-success" : "text-muted/60",
              )}
            >
              {done && !active ? (
                <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
              ) : (
                `${i + 1}.`
              )}
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function SectionTitle({ eyebrow, children }: { eyebrow?: string; children: ReactNode }) {
  return (
    <div className="mb-4">
      {eyebrow && <p className="num mb-1 text-xs text-muted">{eyebrow}</p>}
      <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-[1.375rem]">{children}</h2>
    </div>
  );
}

interface VarMeta {
  label: string;
  meaning: string;
  unit: string;
  note: string;
}

const FORMULA_VARS: Record<string, VarMeta> = {
  Speed: {
    label: "Speed",
    meaning: "How fast an object covers distance (scalar)",
    unit: "m/s",
    note: "A speedometer reads instantaneous speed—never negative.",
  },
  Distance: {
    label: "Distance",
    meaning: "Total length of the path actually travelled (scalar)",
    unit: "m",
    note: "An odometer accumulates distance even on a round trip.",
  },
  Time: {
    label: "Time",
    meaning: "Duration over which the motion happens (scalar)",
    unit: "s",
    note: "Measured from start to finish of the interval.",
  },
  Velocity: {
    label: "Velocity",
    meaning: "Rate of change of position, including direction (vector)",
    unit: "m/s (dir)",
    note: "60 km/h north is a different velocity from 60 km/h south.",
  },
  Displacement: {
    label: "Displacement",
    meaning: "Straight-line change in position from start to end (vector)",
    unit: "m (dir)",
    note: "Walking around a block and back home gives 0 m displacement.",
  },
  "Final Position": {
    label: "Final Position (xf)",
    meaning: "Where the object ends up relative to the origin",
    unit: "m",
    note: "Can be positive or negative depending on side of origin.",
  },
  "Initial Position": {
    label: "Initial Position (xi)",
    meaning: "Where the object starts relative to the origin",
    unit: "m",
    note: "Often set to 0 m to simplify calculations.",
  },
  "Gravitational Acceleration": {
    label: "Gravitational Acceleration (g)",
    meaning: "Free-fall acceleration caused by a planet's gravity",
    unit: "m/s²",
    note: "About 9.8 m/s² on Earth and 1.62 m/s² on the Moon.",
  },
  Weight: {
    label: "Weight (W)",
    meaning: "Gravitational force pulling on an object's mass",
    unit: "N",
    note: "Changes with location even though mass stays constant.",
  },
  Mass: {
    label: "Mass (m)",
    meaning: "Amount of matter and resistance to acceleration (inertia)",
    unit: "kg",
    note: "A 60 kg astronaut still has a mass of 60 kg on the Moon.",
  },
  vf: {
    label: "Final Velocity (vf)",
    meaning: "Velocity at the end of the time interval",
    unit: "m/s",
    note: "Equals 0 m/s when a braking vehicle comes to rest.",
  },
  vi: {
    label: "Initial Velocity (vi)",
    meaning: "Velocity at the start of the time interval",
    unit: "m/s",
    note: "Equals 0 m/s when an object starts from rest.",
  },
  a: {
    label: "Acceleration (a)",
    meaning: "Rate at which velocity changes per second",
    unit: "m/s²",
    note: "Negative when slowing down in the positive direction.",
  },
  t: {
    label: "Time (t)",
    meaning: "Elapsed time interval for the velocity change",
    unit: "s",
    note: "Longer braking time reduces the required deceleration.",
  },
  F: {
    label: "Net Force (F)",
    meaning: "Combined unbalanced push or pull acting on the object",
    unit: "N",
    note: "1 N accelerates a 1 kg mass at 1 m/s².",
  },
  m: {
    label: "Mass (m)",
    meaning: "Measure of an object's inertia",
    unit: "kg",
    note: "Doubling the mass under the same force halves acceleration.",
  },
  W: {
    label: "Weight (W)",
    meaning: "Downward gravitational force on a mass",
    unit: "N",
    note: "A 10 kg object weighs about 98 N on Earth.",
  },
  g: {
    label: "Gravity (g)",
    meaning: "Gravitational acceleration near a surface",
    unit: "m/s²",
    note: "Near Earth, every second of free fall adds ~9.8 m/s.",
  },
  v: {
    label: "Speed (v)",
    meaning: "Downward speed after falling from rest for time t",
    unit: "m/s",
    note: "After 2 s of free fall on Earth, v ≈ 19.6 m/s.",
  },
  d: {
    label: "Distance Fallen (d)",
    meaning: "Vertical distance dropped from rest in time t",
    unit: "m",
    note: "Grows with t²: doubling fall time quadruples distance.",
  },
};

function tokenizeFormula(expr: string): { text: string; key?: string }[] {
  const expanded = expr
    .replace(/\bma\b/g, "m·a")
    .replace(/\bmg\b/g, "m·g")
    .replace(/\bgt\b/g, "g·t")
    .replace(/gt²/g, "g·t²");

  const tokens: { text: string; key?: string }[] = [];
  let last = 0;
  const re = new RegExp(
    "(Gravitational Acceleration|Final Position|Initial Position|Displacement|Velocity|Distance|Speed|Weight|Mass|vf|vi|\\b[aFmgvdtW]\\b)",
    "g",
  );
  let match: RegExpExecArray | null;
  while ((match = re.exec(expanded)) !== null) {
    if (match.index > last) {
      tokens.push({ text: expanded.slice(last, match.index) });
    }
    const word = match[0];
    tokens.push({ text: word, key: FORMULA_VARS[word] ? word : undefined });
    last = re.lastIndex;
  }
  if (last < expanded.length) {
    tokens.push({ text: expanded.slice(last) });
  }
  return tokens;
}

/** Interactive equation block: hover or click any variable to inspect its unit and meaning. */
export function FormulaCard({ formula }: { formula: Formula }) {
  const tokens = tokenizeFormula(formula.expression);
  const interactiveKeys = tokens.filter((t) => t.key).map((t) => t.key!);
  const [pinned, setPinned] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const activeKey = hovered ?? pinned;
  const activeVar = activeKey ? FORMULA_VARS[activeKey] : null;

  return (
    <div className="border-l-2 border-accent/60 bg-surface px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs font-medium text-ink">{formula.name}</p>
        {interactiveKeys.length > 0 && (
          <p className="text-[11px] text-muted">Hover or select a symbol</p>
        )}
      </div>

      <div
        className="mt-2 flex flex-wrap items-center gap-y-1.5 overflow-x-auto rounded-md bg-accent-light/55 px-3.5 py-2.5 font-mono text-[15px] text-accent-dark sm:text-base"
        aria-label={`Formula: ${formula.expression}`}
      >
        {tokens.map((tok, idx) =>
          tok.key ? (
            <button
              key={`${tok.text}-${idx}`}
              type="button"
              aria-pressed={pinned === tok.key}
              onMouseEnter={() => setHovered(tok.key!)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(tok.key!)}
              onBlur={() => setHovered(null)}
              onClick={() => setPinned((p) => (p === tok.key ? null : tok.key!))}
              className={cn(
                "mx-0.5 rounded px-1.5 py-0.5 font-mono transition-colors duration-150",
                activeKey === tok.key
                  ? "bg-accent text-white"
                  : "bg-surface/85 text-accent-dark underline decoration-accent/40 decoration-dotted underline-offset-4 hover:bg-surface",
              )}
            >
              {tok.text}
            </button>
          ) : (
            <span key={`op-${idx}`} className="whitespace-pre">
              {tok.text}
            </span>
          ),
        )}
      </div>

      <AnimatePresence mode="wait">
        {activeVar ? (
          <motion.div
            key={activeKey}
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.14 }}
            className="mt-3 border-t border-line pt-2.5 text-sm"
            role="status"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-medium text-ink">{activeVar.label}</span>
              <span className="num text-xs text-accent-dark">SI unit: {activeVar.unit}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-ink/80">{activeVar.meaning}</p>
            <p className="mt-0.5 text-xs text-muted">{activeVar.note}</p>
          </motion.div>
        ) : (
          <motion.ul
            key="default-vars"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted"
          >
            {formula.variables.map((v) => (
              <li key={v} className="num">{v}</li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Quiet editorial margin note (annotated notebook rule). */
export function Callout({ children }: { children: ReactNode }) {
  return (
    <blockquote className="border-l-2 border-accent pl-4 py-1 text-[15px] font-medium leading-relaxed text-ink">
      {children}
    </blockquote>
  );
}

/** Annotated physics notebook glossary: crisp hairline rows, zero outer card box. */
export function Glossary({ items }: { items: Definition[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const base = useId();
  return (
    <dl className="divide-y divide-line border-y border-line">
      {items.map((d, i) => {
        const open = openIdx === i;
        return (
          <div key={d.term}>
            <dt>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${base}-${i}`}
                onClick={() => setOpenIdx(open ? null : i)}
                className="flex w-full items-center justify-between gap-4 py-3.5 text-left text-[15px] font-medium text-ink transition-colors hover:text-accent-dark"
              >
                <span>{d.term}</span>
                <ChevronDown
                  className={cn("h-4 w-4 shrink-0 text-muted transition-transform duration-200", open && "rotate-180 text-accent")}
                  strokeWidth={1.75}
                  aria-hidden
                />
              </button>
            </dt>
            <AnimatePresence initial={false}>
              {open && (
                <motion.dd
                  id={`${base}-${i}`}
                  role="region"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="mb-4 border-l-2 border-accent/40 pl-3.5 text-sm leading-7 text-muted">
                    {d.meaning}
                  </p>
                </motion.dd>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </dl>
  );
}

/** Worked example styled like an annotated physics notebook entry. */
export function WorkedExampleCard({ ex, index }: { ex: WorkedExample; index: number }) {
  const [show, setShow] = useState(false);
  const id = useId();
  return (
    <article className="border-l-2 border-line pl-5 py-1 transition-colors duration-150 hover:border-accent/60 sm:pl-6">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-xs text-muted">
        <span className="num font-medium text-accent-dark">Example {index + 1}</span>
        <span aria-hidden>·</span>
        <span>{ex.context}</span>
      </div>
      <h3 className="mt-1 font-serif text-lg font-medium tracking-[-0.01em] text-ink sm:text-xl">{ex.title}</h3>
      <p className="mt-2 text-[15px] leading-7 text-ink/85">{ex.problem}</p>
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-expanded={show}
        aria-controls={id}
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent-dark"
      >
        <ChevronRight
          className={cn("h-4 w-4 transition-transform duration-200", show && "rotate-90")}
          strokeWidth={1.75}
          aria-hidden
        />
        {show ? "Hide step-by-step solution" : "Show step-by-step solution"}
      </button>
      <AnimatePresence initial={false}>
        {show && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-3 rounded-md border border-line bg-surface px-4 py-3.5">
              <ol className="space-y-1.5 text-sm text-ink/85">
                {ex.steps.map((s, si) => (
                  <li key={s} className="flex gap-3 font-mono text-[13px] leading-6">
                    <span className="num select-none text-muted">{si + 1}.</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 border-t border-line pt-2.5 text-sm font-medium text-success">
                Answer: <span className="num">{ex.answer}</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

/** Ungraded practice check with an in-place bottom feedback tray. */
export function KnowledgeCheckCard({
  check,
  index,
  value,
  retried = false,
  onChange,
  onRetry,
}: {
  check: KnowledgeCheck;
  index: number;
  value: number | null;
  retried?: boolean;
  onChange: (v: number) => void;
  onRetry?: () => void;
}) {
  const answered = value !== null;
  const isCorrect = answered && value === check.correct;
  const isWrong = answered && value !== check.correct;
  const group = useId();

  return (
    <div className="py-6 first:pt-0">
      <div className="flex items-center justify-between gap-2">
        <p className="num text-xs text-muted">Practice {index + 1}</p>
        {isCorrect && (
          <span
            className={cn(
              "num rounded-full px-2 py-0.5 text-[11px] font-medium",
              retried ? "bg-warning-light text-[#7a5a22]" : "bg-success-light text-success",
            )}
          >
            {retried ? "Solved on retry" : "First-try mastery"}
          </span>
        )}
      </div>
      <p id={group} className="mt-2 font-serif text-lg font-medium leading-snug text-ink sm:text-[1.25rem]">
        {check.prompt}
      </p>

      <div className="mt-4 overflow-hidden rounded-lg border border-line bg-surface">
        <div role="radiogroup" aria-labelledby={group} className="divide-y divide-line">
          {check.options.map((opt, i) => {
            const isSel = value === i;
            const showRight = isCorrect && i === check.correct;
            const showWrong = isWrong && isSel;
            return (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={isSel}
                disabled={isCorrect}
                onClick={() => onChange(i)}
                className={cn(
                  "flex w-full items-center gap-3.5 px-4 py-3.5 text-left text-sm transition-colors duration-150 disabled:cursor-default",
                  showRight
                    ? "bg-success-light/65 text-ink"
                    : showWrong
                      ? "bg-danger-light/65 text-ink"
                      : isSel
                        ? "bg-accent-light/70 text-ink"
                        : "hover:bg-canvas/70",
                )}
              >
                <span
                  className={cn(
                    "num flex h-7 w-7 shrink-0 items-center justify-center rounded border text-xs font-medium transition-colors",
                    showRight
                      ? "border-success bg-success text-white"
                      : showWrong
                        ? "border-danger bg-danger text-white"
                        : isSel
                          ? "border-accent bg-accent text-white"
                          : "border-line border-b-2 bg-canvas text-muted",
                  )}
                >
                  {showRight ? <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden /> : optionLetter(i)}
                </span>
                <span className="flex-1 text-ink">{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Transformative in-place bottom feedback tray */}
        <AnimatePresence mode="wait" initial={false}>
          {isCorrect ? (
            <motion.div
              key="correct"
              role="status"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex items-start gap-3 border-t border-success/35 bg-success-light/85 px-4 py-3.5"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success text-white">
                <Check className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="num text-[11px] font-semibold uppercase tracking-[0.12em] text-success">Correct</p>
                <p className="mt-0.5 text-sm leading-relaxed text-ink/90">{check.explanation}</p>
              </div>
            </motion.div>
          ) : isWrong ? (
            <motion.div
              key="wrong"
              role="status"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex flex-wrap items-center justify-between gap-3 border-t border-danger/35 bg-danger-light/90 px-4 py-3.5"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-danger text-white">
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="num text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9d4f4a]">
                    Try once more
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink/90">
                    Not quite—check the units and direction, or revisit the formula above and try another option.
                  </p>
                </div>
              </div>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="shrink-0 rounded-lg border-b-2 border-[#384B3F] bg-accent px-3.5 py-1.5 text-xs font-medium text-white transition-all hover:bg-accent-dark active:translate-y-[1px] active:border-b-0"
                >
                  Try again
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="border-t border-line bg-canvas/55 px-4 py-2.5 text-xs text-muted"
            >
              Select an option above for instant feedback.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
