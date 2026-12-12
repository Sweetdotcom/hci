"use client";

import { useParams } from "next/navigation";
import { getModule } from "@/data/modules";
import { parseModuleId } from "@/lib/validation";
import { AssessmentView } from "@/components/quiz/AssessmentView";
import { InvalidModule } from "@/components/modules/InvalidModule";

export default function AssessmentPage() {
  const params = useParams<{ moduleId: string }>();
  const id = parseModuleId(params?.moduleId);
  const m = id ? getModule(id) : undefined;
  if (!m) return <InvalidModule />;
  return <AssessmentView key={m.id} module={m} />;
}
