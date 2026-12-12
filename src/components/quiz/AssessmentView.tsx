"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, BookOpen, Check, Lock, Send } from "lucide-react";
import { useState } from "react";
import type { ModuleContent } from "@/types/module";
import { useQuiz } from "@/hooks/useQuiz";
import { useProgress } from "@/hooks/useProgress";
import { isUnlocked, bestScore } from "@/lib/quiz-engine";
import { optionLetter } from "@/lib/scoring";
import { PASS_MARK, QUESTIONS_PER_MODULE } from "@/data/modules";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, Eyebrow, LoadingState, ProgressBar, StateMessage } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { Container } from "@/components/layout/Container";
import { cn } from "@/lib/cn";

export function AssessmentView({ module: m }: { module: ModuleContent }) {
  const router = useRouter();
  const { state, ready: progressReady } = useProgress();
  const quiz = useQuiz(m.id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!progressReady || !quiz.ready) return <Container className="py-10"><LoadingState label="Preparing assessment…" /></Container>;

  if (!isUnlocked(state, m.id)) {
    return (
      <Container>
        <StateMessage icon={<Lock className="h-5 w-5" aria-hidden />} title={`Module ${m.id} is locked`}
          body={`Pass the Module ${m.id - 1} assessment (${PASS_MARK}/${QUESTIONS_PER_MODULE}) and review your results to unlock this assessment.`}
          action={<ButtonLink href="/dashboard" variant="secondary">Back to Dashboard</ButtonLink>} />
      </Container>
    );
  }

  const mp = state.modules[m.id];
  if (!mp?.lessonCompleted) {
    return (
      <Container>
        <StateMessage icon={<BookOpen className="h-5 w-5" aria-hidden />} title="Finish the lesson first"
          body="Complete all lesson steps, including the knowledge check, before taking the assessment."
          action={<ButtonLink href={`/modules/${m.id}`}>Go to lesson</ButtonLink>} />
      </Container>
    );
  }

  const doSubmit = () => {
    if (submitting) return;
    setSubmitting(true);
    quiz.submit();
    router.push(`/results/${m.id}`);
  };
  const onSubmitClick = () => (quiz.unanswered.length > 0 ? setConfirmOpen(true) : doSubmit());

  /* ───── Pre-quiz screen ───── */
  if (!quiz.started) {
    const best = bestScore(state, m.id);
    const attempts = mp.attempts.length;
    return (
      <Container narrow className="py-12 sm:py-16">
        <Eyebrow>Assessment</Eyebrow>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{m.title} assessment</h1>
        <p className="mt-2 text-muted">Module {String(m.id).padStart(2, "0")}</p>
        <Card className="mt-8 divide-y divide-line">
          <div className="grid grid-cols-2 divide-x divide-line">
            <div className="p-5"><p className="text-xs text-muted">Questions</p><p className="num mt-1 text-3xl font-medium">{QUESTIONS_PER_MODULE}</p></div>
            <div className="p-5"><p className="text-xs text-muted">Passing score</p><p className="num mt-1 text-3xl font-medium">{PASS_MARK}/{QUESTIONS_PER_MODULE}</p></div>
          </div>
          <ul className="space-y-2 p-5 text-sm leading-relaxed text-muted">
            <li>You need at least <strong className="text-ink">80%</strong> (8 correct answers) to pass and unlock the next module.</li>
            <li>Each question has four choices and one correct answer worth 1 point.</li>
            <li>You can move between questions and change answers before submitting. Correct answers are shown after you submit.</li>
            <li>If you score below {PASS_MARK}, you can review your answers and retake the assessment as many times as you like.</li>
          </ul>
        </Card>
        {attempts > 0 && <p className="mt-4 text-sm text-muted">Previous attempts: <span className="num">{attempts}</span> · Best score: <span className="num">{best}/10</span></p>}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={quiz.start}>Start Assessment <ArrowRight className="h-4 w-4" aria-hidden /></Button>
          <ButtonLink href={`/modules/${m.id}`} variant="secondary" size="lg">Review lesson</ButtonLink>
        </div>
      </Container>
    );
  }

  /* ───── Quiz ───── */
  const q = quiz.current;
  const isLast = quiz.index === quiz.questions.length - 1;
  const selected = quiz.answers[quiz.index];

  return (
    <Container narrow className="py-8 sm:py-12">
      <div className="flex items-center justify-between text-sm">
        <p className="text-muted"><span className="font-medium text-ink">{m.title}</span> · Assessment</p>
        <p className="num text-muted" aria-live="polite">{quiz.answeredCount}/{quiz.questions.length} answered</p>
      </div>
      <ProgressBar className="mt-3" value={((quiz.index + 1) / quiz.questions.length) * 100} label="Question progress" />

      <nav aria-label="Question navigator" className="mt-4">
        <ol className="flex flex-wrap gap-1.5">
          {quiz.questions.map((_, i) => {
            const answered = quiz.answers[i] !== null;
            const active = i === quiz.index;
            return (
              <li key={i}>
                <button
                  type="button" onClick={() => quiz.goTo(i)}
                  aria-label={`Question ${i + 1}, ${answered ? "answered" : "unanswered"}${active ? ", current" : ""}`}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "num flex h-8 w-8 items-center justify-center rounded-md border text-xs transition-colors duration-150",
                    active ? "border-accent bg-accent text-white" : answered ? "border-accent/30 bg-accent-light text-accent-dark" : "border-line bg-surface text-muted hover:border-accent/40",
                  )}
                >
                  {i + 1}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <AnimatePresence mode="wait" initial={false} custom={quiz.direction}>
        <motion.fieldset
          key={q.id} custom={quiz.direction}
          initial={{ opacity: 0, x: quiz.direction * 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: quiz.direction * -12 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 min-w-0"
        >
          <legend className="w-full">
            <span className="num text-xs text-muted">QUESTION {quiz.index + 1} OF {quiz.questions.length}</span>
            <span className="mt-2 block text-xl font-semibold leading-snug tracking-tight sm:text-2xl">{q.prompt}</span>
          </legend>
          <div className="mt-6 grid gap-3">
            {q.options.map((opt, i) => {
              const isSel = selected === i;
              return (
                <label key={i} className="block cursor-pointer">
                  <input
                    type="radio" name={q.id} value={i} checked={isSel} onChange={() => quiz.select(i)} className="peer sr-only"
                  />
                  <motion.span
                    whileTap={{ scale: 0.995 }} transition={{ duration: 0.15 }}
                    className={cn(
                      "flex items-start gap-4 rounded-xl border px-4 py-4 text-[15px] leading-snug transition-colors duration-150 sm:px-5",
                      "peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-canvas",
                      isSel ? "border-accent bg-accent-light" : "border-line bg-surface hover:border-accent/40",
                    )}
                  >
                    <span className={cn("num flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs transition-colors", isSel ? "border-accent bg-accent text-white" : "border-line bg-canvas")}>
                      {isSel ? <Check className="h-3.5 w-3.5" aria-hidden /> : optionLetter(i)}
                    </span>
                    <span className="pt-0.5"><span className="sr-only">Option {optionLetter(i)}: </span>{opt}</span>
                  </motion.span>
                </label>
              );
            })}
          </div>
        </motion.fieldset>
      </AnimatePresence>

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
        <Button variant="secondary" disabled={quiz.index === 0} onClick={() => quiz.goTo(quiz.index - 1)}>
          <ArrowLeft className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Previous Question</span><span className="sm:hidden">Previous</span>
        </Button>
        {isLast ? (
          <Button onClick={onSubmitClick} disabled={submitting}><Send className="h-4 w-4" aria-hidden /> Submit Assessment</Button>
        ) : (
          <Button onClick={() => quiz.goTo(quiz.index + 1)}>
            <span className="hidden sm:inline">Next Question</span><span className="sm:hidden">Next</span> <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        )}
      </div>

      <Modal
        open={confirmOpen} onClose={() => setConfirmOpen(false)}
        title="Submit with unanswered questions?"
        description={`You haven’t answered ${quiz.unanswered.length === 1 ? "1 question" : `${quiz.unanswered.length} questions`}: ${quiz.unanswered.map((i) => i + 1).join(", ")}. Unanswered questions score zero.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => { setConfirmOpen(false); quiz.goTo(quiz.unanswered[0]); }}>Go to first unanswered</Button>
            <Button onClick={() => { setConfirmOpen(false); doSubmit(); }}>Submit anyway</Button>
          </>
        }
      />
    </Container>
  );
}
