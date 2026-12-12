"use client";

import { motion } from "framer-motion";
import { PartyPopper } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/layout/Container";
import { ModuleCard } from "@/components/dashboard/ModuleCard";
import { Card, Eyebrow, LoadingState, ProgressBar } from "@/components/ui/primitives";
import { useProgress } from "@/hooks/useProgress";
import { MODULES, getModule } from "@/data/modules";
import { courseStats, isCourseComplete, moduleStatus } from "@/lib/quiz-engine";

export default function DashboardPage() {
  const { state, ready, storageError } = useProgress();
  if (!ready) return <Container className="py-10"><LoadingState label="Loading your progress…" /></Container>;

  const stats = courseStats(state);
  const current = stats.current ? getModule(stats.current) : null;
  const done = isCourseComplete(state);
  const fresh = stats.attempts === 0 && MODULES.every((m) => (state.modules[m.id]?.lessonStep ?? 0) === 0);

  const tiles = [
    { label: "Completed", value: `${stats.completed}/${stats.total}`, hint: "modules passed" },
    { label: "Current module", value: current ? `0${current.id}` : "—", hint: current ? current.title : "All done" },
    { label: "Locked", value: String(stats.locked), hint: "modules ahead" },
    { label: "Questions answered", value: String(stats.questionsAnswered), hint: `of ${stats.totalQuestions}, across all attempts` },
    { label: "Average score", value: stats.averagePercent === null ? "—" : `${stats.averagePercent}%`, hint: stats.attempts ? `${stats.attempts} attempt${stats.attempts > 1 ? "s" : ""}` : "no attempts yet" },
  ];

  return (
    <Container className="py-10 sm:py-14">
      {storageError && (
        <p role="alert" className="mb-6 rounded-lg border border-warning/30 bg-warning-light px-4 py-3 text-sm text-[#7a5a22]">
          Your browser is blocking local storage, so progress can’t be saved between visits.
        </p>
      )}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <Eyebrow>Dashboard</Eyebrow>
        <div className="mt-3 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back.</h1>
            <p className="mt-2 text-muted">
              {done ? "You’ve completed the whole course. Revisit any module whenever you like."
                : fresh ? "Start with Module 01 — every great understanding of motion begins with speed and velocity."
                : "Steady progress beats cramming. Pick up where you left off."}
            </p>
          </div>
          <div className="w-full max-w-sm">
            <div className="mb-2 flex items-baseline justify-between text-sm">
              <span className="text-muted">Overall course progress</span>
              <span className="num text-2xl font-medium">{stats.percent}%</span>
            </div>
            <ProgressBar value={stats.percent} label="Overall course progress" tone={done ? "success" : "accent"} />
          </div>
        </div>
      </motion.section>

      {done && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8">
          <Card className="flex flex-col items-start justify-between gap-4 border-success/30 bg-success-light p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <PartyPopper className="h-5 w-5 text-success" aria-hidden />
              <p className="text-sm font-medium">Course complete: all five modules passed.</p>
            </div>
            <ButtonLink href="/complete" size="sm">View completion</ButtonLink>
          </Card>
        </motion.div>
      )}

      <section aria-label="Course progress overview" className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {tiles.map((t, i) => (
          <motion.div key={t.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.05 + i * 0.03 }}>
            <Card className="h-full p-4">
              <p className="text-xs text-muted">{t.label}</p>
              <p className="num mt-2 text-2xl font-medium">{t.value}</p>
              <p className="mt-1 truncate text-xs text-muted" title={t.hint}>{t.hint}</p>
            </Card>
          </motion.div>
        ))}
      </section>

      <section id="modules" className="mt-14 scroll-mt-24" aria-labelledby="modules-title">
        <div className="mb-5 flex items-end justify-between">
          <h2 id="modules-title" className="text-xl font-semibold tracking-tight">Learning modules</h2>
          <p className="text-sm text-muted">Pass each with 8/10 to continue.</p>
        </div>
        <ol className="flex flex-col gap-4">
          {MODULES.map((m, i) => (
            <ModuleCard key={m.id} module={m} index={i} status={moduleStatus(state, m.id)} state={state} />
          ))}
        </ol>
      </section>
    </Container>
  );
}
