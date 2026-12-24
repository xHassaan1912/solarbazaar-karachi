import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getAdminOverview } from "@/lib/db/repositories";
import { getCurrentUser } from "@/lib/auth-server";
import { AdminDashboardView } from "@/features/admin";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8">
          <ShieldAlert className="w-8 h-8 text-[#DC2626] mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#0F172A]">
            Admin Access Required
          </h1>
          <p className="text-sm text-[#475569] mt-2">
            Please log in with an Admin account to resolve frozen protection claims and approve PEC/AEDB seller certifications.
          </p>
          <div className="mt-6">
            <Link
              href="/auth/login"
              className="inline-flex px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-sm font-semibold"
            >
              Log In as Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const overview = await getAdminOverview();
  return <AdminDashboardView initialData={overview} />;
}
