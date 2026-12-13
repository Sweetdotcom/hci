"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ChevronRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/layout/Container";
import { PhysicsCardDeck } from "@/components/layout/PhysicsCardDeck";
import { PhysicsReelPlayer } from "@/components/layout/PhysicsReelPlayer";
import { MODULES, PASS_MARK, QUESTIONS_PER_MODULE, TOTAL_MODULES, TOTAL_QUESTIONS } from "@/data/modules";

const ease = [0.22, 1, 0.36, 1] as const;

const LEARNING_RHYTHM = [
  {
    step: "01",
    title: "Explore the simulation first",
    body: "Every module opens with a hands-on lab so you see how vectors, slopes, and forces respond before reading equations.",
  },
  {
    step: "02",
    title: "Inspect every variable",
    body: "Hover or tap any symbol inside an equation to see its SI unit, physical meaning, and matching highlight on the diagram.",
  },
  {
    step: "03",
    title: "Pass 8/10 to unlock the next unit",
    body: "Focused ten-question assessments with step-by-step explanations confirm mastery before moving forward.",
  },
] as const;

export default function LandingPage() {
  return (
    <>
      {/* Hero + Tilted 5-Card Physics Deck */}
      <section className="hero-wash overflow-hidden border-b border-line pb-16 pt-14 sm:pb-20 sm:pt-20">
        <Container>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease }}
            className="mx-auto max-w-2xl text-center"
          >
            <h1 className="font-serif text-[2.75rem] font-medium leading-[1.06] tracking-[-0.02em] text-ink sm:text-[4rem]">
              Understand Motion.
              <br />
              <em className="italic text-accent">Master Mechanics.</em>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
              An interactive introductory physics course across five visual modules—experiment with live motion labs, inspect core formulas, and build real intuition.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ButtonLink href="/dashboard" size="lg">
                Start Learning <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </ButtonLink>
              <ButtonLink href="/#syllabus" variant="secondary" size="lg">
                View Syllabus
              </ButtonLink>
            </div>
            <p className="num mt-6 text-xs text-muted">
              {TOTAL_MODULES} interactive modules · {TOTAL_QUESTIONS} mastery questions · {PASS_MARK}/{QUESTIONS_PER_MODULE} to pass
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease }}
            className="mt-10 sm:mt-14"
          >
            <PhysicsCardDeck />
          </motion.div>
        </Container>
      </section>

      {/* Band 2: Asymmetric Feature Split — Live Physics Reel (Left) + Calm Reading Guide (Right) */}
      <section aria-labelledby="reel-heading" className="border-b border-line bg-surface/55 py-16 sm:py-24">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1.25fr_0.95fr] lg:gap-16">
            <div>
              <PhysicsReelPlayer />
            </div>

            <div>
              <h2 id="reel-heading" className="font-serif text-3xl font-medium leading-tight tracking-[-0.015em] text-ink sm:text-4xl">
                See real mechanics come alive.
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-muted">
                Instead of memorizing static textbook formulas, watch velocity components, acceleration slopes, and forces react in real time.
              </p>

              <ol className="mt-8 divide-y divide-line border-t border-line">
                {LEARNING_RHYTHM.map((item) => (
                  <li key={item.step} className="flex gap-4 py-4">
                    <span className="num pt-0.5 text-xs font-semibold text-accent">{item.step}</span>
                    <div>
                      <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Container>
      </section>

      {/* Band 3: Quiet, Narrow Editorial Syllabus Index */}
      <section id="syllabus" className="scroll-mt-20 py-16 sm:py-24">
        <Container narrow>
          <div className="border-b border-line pb-6">
            <h2 className="font-serif text-3xl font-medium tracking-[-0.015em] text-ink sm:text-4xl">
              Course syllabus
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Work sequentially from Module 01 to Module 05. Each unit takes 25–35 minutes including its interactive lab and assessment.
            </p>
          </div>

          <ol className="divide-y divide-line border-b border-line">
            {MODULES.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/modules/${m.id}`}
                  className="group flex items-center justify-between gap-4 py-5 transition-colors hover:text-accent-dark"
                >
                  <div className="flex min-w-0 items-baseline gap-4 sm:gap-6">
                    <span className="num shrink-0 text-xs font-medium text-muted">
                      {String(m.id).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold tracking-tight text-ink transition-colors group-hover:text-accent-dark">
                        {m.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-muted">{m.summary}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs text-muted">
                    <span className="num hidden sm:inline">{m.minutes} min</span>
                    <ChevronRight
                      className="h-4 w-4 text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent"
                      strokeWidth={1.75}
                      aria-hidden
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-sm text-muted">Ready to begin with Module 01: Speed and Velocity?</p>
            <ButtonLink href="/dashboard" size="lg">
              Open Dashboard <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
