"use client";

import { useState } from "react";
import { DemoShell, PlayControls, Readout, Slider, useTimeline } from "./shared";

/** Straight-line track: the object goes out, then back, covering `distance` and ending `displacement` from the start. */
export function VelocityDemo() {
  const [distance, setDistance] = useState(60);
  const [displacement, setDisplacement] = useState(20);
  const [time, setTime] = useState(6);
  const tl = useTimeline(time);

  const s = Math.max(-distance, Math.min(distance, displacement));
  const out = (distance + s) / 2; // furthest point reached (positive side)
  const covered = tl.p * distance;
  const pos = covered <= out ? covered : out - (covered - out);
  const speed = distance / time;
  const velocity = s / time;

  const lo = Math.min(0, s), hi = Math.max(out, s, 0);
  const span = Math.max(1, hi - lo);
  const X = (v: number) => 36 + ((v - lo) / span) * 528;
  const reset = () => tl.reset();

  return (
    <DemoShell
      title="Out-and-back track"
      description="Set the total distance travelled, the final displacement and the time. The object goes out to a turning point and returns so both values are satisfied."
      controls={
        <>
          <Slider label="Distance travelled" value={distance} min={10} max={100} step={5} unit="m" onChange={(v) => { setDistance(v); reset(); }} />
          <Slider label="Displacement" value={s} min={-distance} max={distance} step={5} unit="m" hint="Final position relative to the start. Cannot exceed the distance." onChange={(v) => { setDisplacement(v); reset(); }} />
          <Slider label="Elapsed time" value={time} min={1} max={20} unit="s" onChange={(v) => { setTime(v); reset(); }} />
          <PlayControls playing={tl.playing} onPlay={tl.play} onPause={tl.pause} onReset={tl.reset} />
        </>
      }
      readouts={
        <>
          <Readout label="Average speed" value={speed.toFixed(2)} unit="m/s" tone="accent" />
          <Readout label="Average velocity" value={`${velocity >= 0 ? "+" : ""}${velocity.toFixed(2)}`} unit="m/s" tone="accent" />
          <Readout label="Distance so far" value={covered.toFixed(1)} unit="m" />
          <Readout label="Position" value={pos.toFixed(1)} unit="m" />
          <Readout label="Time" value={(tl.p * time).toFixed(1)} unit="s" />
          <Readout label="Displacement" value={`${s >= 0 ? "+" : ""}${s}`} unit="m" />
        </>
      }
    >
      <svg viewBox="0 0 600 170" className="h-auto w-full" role="img" aria-label={`Track showing an object travelling ${distance} metres with a displacement of ${s} metres`}>
        <defs>
          <marker id="vd-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" fill="#526B5B" />
          </marker>
        </defs>
        {/* axis */}
        <line x1="20" y1="110" x2="580" y2="110" stroke="#242722" strokeWidth="1" />
        {[lo, 0, hi].filter((v, i, a) => a.indexOf(v) === i).map((v) => (
          <g key={v}>
            <line x1={X(v)} y1="106" x2={X(v)} y2="114" stroke="#242722" />
            <text x={X(v)} y="130" textAnchor="middle" fontSize="11" fill="#686C66" fontFamily="var(--font-mono)">{v.toFixed(v % 1 ? 1 : 0)} m</text>
          </g>
        ))}
        {/* legs */}
        <line x1={X(0)} y1="36" x2={X(out)} y2="36" stroke="#526B5B" strokeWidth="2" opacity="0.35" />
        <line x1={X(out)} y1="50" x2={X(s)} y2="50" stroke="#B58B4B" strokeWidth="2" opacity="0.5" />
        <text x="24" y="30" fontSize="10" fill="#686C66">Out</text>
        <text x="24" y="64" fontSize="10" fill="#686C66">Back</text>
        {/* displacement */}
        {Math.abs(s) > 0.01 && (
          <line x1={X(0)} y1="150" x2={X(s)} y2="150" stroke="#526B5B" strokeWidth="2" markerEnd="url(#vd-arr)" />
        )}
        <text x="24" y="166" fontSize="10" fill="#526B5B">Displacement</text>
        {/* start & object */}
        <circle cx={X(0)} cy="110" r="4" fill="#fff" stroke="#242722" />
        <rect x={X(pos) - 11} y="86" width="22" height="18" rx="4" fill="#526B5B" />
        <circle cx={X(pos) - 5} cy="106" r="3" fill="#242722" />
        <circle cx={X(pos) + 5} cy="106" r="3" fill="#242722" />
      </svg>
    </DemoShell>
  );
}
