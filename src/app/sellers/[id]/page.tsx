import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, MapPin, ShieldCheck, Star } from "lucide-react";
import { getSellerWithDetails } from "@/lib/db/repositories";
import {
  parsePositiveIntId,
  sanitizePublicSeller,
  sanitizePublicSystem,
} from "@/lib/api-helpers";
import { formatPkr } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SellerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = parsePositiveIntId(rawId);
  if (!id) notFound();

  const details = await getSellerWithDetails(id);
  if (!details) notFound();

  const seller = sanitizePublicSeller(details.seller);
  const systems = details.systems.map(sanitizePublicSystem);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        href="/sellers"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Certified Sellers
      </Link>

      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {seller.business_name}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#005137]">
              <BadgeCheck className="w-3.5 h-3.5 text-[#059669]" />
              AEDB {seller.aedb_category} · {seller.pec_license_no}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#005137]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
              Security Bond: {formatPkr(seller.security_bond_pkr)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F172A] tabular-nums">
              <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
              {Number(seller.rating_avg).toFixed(1)} ({seller.review_count} Reviews)
            </span>
          </div>
          <p className="mt-3 text-sm text-[#475569] max-w-2xl">
            {seller.description}
          </p>
          <p className="mt-2 text-xs text-[#64748B] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            Areas: {seller.karachi_areas.join(", ")} · Direct Contact:{" "}
            <span className="font-mono">{seller.phone}</span>
          </p>
        </div>

        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 text-center shrink-0">
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {seller.completed_installations}
          </p>
          <p className="text-xs text-[#64748B]">Completed Karachi Plants</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-[#0F172A] mb-4">
          Solar Power Plants by {seller.business_name}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {systems.map((sys) => (
            <div
              key={sys.id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col"
            >
              <span className="text-[11px] font-semibold text-[#475569] capitalize">
                {sys.segment} · {sys.capacity_kw} kW {sys.system_type}
              </span>
              <h3 className="text-base font-bold text-[#0F172A] mt-1">
                {sys.title}
              </h3>
              <p className="text-xl font-bold text-[#0F172A] mt-2 tabular-nums">
                {formatPkr(sys.price_pkr)}
              </p>
              <p className="text-xs text-[#475569] mt-2">
                {sys.panel_brand} + {sys.inverter_brand}
              </p>
              <Link
                href={`/systems/${sys.id}`}
                className="mt-4 w-full inline-flex items-center justify-center py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-xs font-semibold"
              >
                Order with Escrow Protection
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
        <h2 className="text-lg font-bold text-[#0F172A] mb-4">
          Verified Buyer Reviews ({details.reviews.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {details.reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-bold text-[#0F172A]">
                  {rev.buyer_name}
                </span>
                <span className="text-xs font-bold text-[#059669]">
                  {rev.rating}.0 ★
                </span>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">
                &ldquo;{rev.comment}&rdquo;
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
