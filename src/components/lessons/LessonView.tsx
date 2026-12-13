"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import type { ModuleContent } from "@/types/module";
import { useProgress } from "@/hooks/useProgress";
import { isUnlocked, moduleStatus } from "@/lib/quiz-engine";
import { PASS_MARK, QUESTIONS_PER_MODULE } from "@/data/modules";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Badge, LoadingState, StateMessage } from "@/components/ui/primitives";
import { Container } from "@/components/layout/Container";
import {
  Callout,
  FormulaCard,
  Glossary,
  KnowledgeCheckCard,
  LESSON_STEPS,
  SectionTitle,
  Stepper,
  WorkedExampleCard,
} from "./LessonParts";
import { VelocityDemo } from "./demos/VelocityDemo";
import { AccelerationDemo } from "./demos/AccelerationDemo";
import { PathDemo } from "./demos/PathDemo";
import { ForceDemo } from "./demos/ForceDemo";
import { GravityDemo } from "./demos/GravityDemo";

const DEMOS = {
  velocity: VelocityDemo,
  acceleration: AccelerationDemo,
  path: PathDemo,
  force: ForceDemo,
  gravity: GravityDemo,
};

export function LessonView({ module: m }: { module: ModuleContent }) {
  const { state, ready, setLessonStep, completeLesson } = useProgress();
  const mp = state.modules[m.id];
  const [step, setStep] = useState(0);
  const [checks, setChecks] = useState<(number | null)[]>(() => m.checks.map(() => null));
  const [retried, setRetried] = useState<boolean[]>(() => m.checks.map(() => false));
  const [initialised, setInitialised] = useState(false);

  // Resume where the student left off (restart from the top if the lesson is already done).
  useEffect(() => {
    if (!ready || initialised) return;
    setStep(mp && !mp.lessonCompleted ? Math.min(mp.lessonStep, 3) : 0);
    setInitialised(true);
  }, [ready, initialised, mp]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "auto" }); }, [step]);

  if (!ready || !initialised) {
    return <Container className="py-10"><LoadingState label="Loading lesson…" /></Container>;
  }

  if (!isUnlocked(state, m.id)) {
    return (
      <Container>
        <StateMessage
          icon={<Lock className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
          title={`Module ${m.id} is locked`}
          body={`Pass Module ${m.id - 1} with at least ${PASS_MARK}/${QUESTIONS_PER_MODULE} to unlock “${m.title}”.`}
          action={<ButtonLink href="/dashboard" variant="secondary">Back to Dashboard</ButtonLink>}
        />
      </Container>
    );
  }

  const status = moduleStatus(state, m.id);
  const reached = Math.max(mp?.lessonStep ?? 0, mp?.lessonCompleted ? 4 : 0);
  const checksDone = checks.every((c) => c !== null);
  const lessonDone = mp?.lessonCompleted === true;
  const Demo = DEMOS[m.demo.kind];

  const goTo = (i: number) => setStep(i);
  const next = () => {
    if (step === 3) { completeLesson(m.id); setStep(4); return; }
    setLessonStep(m.id, step + 1);
    setStep(step + 1);
  };
  const canContinue = step === 3 ? (checksDone || lessonDone) : true;
  const stepPct = ((step + 1) / LESSON_STEPS.length) * 100;

  return (
    <>
      {/* Sticky slim course workspace bar + structured underline tabs */}
      <div className="sticky top-16 z-30 border-b border-line bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/90">
        <div className="h-[2px] w-full bg-line" aria-hidden>
          <div
            className="h-full bg-accent transition-all duration-300"
            style={{ width: `${stepPct}%` }}
          />
        </div>
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 pt-3 pb-1">
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs sm:text-sm">
              <Link href="/dashboard" className="shrink-0 text-muted transition-colors hover:text-ink">
                Dashboard
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted/60" strokeWidth={1.75} aria-hidden />
              <span className="truncate">
                <span className="num text-muted">Module {String(m.id).padStart(2, "0")}</span>
                <span className="mx-1.5 text-line" aria-hidden>·</span>
                <span className="font-medium text-ink">{m.title}</span>
              </span>
            </nav>
            <div className="flex items-center gap-3">
              <span className="num hidden text-xs text-muted sm:inline">
                Step {step + 1} of {LESSON_STEPS.length}
              </span>
              {status === "completed" && (
                <Badge tone="success">
                  <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} aria-hidden /> Passed
                </Badge>
              )}
              {status === "in-progress" && <Badge tone="warning">In progress</Badge>}
            </div>
          </div>
          <Stepper current={step} reached={reached} onSelect={goTo} />
        </Container>
      </div>

      <Container narrow className="pb-24 pt-10 sm:pt-12">
        <AnimatePresence mode="wait">
          <motion.article
            key={step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-10"
            aria-labelledby="step-title"
          >
            {step === 0 && (
              <>
                <header className="border-b border-line pb-8">
                  <p className="num text-xs text-muted">
                    Module {String(m.id).padStart(2, "0")} · {m.minutes} min · 10-question assessment
                  </p>
                  <h1 id="step-title" className="mt-2.5 font-serif text-3xl font-medium tracking-[-0.015em] text-ink sm:text-[2.6rem] sm:leading-[1.12]">
                    {m.title}
                  </h1>
                  <p className="mt-3 text-base leading-7 text-muted">{m.summary}</p>
                </header>

                <div className="space-y-4">
                  {m.intro.map((p) => (
                    <p key={p} className="prose-body text-base sm:text-[17px] sm:leading-8">{p}</p>
                  ))}
                </div>

                <section aria-labelledby="obj" className="border-t border-line pt-8">
                  <SectionTitle>
                    <span id="obj">Learning objectives</span>
                  </SectionTitle>
                  <ul className="divide-y divide-line border-y border-line">
                    {m.objectives.map((o, idx) => (
                      <li key={o} className="flex items-baseline gap-4 py-3 text-[15px] leading-6 text-ink/90">
                        <span className="num text-xs text-accent">{String(idx + 1).padStart(2, "0")}</span>
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section aria-label="Key formulas" className="border-t border-line pt-8">
                  <SectionTitle>Core equations</SectionTitle>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {m.formulas.slice(0, 2).map((f) => (
                      <FormulaCard key={f.name} formula={f} />
                    ))}
                  </div>
                </section>
              </>
            )}

            {step === 1 && (
              <>
                <h1 id="step-title" className="sr-only">Concepts and Interactive Lab</h1>
                <section aria-label="Interactive demonstration">
                  <Demo />
                </section>

                <div className="divide-y divide-line border-t border-line">
                  {m.concepts.map((c, i) => (
                    <section key={c.heading} className="py-8 first:pt-8">
                      <SectionTitle eyebrow={`${String(i + 1).padStart(2, "0")} / ${String(m.concepts.length).padStart(2, "0")}`}>
                        {c.heading}
                      </SectionTitle>
                      <div className="space-y-3.5">
                        {c.paragraphs.map((p) => (
                          <p key={p} className="prose-body">{p}</p>
                        ))}
                      </div>
                      {c.keyIdea && (
                        <div className="mt-5">
                          <Callout>{c.keyIdea}</Callout>
                        </div>
                      )}
                    </section>
                  ))}
                </div>

                <section className="border-t border-line pt-8">
                  <SectionTitle>Equations &amp; units</SectionTitle>
                  <div className="space-y-4">
                    {m.formulas.map((f) => (
                      <FormulaCard key={f.name} formula={f} />
                    ))}
                  </div>
                </section>

                <section className="border-t border-line pt-8">
                  <SectionTitle>Key terms</SectionTitle>
                  <Glossary items={m.definitions} />
                </section>
              </>
            )}

            {step === 2 && (
              <>
                <header className="border-b border-line pb-6">
                  <h1 id="step-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Applications &amp; worked examples
                  </h1>
                  <p className="mt-2 text-sm text-muted">
                    Review how the equations apply in practice, then work through each problem before revealing the solution.
                  </p>
                </header>

                <section>
                  <SectionTitle>Physical context</SectionTitle>
                  <dl className="grid gap-x-8 gap-y-5 border-y border-line py-5 sm:grid-cols-2">
                    {m.practical.map((p) => (
                      <div key={p.label}>
                        <dt className="text-sm font-semibold text-ink">{p.label}</dt>
                        <dd className="mt-1 text-sm leading-relaxed text-muted">{p.text}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section className="pt-2">
                  <SectionTitle>Worked problems</SectionTitle>
                  <div className="space-y-8">
                    {m.examples.map((ex, i) => (
                      <WorkedExampleCard key={ex.title} ex={ex} index={i} />
                    ))}
                  </div>
                </section>
              </>
            )}

            {step === 3 && (
              <>
                <header className="border-b border-line pb-6">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <h1 id="step-title" className="font-serif text-3xl font-medium tracking-[-0.015em] text-ink sm:text-4xl">
                        Check your understanding
                      </h1>
                      <p className="mt-2 text-sm text-muted">
                        Ungraded practice. Test your intuition and retry as needed before taking the module assessment.
                      </p>
                    </div>
                    {/* Mastery-encoded progress pips */}
                    <div className="flex items-center gap-2" aria-label="Practice mastery progress">
                      {m.checks.map((c, i) => {
                        const val = checks[i];
                        const solved = val === c.correct;
                        const wrong = val !== null && val !== c.correct;
                        return (
                          <span
                            key={c.prompt}
                            title={`Practice ${i + 1}: ${solved ? (retried[i] ? "solved on retry" : "first-try mastery") : wrong ? "try again" : "not answered"}`}
                            className={`num flex h-7 w-7 items-center justify-center rounded-md border-2 text-xs font-medium transition-colors ${
                              solved
                                ? retried[i]
                                  ? "border-warning/60 bg-warning-light text-[#7a5a22]"
                                  : "border-success bg-success text-white"
                                : wrong
                                  ? "border-danger/60 bg-danger-light text-[#9d4f4a]"
                                  : "border-accent/50 bg-surface text-accent-dark"
                            }`}
                          >
                            {i + 1}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </header>

                <div className="divide-y divide-line">
                  {m.checks.map((c, i) => (
                    <KnowledgeCheckCard
                      key={c.prompt}
                      check={c}
                      index={i}
                      value={checks[i]}
                      retried={retried[i]}
                      onChange={(v) => {
                        if (v !== c.correct) {
                          setRetried((prev) => prev.map((r, j) => (j === i ? true : r)));
                        }
                        setChecks((prev) => prev.map((x, j) => (j === i ? v : x)));
                      }}
                      onRetry={() => {
                        setRetried((prev) => prev.map((r, j) => (j === i ? true : r)));
                        setChecks((prev) => prev.map((x, j) => (j === i ? null : x)));
                      }}
                    />
                  ))}
                </div>

                {!checksDone && !lessonDone && (
                  <p className="text-sm text-muted">
                    Answer all {m.checks.length} practice questions to mark the lesson complete.
                  </p>
                )}
              </>
            )}

            {step === 4 && (
              <>
                <header className="border-b border-line pb-6">
                  <h1 id="step-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Ready for the module assessment
                  </h1>
                  <p className="mt-2 text-sm text-muted">
                    You have completed the lesson for Module {String(m.id).padStart(2, "0")}: {m.title}.
                  </p>
                </header>

                <dl className="grid grid-cols-3 gap-6 border-b border-line pb-6">
                  <div>
                    <dt className="text-xs text-muted">Questions</dt>
                    <dd className="num mt-1 text-2xl font-medium text-ink">{QUESTIONS_PER_MODULE}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Passing score</dt>
                    <dd className="num mt-1 text-2xl font-medium text-ink">{PASS_MARK}/{QUESTIONS_PER_MODULE}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Retakes</dt>
                    <dd className="mt-1 text-2xl font-medium text-ink">Unlimited</dd>
                  </div>
                </dl>

                <p className="text-sm leading-relaxed text-muted">
                  Score at least {PASS_MARK}/{QUESTIONS_PER_MODULE} (80%) to{" "}
                  {m.id < 5 ? `unlock Module ${String(m.id + 1).padStart(2, "0")}` : "complete the course"}.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <ButtonLink href={`/assessment/${m.id}`} size="lg">
                    Start assessment <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  </ButtonLink>
                  <Button variant="secondary" size="lg" onClick={() => goTo(1)}>
                    Revisit Concepts &amp; Lab
                  </Button>
                </div>
              </>
            )}
          </motion.article>
        </AnimatePresence>

        {/* Previous / Continue footer */}
        <div className="mt-14 flex items-center justify-between border-t border-line pt-6">
          <Button variant="secondary" disabled={step === 0} onClick={() => goTo(step - 1)}>
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            {step > 0 ? LESSON_STEPS[step - 1] : "Previous"}
          </Button>
          {step < LESSON_STEPS.length - 1 && (
            <Button disabled={!canContinue} onClick={next}>
              {step === 3 ? "Finish lesson" : LESSON_STEPS[step + 1]}
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </Button>
          )}
        </div>
      </Container>
    </>
  );
}
