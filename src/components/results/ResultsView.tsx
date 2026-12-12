"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ClipboardList, Lock, RotateCcw, XCircle } from "lucide-react";
import { useCallback, useMemo } from "react";
import type { ModuleContent } from "@/types/module";
import { useProgress } from "@/hooks/useProgress";
import { getQuestions } from "@/data/questions";
import { getModule, PASS_MARK, QUESTIONS_PER_MODULE, TOTAL_MODULES } from "@/data/modules";
import { isUnlocked, hasPassed } from "@/lib/quiz-engine";
import { scoreAnswers } from "@/lib/scoring";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import { Badge, Card, CountUp, Eyebrow, LoadingState, StateMessage } from "@/components/ui/primitives";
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
        <StateMessage icon={<Lock className="h-5 w-5" aria-hidden />} title={`Module ${m.id} is locked`}
          body="There are no results to show yet." action={<ButtonLink href="/dashboard" variant="secondary">Back to Dashboard</ButtonLink>} />
      </Container>
    );
  }

  const mp = state.modules[m.id];
  const attempts = mp?.attempts ?? [];
  if (attempts.length === 0) {
    return (
      <Container>
        <StateMessage icon={<ClipboardList className="h-5 w-5" aria-hidden />} title="No results yet"
          body="You haven’t submitted an assessment for this module. Complete it to see your score and answer review."
          action={<ButtonLink href={`/assessment/${m.id}`}>Go to assessment</ButtonLink>} />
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
  const reviewed = mp.reviewed && modulePassed;
  const nextUnlocked = nextModule ? isUnlocked(state, nextModule.id) : false;
  const viewingLatest = idx === attempts.length - 1;

  return (
    <Container narrow className="py-10 sm:py-14">
      <Eyebrow>Assessment results · Module {String(m.id).padStart(2, "0")}</Eyebrow>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{m.title}</h1>

      {/* Score card */}
      <motion.div
        key={idx}
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8"
      >
        <Card className={cn("overflow-hidden", passed ? "border-success/30" : "border-danger/30")}>
          <div className="flex flex-col items-start gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <motion.span
                  initial={passed ? { scale: 0.7, opacity: 0 } : { x: 0, opacity: 0 }}
                  animate={passed ? { scale: 1, opacity: 1 } : { x: [0, -4, 4, -2, 0], opacity: 1 }}
                  transition={{ duration: passed ? 0.4 : 0.5, delay: 0.2 }}
                  className={passed ? "text-success" : "text-[#9d4f4a]"}
                >
                  {passed ? <CheckCircle2 className="h-7 w-7" aria-hidden /> : <XCircle className="h-7 w-7" aria-hidden />}
                </motion.span>
                <Badge tone={passed ? "success" : "danger"} className="text-sm">{passed ? "PASS" : "FAILED"}</Badge>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/85" role="status">
                {passed
                  ? score10(summary.score) ? "Perfect score. You’ve mastered this module." : "Well done. You’ve met the passing requirement for this module."
                  : `You need at least ${PASS_MARK}/${QUESTIONS_PER_MODULE} to pass. Review the explanations below, then try again.`}
              </p>
              <p className="mt-2 text-xs text-muted">
                Attempt {idx + 1} of {attempts.length} · {new Date(attempt.submittedAt).toLocaleString()}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="num text-6xl font-medium leading-none tracking-tight sm:text-7xl">
                <CountUp to={summary.score} />
                <span className="text-3xl text-muted sm:text-4xl">/{summary.total}</span>
              </p>
              <p className="num mt-2 text-lg text-muted"><CountUp to={summary.percentage} />%</p>
            </div>
          </div>
          <dl className="grid grid-cols-3 divide-x divide-line border-t border-line bg-canvas/40 text-center">
            {[["Correct", summary.correctCount], ["Incorrect", summary.incorrectCount], ["Passing score", `${PASS_MARK}/${QUESTIONS_PER_MODULE}`]].map(([k, v]) => (
              <div key={k} className="px-2 py-4">
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="num mt-1 text-xl font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </motion.div>

      {/* Progress update */}
      <Card className="mt-4 p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Progress update</p>
        <p className="mt-1.5 text-sm leading-relaxed">
          {passed
            ? reviewed
              ? isFinal ? "Module 05 completed. You’ve finished the course." : `Module ${String(m.id).padStart(2, "0")} completed. Module ${String(m.id + 1).padStart(2, "0")} is now unlocked.`
              : `Module ${String(m.id).padStart(2, "0")} passed. ${isFinal ? "Review your answers below to complete the course." : `Review all ${QUESTIONS_PER_MODULE} answers below to unlock Module ${String(m.id + 1).padStart(2, "0")}.`}`
            : modulePassed ? "You’ve already passed this module earlier; this retake does not change that."
            : `${nextModule ? `Module ${String(m.id + 1).padStart(2, "0")} stays locked` : "The course stays incomplete"} until you score ${PASS_MARK}/${QUESTIONS_PER_MODULE} or higher.`}
        </p>
      </Card>

      {/* Areas to improve */}
      {!passed && summary.weakTopics.length > 0 && (
        <Card className="mt-4 border-warning/30 p-5">
          <h2 className="font-semibold">Areas that need improvement</h2>
          <p className="mt-1 text-sm text-muted">Revisit these topics in the lesson before retaking.</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {summary.weakTopics.map((t) => (
              <li key={t.topic}><Badge tone="warning">{t.topic} · {t.missed} missed</Badge></li>
            ))}
          </ul>
        </Card>
      )}

      <div className="mt-12">
        <AnswerReview
          key={`${m.id}-${idx}`}
          questions={questions}
          answers={attempt.answers}
          alreadyViewed={reviewed}
          onAllViewed={passed ? onAllViewed : () => {}}
        />
      </div>

      {/* Next actions (only after the review) */}
      <div className="mt-12 border-t border-line pt-8">
        {passed || (modulePassed && viewingLatest) ? (
          <div>
            <h2 className="text-lg font-semibold tracking-tight">{reviewed ? "Module complete" : "Finish your review to continue"}</h2>
            <p className="mt-1 text-sm text-muted">
              {reviewed
                ? isFinal ? "You passed every module. Your course summary is ready." : `Great work. “${nextModule?.title}” is ready when you are.`
                : `View all ${QUESTIONS_PER_MODULE} answers above to ${isFinal ? "complete the course" : "unlock the next module"}.`}
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              {isFinal ? (
                reviewed ? <ButtonLink href="/complete" size="lg">View course completion <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink> : <DisabledCta label="View course completion" />
              ) : reviewed && nextUnlocked ? (
                <ButtonLink href={`/modules/${m.id + 1}`} size="lg">Continue to Next Module <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
              ) : (
                <DisabledCta label="Continue to Next Module" />
              )}
              <ButtonLink href="/dashboard" variant="secondary" size="lg">Back to Dashboard</ButtonLink>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Ready to try again?</h2>
            <p className="mt-1 text-sm text-muted">Retakes are unlimited. Only a passing attempt unlocks the next module.</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={`/assessment/${m.id}`} size="lg"><RotateCcw className="h-4 w-4" aria-hidden /> Retake Quiz</ButtonLink>
              <ButtonLink href={`/modules/${m.id}`} variant="secondary" size="lg">Review lesson</ButtonLink>
            </div>
          </div>
        )}
        {attempts.length > 1 && (
          <p className="mt-6 text-sm text-muted">
            Other attempts:{" "}
            {attempts.map((a, i) => (
              <Link key={i} href={`/results/${m.id}?attempt=${i + 1}`} className={cn("num mr-2 underline-offset-2 hover:underline", i === idx && "font-medium text-ink")}>
                #{i + 1} ({a.score}/10)
              </Link>
            ))}
          </p>
        )}
      </div>
    </Container>
  );
}

const score10 = (n: number) => n === 10;

function DisabledCta({ label }: { label: string }) {
  return (
    <button type="button" disabled aria-disabled="true" className="inline-flex h-12 cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-line bg-black/[0.03] px-6 text-[15px] font-medium text-muted">
      <Lock className="h-4 w-4" aria-hidden /> {label}
    </button>
  );
}
