"use client";

import Link from "next/link";
import { motion, type HTMLMotionProps } from "framer-motion";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "lg" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap select-none transition-colors duration-150 disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";
const variants: Record<Variant, string> = {
  primary: "bg-accent text-white hover:bg-accent-dark",
  secondary: "bg-surface text-ink border border-line hover:bg-accent-light hover:border-accent/30",
  ghost: "text-muted hover:text-ink hover:bg-black/5",
  danger: "bg-danger text-white hover:bg-[#9d4f4a]",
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
