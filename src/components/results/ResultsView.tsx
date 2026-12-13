"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ChevronRight, ClipboardList, Lock, RotateCcw, XCircle } from "lucide-react";
import { useCallback, useMemo } from "react";
import type { ModuleContent } from "@/types/module";
import { useProgress } from "@/hooks/useProgress";
import { getQuestions } from "@/data/questions";
import { getModule, PASS_MARK, QUESTIONS_PER_MODULE, TOTAL_MODULES } from "@/data/modules";
import { isUnlocked, hasPassed } from "@/lib/quiz-engine";
import { scoreAnswers } from "@/lib/scoring";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import { Badge, CountUp, LoadingState, StateMessage } from "@/components/ui/primitives";
import { Container } from "@/components/layout/Container";
import { AnswerReview } from "./AnswerReview";

export function ResultsView({ module: m }: { module: ModuleContent }) {
  const { state, ready, markReviewed } = useProgress();
  const search = useSearchParams();
  const questions = useMemo(() => getQuestions(m.id), [m.id]);
  const onAllViewed = useCallback(() => markReviewed(m.id), [markReviewed, m.id]);

  if (!ready) return <Container className="py-10"><LoadingState label="Loading results…" /></Container>;

  if (!isUnlocked(state, m.id)) {
    return (
      <Container>
        <StateMessage
          icon={<Lock className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
          title={`Module ${m.id} is locked`}
          body="There are no results to show yet."
          action={<ButtonLink href="/dashboard" variant="secondary">Back to Dashboard</ButtonLink>}
        />
      </Container>
    );
  }

  const mp = state.modules[m.id];
  const attempts = mp?.attempts ?? [];
  if (attempts.length === 0) {
    return (
      <Container>
        <StateMessage
          icon={<ClipboardList className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
          title="No results yet"
          body="You haven’t submitted an assessment for this module. Complete it to see your score and answer review."
          action={<ButtonLink href={`/assessment/${m.id}`}>Go to assessment</ButtonLink>}
        />
      </Container>
    );
  }

  const requested = Number(search?.get("attempt"));
  const idx = Number.isInteger(requested) && requested >= 1 && requested <= attempts.length ? requested - 1 : attempts.length - 1;
  const attempt = attempts[idx];
  const summary = scoreAnswers(questions, attempt.answers);
  const passed = summary.passed;
  const nextModule = getModule(m.id + 1);
  const isFinal = m.id === TOTAL_MODULES;
  const modulePassed = hasPassed(state, m.id);
  const nextUnlocked = nextModule ? isUnlocked(state, nextModule.id) : false;
  const viewingLatest = idx === attempts.length - 1;

  return (
    <Container narrow className="py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted sm:text-sm">
        <Link href="/dashboard" className="hover:text-ink">Dashboard</Link>
        <ChevronRight className="h-3.5 w-3.5 text-muted/60" strokeWidth={1.75} aria-hidden />
        <Link href={`/modules/${m.id}`} className="hover:text-ink">
          Module {String(m.id).padStart(2, "0")}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-muted/60" strokeWidth={1.75} aria-hidden />
        <span className="text-ink">Results</span>
      </nav>

      {/* Gradebook Header */}
      <header className="mt-6 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="num text-xs text-muted">
            Module {String(m.id).padStart(2, "0")} · Attempt {idx + 1} of {attempts.length} · {new Date(attempt.submittedAt).toLocaleString()}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium tracking-[-0.015em] text-ink sm:text-4xl">{m.title}</h1>
        </div>
        <Badge tone={passed ? "success" : "danger"} className="mt-1">
          {passed ? (
            <><CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden /> Passed {summary.score}/{summary.total}</>
          ) : (
            <><XCircle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden /> Not passed · {summary.score}/{summary.total}</>
          )}
        </Badge>
      </header>

      {/* Gradebook Score & 80% Threshold Bar */}
      <motion.section
        key={idx}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        aria-label="Assessment score summary"
        className="border-b border-line py-7"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <p className="num text-5xl font-semibold leading-none tracking-tight text-ink sm:text-6xl">
              <CountUp to={summary.score} />
              <span className="text-2xl font-normal text-muted sm:text-3xl">/{summary.total}</span>
            </p>
            <p className="num text-lg text-muted">
              <CountUp to={summary.percentage} />%
            </p>
          </div>
          <p className="text-sm text-muted" role="status">
            {passed
              ? summary.score === 10
                ? "Full marks achieved."
                : "Passing threshold met."
              : `Minimum ${PASS_MARK}/${QUESTIONS_PER_MODULE} (80%) required to pass.`}
          </p>
        </div>

        {/* Score vs 80% threshold bar */}
        <div className="mt-6">
          <div className="relative h-2 w-full rounded-full bg-line">
            <div
              className={cn("h-full rounded-full transition-all duration-500", passed ? "bg-success" : "bg-danger")}
              style={{ width: `${summary.percentage}%` }}
            />
            <div
              className="absolute -top-1.5 bottom-[-6px] w-0.5 bg-ink"
              style={{ left: "80%" }}
              aria-hidden
            />
          </div>
          <div className="relative mt-2 flex justify-between text-[11px] text-muted">
            <span className="num">0%</span>
            <span className="num absolute -translate-x-1/2 font-medium text-ink" style={{ left: "80%" }}>
              80% pass
            </span>
            <span className="num">100%</span>
          </div>
        </div>

        {/* Clean 3-column metrics strip */}
        <dl className="mt-7 grid grid-cols-3 gap-6 border-t border-line pt-5">
          <div>
            <dt className="text-xs text-muted">Correct</dt>
            <dd className="num mt-1 text-xl font-medium text-ink">{summary.correctCount}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Incorrect</dt>
            <dd className="num mt-1 text-xl font-medium text-ink">{summary.incorrectCount}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Pass threshold</dt>
            <dd className="num mt-1 text-xl font-medium text-ink">{PASS_MARK}/{QUESTIONS_PER_MODULE}</dd>
          </div>
        </dl>

        {/* Grounded progress note */}
        <p
          className={cn(
            "mt-6 border-l-2 pl-3.5 text-sm leading-relaxed text-ink/85",
            passed ? "border-success" : "border-line",
          )}
        >
          {passed
            ? isFinal
              ? "Module 05 completed. All course requirements are satisfied."
              : `Module ${String(m.id).padStart(2, "0")} passed. Module ${String(m.id + 1).padStart(2, "0")} is now unlocked.`
            : modulePassed
              ? "You previously passed this module; this retake does not lock your progress."
              : `${nextModule ? `Module ${String(m.id + 1).padStart(2, "0")} remains locked` : "Course completion remains pending"} until you score ${PASS_MARK}/${QUESTIONS_PER_MODULE} or higher.`}
        </p>

        {/* Weak topics (failed attempt only) */}
        {!passed && summary.weakTopics.length > 0 && (
          <div className="mt-6 border-t border-line pt-5">
            <h2 className="text-sm font-semibold text-ink">Topics to revisit</h2>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {summary.weakTopics.map((t) => (
                <li key={t.topic}>
                  <Badge tone="warning">{t.topic} · {t.missed} missed</Badge>
                </li>
              ))}
            </ul>
          </div>
        )}
      </motion.section>

      {/* Expandable Answer Review */}
      <div className="mt-10">
        <AnswerReview
          key={`${m.id}-${idx}`}
          questions={questions}
          answers={attempt.answers}
          alreadyViewed={mp.reviewed}
          onAllViewed={passed ? onAllViewed : () => {}}
        />
      </div>

      {/* Next actions */}
      <div className="mt-12 border-t border-line pt-8">
        {passed || (modulePassed && viewingLatest) ? (
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-ink">Next step</h2>
            <p className="mt-1 text-sm text-muted">
              {isFinal
                ? "Every module is complete. View your final course summary."
                : `Module ${String(m.id + 1).padStart(2, "0")}: ${nextModule?.title} is unlocked and ready.`}
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              {isFinal ? (
                <ButtonLink href="/complete" size="lg">
                  View course completion <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                </ButtonLink>
              ) : nextUnlocked ? (
                <ButtonLink href={`/modules/${m.id + 1}`} size="lg">
                  Continue to Module {String(m.id + 1).padStart(2, "0")} <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                </ButtonLink>
              ) : null}
              <ButtonLink href="/dashboard" variant="secondary" size="lg">
                Back to Dashboard
              </ButtonLink>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-ink">Retake assessment</h2>
            <p className="mt-1 text-sm text-muted">
              Review the lesson notes or retake the assessment whenever you’re ready.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={`/assessment/${m.id}`} size="lg">
                <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden /> Retake assessment
              </ButtonLink>
              <ButtonLink href={`/modules/${m.id}`} variant="secondary" size="lg">
                Review lesson
              </ButtonLink>
            </div>
          </div>
        )}

        {attempts.length > 1 && (
          <p className="mt-6 text-sm text-muted">
            Attempt history:{" "}
            {attempts.map((a, i) => (
              <Link
                key={i}
                href={`/results/${m.id}?attempt=${i + 1}`}
                className={cn(
                  "num mr-3 underline-offset-4 hover:underline",
                  i === idx ? "font-semibold text-ink" : "text-muted hover:text-ink",
                )}
              >
                #{i + 1} ({a.score}/10)
              </Link>
            ))}
          </p>
        )}
      </div>
    </Container>
  );
}
