"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock, Lock } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/layout/Container";
import { ModuleCard } from "@/components/dashboard/ModuleCard";
import { Badge, LoadingState, ProgressBar } from "@/components/ui/primitives";
import { useProgress } from "@/hooks/useProgress";
import { MODULES, getModule } from "@/data/modules";
import { bestScore, courseStats, isCourseComplete, modulePercent, moduleStatus } from "@/lib/quiz-engine";
import { cn } from "@/lib/cn";

export default function DashboardPage() {
  const { state, ready, storageError } = useProgress();
  if (!ready) return <Container className="py-10"><LoadingState label="Loading your progress…" /></Container>;

  const stats = courseStats(state);
  const current = stats.current ? getModule(stats.current) : null;
  const done = isCourseComplete(state);
  const fresh = stats.attempts === 0 && MODULES.every((m) => (state.modules[m.id]?.lessonStep ?? 0) === 0);

  const currentMp = current ? state.modules[current.id] : null;
  const currentPct = current ? modulePercent(state, current.id) : 100;
  const currentStep = Math.min((currentMp?.lessonStep ?? 0) + 1, 5);
  const hasHighScore = MODULES.some((m) => (bestScore(state, m.id) ?? 0) >= 9);

  const milestones = [
    { title: "First module passed", unlocked: stats.completed >= 1 },
    { title: "90%+ score", unlocked: hasHighScore },
    { title: "Halfway (3/5)", unlocked: stats.completed >= 3 },
    { title: "Course complete", unlocked: done },
  ];

  return (
    <Container className="max-w-5xl py-10 sm:py-14">
      {storageError && (
        <p role="alert" className="mb-6 rounded-lg border border-warning/30 bg-warning-light px-4 py-3 text-sm text-[#7a5a22]">
          Your browser is blocking local storage, so progress can’t be saved between visits.
        </p>
      )}

      {/* Clean Page Header */}
      <header className="flex flex-col justify-between gap-6 border-b border-line pb-7 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-[-0.015em] text-ink sm:text-4xl">
            {done ? "Course complete." : fresh ? "Start learning." : "Welcome back."}
          </h1>
          <p className="mt-1.5 text-sm text-muted sm:text-base">
            {done
              ? "All five modules passed. Revisit any lesson or inspect your gradebook below."
              : fresh
                ? "Begin with Module 01: Speed and Velocity."
                : "Pick up right where you left off."}
          </p>
        </div>

        <div className="w-full max-w-xs space-y-2">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-muted">Course progress</span>
            <span className="num font-semibold text-ink">{stats.percent}%</span>
          </div>
          <ProgressBar value={stats.percent} label="Overall course progress" tone={done ? "success" : "accent"} />
        </div>
      </header>

      {/* Open Hairline KPI Summary Strip (zero nested cards) */}
      <dl className="grid grid-cols-2 gap-x-8 gap-y-5 border-b border-line py-6 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted">Modules passed</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">{stats.completed}/{stats.total}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Current unit</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">
            {current ? String(current.id).padStart(2, "0") : "Done"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Questions answered</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">
            {stats.questionsAnswered}/{stats.totalQuestions}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Average score</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">
            {stats.averagePercent === null ? "—" : `${stats.averagePercent}%`}
          </dd>
        </div>
      </dl>

      {/* Single Calm Focus Banner: Continue Learning / Course Complete */}
      <motion.section
        aria-label={done ? "Course completion" : "Continue learning"}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mt-8"
      >
        {done ? (
          <div className="flex flex-col items-start justify-between gap-5 rounded-card border border-success/30 bg-success-light/85 px-6 py-6 sm:flex-row sm:items-center">
            <div>
              <p className="num text-xs font-medium text-success">5/5 MODULES PASSED</p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-ink">All course assessments complete.</h2>
              <p className="mt-1 text-sm text-ink/75">Review your final transcript or revisit any physics lab.</p>
            </div>
            <ButtonLink href="/complete" size="md">
              View Certificate <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </ButtonLink>
          </div>
        ) : current ? (
          <div className="flex flex-col items-start justify-between gap-6 rounded-card border border-accent/25 bg-accent-light/70 px-6 py-6 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="num text-xs font-semibold text-accent-dark">
                  {fresh ? "UP NEXT" : "CONTINUE"} · MODULE {String(current.id).padStart(2, "0")}
                </span>
                <Badge tone="accent" className="bg-surface/90">
                  {currentMp?.lessonCompleted ? "Assessment ready" : `Step ${currentStep} of 5`}
                </Badge>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-medium tracking-[-0.01em] text-ink">
                {current.title}
              </h2>
              <p className="mt-1 max-w-xl text-sm text-ink/75">{current.summary}</p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                  {current.minutes} min
                </span>
                <span className="num">{currentPct}% complete</span>
              </div>
            </div>
            <div className="shrink-0">
              <ButtonLink
                href={currentMp?.lessonCompleted ? `/assessment/${current.id}` : `/modules/${current.id}`}
                size="lg"
              >
                {currentMp?.lessonCompleted
                  ? "Take Assessment"
                  : fresh
                    ? "Start Module 01"
                    : "Continue Lesson"}
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </ButtonLink>
            </div>
          </div>
        ) : null}
      </motion.section>

      {/* Clean Learning Path (01 → 05) */}
      <section id="modules" className="mt-12 scroll-mt-24" aria-labelledby="modules-title">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 id="modules-title" className="font-serif text-2xl font-medium tracking-[-0.01em] text-ink">
              Learning path
            </h2>
            <p className="mt-0.5 text-sm text-muted">Pass each assessment with 8/10 to unlock the next unit.</p>
          </div>
          <Link
            href="/progress"
            className="text-xs font-medium text-accent underline-offset-4 hover:text-accent-dark hover:underline"
          >
            View full gradebook →
          </Link>
        </div>

        <ol className="flex flex-col gap-3.5">
          {MODULES.map((m, i) => (
            <ModuleCard
              key={m.id}
              module={m}
              index={i}
              status={moduleStatus(state, m.id)}
              state={state}
              isLast={i === MODULES.length - 1}
            />
          ))}
        </ol>
      </section>

      {/* Quiet, Compact Milestones Row at the Bottom */}
      <section aria-labelledby="milestones-title" className="mt-12 border-t border-line pt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="milestones-title" className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Milestones
          </h2>
          <span className="num text-xs text-muted">
            {milestones.filter((m) => m.unlocked).length}/{milestones.length} earned
          </span>
        </div>
        <ul className="mt-3.5 flex flex-wrap gap-2">
          {milestones.map((ms) => (
            <li
              key={ms.title}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium",
                ms.unlocked
                  ? "border-accent/30 bg-accent-light/70 text-accent-dark"
                  : "border-line bg-surface text-muted",
              )}
            >
              {ms.unlocked ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-success" strokeWidth={2} aria-hidden />
              ) : (
                <Lock className="h-3 w-3 text-muted/70" strokeWidth={1.75} aria-hidden />
              )}
              {ms.title}
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
