import { ButtonLink } from "@/components/ui/Button";
import { StateMessage } from "@/components/ui/primitives";

export default function NotFound() {
  return <StateMessage title="Page not found" body="The page you’re looking for doesn’t exist." action={<ButtonLink href="/dashboard">Go to Dashboard</ButtonLink>} />;
}
