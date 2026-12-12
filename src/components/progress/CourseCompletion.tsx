"use client";

import { motion } from "framer-motion";
import { Award, RotateCcw } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Card, Eyebrow, LoadingState, StateMessage } from "@/components/ui/primitives";
import { Container } from "@/components/layout/Container";
import { useProgress } from "@/hooks/useProgress";
import { MODULES } from "@/data/modules";
import { bestScore, courseStats, isCourseComplete } from "@/lib/quiz-engine";

export function CourseCompletion() {
  const { state, ready } = useProgress();
  if (!ready) return <Container className="py-10"><LoadingState /></Container>;
  if (!isCourseComplete(state)) {
    return (
      <Container>
        <StateMessage title="Course not completed yet" body="Pass all five assessments and review your results to see your course completion summary."
          action={<ButtonLink href="/dashboard">Back to Dashboard</ButtonLink>} />
      </Container>
    );
  }
  const stats = courseStats(state);
  return (
    <Container narrow className="py-14 sm:py-20">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-success-light text-success">
        <Award className="h-7 w-7" aria-hidden />
      </motion.div>
      <Eyebrow className="mt-6 text-success">Course complete</Eyebrow>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">You’ve mastered Motion &amp; Mechanics.</h1>
      <p className="mt-4 text-lg leading-8 text-muted">
        All five modules passed. You can now describe motion with speed, velocity and acceleration, and explain it using Newton’s laws and gravity.
      </p>

      <div className="mt-10 grid grid-cols-3 gap-3">
        {[["Modules passed", `${stats.completed}/${stats.total}`], ["Attempts", String(stats.attempts)], ["Average score", `${stats.averagePercent}%`]].map(([k, v]) => (
          <Card key={k} className="p-4"><p className="text-xs text-muted">{k}</p><p className="num mt-1 text-2xl font-medium">{v}</p></Card>
        ))}
      </div>

      <Card className="mt-6 divide-y divide-line">
        {MODULES.map((m) => (
          <div key={m.id} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
            <span><span className="num mr-3 text-muted">{String(m.id).padStart(2, "0")}</span>{m.title}</span>
            <span className="num font-medium text-success">Best {bestScore(state, m.id)}/10</span>
          </div>
        ))}
      </Card>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/dashboard" size="lg">Back to Dashboard</ButtonLink>
        <ButtonLink href="/progress" variant="secondary" size="lg">View progress</ButtonLink>
        <ButtonLink href="/settings" variant="ghost" size="lg"><RotateCcw className="h-4 w-4" aria-hidden /> Start over in Settings</ButtonLink>
      </div>
    </Container>
  );
}
