import {
  listOrders,
  listRequirementsWithProposals,
  listSellers,
} from "@/lib/db/repositories";
import { SellerPortalView } from "@/features/sellers";

export const dynamic = "force-dynamic";

export default async function SellerPortalPage() {
  const [sellers, requirements, orders] = await Promise.all([
    listSellers(),
    listRequirementsWithProposals(),
    listOrders(),
  ]);

  return (
    <SellerPortalView
      sellers={sellers}
      requirements={requirements}
      orders={orders}
    />
  );
}
