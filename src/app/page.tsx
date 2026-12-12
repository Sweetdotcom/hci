"use client";

import { motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/primitives";
import { ModuleIcon } from "@/components/ui/ModuleIcon";
import { Container } from "@/components/layout/Container";
import { HeroIllustration } from "@/components/layout/HeroIllustration";
import { MODULES, PASS_MARK, QUESTIONS_PER_MODULE, TOTAL_MODULES, TOTAL_QUESTIONS } from "@/data/modules";

const ease = [0.22, 1, 0.36, 1] as const;

export default function LandingPage() {
  const stats = [
    { value: TOTAL_MODULES, label: "Lessons" },
    { value: TOTAL_QUESTIONS, label: "Assessment questions" },
    { value: `${PASS_MARK}/${QUESTIONS_PER_MODULE}`, label: "To pass each module" },
  ];
  return (
    <>
      <section className="border-b border-line">
        <Container className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
            <Eyebrow className="text-accent">Physics</Eyebrow>
            <h1 className="mt-4 text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
              Understand Motion.
              <br />
              <span className="text-accent">Master Mechanics.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
              Motion &amp; Mechanics is a focused course in introductory physics. Work through five short lessons, explore each idea with
              an interactive demonstration, then prove it in a ten-question assessment that unlocks the next topic.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/dashboard" size="lg">
                Start Learning <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/#topics" variant="secondary" size="lg">Explore Topics</ButtonLink>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1 text-xs leading-snug text-muted">{s.label}</dt>
                  <dd className="num text-3xl font-medium">{s.value}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
          <motion.div
            className="rounded-card border border-line bg-surface p-4 shadow-card sm:p-6"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.1, ease }}
          >
            <HeroIllustration />
            <p className="mt-3 text-xs text-muted">Fig. 1 — Equal time intervals; arrows show instantaneous velocity.</p>
          </motion.div>
        </Container>
      </section>

      <section id="topics" className="scroll-mt-20 py-16 sm:py-20">
        <Container>
          <Eyebrow>The curriculum</Eyebrow>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight">Five modules, one clear path.</h2>
          <p className="mt-3 max-w-xl text-muted">
            Each module must be passed with at least 8 out of 10 before the next one opens.
          </p>
          <ol className="mt-10 divide-y divide-line border-y border-line">
            {MODULES.map((m, i) => (
              <motion.li
                key={m.id}
                initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.3, delay: i * 0.04, ease }}
                className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-1 py-5 sm:grid-cols-[3rem_auto_1fr_auto]"
              >
                <span className="num text-sm text-muted">{String(m.id).padStart(2, "0")}</span>
                <span className="hidden h-10 w-10 items-center justify-center rounded-lg bg-accent-light text-accent sm:flex">
                  <ModuleIcon name={m.icon} className="h-5 w-5" />
                </span>
                <div className="col-start-2 sm:col-start-auto">
                  <h3 className="font-medium">{m.title}</h3>
                  <p className="text-sm text-muted">{m.summary}</p>
                </div>
                <span className="col-start-2 flex items-center gap-1.5 text-xs text-muted sm:col-start-auto">
                  <Clock className="h-3.5 w-3.5" aria-hidden /> {m.minutes} min · 10 questions
                </span>
              </motion.li>
            ))}
          </ol>
          <div className="mt-10">
            <ButtonLink href="/dashboard" size="lg">Start Learning <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
