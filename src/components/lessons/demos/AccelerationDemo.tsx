"use client";

import { useState } from "react";
import { DemoShell, PlayControls, Readout, Slider, useTimeline } from "./shared";

export function AccelerationDemo() {
  const [vi, setVi] = useState(0);
  const [vf, setVf] = useState(20);
  const [t, setT] = useState(5);
  const tl = useTimeline(t);

  const a = (vf - vi) / t;
  const tau = tl.p * t;
  const v = vi + a * tau;
  const x = vi * tau + 0.5 * a * tau * tau;

  // Track extent over the whole motion
  const xs = Array.from({ length: 41 }, (_, i) => { const u = (i / 40) * t; return vi * u + 0.5 * a * u * u; });
  const lo = Math.min(0, ...xs), hi = Math.max(0, ...xs);
  const span = Math.max(1, hi - lo);
  const X = (val: number) => 30 + ((val - lo) / span) * 540;

  // v–t graph geometry
  const gx = (time: number) => 50 + (time / t) * 230;
  const vmax = 20;
  const gy = (vel: number) => 100 - (vel / vmax) * 80;

  const sign = a > 0 ? "Positive: velocity increasing" : a < 0 ? "Negative: velocity decreasing" : "Zero: constant velocity";
  const behaviour = a === 0 ? "Moving at constant velocity" : vi * a > 0 || vi === 0 ? "Speeding up" : "Slowing down";
  const reset = () => tl.reset();

  return (
    <DemoShell
      title="Velocity–time explorer"
      description="Change the velocities and the time interval. The slope of the velocity–time line is the acceleration."
      controls={
        <>
          <Slider label="Initial velocity (vi)" value={vi} min={-20} max={20} unit="m/s" onChange={(n) => { setVi(n); reset(); }} />
          <Slider label="Final velocity (vf)" value={vf} min={-20} max={20} unit="m/s" onChange={(n) => { setVf(n); reset(); }} />
          <Slider label="Time interval (t)" value={t} min={1} max={10} unit="s" onChange={(n) => { setT(n); reset(); }} />
          <PlayControls playing={tl.playing} onPlay={tl.play} onPause={tl.pause} onReset={tl.reset} />
        </>
      }
      readouts={
        <>
          <Readout label="Acceleration" value={`${a > 0 ? "+" : ""}${a.toFixed(2)}`} unit="m/s²" tone="accent" />
          <Readout label="Current velocity" value={v.toFixed(1)} unit="m/s" />
          <Readout label="Position" value={x.toFixed(1)} unit="m" />
          <div className="col-span-2 rounded-lg border border-line bg-canvas/60 px-3.5 py-3 sm:col-span-3">
            <p className="text-xs text-muted">Interpretation</p>
            <p className="mt-1 text-sm font-medium">{sign} · {behaviour}</p>
            <p className="num mt-1 text-xs text-muted">a = ({vf} − ({vi})) / {t} = {a.toFixed(2)} m/s²</p>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 600 260" className="h-auto w-full" role="img" aria-label={`Velocity-time graph from ${vi} to ${vf} metres per second over ${t} seconds, acceleration ${a.toFixed(2)}`}>
        {/* Graph */}
        <text x="20" y="16" fontSize="10" fill="#686C66">v (m/s)</text>
        <line x1="50" y1="20" x2="50" y2="180" stroke="#242722" />
        <line x1="50" y1="100" x2="290" y2="100" stroke="#242722" />
        {[-20, -10, 10, 20].map((g) => (
          <g key={g}>
            <line x1="50" y1={gy(g)} x2="290" y2={gy(g)} stroke="#E6E7E2" />
            <text x="44" y={gy(g) + 3} textAnchor="end" fontSize="9" fill="#686C66" fontFamily="var(--font-mono)">{g}</text>
          </g>
        ))}
        <text x="290" y="114" fontSize="10" fill="#686C66" textAnchor="end">t (s) →  {t}</text>
        <line x1={gx(0)} y1={gy(vi)} x2={gx(t)} y2={gy(vf)} stroke="#526B5B" strokeWidth="2" />
        <circle cx={gx(tau)} cy={gy(v)} r="5" fill="#526B5B" />
        <text x="320" y="40" fontSize="12" fill="#242722" fontFamily="var(--font-mono)">slope = a = {a.toFixed(2)} m/s²</text>
        <text x="320" y="60" fontSize="10" fill="#686C66">t = {tau.toFixed(1)} s</text>
        {/* Track */}
        <line x1="20" y1="230" x2="580" y2="230" stroke="#242722" />
        <line x1={X(0)} y1="222" x2={X(0)} y2="238" stroke="#242722" />
        <text x={X(0)} y="252" textAnchor="middle" fontSize="10" fill="#686C66">start</text>
        <rect x={X(x) - 14} y="206" width="28" height="16" rx="4" fill={a < 0 ? "#B58B4B" : "#526B5B"} />
        <circle cx={X(x) - 7} cy="224" r="3" fill="#242722" />
        <circle cx={X(x) + 7} cy="224" r="3" fill="#242722" />
        {v !== 0 && (
          <line x1={X(x)} y1="198" x2={X(x) + Math.sign(v) * Math.min(60, Math.abs(v) * 2.5)} y2="198" stroke="#526B5B" strokeWidth="2" />
        )}
        <text x={X(x)} y="192" textAnchor="middle" fontSize="9" fill="#526B5B">v</text>
      </svg>
    </DemoShell>
  );
}
