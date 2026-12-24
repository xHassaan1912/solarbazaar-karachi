import { listRequirementsWithProposals } from "@/lib/db/repositories";
import { RequirementsView } from "@/features/requirements";

export const dynamic = "force-dynamic";

export default async function RequirementsPage() {
  const requirements = await listRequirementsWithProposals();
  return <RequirementsView initialRequirements={requirements} />;
}
