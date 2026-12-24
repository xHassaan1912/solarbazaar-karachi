"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Star,
  Wrench,
  X,
} from "lucide-react";
import type { OrderWithDetails } from "@/lib/db/repositories";
import { formatPkr } from "@/lib/format";
import {
  canBuyerConfirmHandover,
  computeRemainingEscrowPkr,
  getMilestoneStepIndex,
  getNextMilestoneGuidance,
} from "@/features/orders/milestones";

interface OrdersTrackerViewProps {
  initialOrders: OrderWithDetails[];
  highlightedOrderCode?: string;
}

export function OrdersTrackerView({
  initialOrders,
  highlightedOrderCode,
}: OrdersTrackerViewProps) {
  const [orders, setOrders] = useState(initialOrders);
  const initialSelected =
    (highlightedOrderCode
      ? initialOrders.find((o) => o.order_code === highlightedOrderCode)?.id
      : undefined) ??
    initialOrders[0]?.id ??
    0;

  const [selectedOrderId, setSelectedOrderId] = useState<number>(initialSelected);
  const [busyAction, setBusyAction] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(
    highlightedOrderCode
      ? {
          type: "success",
          text: `Order ${highlightedOrderCode} funded in Platform Escrow! Seller contact is now unlocked and protected.`,
        }
      : null
  );

  // Protection Claim Modal state
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimCategory, setClaimCategory] = useState<
    "mismanagement" | "theft" | "fake_equipment" | "delay"
  >("theft");
  const [claimDescription, setClaimDescription] = useState("");
  const [claimAmount, setClaimAmount] = useState(150000);

  // Rate Seller Modal state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const order = orders.find((o) => o.id === selectedOrderId) ?? orders[0] ?? null;

  const refreshOrders = async () => {
    const res = await fetch("/api/orders");
    const data = await res.json();
    if (res.ok && Array.isArray(data.orders)) {
      setOrders(data.orders);
    }
  };

  const handleConfirmHandover = async () => {
    if (!order) return;
    setBusyAction(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "confirm_handover" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Could not release payment." });
        return;
      }
      await refreshOrders();
      setMessage({
        type: "success",
        text: "Handover confirmed! Final Milestone 2 payment released to seller.",
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleFileClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setBusyAction(true);
    setMessage(null);
    try {
      const res = await fetch("/api/claims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          buyerName: order.buyer_name,
          category: claimCategory,
          description: claimDescription,
          claimedAmountPkr: Number(claimAmount),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Could not file claim." });
        return;
      }
      setShowClaimModal(false);
      setClaimDescription("");
      await refreshOrders();
      setMessage({
        type: "error",
        text: "Protection Claim filed! Escrow funds are immediately FROZEN and escalated to the Admin Accountability Desk.",
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setBusyAction(true);
    setMessage(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sellerId: order.seller_id,
          orderId: order.id,
          buyerName: order.buyer_name,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Could not save review." });
        return;
      }
      setShowReviewModal(false);
      setReviewComment("");
      setMessage({
        type: "success",
        text: `Thank you! Seller rating updated to ${data.ratingAvg} ★ (${data.reviewCount} verified reviews).`,
      });
    } finally {
      setBusyAction(false);
    }
  };

  if (!order) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <h1 className="text-2xl font-bold text-[#0F172A]">No Orders Yet</h1>
        <p className="text-sm text-[#475569] mt-2">
          Order a solar plant from the Marketplace or accept a Seller Proposal to track escrow milestones here.
        </p>
      </div>
    );
  }

  const completedStep = getMilestoneStepIndex(order.status);
  const nextActiveStep = order.status === "completed" ? 6 : completedStep + 1;
  const canConfirm = canBuyerConfirmHandover(order.status, order.escrow_status);
  const nextStepHint = getNextMilestoneGuidance(order.status);
  const remainingEscrow = computeRemainingEscrowPkr(
    order.buyer_total_pkr,
    order.escrow_released_pkr,
    order.escrow_status
  );
  const ratePercent = order.commission_rate_bps / 100;
  const isFrozen = order.escrow_status === "frozen" || order.status === "disputed";
  const isCompleted = order.status === "completed";

  const steps = [
    {
      num: 1,
      title: "1. Escrow Funded",
      sub: `${formatPkr(order.buyer_total_pkr)} held`,
    },
    {
      num: 2,
      title: "2. CNIC Technician Visit",
      sub: order.technician_cnic_last4
        ? `Verified ****-${order.technician_cnic_last4}`
        : "Pending seller dispatch",
    },
    {
      num: 3,
      title: "3. Hardware Serials Verified",
      sub: order.panel_serial_no ? "50% Released" : "Awaiting delivery scan",
    },
    {
      num: 4,
      title: "4. Installation",
      sub:
        order.status === "inspection_pending"
          ? "Ready for Inspection"
          : isCompleted
            ? "Installed"
            : "Scheduled",
    },
    {
      num: 5,
      title: "5. Handover & Final Release",
      sub: isCompleted ? "100% Released" : "Awaiting buyer sign-off",
    },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Order Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {orders.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setSelectedOrderId(o.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              o.id === order.id
                ? "bg-[#0F172A] text-white border-[#0F172A]"
                : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#94A3B8]"
            }`}
          >
            <span className="font-mono">{o.order_code}</span> · {o.capacity_kw}kW{" "}
            {o.karachi_area}
          </button>
        ))}
      </div>

      {message && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm font-medium flex items-center gap-2 ${
            message.type === "success"
              ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#005137]"
              : "bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <ShieldAlert className="w-4 h-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Order Header Card (Matches Stitch Screen 3) */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-[#F1F5F9] text-[#0F172A]">
              Order #{order.order_code}
            </span>
            {isFrozen ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#DC2626]">
                <AlertTriangle className="w-3.5 h-3.5" />
                Escrow Frozen (Claim Active)
              </span>
            ) : order.escrow_status === "refunded" ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#DC2626]">
                Refunded to Buyer
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#005137]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                Escrow Protected
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            {order.system_title || `${order.capacity_kw}kW Solar Plant`} —{" "}
            {order.karachi_area}
          </h1>
          <p className="text-xs text-[#475569] mt-1">
            Installer:{" "}
            <span className="font-semibold text-[#0F172A]">{order.seller_name}</span>{" "}
            ({order.seller_pec_license} · Bond Active:{" "}
            {formatPkr(order.seller_security_bond_pkr)}) · Direct Phone Unlocked:{" "}
            <span className="font-mono font-semibold text-[#0F172A]">
              {order.seller_phone}
            </span>
          </p>
        </div>

        <div className="sm:text-right shrink-0">
          <p className="text-xs font-medium text-[#64748B]">
            Remaining Escrow Balance
          </p>
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {formatPkr(remainingEscrow)}
          </p>
        </div>
      </section>

      {/* 5-Step Horizontal Milestone Stepper */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Escrow &amp; Installation Milestones ({Math.min(completedStep, 5)} / 5 Completed)
          </h2>
          <span className="text-xs font-medium text-[#475569]">{nextStepHint}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {steps.map((s) => {
            const done = s.num <= completedStep || isCompleted;
            const current = s.num === nextActiveStep && !isCompleted && !isFrozen;
            return (
              <div
                key={s.num}
                className={`p-3.5 rounded-lg border text-xs ${
                  done
                    ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#005137]"
                    : current
                      ? "bg-[#FFFBEB] border-[#F59E0B] text-[#92400E]"
                      : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]"
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  ) : current ? (
                    <Wrench className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  ) : (
                    <Clock className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                  )}
                  <span>{s.title}</span>
                </div>
                <p className="mt-1 opacity-90">{s.sub}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2-Column Details: Verified Home Visit & Anti-Fake Gear + Transparent Commission Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0F172A]">
              Verified Home Visit &amp; Anti-Fake Gear
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#005137]">
              {order.technician_cnic_last4 ? "CNIC Verified" : "Awaiting Dispatch"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-[#F1F5F9] mb-4">
            <div>
              <p className="text-[11px] text-[#64748B]">Assigned Technician</p>
              <p className="text-xs font-bold text-[#0F172A] mt-0.5">
                {order.technician_name || "Pending assignment"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#64748B]">CNIC (Last 4 Digits)</p>
              <p className="font-mono text-xs font-bold text-[#0F172A] mt-0.5">
                {order.technician_cnic_last4
                  ? `****-${order.technician_cnic_last4}`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#64748B]">Scheduled Visit Date</p>
              <p className="text-xs font-bold text-[#0F172A] mt-0.5">
                {order.visit_date || "To be scheduled"}
              </p>
            </div>
          </div>

          <p className="text-xs font-bold text-[#0F172A] mb-2.5">
            Logged Tier-1 Panel &amp; Inverter Serial Numbers
          </p>
          <div className="space-y-2.5">
            <div className="p-3 rounded-lg border border-[#E2E8F0] flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#0F172A]">Inverter Serial</p>
                <p className="font-mono text-xs text-[#475569]">
                  {order.inverter_serial_no
                    ? `SN: ${order.inverter_serial_no}`
                    : "Not logged yet (Seller logs on delivery)"}
                </p>
              </div>
              {order.inverter_serial_no && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Authentic
                </span>
              )}
            </div>

            <div className="p-3 rounded-lg border border-[#E2E8F0] flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#0F172A]">Solar Panels Batch</p>
                <p className="font-mono text-xs text-[#475569]">
                  {order.panel_serial_no
                    ? `SN: ${order.panel_serial_no}`
                    : "Not logged yet (Seller logs on delivery)"}
                </p>
              </div>
              {order.panel_serial_no && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Authentic
                </span>
              )}
            </div>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <h2 className="text-base font-bold text-[#0F172A] mb-4">
            Transparent Escrow &amp; {ratePercent}% Commission Breakdown
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#475569]">Base Plant &amp; Installation Price</span>
              <span className="font-semibold text-[#0F172A] tabular-nums">
                {formatPkr(order.base_price_pkr)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569]">
                +{ratePercent}% Buyer Protection Fee
              </span>
              <span className="font-semibold text-[#0F172A] tabular-nums">
                {formatPkr(order.buyer_commission_pkr)}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-[#F1F5F9]">
              <span className="font-bold text-[#0F172A]">Total Paid into Escrow</span>
              <span className="text-base font-bold text-[#0F172A] tabular-nums">
                {formatPkr(order.buyer_total_pkr)}
              </span>
            </div>
            <div className="flex justify-between text-xs pt-1">
              <span className="text-[#475569]">Escrow Released to Seller So Far</span>
              <span className="font-bold text-[#059669] tabular-nums">
                {formatPkr(order.escrow_released_pkr)} Paid
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#475569]">
                Seller Net Payout (-{ratePercent}% Platform Fee:{" "}
                {formatPkr(order.seller_commission_pkr)})
              </span>
              <span className="font-bold text-[#0F172A] tabular-nums">
                {formatPkr(order.seller_payout_pkr)}
              </span>
            </div>
          </div>

          <div className="mt-4 p-3.5 rounded-lg bg-[#ECFDF5] text-xs text-[#005137] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
            <span>
              Your remaining{" "}
              <strong className="tabular-nums">{formatPkr(remainingEscrow)}</strong>{" "}
              stays locked in platform escrow until you confirm physical handover. Any theft or mismanagement claim freezes payout immediately.
            </span>
          </div>
        </section>
      </div>

      {/* Bottom Action Bar */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center gap-3">
          {!isCompleted && !isFrozen && order.escrow_status !== "refunded" && (
            <button
              type="button"
              disabled={busyAction || !canConfirm}
              title={
                canConfirm
                  ? "Confirm working installation and release final 50%"
                  : nextStepHint
              }
              onClick={handleConfirmHandover}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#006C4A] hover:bg-[#005137] disabled:bg-[#CBD5E1] disabled:text-[#475569] disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {canConfirm
                ? "Confirm Handover & Release Final Payment"
                : "Confirm Handover (Unlocks at Step 5)"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowReviewModal(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] font-semibold text-sm transition-colors cursor-pointer"
          >
            <Star className="w-4 h-4 text-[#F59E0B]" />
            Rate Seller
          </button>
        </div>

        {!isCompleted && !isFrozen && order.escrow_status !== "refunded" && (
          <button
            type="button"
            onClick={() => setShowClaimModal(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#DC2626] text-[#DC2626] hover:bg-[#FEF2F2] font-semibold text-sm transition-colors cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4" />
            Report Mismanagement / Theft (Freeze Escrow)
          </button>
        )}
      </section>

      {/* Protection Claim Modal */}
      {showClaimModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#E2E8F0] max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#DC2626] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" />
                Freeze Escrow &amp; File Claim
              </h3>
              <button
                type="button"
                onClick={() => setShowClaimModal(false)}
                className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#475569] mb-4">
              Filing this claim immediately freezes seller payout and escalates to SolarBazaar Admin for refund/compensation backed by the seller&apos;s security bond.
            </p>
            <form onSubmit={handleFileClaim} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Incident Category
                </label>
                <select
                  value={claimCategory}
                  onChange={(e) =>
                    setClaimCategory(
                      e.target.value as
                        | "mismanagement"
                        | "theft"
                        | "fake_equipment"
                        | "delay"
                    )
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm"
                >
                  <option value="theft">Theft / Property Damage</option>
                  <option value="fake_equipment">Fake / Grade-B Equipment</option>
                  <option value="mismanagement">Installation Mismanagement</option>
                  <option value="delay">Severe Installation Delay</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Claimed Compensation Amount (PKR)
                </label>
                <input
                  type="number"
                  min={1000}
                  required
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Incident Details
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe what happened during the visit or installation..."
                  value={claimDescription}
                  onChange={(e) => setClaimDescription(e.target.value)}
                  className="w-full p-3 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={busyAction}
                className="w-full py-2.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-sm cursor-pointer"
              >
                {busyAction ? "Freezing Escrow..." : "Freeze Escrow & Submit Claim"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Rate Seller Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#E2E8F0] max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#0F172A]">
                Rate {order.seller_name}
              </h3>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitReview} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Star Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReviewRating(n)}
                      className={`px-3 py-1.5 rounded-lg border text-sm font-bold cursor-pointer ${
                        reviewRating >= n
                          ? "bg-[#FFFBEB] border-[#F59E0B] text-[#D97706]"
                          : "bg-white border-[#E2E8F0] text-[#94A3B8]"
                      }`}
                    >
                      {n} ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Your Verified Review
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share how the technician visit, panel quality, and net-metering went..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full p-3 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={busyAction}
                className="w-full py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-semibold text-sm cursor-pointer"
              >
                {busyAction ? "Submitting..." : "Publish Verified Review"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
