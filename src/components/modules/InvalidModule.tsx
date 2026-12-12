import { ButtonLink } from "@/components/ui/Button";
import { StateMessage } from "@/components/ui/primitives";
import { Container } from "@/components/layout/Container";

export function InvalidModule() {
  return (
    <Container>
      <StateMessage
        title="Module not found"
        body="That module doesn’t exist. Head back to the dashboard to choose one of the five available modules."
        action={<ButtonLink href="/dashboard">Back to Dashboard</ButtonLink>}
      />
    </Container>
  );
}
