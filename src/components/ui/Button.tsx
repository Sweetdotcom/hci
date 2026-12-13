"use client";

import Link from "next/link";
import { motion, type HTMLMotionProps } from "framer-motion";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "lg" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap select-none transition-all duration-150 disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";
const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-white border-b-[3px] border-[#384B3F] hover:bg-accent-dark active:border-b-0 active:translate-y-[2px] motion-reduce:active:translate-y-0",
  secondary:
    "bg-surface text-ink border border-line border-b-2 border-b-[#D5D7D0] hover:bg-accent-light/70 hover:border-accent/35 active:border-b active:translate-y-[1px] motion-reduce:active:translate-y-0",
  ghost: "text-muted hover:text-ink hover:bg-black/5",
  danger:
    "bg-danger text-white border-b-[3px] border-[#8D4540] hover:bg-[#9d4f4a] active:border-b-0 active:translate-y-[2px] motion-reduce:active:translate-y-0",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[15px]",
};

const tap = { scale: 0.98 };

type CommonProps = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

export function Button({
  variant = "primary", size = "md", className, children, ...rest
}: CommonProps & Omit<HTMLMotionProps<"button">, "children" | "className">) {
  return (
    <motion.button whileTap={tap} transition={{ duration: 0.15 }} className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {children}
    </motion.button>
  );
}

export function ButtonLink({
  variant = "primary", size = "md", className, children, ...rest
}: CommonProps & Omit<ComponentProps<typeof Link>, "className" | "children">) {
  return (
    <Link className={cn(base, "active:scale-[0.98] motion-reduce:active:scale-100", variants[variant], sizes[size], className)} {...rest}>
      {children}
    </Link>
  );
}
