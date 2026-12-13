"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Pause, Play, RotateCcw, Target } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

/** Drives a 0→1 progress value in real time. */
export function useTimeline(durationSec: number) {
  const [p, setP] = useState(0);
  const [playing, setPlaying] = useState(false);
  const pRef = useRef(0);
  const dur = useRef(durationSec);
  dur.current = Math.max(0.1, durationSec);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      pRef.current = Math.min(1, pRef.current + dt / dur.current);
      setP(pRef.current);
      if (pRef.current >= 1) { setPlaying(false); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const set = useCallback((v: number) => { pRef.current = v; setP(v); }, []);
  const play = useCallback(() => { if (pRef.current >= 1) set(0); setPlaying(true); }, [set]);
  const pause = useCallback(() => setPlaying(false), []);
  const reset = useCallback(() => { setPlaying(false); set(0); }, [set]);
  return { p, playing, play, pause, reset, set };
}

export function Slider({
  label, value, min, max, step = 1, unit, onChange, hint,
}: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void; hint?: string }) {
  const id = label.replace(/\W+/g, "-").toLowerCase();
  const pct = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;
  const trackStyle = { "--range-pct": `${pct}%` } as CSSProperties;

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
        <output htmlFor={id} className="num rounded bg-accent-light/70 px-1.5 py-0.5 text-xs font-medium text-accent-dark">
          {value} {unit}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="range"
        style={trackStyle}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function PresetBar({
  presets,
  label = "Presets",
}: {
  presets: { label: string; active?: boolean; onSelect: () => void }[];
  label?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-muted">{label}</span>
      {presets.map((pr) => (
        <button
          key={pr.label}
          type="button"
          aria-pressed={pr.active}
          onClick={pr.onSelect}
          className={cn(
            "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150",
            pr.active
              ? "border-accent bg-accent-light text-accent-dark"
              : "border-line bg-surface text-muted hover:border-accent/40 hover:text-ink",
          )}
        >
          {pr.label}
        </button>
      ))}
    </div>
  );
}

export function Readout({ label, value, unit, tone }: { label: string; value: string; unit?: string; tone?: "accent" }) {
  return (
    <div className="rounded-lg border border-line bg-canvas/60 px-3.5 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className={`num mt-1 text-lg font-medium ${tone === "accent" ? "text-accent-dark" : ""}`}>
        {value} {unit && <span className="text-xs font-normal text-muted">{unit}</span>}
      </p>
    </div>
  );
}

export function PlayControls({
  playing, onPlay, onPause, onReset, playLabel = "Play",
}: { playing: boolean; onPlay: () => void; onPause: () => void; onReset: () => void; playLabel?: string }) {
  return (
    <div className="flex gap-2">
      {playing ? (
        <Button size="sm" onClick={onPause}><Pause className="h-4 w-4" strokeWidth={1.75} aria-hidden /> Pause</Button>
      ) : (
        <Button size="sm" onClick={onPlay}><Play className="h-4 w-4" strokeWidth={1.75} aria-hidden /> {playLabel}</Button>
      )}
      <Button size="sm" variant="secondary" onClick={onReset}><RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden /> Reset</Button>
    </div>
  );
}

export interface EquationPart {
  id?: string;
  symbol?: string;
  value?: string;
  op?: string;
  tone?: "accent" | "warning" | "danger" | "ink";
}

/** Live substituted equation bar that links symbols to diagram elements. */
export function LiveEquationBar({
  parts,
  activeId,
  onHighlight,
}: {
  parts: EquationPart[];
  activeId: string | null;
  onHighlight: (id: string | null) => void;
}) {
  const toneClass = (tone: EquationPart["tone"], active: boolean) => {
    if (active) {
      if (tone === "warning") return "border-warning bg-warning text-white";
      if (tone === "danger") return "border-danger bg-danger text-white";
      return "border-accent bg-accent text-white";
    }
    if (tone === "warning") return "border-warning/35 bg-warning-light/80 text-[#7a5a22] hover:border-warning";
    if (tone === "danger") return "border-danger/35 bg-danger-light/80 text-[#9d4f4a] hover:border-danger";
    if (tone === "ink") return "border-line bg-canvas text-ink hover:border-accent/50";
    return "border-accent/30 bg-accent-light/80 text-accent-dark hover:border-accent";
  };

  return (
    <div className="rounded-lg border border-line bg-surface px-3.5 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs sm:text-[13px]">
          {parts.map((p, idx) =>
            p.op !== undefined ? (
              <span key={`op-${idx}`} className="px-0.5 text-muted">
                {p.op}
              </span>
            ) : p.id ? (
              <button
                key={`${p.id}-${idx}`}
                type="button"
                aria-pressed={activeId === p.id}
                onMouseEnter={() => onHighlight(p.id!)}
                onMouseLeave={() => onHighlight(null)}
                onFocus={() => onHighlight(p.id!)}
                onBlur={() => onHighlight(null)}
                onClick={() => onHighlight(activeId === p.id ? null : p.id!)}
                className={cn(
                  "num inline-flex items-baseline gap-1 rounded-md border px-2 py-0.5 font-medium transition-all duration-150",
                  toneClass(p.tone, activeId === p.id),
                )}
              >
                <span>{p.symbol}</span>
                {p.value && <span className="opacity-85">= {p.value}</span>}
              </button>
            ) : (
              <span key={`txt-${idx}`} className="num font-semibold text-ink">
                {p.symbol}
                {p.value ? ` = ${p.value}` : ""}
              </span>
            ),
          )}
        </div>
        <span className="text-[11px] text-muted">Hover a term to highlight diagram</span>
      </div>
    </div>
  );
}

export interface LabChallenge {
  goal: string;
  solved: boolean;
  hint?: string;
}

export function DemoShell({
  title,
  description,
  controls,
  children,
  readouts,
  presets,
  equation,
  challenge,
}: {
  title: string;
  description: string;
  controls: ReactNode;
  children: ReactNode;
  readouts: ReactNode;
  presets?: ReactNode;
  equation?: ReactNode;
  challenge?: LabChallenge;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">Interactive Physics Lab</p>
        <h3 className="mt-1 text-lg font-semibold tracking-tight">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
      </div>

      {challenge && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 text-sm transition-colors duration-300 sm:px-6",
            challenge.solved ? "border-success/25 bg-success-light/70" : "border-line bg-canvas/70",
          )}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-2.5">
            <span
              className={cn(
                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                challenge.solved ? "bg-success text-white" : "bg-accent-light text-accent",
              )}
            >
              {challenge.solved ? (
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
              ) : (
                <Target className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              )}
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Lab Challenge</p>
              <p className="text-sm text-ink">{challenge.goal}</p>
              {!challenge.solved && challenge.hint && (
                <p className="mt-0.5 text-xs text-muted">{challenge.hint}</p>
              )}
            </div>
          </div>

          <AnimatePresence>
            {challenge.solved && (
              <motion.span
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-surface px-3 py-1 text-xs font-semibold text-success shadow-card"
              >
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                Challenge Solved!
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      )}

      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_16.5rem]">
        <div className="min-w-0 space-y-4">
          <div className="dot-grid overflow-hidden rounded-lg border border-line p-2">{children}</div>
          {equation}
          {presets && <div className="pt-0.5">{presets}</div>}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{readouts}</div>
        </div>
        <div className="space-y-5">{controls}</div>
      </div>
    </Card>
  );
}
