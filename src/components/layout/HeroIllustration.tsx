"use client";

import { useReducedMotion } from "framer-motion";

/** Stroboscopic motion diagram: a projectile path with velocity vectors. */
export function HeroIllustration() {
  const reduce = useReducedMotion();
  const path = "M 40 250 Q 200 -10 360 250";
  // Points sampled along the parabola (t = 0..1)
  const pts = [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 1].map((t) => {
    const x = (1 - t) ** 2 * 40 + 2 * (1 - t) * t * 200 + t ** 2 * 360;
    const y = (1 - t) ** 2 * 250 + 2 * (1 - t) * t * -10 + t ** 2 * 250;
    // tangent
    const dx = 2 * (1 - t) * (200 - 40) + 2 * t * (360 - 200);
    const dy = 2 * (1 - t) * (-10 - 250) + 2 * t * (250 + 10);
    const len = Math.hypot(dx, dy);
    return { x, y, ux: dx / len, uy: dy / len };
  });

  return (
    <svg viewBox="0 0 400 290" className="h-auto w-full" role="img" aria-label="Motion diagram of a ball following a curved trajectory with velocity arrows">
      <defs>
        <marker id="arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill="#526B5B" />
        </marker>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E6E7E2" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="400" height="260" fill="url(#grid)" />
      <line x1="0" y1="260" x2="400" y2="260" stroke="#242722" strokeWidth="1.2" />
      <path d={path} fill="none" stroke="#526B5B" strokeWidth="1.2" strokeDasharray="3 5" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="5" fill="#E8EEE8" stroke="#526B5B" strokeWidth="1.2" />
          {i % 2 === 0 && i !== 7 && (
            <line x1={p.x} y1={p.y} x2={p.x + p.ux * 34} y2={p.y + p.uy * 34} stroke="#526B5B" strokeWidth="1.4" markerEnd="url(#arr)" />
          )}
        </g>
      ))}
      <circle r="7" fill="#526B5B">
        {!reduce && <animateMotion dur="3.6s" repeatCount="indefinite" path={path} calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.6 1" />}
        {reduce && <set attributeName="cx" to="200" />}
      </circle>
      <text x="48" y="278" fontSize="10" fill="#686C66" fontFamily="var(--font-mono)">t = 0</text>
      <text x="334" y="278" fontSize="10" fill="#686C66" fontFamily="var(--font-mono)">t = T</text>
      <text x="170" y="62" fontSize="10" fill="#686C66" fontFamily="var(--font-mono)">v →</text>
    </svg>
  );
}
