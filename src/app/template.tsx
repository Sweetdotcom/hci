"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** Route-level page transition (≈300ms fade + slight rise). */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
