import Link from "next/link";
import { Lock } from "lucide-react";
import {
  listOrders,
  listRequirementsWithProposals,
  listSellers,
} from "@/lib/db/repositories";
import { getCurrentUser } from "@/lib/auth-server";
import { SellerPortalView } from "@/features/sellers";

export const dynamic = "force-dynamic";

export default async function SellerPortalPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser || (currentUser.role !== "seller" && currentUser.role !== "admin")) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8">
          <Lock className="w-8 h-8 text-[#059669] mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#0F172A]">
            Seller Account Required
          </h1>
          <p className="text-sm text-[#475569] mt-2">
            Sign in as a Certified Seller (or register a new Seller account) to respond to buyer requirements, schedule CNIC visits, and publish solar plants.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/auth/login"
              className="px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-sm font-semibold"
            >
              Log In as Seller
            </Link>
            <Link
              href="/auth/signup"
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold"
            >
              Sign Up as Seller
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
