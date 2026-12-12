"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { Logo } from "./Logo";

const NAV = [
  { href: "/dashboard", label: "Dashboard", match: (p: string) => p === "/dashboard" || p === "/complete" },
  { href: "/dashboard#modules", label: "Learning Modules", match: (p: string) => /^\/(modules|assessment|results)/.test(p) },
  { href: "/progress", label: "Progress", match: (p: string) => p === "/progress" },
  { href: "/settings", label: "Settings", match: (p: string) => p === "/settings" },
];

export function Header() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const isLanding = pathname === "/";

  const link = (n: (typeof NAV)[number], mobile = false) => {
    const active = n.match(pathname);
    return (
      <Link
        key={n.label}
        href={n.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "rounded-md text-sm transition-colors duration-150",
          mobile ? "block px-3 py-3" : "px-3 py-1.5",
          active ? "bg-accent-light font-medium text-accent-dark" : "text-muted hover:bg-black/5 hover:text-ink",
        )}
      >
        {n.label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur supports-[backdrop-filter]:bg-canvas/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Motion & Mechanics home" className="rounded-md">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {isLanding && <Link href="/#topics" className="rounded-md px-3 py-1.5 text-sm text-muted hover:bg-black/5 hover:text-ink">Topics</Link>}
          {NAV.map((n) => link(n))}
        </nav>
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-md text-ink hover:bg-black/5 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav" aria-label="Mobile"
            className="overflow-hidden border-t border-line bg-canvas md:hidden"
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex flex-col gap-1 px-4 py-3">{NAV.map((n) => link(n, true))}</div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
