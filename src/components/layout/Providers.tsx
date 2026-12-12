"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { ProgressProvider } from "@/hooks/useProgress";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ProgressProvider>{children}</ProgressProvider>
    </MotionConfig>
  );
}
