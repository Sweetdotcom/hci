"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Lock, Send } from "lucide-react";
import { useEffect, useState } from "react";
import type { ModuleContent } from "@/types/module";
import { useQuiz } from "@/hooks/useQuiz";
import { useProgress } from "@/hooks/useProgress";
import { isUnlocked, bestScore } from "@/lib/quiz-engine";
import { optionLetter } from "@/lib/scoring";
import { PASS_MARK, QUESTIONS_PER_MODULE } from "@/data/modules";
import { Button, ButtonLink } from "@/components/ui/Button";
import { LoadingState, StateMessage } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { Container } from "@/components/layout/Container";
import { cn } from "@/lib/cn";

export function AssessmentView({ module: m }: { module: ModuleContent }) {
  const router = useRouter();
  const { state, ready: progressReady } = useProgress();
  const quiz = useQuiz(m.id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Keyboard shortcuts during active exam: A-D / 1-4 select option, Left/Right arrows navigate
  useEffect(() => {
    if (!quiz.started || confirmOpen || submitting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" && (e.target as HTMLInputElement).type !== "radio") return;
      if (tag === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      const map: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 };
      if (k in map && map[k] < quiz.current.options.length) {
        quiz.select(map[k]);
      } else if (e.key === "ArrowRight" && quiz.index < quiz.questions.length - 1) {
        e.preventDefault();
        quiz.goTo(quiz.index + 1);
      } else if (e.key === "ArrowLeft" && quiz.index > 0) {
        e.preventDefault();
        quiz.goTo(quiz.index - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quiz, confirmOpen, submitting]);

  if (!progressReady || !quiz.ready) {
    return <Container className="py-10"><LoadingState label="Preparing assessment…" /></Container>;
  }

  if (!isUnlocked(state, m.id)) {
    return (
      <Container>
        <StateMessage
          icon={<Lock className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
          title={`Module ${m.id} is locked`}
          body={`Pass the Module ${m.id - 1} assessment (${PASS_MARK}/${QUESTIONS_PER_MODULE}) to unlock this assessment.`}
          action={<ButtonLink href="/dashboard" variant="secondary">Back to Dashboard</ButtonLink>}
        />
      </Container>
    );
  }

  const mp = state.modules[m.id];
  if (!mp?.lessonCompleted) {
    return (
      <Container>
        <StateMessage
          icon={<BookOpen className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
          title="Finish the lesson first"
          body="Complete all lesson steps, including the practice check, before taking the assessment."
          action={<ButtonLink href={`/modules/${m.id}`}>Go to lesson</ButtonLink>}
        />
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

  /* ───── Pre-quiz academic cover sheet ───── */
  if (!quiz.started) {
    const best = bestScore(state, m.id);
    const attempts = mp.attempts.length;
    return (
      <Container narrow className="py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted sm:text-sm">
          <Link href="/dashboard" className="hover:text-ink">Dashboard</Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted/60" strokeWidth={1.75} aria-hidden />
          <Link href={`/modules/${m.id}`} className="hover:text-ink">
            Module {String(m.id).padStart(2, "0")}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted/60" strokeWidth={1.75} aria-hidden />
          <span className="text-ink">Assessment</span>
        </nav>

        <header className="mt-6 border-b border-line pb-6">
          <p className="num text-xs text-muted">Module {String(m.id).padStart(2, "0")} · Mastery Assessment</p>
          <h1 className="mt-2 font-serif text-3xl font-medium tracking-[-0.015em] text-ink sm:text-4xl">{m.title}</h1>
        </header>

        <dl className="grid grid-cols-3 gap-6 border-b border-line py-6">
          <div>
            <dt className="text-xs text-muted">Questions</dt>
            <dd className="num mt-1 text-2xl font-medium text-ink">{QUESTIONS_PER_MODULE}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Passing score</dt>
            <dd className="num mt-1 text-2xl font-medium text-ink">{PASS_MARK}/{QUESTIONS_PER_MODULE} (80%)</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{attempts > 0 ? "Best score" : "Attempts"}</dt>
            <dd className="num mt-1 text-2xl font-medium text-ink">
              {attempts > 0 ? `${best}/${QUESTIONS_PER_MODULE}` : "0"}
            </dd>
          </div>
        </dl>

        <ul className="space-y-2.5 border-b border-line py-6 text-sm leading-relaxed text-muted">
          <li>Score at least <strong className="font-medium text-ink">80% (8/10)</strong> to pass and unlock the next module.</li>
          <li>Each question has four options and one correct answer worth 1 point.</li>
          <li>You may move freely between questions and revise answers before submitting.</li>
          <li>Full explanations are shown immediately after submission; retakes are unlimited.</li>
        </ul>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={quiz.start}>
            Start assessment <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </Button>
          <ButtonLink href={`/modules/${m.id}`} variant="secondary" size="lg">
            Review lesson
          </ButtonLink>
        </div>
      </Container>
    );
  }

  /* ───── Distraction-free exam view ───── */
  const q = quiz.current;
  const isLast = quiz.index === quiz.questions.length - 1;
  const selected = quiz.answers[quiz.index];
  const pct = ((quiz.index + 1) / quiz.questions.length) * 100;

  return (
    <>
      {/* Subtle sticky top progress strip */}
      <div className="sticky top-16 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="h-[2px] w-full bg-line" aria-hidden>
          <div className="h-full bg-accent transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
        <Container narrow className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs sm:text-sm">
          <p className="truncate text-muted">
            <span className="num">Module {String(m.id).padStart(2, "0")}</span>
            <span className="mx-1.5 text-line" aria-hidden>·</span>
            <span className="font-medium text-ink">{m.title}</span>
          </p>
          <p className="num text-muted" aria-live="polite">
            Question {quiz.index + 1} of {quiz.questions.length} · {quiz.answeredCount} answered
          </p>
        </Container>
      </div>

      <Container narrow className="py-8 sm:py-12">
        {/* Compact question jump strip */}
        <nav aria-label="Question navigator" className="border-b border-line pb-5">
          <ol className="flex flex-wrap gap-1.5">
            {quiz.questions.map((_, i) => {
              const answered = quiz.answers[i] !== null;
              const active = i === quiz.index;
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => quiz.goTo(i)}
                    aria-label={`Question ${i + 1}, ${answered ? "answered" : "unanswered"}${active ? ", current" : ""}`}
                    aria-current={active ? "step" : undefined}
                    className={cn(
                      "num flex h-8 w-8 items-center justify-center rounded-lg border-2 text-xs font-medium transition-all duration-150",
                      active
                        ? "border-accent bg-surface text-accent-dark ring-2 ring-accent/20"
                        : answered
                          ? "border-accent/40 bg-accent-light text-accent-dark"
                          : "border-line bg-surface text-muted hover:border-accent/40 hover:text-ink",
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
            key={q.id}
            custom={quiz.direction}
            initial={{ opacity: 0, x: quiz.direction * 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: quiz.direction * -10 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 min-w-0"
          >
            <legend className="w-full">
              <span className="num text-xs text-muted">
                Question {quiz.index + 1} of {quiz.questions.length}
              </span>
              <span className="mt-2 block font-serif text-xl font-medium leading-snug tracking-[-0.01em] text-ink sm:text-[1.6rem]">
                {q.prompt}
              </span>
            </legend>

            {/* Clean divided answer rows with keyboard-like keycaps */}
            <div className="mt-7 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {q.options.map((opt, i) => {
                const isSel = selected === i;
                return (
                  <label key={i} className="block cursor-pointer">
                    <input
                      type="radio"
                      name={q.id}
                      value={i}
                      checked={isSel}
                      onChange={() => quiz.select(i)}
                      className="peer sr-only"
                    />
                    <span
                      className={cn(
                        "flex items-start gap-4 px-4 py-4 text-[15px] leading-snug transition-colors duration-150 sm:px-5",
                        "peer-focus-visible:bg-accent-light/60 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-inset peer-focus-visible:ring-accent",
                        isSel ? "bg-accent-light/70 text-ink" : "hover:bg-canvas/70",
                      )}
                    >
                      <span
                        className={cn(
                          "num mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded border text-xs font-medium transition-colors",
                          isSel
                            ? "border-accent bg-accent text-white shadow-none"
                            : "border-line border-b-2 bg-canvas text-muted",
                        )}
                      >
                        {isSel ? <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden /> : optionLetter(i)}
                      </span>
                      <span className="pt-0.5 text-ink">
                        <span className="sr-only">Option {optionLetter(i)}: </span>
                        {opt}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </motion.fieldset>
        </AnimatePresence>

        <div className="mt-10 flex items-center justify-between gap-3 border-t border-line pt-6">
          <Button variant="secondary" disabled={quiz.index === 0} onClick={() => quiz.goTo(quiz.index - 1)}>
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            <span className="hidden sm:inline">Previous question</span>
            <span className="sm:hidden">Previous</span>
          </Button>
          {isLast ? (
            <Button onClick={onSubmitClick} disabled={submitting}>
              <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden /> Submit assessment
            </Button>
          ) : (
            <Button onClick={() => quiz.goTo(quiz.index + 1)}>
              <span className="hidden sm:inline">Next question</span>
              <span className="sm:hidden">Next</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </Button>
          )}
        </div>

        <p className="num mt-4 hidden text-center text-[11px] text-muted sm:block">
          Keyboard shortcuts: A–D to select · ← / → to navigate
        </p>

        <Modal
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          title="Submit with unanswered questions?"
          description={`You haven’t answered ${quiz.unanswered.length === 1 ? "1 question" : `${quiz.unanswered.length} questions`}: ${quiz.unanswered.map((i) => i + 1).join(", ")}. Unanswered questions score zero.`}
          footer={
            <>
              <Button variant="secondary" onClick={() => { setConfirmOpen(false); quiz.goTo(quiz.unanswered[0]); }}>
                Go to first unanswered
              </Button>
              <Button onClick={() => { setConfirmOpen(false); doSubmit(); }}>
                Submit anyway
              </Button>
            </>
          }
        />
      </Container>
    </>
  );
}
