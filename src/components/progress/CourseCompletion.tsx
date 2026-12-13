"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Award, CheckCircle2, ChevronRight, Printer, RotateCcw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Badge, LoadingState, StateMessage } from "@/components/ui/primitives";
import { Container } from "@/components/layout/Container";
import { BrandMark } from "@/components/layout/Logo";
import { useProgress } from "@/hooks/useProgress";
import { MODULES } from "@/data/modules";
import { bestScore, courseStats, isCourseComplete } from "@/lib/quiz-engine";

const NAME_KEY = "motion:certificate-name";

export function CourseCompletion() {
  const { state, ready } = useProgress();
  const [studentName, setStudentName] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(NAME_KEY);
      if (saved) setStudentName(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateName = (value: string) => {
    setStudentName(value);
    try {
      window.localStorage.setItem(NAME_KEY, value);
    } catch {
      // ignore storage errors
    }
  };

  if (!ready) return <Container className="py-10"><LoadingState label="Loading completion summary…" /></Container>;

  if (!isCourseComplete(state)) {
    return (
      <Container>
        <StateMessage
          title="Course not completed yet"
          body="Pass all five assessments with 8/10 or higher to unlock your certificate and course completion transcript."
          action={<ButtonLink href="/dashboard">Back to Dashboard</ButtonLink>}
        />
      </Container>
    );
  }

  const stats = courseStats(state);
  const allSubmitted = MODULES.flatMap((m) => state.modules[m.id]?.attempts ?? [])
    .filter((a) => a.passed)
    .map((a) => a.submittedAt)
    .sort();
  const latestIso = allSubmitted.at(-1) ?? state.updatedAt;
  const completedDate = new Date(latestIso);
  const formattedDate = completedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const totalBest = MODULES.reduce((sum, m) => sum + (bestScore(state, m.id) ?? 0), 0);
  const certId = `MM-${completedDate.getFullYear()}-${String(totalBest).padStart(2, "0")}${String(stats.averagePercent ?? 0).padStart(2, "0")}`;
  const displayName = studentName.trim() || "Physics Learner";

  return (
    <Container narrow className="py-10 sm:py-14 print:max-w-none print:px-0 print:py-0">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted sm:text-sm print:hidden">
        <Link href="/dashboard" className="hover:text-ink">Dashboard</Link>
        <ChevronRight className="h-3.5 w-3.5 text-muted/60" strokeWidth={1.75} aria-hidden />
        <span className="text-ink">Certificate &amp; Completion</span>
      </nav>

      <header className="mt-6 border-b border-line pb-7 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-success/30 bg-success-light text-success">
            <Award className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </span>
          <Badge tone="success">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
            Course Complete · 5/5 Modules
          </Badge>
        </div>

        <h1 className="mt-4 font-serif text-3xl font-medium tracking-[-0.015em] text-ink sm:text-5xl">
          You’ve mastered <em className="italic text-accent">Motion &amp; Mechanics.</em>
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
          Personalize your certificate below, then print or save it as a clean PDF.
        </p>

        {/* Name personalization + Print/PDF toolbar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="cert-name" className="block text-xs font-medium text-muted">
              Name on certificate
            </label>
            <input
              id="cert-name"
              type="text"
              value={studentName}
              onChange={(e) => updateName(e.target.value)}
              placeholder="Enter your full name"
              maxLength={60}
              className="mt-1.5 h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>
          <Button size="md" onClick={() => window.print()} className="shrink-0">
            <Printer className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Print / Save PDF
          </Button>
        </div>
      </header>

      {/* Editorial Printable Certificate Sheet */}
      <section aria-label="Certificate of Completion" className="mt-8 print:mt-0">
        <div className="rounded-card border border-accent/30 bg-surface p-3 shadow-lift print:rounded-none print:border-accent/40 print:shadow-none sm:p-4">
          <div className="relative rounded-lg border border-line bg-[#FCFDFB] px-6 py-8 sm:px-10 sm:py-12 print:px-12 print:py-12">
            {/* Subtle corner registration marks */}
            <span className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-accent/40" aria-hidden />
            <span className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-accent/40" aria-hidden />
            <span className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-accent/40" aria-hidden />
            <span className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-accent/40" aria-hidden />

            {/* Certificate header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
              <div className="flex items-center gap-2.5">
                <BrandMark size={32} />
                <div>
                  <p className="text-sm font-semibold tracking-tight text-ink">
                    Motion <span className="font-serif font-normal italic text-accent">&amp;</span> Mechanics
                  </p>
                  <p className="text-[11px] text-muted">Introductory Classical Physics</p>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <p className="num text-[11px] uppercase tracking-[0.12em] text-muted">Certificate ID</p>
                <p className="num text-xs font-medium text-ink">{certId}</p>
              </div>
            </div>

            {/* Certificate body */}
            <div className="py-8 text-center sm:py-10">
              <p className="num text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Certificate of Completion
              </p>
              <p className="mt-4 text-xs text-muted">This certifies that</p>
              <p className="mx-auto mt-3 max-w-xl border-b border-line pb-3 font-serif text-3xl font-medium tracking-[-0.015em] text-ink sm:text-5xl">
                {displayName}
              </p>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-muted sm:text-[15px]">
                has successfully completed all five interactive laboratories and mastery assessments in{" "}
                <strong className="font-medium text-ink">Motion &amp; Mechanics</strong>, covering Speed &amp; Velocity,
                Acceleration, Distance &amp; Displacement, Newton’s Laws of Motion, and Force &amp; Gravity.
              </p>
            </div>

            {/* Certificate attestation footer */}
            <dl className="grid grid-cols-1 gap-4 border-t border-line pt-6 text-center sm:grid-cols-3 sm:text-left">
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-muted">Date awarded</dt>
                <dd className="mt-1 text-sm font-medium text-ink">{formattedDate}</dd>
              </div>
              <div className="sm:text-center">
                <dt className="text-[11px] uppercase tracking-wider text-muted">Mastery score</dt>
                <dd className="num mt-1 text-sm font-semibold text-accent-dark">
                  {totalBest}/50 best · {stats.averagePercent}% avg
                </dd>
              </div>
              <div className="sm:text-right">
                <dt className="text-[11px] uppercase tracking-wider text-muted">Standard</dt>
                <dd className="num mt-1 text-sm font-medium text-ink">5/5 Modules (≥80%)</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Open hairline summary strip */}
      <dl className="mt-10 grid grid-cols-3 gap-6 border-y border-line py-6 print:hidden">
        <div>
          <dt className="text-xs text-muted">Modules passed</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">{stats.completed}/{stats.total}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Total attempts</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">{stats.attempts}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Average score</dt>
          <dd className="num mt-1 text-2xl font-semibold text-success">{stats.averagePercent}%</dd>
        </div>
      </dl>

      {/* Academic Transcript Table */}
      <section aria-labelledby="transcript-title" className="mt-8 print:hidden">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="transcript-title" className="text-lg font-semibold tracking-tight text-ink">
            Module transcript
          </h2>
          <span className="num text-xs text-muted">Passing mark: 8/10</span>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {MODULES.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-4 py-3.5 text-sm">
              <div className="flex items-baseline gap-3">
                <span className="num text-xs text-muted">{String(m.id).padStart(2, "0")}</span>
                <span className="font-medium text-ink">{m.title}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="num font-medium text-success">Best {bestScore(state, m.id)}/10</span>
                <Link
                  href={`/results/${m.id}`}
                  className="text-xs font-medium text-accent underline-offset-4 hover:text-accent-dark hover:underline"
                >
                  Review
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row print:hidden">
        <ButtonLink href="/dashboard" size="lg">Back to Dashboard</ButtonLink>
        <ButtonLink href="/progress" variant="secondary" size="lg">View Gradebook</ButtonLink>
        <ButtonLink href="/settings" variant="ghost" size="lg">
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden /> Start over in Settings
        </ButtonLink>
      </div>
    </Container>
  );
}
