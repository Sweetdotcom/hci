"use client";

import { useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { Card, Eyebrow, LoadingState } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { useProgress } from "@/hooks/useProgress";

export default function SettingsPage() {
  const { ready, resetProgress } = useProgress();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  if (!ready) return <Container className="py-10"><LoadingState /></Container>;

  return (
    <Container narrow className="py-10 sm:py-14">
      <Eyebrow>Settings</Eyebrow>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Settings</h1>
      <p className="mt-2 text-muted">Your progress is stored in this browser only.</p>

      <Card className="mt-8 p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-danger-light text-danger"><Trash2 className="h-5 w-5" aria-hidden /></div>
          <div className="flex-1">
            <h2 className="font-semibold">Reset progress</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Deletes all quiz scores, attempts, answers, lesson progress and unlocked modules. Module 01 will be the only one available afterwards. This can’t be undone.
            </p>
            <Button variant="danger" className="mt-4" onClick={() => { setDone(false); setOpen(true); }}>Reset progress…</Button>
            {done && <p role="status" className="mt-3 text-sm text-success">Progress was reset. You’re back at the start.</p>}
          </div>
        </div>
      </Card>

      <Modal
        open={open} onClose={() => setOpen(false)} title="Reset all progress?"
        description="This permanently clears your scores, answers and unlocked modules in this browser."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={() => { resetProgress(); setOpen(false); setDone(true); }}>
              <AlertTriangle className="h-4 w-4" aria-hidden /> Yes, reset everything
            </Button>
          </>
        }
      />
    </Container>
  );
}
