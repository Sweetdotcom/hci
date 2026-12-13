"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";

const CHAPTER_DUR = 5; // seconds per scene
const CHAPTERS = [
  {
    id: 0,
    num: "01",
    title: "Projectile Velocity Components",
    caption: "Horizontal velocity (vx) stays constant while gravity changes vertical velocity (vy).",
    moduleId: 2,
    formula: "vx = const · vy = v₀y − gt",
  },
  {
    id: 1,
    num: "02",
    title: "Speed vs. Velocity on an Out-and-Back Track",
    caption: "Distance keeps climbing on the return leg, while displacement only measures start-to-end.",
    moduleId: 1,
    formula: "Speed = d/t · Velocity = Δx/t",
  },
  {
    id: 2,
    num: "03",
    title: "Newton's Second Law: Same Force, Different Mass",
    caption: "Identical 20 N pushes accelerate a 2 kg block four times faster than an 8 kg block.",
    moduleId: 4,
    formula: "a = F / m",
  },
  {
    id: 3,
    num: "04",
    title: "Free Fall: Earth vs. Moon",
    caption: "Without air resistance, 1 kg and 10 kg fall together — fall time depends on g, not mass.",
    moduleId: 5,
    formula: "d = ½gt² · W = mg",
  },
] as const;

const TOTAL_DUR = CHAPTERS.length * CHAPTER_DUR;

function formatTime(sec: number) {
  const s = Math.floor(Math.max(0, sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, "0")}`;
}

/**
 * Interactive 60fps Physics Showcase Reel styled like an embedded explainer video.
 * Auto-plays seamlessly through 4 live physics scenes with Play/Pause, scrubbing, and lab deep-links.
 */
export function PhysicsReelPlayer() {
  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState(1.6); // SSR-safe mid-scene initial frame
  const rafRef = useRef(0);
  const lastRef = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !playing) return;
    lastRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - lastRef.current) / 1000);
      lastRef.current = now;
      setTime((prev) => (prev + dt) % TOTAL_DUR);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [mounted, playing]);

  const chapterIdx = Math.min(CHAPTERS.length - 1, Math.floor(time / CHAPTER_DUR));
  const localT = (time - chapterIdx * CHAPTER_DUR) / CHAPTER_DUR; // 0..1 within current chapter
  const chapter = CHAPTERS[chapterIdx];

  const jumpToChapter = (idx: number) => {
    setTime(idx * CHAPTER_DUR + 0.05);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-lift">
      {/* Top video player bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas/45 px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              playing && mounted ? "bg-accent" : "bg-muted/50",
            )}
            aria-hidden
          />
          <span className="num text-xs font-medium text-ink">
            {chapter.num} · {chapter.title.split(":")[0]}
          </span>
        </div>
        <Link
          href={`/modules/${chapter.moduleId}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-accent transition-colors hover:text-accent-dark"
        >
          Open lab <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
        </Link>
      </div>

      {/* 16:9 Animated Physics Viewport */}
      <div className="dot-grid aspect-[16/9] w-full overflow-hidden border-b border-line p-3 sm:p-4">
        {chapterIdx === 0 && <SceneProjectile p={localT} />}
        {chapterIdx === 1 && <SceneVelocity p={localT} />}
        {chapterIdx === 2 && <SceneNewton p={localT} />}
        {chapterIdx === 3 && <SceneGravity p={localT} />}
      </div>

      {/* Clean caption strip below stage (always readable, zero overlay clutter) */}
      <div className="border-b border-line bg-canvas/35 px-4 py-3 sm:px-5">
        <p className="text-sm text-ink/90">{chapter.caption}</p>
      </div>

      {/* Bottom Video Transport & Chapter Scrubber */}
      <div className="bg-surface px-4 py-3.5 sm:px-6">
        {/* 4-segment interactive chapter timeline */}
        <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Reel chapters">
          {CHAPTERS.map((ch, idx) => {
            const fill =
              idx < chapterIdx ? 100 : idx > chapterIdx ? 0 : Math.min(100, localT * 100);
            const active = idx === chapterIdx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToChapter(idx)}
                className="group py-1 text-left focus-visible:outline-none"
                aria-label={`Jump to chapter ${ch.num}: ${ch.title}`}
              >
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-accent transition-[width] duration-75"
                    style={{ width: `${fill}%` }}
                  />
                </div>
                <p
                  className={cn(
                    "mt-1.5 truncate text-[11px] transition-colors",
                    active ? "font-semibold text-ink" : "text-muted group-hover:text-ink",
                  )}
                >
                  <span className="num mr-1 text-accent">{ch.num}</span>
                  <span className="hidden sm:inline">{ch.title.split(":")[0]}</span>
                </p>
              </button>
            );
          })}
        </div>

        {/* Transport buttons + timecode */}
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border-b-2 border-[#384B3F] bg-accent px-3 text-xs font-medium text-white transition-all hover:bg-accent-dark active:translate-y-[1px] active:border-b-0"
              aria-label={playing ? "Pause physics reel" : "Play physics reel"}
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden /> Play
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setTime(0);
                setPlaying(true);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-muted transition-colors hover:border-accent/40 hover:text-ink"
              aria-label="Restart physics reel"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              <span className="hidden sm:inline">Restart</span>
            </button>
          </div>
          <span className="num text-xs text-muted">
            {formatTime(time)} / {formatTime(TOTAL_DUR)}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ──────────────── Scene 01: Projectile Velocity Components ──────────────── */
function SceneProjectile({ p }: { p: number }) {
  const f = Math.min(1, p / 0.86); // gentle hold at landing
  const x0 = 70, x1 = 590, ground = 246, apexY = 58;
  const cx = (x0 + x1) / 2;
  const ctrlY = 2 * apexY - ground;
  const x = x0 + (x1 - x0) * f;
  // Parabolic height: 4*f*(1-f)
  const y = ground - 4 * f * (1 - f) * (ground - apexY);
  const vyNorm = 1 - 2 * f; // +1 launch -> 0 apex -> -1 landing
  const vxLen = 58;
  const vyLen = vyNorm * 72; // positive means upward in physics -> negative in SVG y

  return (
    <svg viewBox="0 0 660 310" className="h-full w-full" role="img" aria-label="Animated projectile showing constant vx and changing vy velocity vectors">
      <defs>
        <marker id="reel-sage" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill="#526B5B" />
        </marker>
        <marker id="reel-ochre" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill="#B58B4B" />
        </marker>
        <marker id="reel-ink" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill="#242722" />
        </marker>
      </defs>

      <line x1="36" y1={ground} x2="624" y2={ground} stroke="#242722" strokeWidth="1.4" />
      <path d={`M ${x0} ${ground} Q ${cx} ${ctrlY} ${x1} ${ground}`} fill="none" stroke="#526B5B" strokeWidth="1.6" strokeDasharray="5 5" strokeOpacity="0.55" />

      {/* Apex reference */}
      <line x1={cx} y1={apexY} x2={cx} y2={ground} stroke="#E6E7E2" strokeDasharray="3 3" />
      <text x={cx} y="40" textAnchor="middle" fontSize="11" fill="#686C66" fontFamily="var(--font-mono)">Apex: vy = 0 m/s</text>

      {/* Strobe trail dots */}
      {[0, 0.16, 0.33, 0.5, 0.67, 0.84, 1].map((t) => {
        if (t > f) return null;
        const sx = x0 + (x1 - x0) * t;
        const sy = ground - 4 * t * (1 - t) * (ground - apexY);
        return <circle key={t} cx={sx} cy={sy} r="4" fill="#E8EEE8" stroke="#526B5B" strokeWidth="1.2" />;
      })}

      {/* vx component (constant) */}
      <line x1={x} y1={y} x2={x + vxLen} y2={y} stroke="#526B5B" strokeWidth="2.4" markerEnd="url(#reel-sage)" />
      <text x={x + vxLen + 6} y={y + 4} fontSize="11" fill="#43584B" fontFamily="var(--font-mono)">vx</text>

      {/* vy component (changes with gravity) */}
      {Math.abs(vyLen) > 4 && (
        <>
          <line x1={x} y1={y} x2={x} y2={y - vyLen} stroke="#B58B4B" strokeWidth="2.4" markerEnd="url(#reel-ochre)" />
          <text x={x - 22} y={y - vyLen / 2} fontSize="11" fill="#8a6628" fontFamily="var(--font-mono)">vy</text>
        </>
      )}

      {/* Resultant velocity vector */}
      <line x1={x} y1={y} x2={x + vxLen} y2={y - vyLen} stroke="#242722" strokeWidth="1.6" strokeDasharray="3 3" markerEnd="url(#reel-ink)" />

      {/* Projectile */}
      <circle cx={x} cy={y} r="8" fill="#526B5B" stroke="#FFFFFF" strokeWidth="2.5" />

      {/* Live readout corner */}
      <g fontFamily="var(--font-mono)" fontSize="11">
        <rect x="468" y="18" width="156" height="58" rx="8" fill="#FFFFFF" stroke="#E6E7E2" />
        <text x="480" y="39" fill="#43584B">vx = +18.0 m/s</text>
        <text x="480" y="60" fill="#8a6628">vy = {(vyNorm * 19.6 >= 0 ? "+" : "")}{(vyNorm * 19.6).toFixed(1)} m/s</text>
      </g>
    </svg>
  );
}

/* ──────────────── Scene 02: Speed vs. Velocity Out-and-Back ──────────────── */
function SceneVelocity({ p }: { p: number }) {
  const f = Math.min(1, p / 0.88);
  // Travels 0 -> 40 m (2/3 of time), returns 40 -> 20 m (1/3 of time); total dist = 60 m, disp = +20 m
  const covered = f * 60;
  const pos = covered <= 40 ? covered : 40 - (covered - 40);
  const toX = (m: number) => 80 + (m / 45) * 480;

  return (
    <svg viewBox="0 0 660 310" className="h-full w-full" role="img" aria-label="Animated out-and-back cart comparing distance and displacement">
      <defs>
        <marker id="vel-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill="#526B5B" />
        </marker>
      </defs>

      {/* Track */}
      <line x1="56" y1="176" x2="604" y2="176" stroke="#242722" strokeWidth="1.4" />
      {[0, 10, 20, 30, 40].map((m) => (
        <g key={m}>
          <line x1={toX(m)} y1="171" x2={toX(m)} y2="181" stroke="#242722" />
          <text x={toX(m)} y="198" textAnchor="middle" fontSize="11" fill="#686C66" fontFamily="var(--font-mono)">{m} m</text>
        </g>
      ))}

      {/* Out leg + Return leg */}
      <line x1={toX(0)} y1="92" x2={toX(Math.min(40, covered))} y2="92" stroke="#526B5B" strokeWidth="3.5" strokeOpacity="0.45" />
      {covered > 40 && (
        <line x1={toX(40)} y1="108" x2={toX(pos)} y2="108" stroke="#B58B4B" strokeWidth="3.5" />
      )}
      <text x={toX(0)} y="80" fontSize="11" fill="#686C66" fontFamily="var(--font-mono)">Path distance: {covered.toFixed(1)} m</text>

      {/* Net displacement arrow */}
      {pos > 0.5 && (
        <line x1={toX(0)} y1="222" x2={toX(pos)} y2="222" stroke="#526B5B" strokeWidth="2.8" markerEnd="url(#vel-arr)" />
      )}
      <text x={toX(0)} y="242" fontSize="11" fill="#43584B" fontFamily="var(--font-mono)">Net displacement: +{pos.toFixed(1)} m</text>

      {/* Cart */}
      <circle cx={toX(0)} cy="176" r="5" fill="#FFFFFF" stroke="#242722" strokeWidth="1.5" />
      <rect x={toX(pos) - 18} y="144" width="36" height="24" rx="5" fill="#526B5B" />
      <circle cx={toX(pos) - 9} cy="171" r="4.5" fill="#242722" />
      <circle cx={toX(pos) + 9} cy="171" r="4.5" fill="#242722" />

      {/* Live readout card */}
      <g fontFamily="var(--font-mono)" fontSize="11">
        <rect x="440" y="20" width="184" height="58" rx="8" fill="#FFFFFF" stroke="#E6E7E2" />
        <text x="454" y="42" fill="#242722">Avg Speed: {(covered / Math.max(0.2, f * 6)).toFixed(1)} m/s</text>
        <text x="454" y="62" fill="#43584B">Avg Velocity: +{(pos / Math.max(0.2, f * 6)).toFixed(1)} m/s</text>
      </g>
    </svg>
  );
}

/* ──────────────── Scene 03: Newton's 2nd Law Race (2 kg vs 8 kg) ──────────────── */
function SceneNewton({ p }: { p: number }) {
  const f = Math.min(1, p / 0.85);
  const t = f * 2.4; // seconds
  // a1 = 20/2 = 10 m/s² -> d1 = 0.5 * 10 * t² (max 28.8 m)
  // a2 = 20/8 = 2.5 m/s² -> d2 = 0.5 * 2.5 * t² (max 7.2 m)
  const x1 = 90 + Math.min(460, 0.5 * 10 * t * t * 16);
  const x2 = 90 + Math.min(460, 0.5 * 2.5 * t * t * 16);

  return (
    <svg viewBox="0 0 660 310" className="h-full w-full" role="img" aria-label="2 kg and 8 kg blocks pushed by equal 20 N forces showing 4x difference in acceleration">
      <defs>
        <marker id="n-red" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill="#B65F59" />
        </marker>
      </defs>

      {/* Top lane: 2 kg */}
      <text x="56" y="46" fontSize="11" fill="#43584B" fontFamily="var(--font-mono)">2 kg block · a = 20 ÷ 2 = 10.0 m/s²</text>
      <line x1="56" y1="108" x2="610" y2="108" stroke="#242722" strokeWidth="1.3" />
      <rect x={x1 - 18} y="74" width="36" height="34" rx="5" fill="#526B5B" />
      <text x={x1} y="95" textAnchor="middle" fontSize="11" fill="#FFFFFF" fontFamily="var(--font-mono)">2 kg</text>
      <line x1={x1 + 18} y1="91" x2={x1 + 74} y2="91" stroke="#B65F59" strokeWidth="3" markerEnd="url(#n-red)" />
      <text x={x1 + 46} y="82" textAnchor="middle" fontSize="10.5" fill="#B65F59" fontFamily="var(--font-mono)">20 N</text>

      {/* Bottom lane: 8 kg */}
      <text x="56" y="152" fontSize="11" fill="#686C66" fontFamily="var(--font-mono)">8 kg block · a = 20 ÷ 8 = 2.5 m/s²</text>
      <line x1="56" y1="224" x2="610" y2="224" stroke="#242722" strokeWidth="1.3" />
      <rect x={x2 - 28} y="170" width="56" height="54" rx="6" fill="#43584B" />
      <text x={x2} y="201" textAnchor="middle" fontSize="12" fill="#FFFFFF" fontFamily="var(--font-mono)">8 kg</text>
      <line x1={x2 + 28} y1="197" x2={x2 + 84} y2="197" stroke="#B65F59" strokeWidth="3" markerEnd="url(#n-red)" />
      <text x={x2 + 56} y="188" textAnchor="middle" fontSize="10.5" fill="#B65F59" fontFamily="var(--font-mono)">20 N</text>
    </svg>
  );
}

/* ──────────────── Scene 04: Free Fall Earth vs. Moon ──────────────── */
function SceneGravity({ p }: { p: number }) {
  const t = p * 4.96; // 4.96 s is exact Moon fall time from 20 m
  const top = 46, bottom = 226, h = 20;
  const dEarth = Math.min(h, 0.5 * 9.8 * t * t);
  const dMoon = Math.min(h, 0.5 * 1.62 * t * t);
  const toY = (d: number) => top + (d / h) * (bottom - top);

  return (
    <svg viewBox="0 0 660 310" className="h-full w-full" role="img" aria-label="Side-by-side Earth and Moon vacuum drop chambers showing 1 kg and 10 kg falling together">
      {/* Earth Chamber */}
      <g>
        <rect x="70" y="24" width="230" height="218" rx="10" fill="#FFFFFF" fillOpacity="0.7" stroke="#E6E7E2" />
        <text x="185" y="42" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#43584B" fontFamily="var(--font-mono)">EARTH · g = 9.8 m/s²</text>
        <line x1="90" y1={bottom} x2="280" y2={bottom} stroke="#242722" strokeWidth="1.5" />
        <circle cx="145" cy={toY(dEarth) - 7} r="7" fill="#E8EEE8" stroke="#526B5B" strokeWidth="1.8" />
        <circle cx="225" cy={toY(dEarth) - 12} r="12" fill="#526B5B" />
        <text x="145" y="238" textAnchor="middle" fontSize="9.5" fill="#686C66" fontFamily="var(--font-mono)">1 kg</text>
        <text x="225" y="238" textAnchor="middle" fontSize="9.5" fill="#686C66" fontFamily="var(--font-mono)">10 kg</text>
      </g>

      {/* Moon Chamber */}
      <g>
        <rect x="360" y="24" width="230" height="218" rx="10" fill="#FFFFFF" fillOpacity="0.7" stroke="#E6E7E2" />
        <text x="475" y="42" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#686C66" fontFamily="var(--font-mono)">MOON · g = 1.62 m/s²</text>
        <line x1="380" y1={bottom} x2="570" y2={bottom} stroke="#242722" strokeWidth="1.5" />
        <circle cx="435" cy={toY(dMoon) - 7} r="7" fill="#E8EEE8" stroke="#526B5B" strokeWidth="1.8" />
        <circle cx="515" cy={toY(dMoon) - 12} r="12" fill="#526B5B" />
        <text x="435" y="238" textAnchor="middle" fontSize="9.5" fill="#686C66" fontFamily="var(--font-mono)">1 kg</text>
        <text x="515" y="238" textAnchor="middle" fontSize="9.5" fill="#686C66" fontFamily="var(--font-mono)">10 kg</text>
      </g>
    </svg>
  );
}
