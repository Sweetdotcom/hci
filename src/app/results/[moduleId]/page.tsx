"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { getModule } from "@/data/modules";
import { parseModuleId } from "@/lib/validation";
import { ResultsView } from "@/components/results/ResultsView";
import { InvalidModule } from "@/components/modules/InvalidModule";
import { LoadingState } from "@/components/ui/primitives";

export default function ResultsPage() {
  const params = useParams<{ moduleId: string }>();
  const id = parseModuleId(params?.moduleId);
  const m = id ? getModule(id) : undefined;
  if (!m) return <InvalidModule />;
  return (
    <Suspense fallback={<LoadingState label="Loading results…" />}>
      <ResultsView key={m.id} module={m} />
    </Suspense>
  );
}
