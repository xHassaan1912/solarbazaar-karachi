import { listSellers } from "@/lib/db/repositories";
import { sanitizePublicSeller } from "@/lib/api-helpers";
import { SellersDirectoryView } from "@/features/sellers";

export const dynamic = "force-dynamic";

export default async function SellersPage() {
  const sellers = await listSellers("verified");
  return <SellersDirectoryView sellers={sellers.map(sanitizePublicSeller)} />;
}
