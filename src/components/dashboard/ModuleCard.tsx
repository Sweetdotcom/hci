"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock, Lock } from "lucide-react";
import type { ModuleContent } from "@/types/module";
import type { ModuleStatus, ProgressState } from "@/types/progress";
import { bestScore, hasPassed, modulePercent } from "@/lib/quiz-engine";
import { ButtonLink } from "@/components/ui/Button";
import { Badge, ProgressBar } from "@/components/ui/primitives";
import { ModuleIcon } from "@/components/ui/ModuleIcon";
import { cn } from "@/lib/cn";

const STATUS: Record<ModuleStatus, { label: string; tone: "success" | "accent" | "neutral" | "warning" }> = {
  completed: { label: "Completed", tone: "success" },
  "in-progress": { label: "In progress", tone: "warning" },
  available: { label: "Available", tone: "accent" },
  locked: { label: "Locked", tone: "neutral" },
};

export function ModuleCard({
  module: m, status, state, index,
}: { module: ModuleContent; status: ModuleStatus; state: ProgressState; index: number }) {
  const locked = status === "locked";
  const best = bestScore(state, m.id);
  const attempts = state.modules[m.id]?.attempts.length ?? 0;
  const prevPassedNotReviewed = locked && m.id > 1 && hasPassed(state, m.id - 1);

  const quizStatus =
    status === "completed" ? `Passed · best ${best}/10`
    : attempts > 0 ? `Not passed · best ${best}/10`
    : state.modules[m.id]?.draft ? "Assessment in progress"
    : "Not attempted";

  const cta =
    status === "completed" ? "Review module"
    : status === "in-progress" ? "Continue"
    : "Start module";

  return (
    <motion.li
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={locked ? undefined : { y: -2 }}
      className={cn(
        "rounded-card border bg-surface p-5 shadow-card transition-shadow duration-200 sm:p-6",
        locked ? "border-line bg-surface/60" : "border-line hover:shadow-lift",
      )}
      aria-label={`Module ${m.id}: ${m.title}, ${STATUS[status].label}`}
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <div className="flex items-start gap-4 md:flex-1">
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
              locked ? "bg-black/[0.04] text-muted" : status === "completed" ? "bg-success-light text-success" : "bg-accent-light text-accent",
            )}
          >
            {locked ? <Lock className="h-5 w-5" aria-hidden /> : status === "completed" ? <CheckCircle2 className="h-5 w-5" aria-hidden /> : <ModuleIcon name={m.icon} className="h-5 w-5" />}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="num text-xs text-muted">MODULE {String(m.id).padStart(2, "0")}</span>
              <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge>
            </div>
            <h3 className={cn("mt-1 text-lg font-semibold tracking-tight", locked && "text-ink/60")}>{m.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{m.summary}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" aria-hidden />{m.minutes} min</span>
              <span>Quiz: {quizStatus}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:w-56 md:shrink-0">
          <div>
            <div className="mb-1.5 flex justify-between text-xs text-muted">
              <span>Progress</span>
              <span className="num">{modulePercent(state, m.id)}%</span>
            </div>
            <ProgressBar value={modulePercent(state, m.id)} label={`Module ${m.id} progress`} tone={status === "completed" ? "success" : "accent"} />
          </div>
          {locked ? (
            <div>
              <button type="button" disabled aria-disabled="true" className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-line bg-black/[0.03] px-5 text-sm font-medium text-muted">
                <Lock className="h-4 w-4" aria-hidden /> Locked
              </button>
              <p className="mt-2 text-xs leading-snug text-muted">
                {prevPassedNotReviewed ? (
                  <>Review your <Link href={`/results/${m.id - 1}`} className="underline underline-offset-2 hover:text-ink">Module {m.id - 1} results</Link> to unlock.</>
                ) : (
                  <>Pass Module {m.id - 1} with 8/10 to unlock.</>
                )}
              </p>
            </div>
          ) : (
            <ButtonLink href={`/modules/${m.id}`} variant={status === "completed" ? "secondary" : "primary"} className="w-full">
              {cta} <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          )}
        </div>
      </div>
    </motion.li>
  );
}
