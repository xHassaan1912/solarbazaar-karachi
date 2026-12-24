"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Landmark,
  Receipt,
  ShieldAlert,
} from "lucide-react";
import type {
  ProtectionClaimWithOrder,
  SellerRecord,
} from "@/lib/db/repositories";
import { formatPkr } from "@/lib/format";
import { formatClaimCategory } from "@/features/admin/helpers";

interface AdminOverviewData {
  kpis: {
    totalEscrowHeldPkr: number;
    totalCommissionEarnedPkr: number;
    verifiedSellersCount: number;
    openClaimsCount: number;
  };
  sellers: SellerRecord[];
  claims: ProtectionClaimWithOrder[];
}

interface AdminDashboardViewProps {
  initialData: AdminOverviewData;
}

export function AdminDashboardView({ initialData }: AdminDashboardViewProps) {
  const [data, setData] = useState(initialData);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const refreshOverview = async () => {
    const res = await fetch("/api/admin/overview");
    if (res.ok) {
      const next = await res.json();
      setData(next);
    }
  };

  const handleResolveClaim = async (
    claimId: number,
    action: "refund_buyer" | "reassign_backup" | "refund_and_suspend"
  ) => {
    setBusyId(`claim-${claimId}`);
    setBanner(null);
    const notesMap = {
      refund_buyer: "Admin approved buyer refund from frozen escrow & seller security bond.",
      reassign_backup: "Admin unfroze order and reassigned to backup PEC/AEDB-certified installer.",
      refund_and_suspend: "Admin refunded buyer and permanently suspended offending seller certification.",
    };
    try {
      const res = await fetch(`/api/claims/${claimId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          adminNotes: notesMap[action],
        }),
      });
      if (res.ok) {
        await refreshOverview();
        setBanner(notesMap[action]);
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSellerStatus = async (
    sellerId: number,
    status: "verified" | "suspended"
  ) => {
    setBusyId(`seller-${sellerId}`);
    setBanner(null);
    try {
      const res = await fetch(`/api/sellers/${sellerId}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await refreshOverview();
        setBanner(
          status === "verified"
            ? "Seller PEC/AEDB certification approved! Verified badge is now live on the marketplace."
            : "Seller certification suspended."
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const pendingSellers = data.sellers.filter(
    (s) => s.certification_status === "pending"
  );
  const verifiedOrSuspended = data.sellers.filter(
    (s) => s.certification_status !== "pending"
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
          Admin Accountability &amp; Claims Desk
        </h1>
        <p className="mt-1.5 text-sm text-[#475569] max-w-2xl">
          Monitor escrow liquidity, resolve frozen theft or fake-equipment claims, and audit PEC/AEDB installer certifications.
        </p>
      </div>

      {banner && (
        <div className="px-4 py-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-sm font-medium text-[#005137] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      {/* 4 KPI Cards (Matches Stitch Screen 4) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Total Escrow Held (PKR)</span>
            <Landmark className="w-4 h-4 text-[#059669]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A] tabular-nums">
            {formatPkr(data.kpis.totalEscrowHeldPkr)}
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Platform Commission (2.5%+2.5%)</span>
            <Receipt className="w-4 h-4 text-[#0F172A]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A] tabular-nums">
            {formatPkr(data.kpis.totalCommissionEarnedPkr)}
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Certified Sellers Active</span>
            <BadgeCheck className="w-4 h-4 text-[#059669]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A] tabular-nums">
            {data.kpis.verifiedSellersCount}
          </p>
        </div>

        <div className="bg-[#FEF2F2]/60 border border-[#DC2626] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#DC2626]">
            <span>Open Protection Claims</span>
            <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#DC2626] tabular-nums">
            {data.kpis.openClaimsCount}
          </p>
        </div>
      </section>

      {/* Section 1: Mismanagement & Theft Protection Claims */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#0F172A]">
            Mismanagement &amp; Theft Protection Claims
          </h2>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#DC2626]">
            {data.kpis.openClaimsCount} Frozen{" "}
            {data.kpis.openClaimsCount === 1 ? "Order" : "Orders"}
          </span>
        </div>

        {data.claims.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 text-sm text-[#475569]">
            No protection claims filed yet. Go to <strong>My Orders</strong> and click{" "}
            <strong>Report Mismanagement / Theft (Freeze Escrow)</strong> on any active order to test live claim resolution here.
          </div>
        ) : (
          <div className="space-y-3">
            {data.claims.map((claim) => {
              const isOpen =
                claim.status === "open" || claim.status === "investigating";
              return (
                <article
                  key={claim.id}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0F172A]">
                        Order #{claim.order_code}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          isOpen
                            ? "bg-[#FEF2F2] text-[#DC2626]"
                            : "bg-[#ECFDF5] text-[#005137]"
                        }`}
                      >
                        <ShieldAlert className="w-3 h-3" />
                        {isOpen ? "Escrow Frozen" : claim.status.replaceAll("_", " ")}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1F5F9] text-[#334155]">
                        {formatClaimCategory(claim.category)}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-[#0F172A] mt-1.5">
                      Buyer: {claim.buyer_name} — Seller: {claim.seller_name}
                    </p>
                    <p className="text-xs text-[#475569] mt-0.5">
                      &ldquo;{claim.description}&rdquo;
                    </p>
                    <p className="text-xs text-[#64748B] mt-1 tabular-nums">
                      Claimed: <strong>{formatPkr(claim.claimed_amount_pkr)}</strong> ·
                      Order Base: <strong>{formatPkr(claim.base_price_pkr)}</strong> ·
                      Seller Security Bond Held:{" "}
                      <strong>{formatPkr(claim.seller_security_bond_pkr)}</strong>
                    </p>
                    {claim.admin_resolution_notes && (
                      <p className="text-xs font-medium text-[#005137] mt-1">
                        Resolution: {claim.admin_resolution_notes}
                      </p>
                    )}
                  </div>

                  {isOpen && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === `claim-${claim.id}`}
                        onClick={() => handleResolveClaim(claim.id, "refund_buyer")}
                        className="px-3.5 py-2 rounded-lg bg-[#006C4A] hover:bg-[#005137] text-white text-xs font-semibold cursor-pointer"
                      >
                        Refund Buyer
                      </button>
                      <button
                        type="button"
                        disabled={busyId === `claim-${claim.id}`}
                        onClick={() => handleResolveClaim(claim.id, "reassign_backup")}
                        className="px-3.5 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-xs font-semibold cursor-pointer"
                      >
                        Reassign Backup Seller
                      </button>
                      <button
                        type="button"
                        disabled={busyId === `claim-${claim.id}`}
                        onClick={() =>
                          handleResolveClaim(claim.id, "refund_and_suspend")
                        }
                        className="px-3.5 py-2 rounded-lg border border-[#DC2626] text-[#DC2626] hover:bg-[#FEF2F2] text-xs font-semibold cursor-pointer"
                      >
                        Suspend Seller
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: Pending Seller Certification Queue */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#0F172A]">
          Pending Seller Certification Queue ({pendingSellers.length})
        </h2>

        <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          {pendingSellers.length === 0 ? (
            <p className="p-5 text-sm text-[#475569]">
              All pending seller applications have been processed.
            </p>
          ) : (
            pendingSellers.map((seller) => (
              <div
                key={seller.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      {seller.business_name}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF3C7] text-[#92400E]">
                      Awaiting Verification
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#475569] mt-1">
                    {seller.pec_license_no} · AEDB {seller.aedb_category} · Bond{" "}
                    {formatPkr(seller.security_bond_pkr)} ·{" "}
                    {seller.karachi_areas.join(", ")}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === `seller-${seller.id}`}
                    onClick={() => handleSellerStatus(seller.id, "verified")}
                    className="px-4 py-2 rounded-lg bg-[#006C4A] hover:bg-[#005137] text-white text-xs font-semibold cursor-pointer"
                  >
                    Approve Certification
                  </button>
                  <button
                    type="button"
                    disabled={busyId === `seller-${seller.id}`}
                    onClick={() => handleSellerStatus(seller.id, "suspended")}
                    className="px-4 py-2 rounded-lg border border-[#DC2626] text-[#DC2626] hover:bg-[#FEF2F2] text-xs font-semibold cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Active Certified Sellers Audit Table */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#0F172A]">
          All Registered Sellers Audit ({verifiedOrSuspended.length})
        </h2>
        <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
          {verifiedOrSuspended.map((seller) => (
            <div
              key={seller.id}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="font-bold text-[#0F172A]">
                  {seller.business_name}
                </span>{" "}
                <span className="font-mono text-[#64748B]">
                  ({seller.pec_license_no} · AEDB {seller.aedb_category})
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`px-2 py-0.5 rounded-full font-semibold capitalize ${
                    seller.certification_status === "verified"
                      ? "bg-[#ECFDF5] text-[#005137]"
                      : "bg-[#FEF2F2] text-[#DC2626]"
                  }`}
                >
                  {seller.certification_status}
                </span>
                {seller.certification_status === "verified" ? (
                  <button
                    type="button"
                    disabled={busyId === `seller-${seller.id}`}
                    onClick={() => handleSellerStatus(seller.id, "suspended")}
                    className="text-[#DC2626] font-semibold hover:underline cursor-pointer"
                  >
                    Suspend
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === `seller-${seller.id}`}
                    onClick={() => handleSellerStatus(seller.id, "verified")}
                    className="text-[#059669] font-semibold hover:underline cursor-pointer"
                  >
                    Reinstate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
