"use client";

import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock, Lock } from "lucide-react";
import type { ModuleContent } from "@/types/module";
import type { ModuleStatus, ProgressState } from "@/types/progress";
import { bestScore, modulePercent } from "@/lib/quiz-engine";
import { ButtonLink } from "@/components/ui/Button";
import { Badge, ProgressBar } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

const STATUS: Record<ModuleStatus, { label: string; tone: "success" | "accent" | "neutral" | "warning" }> = {
  completed: { label: "Passed", tone: "success" },
  "in-progress": { label: "In progress", tone: "warning" },
  available: { label: "Available", tone: "accent" },
  locked: { label: "Locked", tone: "neutral" },
};

export function ModuleCard({
  module: m,
  status,
  state,
  index,
  isLast = false,
}: {
  module: ModuleContent;
  status: ModuleStatus;
  state: ProgressState;
  index: number;
  isLast?: boolean;
}) {
  const locked = status === "locked";
  const completed = status === "completed";
  const active = status === "in-progress" || status === "available";
  const best = bestScore(state, m.id);
  const attempts = state.modules[m.id]?.attempts.length ?? 0;
  const pct = modulePercent(state, m.id);

  const quizNote =
    completed
      ? `Best ${best}/10`
      : attempts > 0
        ? `Best ${best}/10 · retake needed`
        : state.modules[m.id]?.draft
          ? "Quiz in progress"
          : "10-question quiz";

  const cta =
    completed ? "Review" : status === "in-progress" ? "Continue" : "Start";

  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex gap-4 sm:gap-5"
      aria-label={`Module ${m.id}: ${m.title}, ${STATUS[status].label}`}
    >
      {/* Clean vertical stepping-stone rail */}
      <div className="hidden flex-col items-center sm:flex" aria-hidden>
        <div
          className={cn(
            "num z-10 mt-5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
            completed
              ? "border-success border-b-2 border-b-[#3C5C47] bg-success text-white"
              : active
                ? "border-accent border-b-2 border-b-accent-dark bg-accent-light text-accent-dark"
                : "border-line bg-surface text-muted",
          )}
        >
          {completed ? <CheckCircle2 className="h-4 w-4" strokeWidth={2} /> : String(m.id).padStart(2, "0")}
        </div>
        {!isLast && (
          <div className={cn("mt-1.5 w-0.5 flex-1 rounded-full", completed ? "bg-success/40" : "bg-line")} />
        )}
      </div>

      {/* Streamlined Module Row Card */}
      <div
        className={cn(
          "flex-1 rounded-card border bg-surface px-5 py-4 transition-colors duration-150 sm:px-6 sm:py-5",
          locked
            ? "border-line/80 bg-surface/60"
            : active
              ? "border-accent/35 shadow-card"
              : "border-line hover:border-accent/30",
        )}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="num text-xs text-muted sm:hidden">0{m.id}</span>
              <h3 className={cn("text-base font-semibold tracking-tight sm:text-lg", locked ? "text-ink/55" : "text-ink")}>
                {m.title}
              </h3>
              <Badge tone={STATUS[status].tone}>
                {completed && best !== null ? `Passed ${best}/10` : STATUS[status].label}
              </Badge>
            </div>

            <p className="mt-1 text-sm text-muted">{m.summary}</p>

            {locked ? (
              <p className="mt-2.5 text-xs text-muted">
                Pass Module {m.id - 1} with 8/10 to unlock.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                  {m.minutes} min
                </span>
                <span>{quizNote}</span>
                <div className="flex items-center gap-2">
                  <ProgressBar
                    value={pct}
                    label={`Module ${m.id} progress`}
                    tone={completed ? "success" : "accent"}
                    className="w-20"
                  />
                  <span className="num">{pct}%</span>
                </div>
              </div>
            )}
          </div>

          <div className="shrink-0">
            {locked ? (
              <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-canvas/70 px-3.5 text-xs font-medium text-muted">
                <Lock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden /> Locked
              </span>
            ) : (
              <ButtonLink
                href={`/modules/${m.id}`}
                variant={completed ? "secondary" : "primary"}
                size="sm"
              >
                {cta} <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </motion.li>
  );
}
