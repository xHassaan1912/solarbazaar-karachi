import { listSystems } from "@/lib/db/repositories";
import { sanitizePublicSystem } from "@/lib/api-helpers";
import { MarketplaceView } from "@/features/marketplace";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const systems = await listSystems({ certifiedOnly: true });
  return <MarketplaceView initialSystems={systems.map(sanitizePublicSystem)} />;
}
