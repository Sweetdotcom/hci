"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Container } from "@/components/layout/Container";
import { Badge, Card, Eyebrow, LoadingState, ProgressBar } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/Button";
import { useProgress } from "@/hooks/useProgress";
import { MODULES, getModule } from "@/data/modules";
import { courseStats, modulePercent, moduleStatus } from "@/lib/quiz-engine";

const STAGE = (step: number, passed: boolean, attempts: number, status: string) =>
  status === "locked" ? "Locked"
  : passed ? "Completed"
  : attempts > 0 ? "Retake needed"
  : step >= 4 ? "Ready for assessment"
  : step > 0 ? `Lesson · step ${step + 1} of 5`
  : "Not started";

export default function ProgressPage() {
  const { state, ready } = useProgress();
  if (!ready) return <Container className="py-10"><LoadingState label="Loading progress…" /></Container>;
  const stats = courseStats(state);
  const current = stats.current ? getModule(stats.current) : null;

  return (
    <Container className="py-10 sm:py-14">
      <Eyebrow>Progress</Eyebrow>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Your learning progress</h1>
      <p className="mt-2 text-muted">{current ? `Current stage: Module ${String(current.id).padStart(2, "0")} · ${current.title}` : "Course complete."}</p>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Course completion", `${stats.percent}%`], ["Modules passed", `${stats.completed}/${stats.total}`], ["Questions answered", String(stats.questionsAnswered)], ["Average score", stats.averagePercent === null ? "—" : `${stats.averagePercent}%`]].map(([k, v]) => (
          <Card key={k} className="p-4"><p className="text-xs text-muted">{k}</p><p className="num mt-2 text-2xl font-medium">{v}</p></Card>
        ))}
      </div>
      <ProgressBar className="mt-6" value={stats.percent} label="Overall course completion" />

      <h2 className="mb-4 mt-12 text-xl font-semibold tracking-tight">Quiz performance history</h2>
      <div className="space-y-4">
        {MODULES.map((m, i) => {
          const mp = state.modules[m.id];
          const status = moduleStatus(state, m.id);
          const attempts = mp?.attempts ?? [];
          const passed = attempts.some((a) => a.passed);
          return (
            <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: i * 0.04 }}>
              <Card className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="num text-xs text-muted">MODULE {String(m.id).padStart(2, "0")}</p>
                    <h3 className="font-semibold">{m.title}</h3>
                  </div>
                  <Badge tone={status === "completed" ? "success" : status === "locked" ? "neutral" : "accent"}>
                    {STAGE(mp?.lessonStep ?? 0, passed, attempts.length, status)}
                  </Badge>
                </div>
                <ProgressBar className="mt-4" value={modulePercent(state, m.id)} label={`Module ${m.id} progress`} tone={passed ? "success" : "accent"} />
                {attempts.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">{status === "locked" ? "Unlock this module to begin." : "No assessment attempts yet."}</p>
                ) : (
                  <ul className="mt-4 divide-y divide-line text-sm">
                    {attempts.map((a, ai) => (
                      <li key={ai} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="text-muted">Attempt <span className="num">{ai + 1}</span> · {new Date(a.submittedAt).toLocaleDateString()}</span>
                        <span className="flex items-center gap-4">
                          <span className="num font-medium">{a.score}/{a.total}</span>
                          <Badge tone={a.passed ? "success" : "danger"}>{a.passed ? "Pass" : "Failed"}</Badge>
                          <Link href={`/results/${m.id}?attempt=${ai + 1}`} className="text-accent underline-offset-2 hover:underline">Review</Link>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>
      <div className="mt-8"><ButtonLink href="/dashboard" variant="secondary">Back to Dashboard</ButtonLink></div>
    </Container>
  );
}
