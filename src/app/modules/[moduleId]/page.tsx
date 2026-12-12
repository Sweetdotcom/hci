"use client";

import { useParams } from "next/navigation";
import { getModule } from "@/data/modules";
import { parseModuleId } from "@/lib/validation";
import { LessonView } from "@/components/lessons/LessonView";
import { InvalidModule } from "@/components/modules/InvalidModule";

export default function ModulePage() {
  const params = useParams<{ moduleId: string }>();
  const id = parseModuleId(params?.moduleId);
  const m = id ? getModule(id) : undefined;
  if (!m) return <InvalidModule />;
  return <LessonView key={m.id} module={m} />;
}
