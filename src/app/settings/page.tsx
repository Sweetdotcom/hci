"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { useProgress } from "@/hooks/useProgress";
import { courseStats } from "@/lib/quiz-engine";

export default function SettingsPage() {
  const { state, ready, storageError, resetProgress } = useProgress();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  if (!ready) return <Container className="py-10"><LoadingState /></Container>;

  const stats = courseStats(state);

  return (
    <Container narrow className="py-10 sm:py-14">
      <header className="border-b border-line pb-6">
        <h1 className="font-serif text-3xl font-medium tracking-[-0.015em] text-ink sm:text-4xl">Settings</h1>
        <p className="mt-2 text-sm text-muted">
          Course grading policy and local browser storage for your progress.
        </p>
      </header>

      <div className="divide-y divide-line border-b border-line">
        {/* Local data status */}
        <section className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
          <div className="max-w-md">
            <h2 className="text-sm font-semibold text-ink">Local browser storage</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Lesson steps, quiz attempts, and unlocked modules are saved directly in this browser with no external account required.
            </p>
          </div>
          <div className="shrink-0 text-left sm:text-right">
            <p className="text-sm font-medium text-ink">
              {storageError ? "Unavailable (blocked)" : "Active"}
            </p>
            <p className="num mt-0.5 text-xs text-muted">
              {stats.completed}/{stats.total} modules · {stats.attempts} attempt{stats.attempts === 1 ? "" : "s"}
            </p>
          </div>
        </section>

        {/* Mastery threshold */}
        <section className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
          <div className="max-w-md">
            <h2 className="text-sm font-semibold text-ink">Mastery progression</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Modules unlock sequentially as soon as you pass each 10-question assessment with 8/10 or higher.
            </p>
          </div>
          <div className="shrink-0 text-left sm:text-right">
            <p className="num text-sm font-medium text-ink">8/10 (80%)</p>
            <p className="mt-0.5 text-xs text-muted">Unlimited retakes</p>
          </div>
        </section>

        {/* Reset progress */}
        <section className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-start">
          <div className="max-w-md">
            <h2 className="text-sm font-semibold text-ink">Reset course progress</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Permanently deletes all quiz scores, attempts, answers, and unlocked modules in this browser. Only Module 01 will remain available.
            </p>
            {done && (
              <p role="status" className="mt-2.5 text-sm font-medium text-success">
                Course progress has been reset to Module 01.
              </p>
            )}
          </div>
          <div className="shrink-0">
            <Button variant="danger" size="sm" onClick={() => { setDone(false); setOpen(true); }}>
              Reset progress…
            </Button>
          </div>
        </section>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Reset all course progress?"
        description="This permanently clears your scores, answers, and unlocked modules in this browser. This action cannot be undone."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                resetProgress();
                setOpen(false);
                setDone(true);
              }}
            >
              <AlertTriangle className="h-4 w-4" strokeWidth={1.75} aria-hidden /> Yes, reset everything
            </Button>
          </>
        }
      />
    </Container>
  );
}
