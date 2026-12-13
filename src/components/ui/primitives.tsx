"use client";

import { animate, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-card border border-line bg-surface shadow-card", className)}>{children}</div>;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[11px] font-semibold uppercase tracking-[0.14em] text-muted", className)}>{children}</p>;
}

export function ProgressBar({
  value, label, tone = "accent", className,
}: { value: number; label: string; tone?: "accent" | "success"; className?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}
      className={cn("h-1 w-full overflow-hidden rounded-full bg-line", className)}
    >
      <motion.div
        className={cn("h-full rounded-full", tone === "success" ? "bg-success" : "bg-accent")}
        initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

export function Badge({
  tone = "neutral", children, className,
}: { tone?: "neutral" | "accent" | "success" | "warning" | "danger"; children: ReactNode; className?: string }) {
  const tones = {
    neutral: "bg-black/[0.04] text-muted",
    accent: "bg-accent-light text-accent-dark",
    success: "bg-success-light text-success",
    warning: "bg-warning-light text-[#8a6628]",
    danger: "bg-danger-light text-[#9d4f4a]",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}

/** Smooth number count-up that respects reduced-motion. */
export function CountUp({ to, duration = 0.9, className }: { to: number; duration?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce) { setN(to); return; }
    const c = animate(0, to, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [to, duration, reduce]);
  return <span className={className}>{n}</span>;
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-muted">
      <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" strokeWidth={1.75} aria-hidden />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function StateMessage({
  title, body, action, icon,
}: { title: string; body: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-3 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-warning-light text-warning">
        {icon ?? <AlertTriangle className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
      </div>
      <h1 className="font-serif text-2xl font-medium tracking-[-0.015em] text-ink">{title}</h1>
      <p className="text-sm leading-relaxed text-muted">{body}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
