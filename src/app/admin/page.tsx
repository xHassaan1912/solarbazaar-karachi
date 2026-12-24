import { getAdminOverview } from "@/lib/db/repositories";
import { AdminDashboardView } from "@/features/admin";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const overview = await getAdminOverview();
  return <AdminDashboardView initialData={overview} />;
}
