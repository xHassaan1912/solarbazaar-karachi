"use client";

import { useState } from "react";
import Link from "next/link";
import { BadgeCheck, ShieldCheck, Star, MapPin } from "lucide-react";
import type { SellerRecord } from "@/lib/db/repositories";
import { formatPkrCompact } from "@/lib/format";

interface SellersDirectoryViewProps {
  sellers: SellerRecord[];
}

export function SellersDirectoryView({ sellers }: SellersDirectoryViewProps) {
  const [segmentFilter, setSegmentFilter] = useState<"all" | "residential" | "commercial">("all");

  const filtered = sellers.filter((s) => {
    if (s.certification_status !== "verified") return false;
    if (segmentFilter === "all") return true;
    return s.segment === segmentFilter || s.segment === "both";
  });

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">
            PEC/AEDB Certified Karachi Sellers
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            Every listed installer is verified for PEC licensing, AEDB category, and an active security bond.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-white border border-[#E2E8F0]">
          {(["all", "residential", "commercial"] as const).map((seg) => (
            <button
              key={seg}
              type="button"
              onClick={() => setSegmentFilter(seg)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                segmentFilter === seg
                  ? "bg-[#0F172A] text-white"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              {seg}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((seller) => (
          <article
            key={seller.id}
            className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  {seller.business_name}
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {seller.years_experience} yrs exp · {seller.completed_installations} Karachi installs
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F172A] tabular-nums shrink-0">
                <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                {Number(seller.rating_avg).toFixed(1)} ({seller.review_count})
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-3">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#005137]">
                <BadgeCheck className="w-3 h-3 text-[#059669]" />
                AEDB {seller.aedb_category} · {seller.pec_license_no}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#005137]">
                <ShieldCheck className="w-3 h-3 text-[#059669]" />
                Bond {formatPkrCompact(seller.security_bond_pkr)}
              </span>
            </div>

            <p className="mt-3 text-xs text-[#475569] leading-relaxed line-clamp-3">
              {seller.description}
            </p>

            <div className="mt-3 flex items-center gap-1 text-[11px] text-[#64748B]">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">{seller.karachi_areas.join(", ")}</span>
            </div>

            <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#F1F5F9]">
              <span className="font-mono text-[11px] text-[#64748B]">
                {seller.phone}
              </span>
              <Link
                href={`/sellers/${seller.id}`}
                className="text-xs font-semibold text-[#D97706] hover:underline"
              >
                View Profile &amp; Plants →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
