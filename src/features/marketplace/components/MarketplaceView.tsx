"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  FilePlus2,
  ShieldCheck,
  Star,
  Zap,
  SlidersHorizontal,
} from "lucide-react";
import type { SolarSystemWithSeller } from "@/lib/db/repositories";
import { KARACHI_AREAS, formatPkr } from "@/lib/format";
import {
  filterMarketplaceSystems,
  getSystemImagePath,
  type MarketplaceFilterState,
} from "@/features/marketplace/filter";

interface MarketplaceViewProps {
  initialSystems: SolarSystemWithSeller[];
}

export function MarketplaceView({ initialSystems }: MarketplaceViewProps) {
  const [filters, setFilters] = useState<MarketplaceFilterState>({
    segment: "all",
    systemType: "all",
    minKw: 0,
    maxBudgetPkr: 0,
    karachiArea: "all",
  });

  const filteredSystems = useMemo(
    () => filterMarketplaceSystems(initialSystems, filters),
    [initialSystems, filters]
  );

  const resetFilters = () =>
    setFilters({
      segment: "all",
      systemType: "all",
      minKw: 0,
      maxBudgetPkr: 0,
      karachiArea: "all",
    });

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
            Certified Solar Plants in Karachi
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#475569] max-w-2xl">
            Compare turnkey residential and commercial solar packages from PEC/AEDB-licensed installers with milestone escrow protection.
          </p>
        </div>
        <Link
          href="/requirements"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-semibold text-sm transition-colors duration-150 shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          Post Custom Requirement
        </Link>
      </div>

      {/* 5-Column Filter Bar (Matches Stitch Marketplace Home) */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 mb-8 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Property Type
            </label>
            <select
              value={filters.segment}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  segment: e.target.value as MarketplaceFilterState["segment"],
                }))
              }
              className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#F59E0B]"
            >
              <option value="all">All Properties</option>
              <option value="residential">Residential Homes</option>
              <option value="commercial">Commercial / Industrial</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              System Type
            </label>
            <select
              value={filters.systemType}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  systemType: e.target.value as MarketplaceFilterState["systemType"],
                }))
              }
              className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#F59E0B]"
            >
              <option value="all">All Systems</option>
              <option value="hybrid">Hybrid (Battery + Grid)</option>
              <option value="on-grid">On-Grid (Net-Metering)</option>
              <option value="off-grid">Off-Grid</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              K-Electric Bill / kW Size
            </label>
            <select
              value={filters.minKw}
              onChange={(e) =>
                setFilters((f) => ({ ...f, minKw: Number(e.target.value) }))
              }
              className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#F59E0B]"
            >
              <option value={0}>Any Capacity</option>
              <option value={3}>3 kW+ (Bill ~Rs. 20k)</option>
              <option value={5}>5 kW+ (Bill ~Rs. 35k)</option>
              <option value={10}>10 kW+ (Bill ~Rs. 70k)</option>
              <option value={15}>15 kW+ (Bill ~Rs. 110k)</option>
              <option value={25}>25 kW+ Commercial</option>
              <option value={50}>50 kW+ Industrial</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Max Budget (PKR)
            </label>
            <select
              value={filters.maxBudgetPkr}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  maxBudgetPkr: Number(e.target.value),
                }))
              }
              className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#F59E0B]"
            >
              <option value={0}>Any Budget</option>
              <option value={850000}>Up to PKR 850,000</option>
              <option value={1500000}>Up to PKR 1,500,000</option>
              <option value={2000000}>Up to PKR 2,000,000</option>
              <option value={4000000}>Up to PKR 4,000,000</option>
              <option value={6000000}>Up to PKR 6,000,000</option>
              <option value={10000000}>Up to PKR 10,000,000</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Karachi Area
            </label>
            <select
              value={filters.karachiArea}
              onChange={(e) =>
                setFilters((f) => ({ ...f, karachiArea: e.target.value }))
              }
              className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#F59E0B]"
            >
              <option value="all">All Karachi Areas</option>
              {KARACHI_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Section Header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold text-[#0F172A]">
          Verified Turnkey Solar Plants
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#475569] tabular-nums">
            Showing {filteredSystems.length} certified{" "}
            {filteredSystems.length === 1 ? "package" : "packages"}
          </span>
          {(filters.segment !== "all" ||
            filters.systemType !== "all" ||
            filters.minKw > 0 ||
            filters.maxBudgetPkr > 0 ||
            filters.karachiArea !== "all") && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#D97706] hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Listing Grid */}
      {filteredSystems.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center">
          <SlidersHorizontal className="w-8 h-8 text-[#94A3B8] mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-[#0F172A]">
            No exact turnkey packages match your filters
          </h3>
          <p className="text-sm text-[#475569] mt-1 max-w-md mx-auto">
            Post your custom Karachi requirement &amp; budget so PEC/AEDB-certified sellers can submit tailored proposals.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Clear Filters
            </button>
            <Link
              href="/requirements"
              className="px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-sm font-semibold text-[#0F172A]"
            >
              Post Custom Requirement
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSystems.map((system) => {
            const areaLabel = system.karachi_areas[0] ?? "Karachi";
            return (
              <article
                key={system.id}
                className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-[#CBD5E1] transition-colors"
              >
                <div className="relative h-48 w-full bg-[#E2E8F0] overflow-hidden">
                  <img
                    src={getSystemImagePath(system.id)}
                    alt={system.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1F5F9] text-[#334155] capitalize">
                      {system.segment} · {areaLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#005137]">
                      <BadgeCheck className="w-3.5 h-3.5 text-[#059669]" />
                      PEC/AEDB Certified
                    </span>
                  </div>

                  <h3 className="text-[17px] font-bold text-[#0F172A] leading-snug">
                    {system.capacity_kw} kW{" "}
                    <span className="capitalize">{system.system_type}</span>{" "}
                    {system.segment === "commercial" ? "Commercial" : "Solar"} Plant
                  </h3>

                  <p className="mt-1.5 text-2xl font-bold text-[#0F172A] tabular-nums">
                    {formatPkr(system.price_pkr)}
                  </p>

                  <p className="mt-2 text-xs text-[#475569] leading-relaxed line-clamp-2">
                    {system.panel_brand} + {system.inverter_brand} ·{" "}
                    {system.warranty_years}-Yr Warranty · Est. saves{" "}
                    {formatPkr(system.monthly_savings_pkr)}/mo
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {system.net_metering_included && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]">
                        <Zap className="w-3 h-3 text-[#D97706]" />
                        K-Electric Net-Metering
                      </span>
                    )}
                    {system.battery_included && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1F5F9] text-[#334155]">
                        <ShieldCheck className="w-3 h-3 text-[#059669]" />
                        Load-Shedding Backup
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-4">
                    <div className="flex items-center justify-between text-xs border-t border-[#F1F5F9] pt-3 mb-3">
                      <Link
                        href={`/sellers/${system.seller_id}`}
                        className="font-semibold text-[#0F172A] hover:text-[#D97706] truncate"
                      >
                        {system.seller_name}
                      </Link>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] shrink-0 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                        {Number(system.seller_rating_avg).toFixed(1)} (
                        {system.seller_review_count})
                      </span>
                    </div>

                    <Link
                      href={`/systems/${system.id}`}
                      className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-semibold text-sm transition-colors duration-150"
                    >
                      Order with Escrow Protection
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
