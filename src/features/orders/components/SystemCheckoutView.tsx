"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Lock,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import type { ReviewRecord, SolarSystemWithSeller } from "@/lib/db/repositories";
import { calculateCommissionBreakdown } from "@/lib/commission";
import { KARACHI_AREAS, formatPkr, formatPkrCompact } from "@/lib/format";
import { getSystemImagePath } from "@/features/marketplace";

interface SystemCheckoutViewProps {
  system: SolarSystemWithSeller;
  reviews: ReviewRecord[];
  defaultBuyerName?: string;
  defaultBuyerPhone?: string;
}

export function SystemCheckoutView({
  system,
  reviews,
  defaultBuyerName = "",
  defaultBuyerPhone = "",
}: SystemCheckoutViewProps) {
  const router = useRouter();
  const comm = calculateCommissionBreakdown(
    system.price_pkr,
    system.segment,
    system.capacity_kw
  );

  const [buyerName, setBuyerName] = useState(defaultBuyerName);
  const [buyerPhone, setBuyerPhone] = useState(defaultBuyerPhone);
  const [karachiArea, setKarachiArea] = useState<string>(
    system.karachi_areas[0] ?? "DHA"
  );
  const [address, setAddress] = useState("");
  const [roofType, setRoofType] = useState("RCC Flat Roof (Elevated L2 Frame)");
  const [requirementsNotes, setRequirementsNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemId: system.id,
          buyerName,
          buyerPhone,
          propertyType: system.segment,
          karachiArea,
          address,
          roofType,
          requirementsNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fields && typeof data.fields === "object") {
          setFieldErrors(data.fields as Record<string, string>);
          const details = Object.values(data.fields as Record<string, string>).join(" • ");
          setError(details || data.error || "Could not place order.");
        } else {
          setError(data.error || "Could not place order.");
        }
        return;
      }
      router.push(`/orders?created=${encodeURIComponent(data.order.order_code)}`);
      router.refresh();
    } catch {
      setError("Network error while creating escrow order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] mb-3"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Marketplace / {system.title}
      </Link>

      <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F172A] mb-6">
        {system.title} —{" "}
        <span className="tabular-nums">{formatPkr(system.price_pkr)}</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Column (7 cols): Photo, Technical Specs, Seller Profile & Reviews */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <img
              src={getSystemImagePath(system.id)}
              alt={system.title}
              className="w-full h-72 sm:h-96 object-cover"
            />
          </div>

          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">
              Technical Specifications
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-lg bg-[#F1F5F9]">
                <p className="text-xs text-[#64748B]">Solar Panels</p>
                <p className="text-sm font-bold text-[#0F172A] mt-0.5">
                  {system.panel_brand}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#F1F5F9]">
                <p className="text-xs text-[#64748B]">Inverter</p>
                <p className="text-sm font-bold text-[#0F172A] mt-0.5">
                  {system.inverter_brand}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#F1F5F9]">
                <p className="text-xs text-[#64748B]">Battery Storage</p>
                <p className="text-sm font-bold text-[#0F172A] mt-0.5">
                  {system.battery_included
                    ? "Lithium Battery Backup Included"
                    : "Grid-Tied (No Battery Required)"}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#F1F5F9]">
                <p className="text-xs text-[#64748B]">Warranty &amp; Grid</p>
                <p className="text-sm font-bold text-[#0F172A] mt-0.5">
                  {system.warranty_years}-Year Warranty ·{" "}
                  {system.net_metering_included
                    ? "K-Electric Net-Metering"
                    : "Standalone"}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-[#475569] leading-relaxed">
              {system.description}
            </p>
          </section>

          {/* Certified Seller Card */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div>
                <Link
                  href={`/sellers/${system.seller_id}`}
                  className="text-lg font-bold text-[#0F172A] hover:text-[#D97706]"
                >
                  {system.seller_name}
                </Link>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#005137]">
                    <BadgeCheck className="w-3.5 h-3.5 text-[#059669]" />
                    PEC/AEDB {system.seller_aedb_category} ({system.seller_pec_license})
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#005137]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                    {formatPkrCompact(system.seller_security_bond_pkr)} Security Bond
                  </span>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="inline-flex items-center gap-1 text-sm font-bold text-[#0F172A] tabular-nums">
                  <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                  {Number(system.seller_rating_avg).toFixed(1)} ({system.seller_review_count} Verified Reviews)
                </p>
                <p className="font-mono text-xs text-[#475569] mt-1">
                  {system.seller_phone}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wide mb-3">
                Recent Verified Buyer Reviews
              </h3>
              {reviews.length === 0 ? (
                <p className="text-xs text-[#64748B]">No reviews yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {reviews.slice(0, 4).map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-[#0F172A]">
                          {rev.buyer_name}
                        </span>
                        <span className="text-xs font-bold text-[#059669] tabular-nums">
                          {rev.rating}.0 ★
                        </span>
                      </div>
                      <p className="text-xs text-[#475569] leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column (5 cols): Sticky Escrow Checkout Card */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Order with Platform Escrow Protection
            </h2>
            <Lock className="w-4 h-4 text-[#059669]" />
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#475569]">Base System Price</span>
              <span className="font-semibold text-[#0F172A] tabular-nums">
                {formatPkr(comm.basePricePkr)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569]">
                +{comm.ratePercent}% Buyer Protection Fee
              </span>
              <span className="font-semibold text-[#0F172A] tabular-nums">
                {formatPkr(comm.buyerCommissionPkr)}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-[#F1F5F9]">
              <span className="font-bold text-[#0F172A]">Total into Escrow</span>
              <span className="text-lg font-bold text-[#0F172A] tabular-nums">
                {formatPkr(comm.buyerTotalPkr)}
              </span>
            </div>
          </div>

          <div className="mt-4 p-3.5 rounded-lg bg-[#ECFDF5] border border-[#D1FAE5] text-xs text-[#005137] space-y-1">
            <p className="font-bold">Milestone Release Schedule</p>
            <p>
              Milestone 1 (50%): Released after CNIC technician visit &amp; Tier-1 serial verification.
            </p>
            <p>
              Milestone 2 (50%): Released only after buyer handover sign-off.
            </p>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
              {error}
            </div>
          )}

          <form onSubmit={handleOrder} className="mt-5 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ahsan Raza"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className={`w-full h-10 px-3 rounded-lg border text-sm focus:outline-none focus:border-[#F59E0B] ${
                    fieldErrors.buyerName ? "border-[#DC2626]" : "border-[#E2E8F0]"
                  }`}
                />
                {fieldErrors.buyerName && (
                  <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.buyerName}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="0300-5192044"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className={`w-full h-10 px-3 rounded-lg border text-sm focus:outline-none focus:border-[#F59E0B] ${
                    fieldErrors.buyerPhone ? "border-[#DC2626]" : "border-[#E2E8F0]"
                  }`}
                />
                {fieldErrors.buyerPhone && (
                  <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.buyerPhone}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Karachi Area
              </label>
              <select
                value={karachiArea}
                onChange={(e) => setKarachiArea(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:border-[#F59E0B]"
              >
                {KARACHI_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}, Karachi
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Karachi Installation Address
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="House 42-B, Khayaban-e-Muhafiz, DHA Phase 6"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={`w-full h-10 pl-9 pr-3 rounded-lg border text-sm focus:outline-none focus:border-[#F59E0B] ${
                    fieldErrors.address ? "border-[#DC2626]" : "border-[#E2E8F0]"
                  }`}
                />
              </div>
              {fieldErrors.address && (
                <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.address}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Roof Type
              </label>
              <select
                value={roofType}
                onChange={(e) => setRoofType(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:border-[#F59E0B]"
              >
                <option value="RCC Flat Roof (Elevated L2 Frame)">
                  RCC Flat Roof (Elevated L2 Frame)
                </option>
                <option value="RCC Flat Roof (Standard)">
                  RCC Flat Roof (Standard)
                </option>
                <option value="Industrial Tin Shed">Industrial Tin Shed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Installation Notes (Optional)
              </label>
              <input
                type="text"
                placeholder="Preferred visit timing or special shading instructions"
                value={requirementsNotes}
                onChange={(e) => setRequirementsNotes(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#F59E0B]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-60 text-[#0F172A] font-semibold text-sm transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              {submitting ? "Funding Escrow..." : "Fund Escrow & Place Order"}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
