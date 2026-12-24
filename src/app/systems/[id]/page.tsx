import { notFound } from "next/navigation";
import { getSellerWithDetails, getSystemById } from "@/lib/db/repositories";
import { parsePositiveIntId, sanitizePublicSystem } from "@/lib/api-helpers";
import { getCurrentUser } from "@/lib/auth-server";
import { SystemCheckoutView } from "@/features/orders";

export const dynamic = "force-dynamic";

export default async function SystemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = parsePositiveIntId(rawId);
  if (!id) notFound();

  const [system, currentUser] = await Promise.all([
    getSystemById(id),
    getCurrentUser(),
  ]);
  if (!system) notFound();

  const sellerDetails = await getSellerWithDetails(system.seller_id);
  return (
    <SystemCheckoutView
      system={sanitizePublicSystem(system)}
      reviews={sellerDetails?.reviews ?? []}
      defaultBuyerName={currentUser?.full_name ?? ""}
      defaultBuyerPhone={currentUser?.phone ?? ""}
    />
  );
}
