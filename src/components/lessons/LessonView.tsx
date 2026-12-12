"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, Clock, Lock, Target } from "lucide-react";
import { useEffect, useState } from "react";
import type { ModuleContent } from "@/types/module";
import { useProgress } from "@/hooks/useProgress";
import { isUnlocked, moduleStatus } from "@/lib/quiz-engine";
import { PASS_MARK, QUESTIONS_PER_MODULE } from "@/data/modules";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Badge, Card, Eyebrow, LoadingState, StateMessage } from "@/components/ui/primitives";
import { Container } from "@/components/layout/Container";
import { ModuleIcon } from "@/components/ui/ModuleIcon";
import { Callout, FormulaCard, Glossary, KnowledgeCheckCard, LESSON_STEPS, SectionTitle, Stepper, WorkedExampleCard } from "./LessonParts";
import { VelocityDemo } from "./demos/VelocityDemo";
import { AccelerationDemo } from "./demos/AccelerationDemo";
import { PathDemo } from "./demos/PathDemo";
import { ForceDemo } from "./demos/ForceDemo";
import { GravityDemo } from "./demos/GravityDemo";

const DEMOS = { velocity: VelocityDemo, acceleration: AccelerationDemo, path: PathDemo, force: ForceDemo, gravity: GravityDemo };

export function LessonView({ module: m }: { module: ModuleContent }) {
  const { state, ready, setLessonStep, completeLesson } = useProgress();
  const mp = state.modules[m.id];
  const [step, setStep] = useState(0);
  const [checks, setChecks] = useState<(number | null)[]>(() => m.checks.map(() => null));
  const [initialised, setInitialised] = useState(false);

  // Resume where the student left off (restart from the top if the lesson is already done).
  useEffect(() => {
    if (!ready || initialised) return;
    setStep(mp && !mp.lessonCompleted ? Math.min(mp.lessonStep, 3) : 0);
    setInitialised(true);
  }, [ready, initialised, mp]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "auto" }); }, [step]);

  if (!ready || !initialised) return <Container className="py-10"><LoadingState label="Loading lesson…" /></Container>;

  if (!isUnlocked(state, m.id)) {
    return (
      <Container>
        <StateMessage
          icon={<Lock className="h-5 w-5" aria-hidden />}
          title={`Module ${m.id} is locked`}
          body={`Pass Module ${m.id - 1} with at least ${PASS_MARK}/${QUESTIONS_PER_MODULE} and review your results to unlock “${m.title}”.`}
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

  return (
    <>
      {/* Module top bar */}
      <div className="border-b border-line bg-surface/60">
        <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/dashboard" className="flex items-center gap-1.5 rounded-md py-1 text-sm text-muted transition-colors hover:text-ink">
              <ArrowLeft className="h-4 w-4" aria-hidden /> <span>Dashboard</span>
            </Link>
            <span aria-hidden className="h-4 w-px bg-line" />
            <p className="truncate text-sm"><span className="num text-muted">Module {String(m.id).padStart(2, "0")}</span> <span className="font-medium">{m.title}</span></p>
          </div>
          <Badge tone={status === "completed" ? "success" : status === "in-progress" ? "warning" : "accent"}>
            {status === "completed" ? <><CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Completed</> : status === "in-progress" ? "In progress" : "Not started"}
          </Badge>
        </Container>
      </div>

      <Container narrow className="pb-24 pt-8 sm:pt-10">
        <Stepper current={step} reached={reached} onSelect={goTo} />

        <AnimatePresence mode="wait">
          <motion.article
            key={step}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 space-y-10"
            aria-labelledby="step-title"
          >
            {step === 0 && (
              <>
                <header>
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-light text-accent"><ModuleIcon name={m.icon} className="h-6 w-6" /></div>
                  <Eyebrow className="num">Module {String(m.id).padStart(2, "0")} · Introduction</Eyebrow>
                  <h1 id="step-title" className="mt-2 text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">{m.title}</h1>
                  <p className="mt-3 flex items-center gap-1.5 text-sm text-muted"><Clock className="h-4 w-4" aria-hidden /> About {m.minutes} minutes · 10-question assessment</p>
                </header>
                <div className="space-y-4">{m.intro.map((p) => <p key={p} className="prose-body text-base sm:text-[17px] sm:leading-8">{p}</p>)}</div>
                <section aria-labelledby="obj">
                  <SectionTitle eyebrow="By the end of this module">
                    <span id="obj">Learning objectives</span>
                  </SectionTitle>
                  <ul className="space-y-2.5">
                    {m.objectives.map((o) => (
                      <li key={o} className="flex gap-3 text-[15px] leading-6"><Target className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />{o}</li>
                    ))}
                  </ul>
                </section>
                <section aria-label="Key formulas">
                  <SectionTitle eyebrow="At a glance">Formulas you’ll use</SectionTitle>
                  <div className="grid gap-3 sm:grid-cols-2">{m.formulas.slice(0, 2).map((f) => <FormulaCard key={f.name} formula={f} />)}</div>
                </section>
              </>
            )}

            {step === 1 && (
              <>
                <h1 id="step-title" className="sr-only">Concepts</h1>
                {m.concepts.map((c, i) => (
                  <section key={c.heading}>
                    <SectionTitle eyebrow={`Concept ${i + 1}`}>{c.heading}</SectionTitle>
                    <div className="space-y-3">{c.paragraphs.map((p) => <p key={p} className="prose-body">{p}</p>)}</div>
                    {c.keyIdea && <div className="mt-4"><Callout>{c.keyIdea}</Callout></div>}
                  </section>
                ))}
                <section>
                  <SectionTitle eyebrow="Vocabulary">Important definitions</SectionTitle>
                  <Glossary items={m.definitions} />
                </section>
                <section>
                  <SectionTitle eyebrow="Mathematics">Formulas</SectionTitle>
                  <div className="grid gap-3">{m.formulas.map((f) => <FormulaCard key={f.name} formula={f} />)}</div>
                </section>
                <section aria-label="Interactive demonstration">
                  <Demo />
                </section>
              </>
            )}

            {step === 2 && (
              <>
                <h1 id="step-title" className="sr-only">Examples</h1>
                <section>
                  <SectionTitle eyebrow="In the real world">Practical examples</SectionTitle>
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {m.practical.map((p) => (
                      <li key={p.label}>
                        <Card className="h-full p-4">
                          <p className="text-sm font-semibold">{p.label}</p>
                          <p className="mt-1 text-sm leading-relaxed text-muted">{p.text}</p>
                        </Card>
                      </li>
                    ))}
                  </ul>
                </section>
                <section>
                  <SectionTitle eyebrow="Try it first, then check">Worked examples</SectionTitle>
                  <div className="space-y-4">{m.examples.map((ex, i) => <WorkedExampleCard key={ex.title} ex={ex} index={i} />)}</div>
                </section>
              </>
            )}

            {step === 3 && (
              <>
                <header>
                  <Eyebrow>Knowledge check · not graded</Eyebrow>
                  <h1 id="step-title" className="mt-2 text-3xl font-semibold tracking-tight">Check your understanding</h1>
                  <p className="mt-2 text-muted">Answer these quick questions to confirm the key ideas before the assessment. You get instant feedback.</p>
                </header>
                <div className="space-y-4">
                  {m.checks.map((c, i) => (
                    <KnowledgeCheckCard key={c.prompt} check={c} index={i} value={checks[i]} onChange={(v) => setChecks((prev) => prev.map((x, j) => (j === i ? v : x)))} />
                  ))}
                </div>
                {!checksDone && !lessonDone && <p className="text-sm text-muted">Answer all {m.checks.length} questions to continue.</p>}
              </>
            )}

            {step === 4 && (
              <>
                <header>
                  <Eyebrow>Assessment</Eyebrow>
                  <h1 id="step-title" className="mt-2 text-3xl font-semibold tracking-tight">Lesson complete</h1>
                  <p className="mt-2 text-muted">You’ve covered everything in “{m.title}”. Take the assessment when you’re ready.</p>
                </header>
                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <ClipboardCheck className="mt-0.5 h-6 w-6 text-accent" aria-hidden />
                    <div>
                      <h2 className="font-semibold">{m.title} assessment</h2>
                      <p className="mt-1 text-sm leading-relaxed text-muted">
                        {QUESTIONS_PER_MODULE} multiple-choice questions. Score at least {PASS_MARK}/{QUESTIONS_PER_MODULE} (80%) to pass{m.id < 5 ? " and unlock the next module" : " and complete the course"}.
                      </p>
                      <ButtonLink href={`/assessment/${m.id}`} size="lg" className="mt-5">Go to assessment <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
                    </div>
                  </div>
                </Card>
              </>
            )}
          </motion.article>
        </AnimatePresence>

        {/* Previous / Continue */}
        <div className="mt-12 flex items-center justify-between border-t border-line pt-6">
          <Button variant="secondary" disabled={step === 0} onClick={() => goTo(step - 1)}>
            <ArrowLeft className="h-4 w-4" aria-hidden /> Previous
          </Button>
          {step < LESSON_STEPS.length - 1 && (
            <Button disabled={!canContinue} onClick={next}>
              {step === 3 ? "Finish lesson" : "Continue"} <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          )}
        </div>
      </Container>
    </>
  );
}
