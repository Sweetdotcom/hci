"use client";

import { useEffect } from "react";
import { ButtonLink, Button } from "@/components/ui/Button";
import { StateMessage } from "@/components/ui/primitives";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <StateMessage
      title="Something went wrong"
      body="An unexpected error occurred. Your saved progress is safe. Try again or return to the dashboard."
      action={<div className="flex gap-2"><Button onClick={reset}>Try again</Button><ButtonLink href="/dashboard" variant="secondary">Dashboard</ButtonLink></div>}
    />
  );
}
