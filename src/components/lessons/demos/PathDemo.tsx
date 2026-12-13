"use client";

import { useMemo, useState } from "react";
import { DemoShell, LiveEquationBar, PlayControls, PresetBar, Readout, useTimeline } from "./shared";
import { cn } from "@/lib/cn";

interface Route { name: string; points: [number, number][] }
const ROUTES: Route[] = [
  { name: "Straight walk", points: [[0, 0], [8, 0]] },
  { name: "L-shaped path", points: [[0, 0], [6, 0], [6, 4]] },
  { name: "Zig-zag", points: [[0, 0], [3, 4], [6, 0], [9, 4]] },
  { name: "Round trip", points: [[0, 0], [7, 0], [7, 4], [0, 4], [0, 0]] },
];

export function PathDemo() {
  const [routeIdx, setRouteIdx] = useState(1);
  const [hl, setHl] = useState<string | null>(null);
  const route = ROUTES[routeIdx];
  const { segs, total } = useMemo(() => {
    const segs = route.points.slice(1).map((pt, i) => {
      const [x0, y0] = route.points[i];
      return { x0, y0, x1: pt[0], y1: pt[1], len: Math.hypot(pt[0] - x0, pt[1] - y0) };
    });
    return { segs, total: segs.reduce((n, s) => n + s.len, 0) };
  }, [route]);
  const tl = useTimeline(Math.max(3, total * 0.6));

  // Current location & traversed points
  const covered = tl.p * total;
  let acc = 0;
  let cur: [number, number] = route.points[0];
  const trail: [number, number][] = [route.points[0]];
  for (const s of segs) {
    if (covered >= acc + s.len) { cur = [s.x1, s.y1]; trail.push(cur); acc += s.len; continue; }
    const f = s.len === 0 ? 0 : (covered - acc) / s.len;
    cur = [s.x0 + (s.x1 - s.x0) * f, s.y0 + (s.y1 - s.y0) * f];
    trail.push(cur);
    break;
  }
  const dx = cur[0] - route.points[0][0], dy = cur[1] - route.points[0][1];
  const disp = Math.hypot(dx, dy);

  const S = 40, ox = 40, oy = 205; // 40 px per metre
  const P = ([x, y]: [number, number]) => `${ox + x * S},${oy - y * S}`;
  const select = (i: number) => { setRouteIdx(i); tl.reset(); };
  const solved = covered > 20 && disp < 0.1;

  return (
    <DemoShell
      title="Path explorer"
      description="Pick a route and play. The solid line is the path (distance); the dashed arrow is the straight line from the start (displacement)."
      challenge={{
        goal: "Complete a walk covering more than 20 m of distance while ending with 0.0 m displacement.",
        hint: "Hint: choose the Round trip route and walk or scrub all the way to the finish.",
        solved,
      }}
      presets={
        <PresetBar
          label="Scrub"
          presets={[
            { label: "Start (0%)", active: tl.p === 0, onSelect: () => { tl.pause(); tl.set(0); } },
            { label: "Halfway (50%)", active: Math.abs(tl.p - 0.5) < 0.02, onSelect: () => { tl.pause(); tl.set(0.5); } },
            { label: "Finish (100%)", active: tl.p >= 0.995, onSelect: () => { tl.pause(); tl.set(1); } },
          ]}
        />
      }
      equation={
        <LiveEquationBar
          activeId={hl}
          onHighlight={setHl}
          parts={[
            { id: "path", symbol: "Distance", value: `${covered.toFixed(1)} m`, tone: "accent" },
            { op: "≥" },
            { id: "disp", symbol: "|Δr|", value: `${disp.toFixed(1)} m`, tone: "warning" },
            { op: "·" },
            { id: "pos", symbol: "(Δx, Δy)", value: `(${dx.toFixed(1)}, ${dy.toFixed(1)})`, tone: "ink" },
          ]}
        />
      }
      controls={
        <>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Route</legend>
            <div className="grid gap-2">
              {ROUTES.map((r, i) => (
                <button
                  key={r.name} type="button" aria-pressed={i === routeIdx} onClick={() => select(i)}
                  className={cn("rounded-lg border px-3 py-2 text-left text-sm transition-colors duration-150",
                    i === routeIdx ? "border-accent bg-accent-light font-medium text-accent-dark" : "border-line bg-surface hover:border-accent/40")}
                >{r.name}</button>
              ))}
            </div>
          </fieldset>
          <PlayControls playing={tl.playing} onPlay={tl.play} onPause={tl.pause} onReset={tl.reset} playLabel="Walk" />
          <div>
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <label htmlFor="path-scrub" className="text-sm font-medium">Scrub along the path</label>
              <output htmlFor="path-scrub" className="num rounded bg-accent-light/70 px-1.5 py-0.5 text-xs font-medium text-accent-dark">
                {Math.round(tl.p * 100)}%
              </output>
            </div>
            <input
              id="path-scrub"
              type="range"
              className="range"
              style={{ ["--range-pct" as string]: `${tl.p * 100}%` }}
              min={0}
              max={1}
              step={0.005}
              value={tl.p}
              onChange={(e) => tl.set(Number(e.target.value))}
            />
          </div>
        </>
      }
      readouts={
        <>
          <Readout label="Distance (path)" value={covered.toFixed(1)} unit="m" tone="accent" />
          <Readout label="Displacement" value={disp.toFixed(1)} unit="m" tone="accent" />
          <Readout label="Net change (x, y)" value={`${dx.toFixed(1)}, ${dy.toFixed(1)}`} unit="m" />
          <div className="col-span-2 rounded-lg border border-line bg-canvas/60 px-3.5 py-3 sm:col-span-3">
            <p className="text-xs text-muted">Full route</p>
            <p className="num mt-1 text-sm">Distance {total.toFixed(1)} m · Displacement {Math.hypot(route.points.at(-1)![0], route.points.at(-1)![1]).toFixed(1)} m</p>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 440 230" className="h-auto w-full" role="img" aria-label={`${route.name}: distance so far ${covered.toFixed(1)} metres, displacement ${disp.toFixed(1)} metres`}>
        <defs>
          <pattern id="pd-grid" width={S} height={S} patternUnits="userSpaceOnUse" x={ox} y={oy - 5 * S}>
            <path d={`M ${S} 0 L 0 0 0 ${S}`} fill="none" stroke="#E6E7E2" />
          </pattern>
          <marker id="pd-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" fill="#B58B4B" />
          </marker>
        </defs>
        <rect x={ox} y={oy - 5 * S} width={9.5 * S} height={5 * S} fill="url(#pd-grid)" />
        <polyline points={route.points.map(P).join(" ")} fill="none" stroke="#C9CFC9" strokeWidth="2" strokeDasharray="2 4" />
        <polyline
          points={trail.map(P).join(" ")}
          fill="none"
          stroke="#526B5B"
          strokeWidth={hl === "path" ? "5" : "3"}
          opacity={hl === "disp" ? "0.3" : "1"}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {disp > 0.05 && (
          <line
            x1={ox} y1={oy} x2={ox + cur[0] * S} y2={oy - cur[1] * S}
            stroke="#B58B4B"
            strokeWidth={hl === "disp" ? "4" : "2"}
            opacity={hl === "path" ? "0.3" : "1"}
            strokeDasharray="6 4"
            markerEnd="url(#pd-arr)"
          />
        )}
        <circle cx={ox} cy={oy} r="4.5" fill="#fff" stroke="#242722" strokeWidth="1.5" />
        <text x={ox - 6} y={oy + 16} fontSize="10" fill="#686C66">Start</text>
        <circle cx={ox + cur[0] * S} cy={oy - cur[1] * S} r={hl === "pos" ? "9" : "7"} fill="#526B5B" stroke={hl === "pos" ? "#242722" : "#fff"} strokeWidth="2" />
        <g fontSize="10" fontFamily="var(--font-mono)">
          <line x1="260" y1="14" x2="284" y2="14" stroke="#526B5B" strokeWidth="3" /><text x="290" y="17" fill="#686C66">distance (path)</text>
          <line x1="260" y1="30" x2="284" y2="30" stroke="#B58B4B" strokeWidth="2" strokeDasharray="6 4" /><text x="290" y="33" fill="#686C66">displacement</text>
        </g>
      </svg>
    </DemoShell>
  );
}
