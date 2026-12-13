"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DemoShell, LiveEquationBar, PresetBar, Readout, Slider } from "./shared";

const TRACK = 20; // metres; the block wraps around so the motion can be watched indefinitely

/** Frictionless block: a = F / m, integrated with a small time step. */
export function ForceDemo() {
  const [mass, setMass] = useState(5);
  const [force, setForce] = useState(20);
  const [hl, setHl] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [sim, setSim] = useState({ x: 0, v: 0, t: 0 });
  const live = useRef({ x: 0, v: 0, t: 0 });
  const params = useRef({ mass, force });
  params.current = { mass, force };

  const a = force / mass;

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = live.current;
      const acc = params.current.force / params.current.mass;
      s.v += acc * dt;
      s.x += s.v * dt;
      s.t += dt;
      setSim({ ...s });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const reset = () => { setRunning(false); live.current = { x: 0, v: 0, t: 0 }; setSim({ x: 0, v: 0, t: 0 }); };

  const wrapped = ((sim.x % TRACK) + TRACK) % TRACK;
  const px = 30 + (wrapped / TRACK) * 480;
  const size = 26 + mass * 1.6;
  const arrowLen = Math.min(120, Math.abs(force) * 2.4);
  const dir = Math.sign(force);
  const solved = Math.abs(a - 5) < 0.05;

  return (
    <DemoShell
      title="Force and mass simulator"
      description="A block on a frictionless surface. Choose a mass and a net force, then press Apply force. Try a force of 0 after the block is moving."
      challenge={{
        goal: "Tune mass and net force so the block accelerates at exactly +5.00 m/s².",
        hint: "Hint: use a = F ÷ m (for example, 40 N on an 8 kg block, or 25 N on 5 kg).",
        solved,
      }}
      presets={
        <PresetBar
          presets={[
            { label: "Light & nimble", active: mass === 2 && force === 20, onSelect: () => { setMass(2); setForce(20); } },
            { label: "Heavy crate", active: mass === 10 && force === 20, onSelect: () => { setMass(10); setForce(20); } },
            { label: "Zero net force", active: force === 0, onSelect: () => { setForce(0); } },
          ]}
        />
      }
      equation={
        <LiveEquationBar
          activeId={hl}
          onHighlight={setHl}
          parts={[
            { symbol: "a", value: `${a > 0 ? "+" : ""}${a.toFixed(2)} m/s²` },
            { op: "=" },
            { id: "force", symbol: "F", value: `${force} N`, tone: "danger" },
            { op: "÷" },
            { id: "mass", symbol: "m", value: `${mass} kg`, tone: "accent" },
          ]}
        />
      }
      controls={
        <>
          <Slider label="Mass (m)" value={mass} min={1} max={20} unit="kg" onChange={setMass} />
          <Slider label="Net force (F)" value={force} min={-50} max={50} step={5} unit="N" hint="Negative pushes to the left." onChange={setForce} />
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setRunning((r) => !r)}>
              {running ? <><Pause className="h-4 w-4" strokeWidth={1.75} aria-hidden /> Pause</> : <><Play className="h-4 w-4" strokeWidth={1.75} aria-hidden /> Apply force</>}
            </Button>
            <Button size="sm" variant="secondary" onClick={reset}><RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden /> Reset</Button>
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Acceleration (a = F/m)" value={`${a > 0 ? "+" : ""}${a.toFixed(2)}`} unit="m/s²" tone="accent" />
          <Readout label="Velocity" value={sim.v.toFixed(2)} unit="m/s" />
          <Readout label="Elapsed" value={sim.t.toFixed(1)} unit="s" />
          <div className="col-span-2 rounded-lg border border-line bg-canvas/60 px-3.5 py-3 sm:col-span-3">
            <p className="text-xs text-muted">Law in action</p>
            <p className="mt-1 text-sm">
              {force === 0 ? "Net force is zero, so there is no acceleration (First Law): velocity stays constant."
                : `F = ma → a = ${Math.abs(force)} N ÷ ${mass} kg = ${Math.abs(a).toFixed(2)} m/s². Doubling the mass would halve it.`}
            </p>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 540 190" className="h-auto w-full" role="img" aria-label={`Block of ${mass} kilograms with a ${force} newton force, acceleration ${a.toFixed(2)}`}>
        <defs>
          <marker id="fd-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" fill="#B65F59" />
          </marker>
        </defs>
        <line x1="10" y1="140" x2="530" y2="140" stroke="#242722" />
        {Array.from({ length: 21 }, (_, i) => (
          <line key={i} x1={30 + i * 24} y1="140" x2={30 + i * 24} y2={i % 5 === 0 ? 150 : 145} stroke="#242722" strokeOpacity="0.5" />
        ))}
        <text x="30" y="168" fontSize="10" fill="#686C66" fontFamily="var(--font-mono)">0 m</text>
        <text x="510" y="168" fontSize="10" fill="#686C66" fontFamily="var(--font-mono)" textAnchor="end">{TRACK} m (track wraps)</text>
        <rect
          x={px - size / 2}
          y={140 - size}
          width={size}
          height={size}
          rx="4"
          fill="#526B5B"
          stroke={hl === "mass" ? "#242722" : "none"}
          strokeWidth={hl === "mass" ? "3" : "0"}
          opacity={hl === "force" ? "0.55" : "1"}
        />
        <text x={px} y={140 - size / 2 + 4} textAnchor="middle" fontSize="11" fill="#fff" fontFamily="var(--font-mono)">{mass} kg</text>
        {dir !== 0 && (
          <g opacity={hl === "mass" ? "0.35" : "1"}>
            <line
              x1={px} y1={140 - size - 16} x2={px + dir * arrowLen} y2={140 - size - 16}
              stroke="#B65F59"
              strokeWidth={hl === "force" ? "5" : "3"}
              markerEnd="url(#fd-arr)"
            />
            <text x={px + dir * arrowLen / 2} y={140 - size - 24} textAnchor="middle" fontSize="11" fontWeight={hl === "force" ? "700" : "400"} fill="#B65F59" fontFamily="var(--font-mono)">{Math.abs(force)} N</text>
          </g>
        )}
      </svg>
    </DemoShell>
  );
}
