"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Tilted 5-card physics deck — stripped to essentials for readability:
 * title, live SVG diagram, and core equation.
 */
export function PhysicsCardDeck() {
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState(0.35);
  const rafRef = useRef(0);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      setPhase((elapsed % 5.0) / 5.0);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [mounted]);

  const p = phase;
  const pingPong = p < 0.5 ? p * 2 : (1 - p) * 2;
  const fallP = Math.min(1, p * 1.2);
  const fallDist = fallP * fallP;

  const cards = [
    {
      id: 1,
      num: "01",
      title: "Speed & Velocity",
      formula: "v = Δx / t",
      offsetClass: "lg:translate-y-6",
      renderVisual: () => {
        const cartX = 24 + pingPong * 108;
        return (
          <svg viewBox="0 0 160 92" className="h-24 w-full" aria-hidden>
            <line x1="16" y1="58" x2="144" y2="58" stroke="#242722" strokeWidth="1.2" />
            <line x1="24" y1="30" x2="132" y2="30" stroke="#526B5B" strokeWidth="2" strokeOpacity="0.35" />
            <line x1="132" y1="40" x2="72" y2="40" stroke="#B58B4B" strokeWidth="2" strokeOpacity="0.6" />
            <line x1="24" y1="74" x2="72" y2="74" stroke="#526B5B" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="24" cy="58" r="3" fill="#FFFFFF" stroke="#242722" strokeWidth="1.2" />
            <rect x={cartX - 9} y="42" width="18" height="13" rx="3" fill="#526B5B" />
            <circle cx={cartX - 4} cy="56" r="2.2" fill="#242722" />
            <circle cx={cartX + 4} cy="56" r="2.2" fill="#242722" />
          </svg>
        );
      },
    },
    {
      id: 2,
      num: "02",
      title: "Acceleration",
      formula: "a = (vf − vi) / t",
      offsetClass: "lg:translate-y-3",
      renderVisual: () => {
        const dotX = 28 + p * 110;
        const dotY = 72 - p * 48;
        return (
          <svg viewBox="0 0 160 92" className="h-24 w-full" aria-hidden>
            <line x1="28" y1="16" x2="28" y2="78" stroke="#242722" strokeWidth="1.2" />
            <line x1="24" y1="72" x2="144" y2="72" stroke="#242722" strokeWidth="1.2" />
            <polygon points={`28,72 ${dotX},${dotY} ${dotX},72`} fill="#E8EEE8" opacity="0.7" />
            <line x1="28" y1="72" x2="138" y2="24" stroke="#526B5B" strokeWidth="2.2" />
            <circle cx={dotX} cy={dotY} r="4.5" fill="#526B5B" stroke="#FFFFFF" strokeWidth="1.5" />
          </svg>
        );
      },
    },
    {
      id: 3,
      num: "03",
      title: "Distance & Path",
      formula: "Δx = xf − xi",
      offsetClass: "lg:translate-y-0",
      renderVisual: () => {
        const leg1 = 0.6;
        const curX = p <= leg1 ? 24 + (p / leg1) * 88 : 112;
        const curY = p <= leg1 ? 74 : 74 - ((p - leg1) / (1 - leg1)) * 50;
        const trail = p <= leg1 ? `24,74 ${curX},74` : `24,74 112,74 112,${curY}`;
        return (
          <svg viewBox="0 0 160 92" className="h-24 w-full" aria-hidden>
            <polyline points="24,74 112,74 112,24" fill="none" stroke="#D5D9D3" strokeWidth="1.5" strokeDasharray="2 3" />
            <polyline points={trail} fill="none" stroke="#526B5B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="24" y1="74" x2={curX} y2={curY} stroke="#B58B4B" strokeWidth="1.8" strokeDasharray="5 3" />
            <circle cx="24" cy="74" r="3" fill="#FFFFFF" stroke="#242722" strokeWidth="1.2" />
            <circle cx={curX} cy={curY} r="4.5" fill="#526B5B" stroke="#FFFFFF" strokeWidth="1.5" />
          </svg>
        );
      },
    },
    {
      id: 4,
      num: "04",
      title: "Newton's Laws",
      formula: "F = m · a",
      offsetClass: "lg:-translate-y-3",
      renderVisual: () => {
        const bx = 36 + fallDist * 82;
        return (
          <svg viewBox="0 0 160 92" className="h-24 w-full" aria-hidden>
            <line x1="14" y1="70" x2="146" y2="70" stroke="#242722" strokeWidth="1.2" />
            <line x1={bx} y1="28" x2={bx + 28} y2="28" stroke="#B65F59" strokeWidth="2.4" />
            <polygon points={`${bx + 32},28 ${bx + 25},24 ${bx + 25},32`} fill="#B65F59" />
            <rect x={bx - 16} y="40" width="32" height="30" rx="4" fill="#526B5B" />
            <text x={bx} y="58" textAnchor="middle" fontSize="8.5" fill="#FFFFFF" fontFamily="var(--font-mono)">5 kg</text>
          </svg>
        );
      },
    },
    {
      id: 5,
      num: "05",
      title: "Force & Gravity",
      formula: "W = m · g",
      offsetClass: "lg:-translate-y-6",
      renderVisual: () => {
        const y = 20 + fallDist * 50;
        return (
          <svg viewBox="0 0 160 92" className="h-24 w-full" aria-hidden>
            <line x1="20" y1="18" x2="140" y2="18" stroke="#E6E7E2" strokeDasharray="3 3" />
            <line x1="20" y1="78" x2="140" y2="78" stroke="#242722" strokeWidth="1.3" />
            <circle cx="56" cy={y} r="6" fill="#E8EEE8" stroke="#526B5B" strokeWidth="1.5" />
            <circle cx="108" cy={y} r="9.5" fill="#526B5B" />
          </svg>
        );
      },
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-5 lg:py-8">
      {cards.map((card) => (
        <Link
          key={card.id}
          href={`/modules/${card.id}`}
          className={cn(
            "group flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 shadow-card transition-all duration-300 ease-out",
            "hover:z-20 hover:border-accent/45 hover:shadow-lift",
            "lg:[transform:perspective(1000px)_rotateY(-9deg)_rotateX(3deg)_skewY(-3.5deg)]",
            "lg:hover:[transform:perspective(1000px)_rotateY(0deg)_rotateX(0deg)_skewY(0deg)_translateY(-8px)_scale(1.02)]",
            card.offsetClass,
          )}
        >
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold tracking-tight text-ink group-hover:text-accent-dark">
              {card.title}
            </h3>
            <span className="num text-[11px] text-muted">{card.num}</span>
          </div>

          <div className="dot-grid my-3 overflow-hidden rounded-xl border border-line/70 p-1">
            {card.renderVisual()}
          </div>

          <div className="flex items-center justify-between">
            <span className="num text-xs font-medium text-accent-dark">{card.formula}</span>
            <span className="h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-accent-light transition-transform group-hover:scale-110" aria-hidden />
          </div>
        </Link>
      ))}
    </div>
  );
}
