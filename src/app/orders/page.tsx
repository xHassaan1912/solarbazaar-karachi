import { listOrders } from "@/lib/db/repositories";
import { OrdersTrackerView } from "@/features/orders";

export const dynamic = "force-dynamic";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>;
}) {
  const { created } = await searchParams;
  const orders = await listOrders();
  return (
    <OrdersTrackerView
      initialOrders={orders}
      highlightedOrderCode={created}
    />
  );
}
