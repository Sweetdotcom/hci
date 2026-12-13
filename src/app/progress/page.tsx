"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Badge, LoadingState, ProgressBar } from "@/components/ui/primitives";
import { useProgress } from "@/hooks/useProgress";
import { MODULES, getModule } from "@/data/modules";
import { bestScore, courseStats, moduleStatus } from "@/lib/quiz-engine";

export default function ProgressPage() {
  const { state, ready } = useProgress();
  if (!ready) return <Container className="py-10"><LoadingState label="Loading gradebook…" /></Container>;

  const stats = courseStats(state);
  const current = stats.current ? getModule(stats.current) : null;

  const allAttempts = MODULES.flatMap((m) =>
    (state.modules[m.id]?.attempts ?? []).map((a, idx) => ({
      moduleId: m.id,
      moduleTitle: m.title,
      attemptNumber: idx + 1,
      ...a,
    })),
  ).sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

  return (
    <Container className="py-10 sm:py-14">
      <header className="border-b border-line pb-6">
        <h1 className="font-serif text-3xl font-medium tracking-[-0.015em] text-ink sm:text-4xl">Gradebook &amp; progress</h1>
        <p className="mt-2 text-sm text-muted">
          {current
            ? `Current unit: Module ${String(current.id).padStart(2, "0")} — ${current.title}`
            : "All five course modules passed."}
        </p>
      </header>

      {/* Open hairline KPI strip */}
      <dl className="grid grid-cols-2 gap-x-8 gap-y-5 border-b border-line py-6 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted">Course completion</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">{stats.percent}%</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Modules passed</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">{stats.completed}/{stats.total}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Questions answered</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">{stats.questionsAnswered}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Average score</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">
            {stats.averagePercent === null ? "—" : `${stats.averagePercent}%`}
          </dd>
        </div>
      </dl>

      <div className="pt-5">
        <ProgressBar value={stats.percent} label="Overall course completion" />
      </div>

      {/* Student Gradebook Table */}
      <section aria-labelledby="gradebook-title" className="mt-10">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="gradebook-title" className="text-lg font-semibold tracking-tight text-ink">
            Module gradebook
          </h2>
          <span className="num text-xs text-muted">Pass threshold: 8/10 (80%)</span>
        </div>

        <div className="overflow-x-auto border-y border-line">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs font-medium text-muted">
                <th scope="col" className="py-3 pr-4 font-medium">Module</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Best Score</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Attempts</th>
                <th scope="col" className="py-3 pl-4 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {MODULES.map((m) => {
                const mp = state.modules[m.id];
                const status = moduleStatus(state, m.id);
                const attempts = mp?.attempts ?? [];
                const best = bestScore(state, m.id);
                const locked = status === "locked";
                const completed = status === "completed";

                const statusBadge = completed ? (
                  <Badge tone="success">Passed {best}/10</Badge>
                ) : locked ? (
                  <Badge tone="neutral">Locked</Badge>
                ) : status === "in-progress" ? (
                  <Badge tone="warning">In progress</Badge>
                ) : (
                  <Badge tone="accent">Available</Badge>
                );

                return (
                  <tr key={m.id} className="transition-colors hover:bg-surface/70">
                    <td className="py-4 pr-4">
                      <div className="flex items-baseline gap-3">
                        <span className="num text-xs text-muted">{String(m.id).padStart(2, "0")}</span>
                        <span className={locked ? "text-muted" : "font-medium text-ink"}>{m.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">{statusBadge}</td>
                    <td className="num px-4 py-4 text-right font-medium text-ink">
                      {best === null ? <span className="text-muted">—</span> : `${best}/10`}
                    </td>
                    <td className="num px-4 py-4 text-right text-muted">{attempts.length}</td>
                    <td className="py-4 pl-4 text-right">
                      {locked ? (
                        <span className="text-xs text-muted">—</span>
                      ) : attempts.length > 0 ? (
                        <div className="inline-flex items-center gap-4 text-xs font-medium">
                          <Link href={`/results/${m.id}`} className="text-accent underline-offset-4 hover:text-accent-dark hover:underline">
                            Results
                          </Link>
                          <Link href={`/modules/${m.id}`} className="text-muted underline-offset-4 hover:text-ink hover:underline">
                            Lesson
                          </Link>
                        </div>
                      ) : (
                        <Link
                          href={`/modules/${m.id}`}
                          className="text-xs font-medium text-accent underline-offset-4 hover:text-accent-dark hover:underline"
                        >
                          {status === "in-progress" ? "Continue" : "Start"}
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Chronological attempt log */}
      <section aria-labelledby="attempts-title" className="mt-12">
        <h2 id="attempts-title" className="text-lg font-semibold tracking-tight text-ink">
          Assessment history
        </h2>
        {allAttempts.length === 0 ? (
          <p className="mt-3 border-y border-line py-5 text-sm text-muted">
            No assessment attempts recorded yet. Complete a module lesson to unlock its assessment.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line border-y border-line text-sm">
            {allAttempts.map((a) => (
              <li
                key={`${a.moduleId}-${a.attemptNumber}-${a.submittedAt}`}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="num text-xs text-muted">M{String(a.moduleId).padStart(2, "0")}</span>
                  <span className="font-medium text-ink">{a.moduleTitle}</span>
                  <span className="text-xs text-muted">
                    Attempt <span className="num">#{a.attemptNumber}</span> · {new Date(a.submittedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="num font-medium text-ink">{a.score}/{a.total}</span>
                  <Badge tone={a.passed ? "success" : "danger"}>{a.passed ? "Passed" : "Not passed"}</Badge>
                  <Link
                    href={`/results/${a.moduleId}?attempt=${a.attemptNumber}`}
                    className="text-xs font-medium text-accent underline-offset-4 hover:text-accent-dark hover:underline"
                  >
                    Review
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          Back to Dashboard
        </Link>
      </div>
    </Container>
  );
}
