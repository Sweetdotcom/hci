"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/primitives";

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
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        <output htmlFor={id} className="num text-sm">{value} {unit}</output>
      </div>
      <input
        id={id} type="range" className="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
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
        <Button size="sm" onClick={onPause}><Pause className="h-4 w-4" aria-hidden /> Pause</Button>
      ) : (
        <Button size="sm" onClick={onPlay}><Play className="h-4 w-4" aria-hidden /> {playLabel}</Button>
      )}
      <Button size="sm" variant="secondary" onClick={onReset}><RotateCcw className="h-4 w-4" aria-hidden /> Reset</Button>
    </div>
  );
}

export function DemoShell({
  title, description, controls, children, readouts,
}: { title: string; description: string; controls: ReactNode; children: ReactNode; readouts: ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">Interactive demonstration</p>
        <h3 className="mt-1 text-lg font-semibold tracking-tight">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
      </div>
      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="min-w-0 space-y-4">
          <div className="overflow-hidden rounded-lg border border-line bg-canvas/50">{children}</div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{readouts}</div>
        </div>
        <div className="space-y-5">{controls}</div>
      </div>
    </Card>
  );
}
