"use client";

import { useState } from "react";
import { DemoShell, LiveEquationBar, PlayControls, PresetBar, Readout, Slider, useTimeline } from "./shared";
import { cn } from "@/lib/cn";

const WORLDS = [
  { name: "Earth", g: 9.8 },
  { name: "Moon", g: 1.62 },
  { name: "Mars", g: 3.71 },
  { name: "Jupiter", g: 24.8 },
];

/** Two balls (a 1 kg reference and the chosen mass) dropped together: no air resistance. */
export function GravityDemo() {
  const [worldIdx, setWorldIdx] = useState(0);
  const [mass, setMass] = useState(5);
  const [height, setHeight] = useState(40);
  const [hl, setHl] = useState<string | null>(null);
  const { g, name } = WORLDS[worldIdx];
  const fallTime = Math.sqrt((2 * height) / g);
  const tl = useTimeline(fallTime);

  const t = tl.p * fallTime;
  const dist = Math.min(height, 0.5 * g * t * t);
  const v = g * t;
  const weight = mass * g;

  const top = 24, bottom = 214;
  const Y = (d: number) => top + (d / height) * (bottom - top);
  const radius = (m: number) => 8 + Math.sqrt(m) * 1.6;
  const solved = Math.abs(fallTime - 2.0) <= 0.1;

  return (
    <DemoShell
      title="Free-fall lab"
      description="No air resistance. A 1 kg reference ball and your chosen mass are released together. Compare their fall with their weights."
      challenge={{
        goal: "Adjust world and drop height so both balls land in 2.00 s (±0.10 s).",
        hint: "Hint: t = √(2h/g). Try 20 m on Earth or 50 m on Jupiter — mass does not change fall time.",
        solved,
      }}
      presets={
        <PresetBar
          presets={[
            { label: "Earth · 20 m", active: worldIdx === 0 && height === 20, onSelect: () => { setWorldIdx(0); setHeight(20); tl.reset(); } },
            { label: "Moon · 20 m", active: worldIdx === 1 && height === 20, onSelect: () => { setWorldIdx(1); setHeight(20); tl.reset(); } },
            { label: "Jupiter · 80 m", active: worldIdx === 3 && height === 80, onSelect: () => { setWorldIdx(3); setHeight(80); tl.reset(); } },
          ]}
        />
      }
      equation={
        <LiveEquationBar
          activeId={hl}
          onHighlight={setHl}
          parts={[
            { id: "mass", symbol: "W", value: `${weight.toFixed(1)} N`, tone: "accent" },
            { op: "=" },
            { id: "mass", symbol: "m", value: `${mass} kg`, tone: "accent" },
            { op: "×" },
            { symbol: "g", value: `${g}` },
            { op: "·" },
            { id: "height", symbol: "h", value: `${height} m`, tone: "warning" },
            { op: "→" },
            { symbol: "t", value: `${fallTime.toFixed(2)} s` },
          ]}
        />
      }
      controls={
        <>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">World</legend>
            <div className="grid grid-cols-2 gap-2">
              {WORLDS.map((w, i) => (
                <button
                  key={w.name} type="button" aria-pressed={i === worldIdx} onClick={() => { setWorldIdx(i); tl.reset(); }}
                  className={cn("rounded-lg border px-3 py-2 text-left text-sm transition-colors duration-150",
                    i === worldIdx ? "border-accent bg-accent-light font-medium text-accent-dark" : "border-line bg-surface hover:border-accent/40")}
                >
                  {w.name}<span className="num block text-xs font-normal text-muted">{w.g} m/s²</span>
                </button>
              ))}
            </div>
          </fieldset>
          <Slider label="Mass" value={mass} min={1} max={50} unit="kg" onChange={(v) => { setMass(v); tl.reset(); }} />
          <Slider label="Drop height" value={height} min={5} max={100} step={5} unit="m" onChange={(v) => { setHeight(v); tl.reset(); }} />
          <PlayControls playing={tl.playing} onPlay={tl.play} onPause={tl.pause} onReset={tl.reset} playLabel="Drop" />
        </>
      }
      readouts={
        <>
          <Readout label="Fall time (total)" value={fallTime.toFixed(2)} unit="s" tone="accent" />
          <Readout label="Time" value={t.toFixed(2)} unit="s" />
          <Readout label="Speed (v = gt)" value={v.toFixed(1)} unit="m/s" />
          <Readout label="Distance fallen" value={dist.toFixed(1)} unit="m" />
          <Readout label="Mass" value={String(mass)} unit="kg" />
          <Readout label="Weight (W = mg)" value={weight.toFixed(1)} unit="N" tone="accent" />
          <div className="col-span-2 rounded-lg border border-line bg-canvas/60 px-3.5 py-3 sm:col-span-3">
            <p className="text-xs text-muted">What to notice</p>
            <p className="mt-1 text-sm">
              On {name}, g = {g} m/s². The {mass} kg ball weighs {weight.toFixed(1)} N, the 1 kg ball {g.toFixed(1)} N, yet both land at the same time: t = √(2h/g) does not depend on mass.
            </p>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 360 250" className="mx-auto h-auto w-full max-w-md" role="img" aria-label={`Two balls falling ${height} metres on ${name}`}>
        <line x1="20" y1={bottom} x2="340" y2={bottom} stroke="#242722" strokeWidth="1.5" />
        <line x1="20" y1={top} x2="340" y2={top} stroke="#E6E7E2" strokeDasharray="3 4" />
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1="40" y1={Y(f * height)} x2="48" y2={Y(f * height)} stroke={hl === "height" ? "#B58B4B" : "#242722"} strokeWidth={hl === "height" ? "2" : "1"} />
            <text x="36" y={Y(f * height) + 3} fontSize="9" textAnchor="end" fill={hl === "height" ? "#7a5a22" : "#686C66"} fontWeight={hl === "height" ? "700" : "400"} fontFamily="var(--font-mono)">{Math.round(f * height)}</text>
          </g>
        ))}
        {hl === "height" && (
          <line x1="44" y1={top} x2="44" y2={bottom} stroke="#B58B4B" strokeWidth="2.5" />
        )}
        <text x="20" y="12" fontSize="9" fill={hl === "height" ? "#7a5a22" : "#686C66"}>m fallen</text>
        <circle cx="140" cy={Y(dist) - radius(1)} r={radius(1)} fill="#E8EEE8" stroke="#526B5B" strokeWidth="1.5" opacity={hl === "mass" ? "0.45" : "1"} />
        <text x="140" y="240" textAnchor="middle" fontSize="10" fill="#686C66">1 kg</text>
        <circle cx="240" cy={Y(dist) - radius(mass)} r={radius(mass)} fill="#526B5B" stroke={hl === "mass" ? "#242722" : "none"} strokeWidth={hl === "mass" ? "3" : "0"} />
        <text x="240" y="240" textAnchor="middle" fontSize="10" fill={hl === "mass" ? "#242722" : "#686C66"} fontWeight={hl === "mass" ? "700" : "400"}>{mass} kg</text>
      </svg>
    </DemoShell>
  );
}
