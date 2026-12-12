import { Gauge, Orbit, Route, Scale, TrendingUp, type LucideProps } from "lucide-react";
import type { IconName } from "@/types/module";

const map = { gauge: Gauge, "trending-up": TrendingUp, route: Route, scale: Scale, orbit: Orbit };

export function ModuleIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Icon = map[name];
  return <Icon aria-hidden strokeWidth={1.6} {...props} />;
}
