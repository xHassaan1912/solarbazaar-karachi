"use client";

import { useState } from "react";
import {
  BadgeCheck,
  CheckCircle2,
  Send,
  ShieldCheck,
  Wrench,
  PlusCircle,
  UserCheck,
} from "lucide-react";
import type {
  OrderWithDetails,
  RequirementWithProposals,
  SellerRecord,
} from "@/lib/db/repositories";
import { KARACHI_AREAS, formatPkr } from "@/lib/format";
import { getSellerBidPayoutPreview } from "@/features/sellers/payout";

interface SellerPortalViewProps {
  sellers: SellerRecord[];
  requirements: RequirementWithProposals[];
  orders: OrderWithDetails[];
}

type TabKey = "requirements" | "orders" | "listing" | "register";

export function SellerPortalView({
  sellers,
  requirements: initialReqs,
  orders: initialOrders,
}: SellerPortalViewProps) {
  const verifiedSellers = sellers.filter((s) => s.certification_status === "verified");
  const [activeSellerId, setActiveSellerId] = useState<number>(
    verifiedSellers[0]?.id ?? sellers[0]?.id ?? 1
  );
  const [activeTab, setActiveTab] = useState<TabKey>("requirements");
  const [requirements] = useState(initialReqs);
  const [orders, setOrders] = useState(initialOrders);

  const openReqs = requirements.filter((r) => r.status === "open");
  const [selectedReqId, setSelectedReqId] = useState<number>(openReqs[0]?.id ?? 0);
  const activeSeller = sellers.find((s) => s.id === activeSellerId) ?? sellers[0];
  const selectedReq = openReqs.find((r) => r.id === selectedReqId) ?? openReqs[0] ?? null;

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  // Tab 1: Proposal form
  const [quotedPricePkr, setQuotedPricePkr] = useState(1420000);
  const [estimatedDays, setEstimatedDays] = useState(5);
  const [panelBrand, setPanelBrand] = useState("Longi Hi-MO 6 585W (Tier-1)");
  const [inverterBrand, setInverterBrand] = useState("Inverex Nitrox 10kW IP65");
  const [batteryDetails, setBatteryDetails] = useState("10kWh Lithium Wall-Mount");
  const [warrantyYears, setWarrantyYears] = useState(12);
  const [solutionDetails, setSolutionDetails] = useState(
    "Hot-dip galvanized L2 elevated structure rated for Karachi coastal winds, 4-pole AC/DC SPD protection, serial verification before Milestone 1, and full K-Electric green-meter filing."
  );

  // Tab 2: Visit & serial inputs per order
  const [visitDate, setVisitDate] = useState("2026-12-27");
  const [techName, setTechName] = useState("Engr. Salman Qureshi");
  const [techCnic, setTechCnic] = useState("4821");
  const [panelSerial, setPanelSerial] = useState("LNG-HM6-2026-501..518");
  const [inverterSerial, setInverterSerial] = useState("INV-NTX10K-88210");

  // Tab 3: New Solar Listing form
  const [sysTitle, setSysTitle] = useState("");
  const [sysSegment, setSysSegment] = useState<"residential" | "commercial">("residential");
  const [sysType, setSysType] = useState<"hybrid" | "on-grid" | "off-grid">("hybrid");
  const [sysKw, setSysKw] = useState(10);
  const [sysPrice, setSysPrice] = useState(1450000);
  const [sysSavings, setSysSavings] = useState(65000);
  const [sysArea, setSysArea] = useState<string>("DHA");
  const [sysDesc, setSysDesc] = useState("");

  // Tab 4: Register Certified Seller form
  const [regBusiness, setRegBusiness] = useState("");
  const [regOwner, setRegOwner] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPec, setRegPec] = useState("PEC-C1-88412");
  const [regAedb, setRegAedb] = useState<"C1" | "C2" | "C3">("C1");
  const [regSegment, setRegSegment] = useState<"residential" | "commercial" | "both">("both");
  const [regBond, setRegBond] = useState(750000);
  const [regArea, setRegArea] = useState<string>("DHA");
  const [regDesc, setRegDesc] = useState("");

  const payoutPreview = getSellerBidPayoutPreview(
    quotedPricePkr,
    selectedReq?.property_type ?? "residential",
    selectedReq?.required_kw ?? 10
  );

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReq || !activeSeller) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requirementId: selectedReq.id,
          sellerId: activeSeller.id,
          proposedKw: selectedReq.required_kw,
          quotedPricePkr: Number(quotedPricePkr),
          panelBrand,
          inverterBrand,
          batteryDetails,
          estimatedDays: Number(estimatedDays),
          warrantyYears: Number(warrantyYears),
          solutionDetails,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Could not submit proposal." });
        return;
      }
      setFeedback({
        type: "success",
        text: "Proposal submitted! Switch to Post Requirements to see your bid live for the buyer.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleOrderMilestone = async (
    orderId: number,
    action: "schedule_visit" | "verify_hardware" | "complete_installation"
  ) => {
    setBusy(true);
    setFeedback(null);
    try {
      const payload =
        action === "schedule_visit"
          ? {
              action,
              visitDate,
              technicianName: techName,
              technicianCnicLast4: techCnic,
            }
          : action === "verify_hardware"
            ? {
                action,
                panelSerialNo: panelSerial,
                inverterSerialNo: inverterSerial,
              }
            : { action };

      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Could not update order." });
        return;
      }
      const listRes = await fetch("/api/orders");
      const listData = await listRes.json();
      if (listRes.ok && Array.isArray(listData.orders)) {
        setOrders(listData.orders);
      }
      setFeedback({
        type: "success",
        text:
          action === "schedule_visit"
            ? "Step 2 Done: CNIC-verified technician visit scheduled!"
            : action === "verify_hardware"
              ? "Step 3 Done: Panel & Inverter serials verified and Milestone 1 (50%) released!"
              : "Step 4 Done: Installation marked complete! Buyer can now Confirm Handover (Step 5).",
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePublishListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSeller) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/systems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sellerId: activeSeller.id,
          title: sysTitle,
          segment: sysSegment,
          systemType: sysType,
          capacityKw: Number(sysKw),
          pricePkr: Number(sysPrice),
          monthlySavingsPkr: Number(sysSavings),
          panelBrand,
          inverterBrand,
          batteryIncluded: sysType !== "on-grid",
          netMeteringIncluded: sysType !== "off-grid",
          warrantyYears: 12,
          installationDays: 5,
          karachiAreas: [sysArea],
          description: sysDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Could not publish listing." });
        return;
      }
      setSysTitle("");
      setSysDesc("");
      setFeedback({
        type: "success",
        text: "Solar plant published! It is now live on the Marketplace.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSeller = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/sellers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: regBusiness,
          ownerName: regOwner,
          email: regEmail,
          phone: regPhone,
          karachiAreas: [regArea],
          segment: regSegment,
          pecLicenseNo: regPec,
          aedbCategory: regAedb,
          securityBondPkr: Number(regBond),
          yearsExperience: 4,
          description: regDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Registration failed." });
        return;
      }
      setRegBusiness("");
      setRegOwner("");
      setRegEmail("");
      setRegPhone("");
      setRegDesc("");
      setFeedback({
        type: "success",
        text: "Application submitted! Switch to the Admin tab to approve this seller's PEC/AEDB certification live.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header matching Stitch Seller Portal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              Seller Portal
            </h1>
            {activeSeller && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#005137]">
                <BadgeCheck className="w-3.5 h-3.5 text-[#059669]" />
                {activeSeller.business_name} · AEDB {activeSeller.aedb_category}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#475569]">
            Respond to verified Karachi buyer requests, manage CNIC technician visits, and track milestone payouts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={activeSellerId}
            onChange={(e) => setActiveSellerId(Number(e.target.value))}
            aria-label="Acting seller"
            className="h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-xs font-semibold text-[#0F172A]"
          >
            {verifiedSellers.map((s) => (
              <option key={s.id} value={s.id}>
                Act as: {s.business_name}
              </option>
            ))}
          </select>

          {activeSeller && (
            <div className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-2 flex items-center gap-2.5 shrink-0">
              <div>
                <p className="text-[10px] font-medium text-[#64748B]">
                  Active Security Bond
                </p>
                <p className="text-sm font-bold text-[#0F172A] tabular-nums">
                  {formatPkr(activeSeller.security_bond_pkr)}
                </p>
              </div>
              <ShieldCheck className="w-5 h-5 text-[#059669]" />
            </div>
          )}
        </div>
      </div>

      {/* 4 Portal Tabs */}
      <div className="border-b border-[#E2E8F0] flex items-center gap-6 overflow-x-auto mb-6">
        {(
          [
            { key: "requirements", label: `Open Buyer Requirements`, count: openReqs.length },
            { key: "orders", label: "Active Orders & Site Visits", count: orders.length },
            { key: "listing", label: "My Solar Listings" },
            { key: "register", label: "Register as Certified Seller" },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`pb-3 text-sm font-semibold border-b-2 whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                active
                  ? "border-[#F59E0B] text-[#0F172A]"
                  : "border-transparent text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              <span>{tab.label}</span>
              {"count" in tab && (
                <span className="px-1.5 py-0.5 rounded-full text-[11px] bg-[#FEF3C7] text-[#92400E] tabular-nums">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`mb-6 px-4 py-3 rounded-xl border text-sm font-medium flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#005137]"
              : "bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* TAB 1: Open Buyer Requirements & Submit Proposal */}
      {activeTab === "requirements" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-base font-bold text-[#0F172A]">
              Karachi Buyer Requests
            </h2>
            {openReqs.length === 0 ? (
              <p className="text-sm text-[#64748B] bg-white p-5 rounded-xl border border-[#E2E8F0]">
                No open buyer requirements right now.
              </p>
            ) : (
              openReqs.map((req) => {
                const selected = selectedReq?.id === req.id;
                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => {
                      setSelectedReqId(req.id);
                      setQuotedPricePkr(
                        Math.round((req.budget_min_pkr + req.budget_max_pkr) / 2)
                      );
                    }}
                    className={`w-full text-left bg-white rounded-xl p-4 border transition-colors cursor-pointer ${
                      selected
                        ? "border-2 border-[#F59E0B] shadow-xs"
                        : "border-[#E2E8F0] hover:border-[#94A3B8]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                          selected
                            ? "bg-[#FEF3C7] text-[#92400E]"
                            : "bg-[#F1F5F9] text-[#475569]"
                        }`}
                      >
                        {selected
                          ? "Selected · Bidding Open"
                          : `${req.property_type} · ${req.karachi_area}`}
                      </span>
                      <span className="font-mono text-[11px] text-[#64748B]">
                        REQ-{req.id}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      {req.required_kw}kW{" "}
                      <span className="capitalize">{req.system_type}</span>{" "}
                      {req.karachi_area}
                    </h3>
                    <p className="text-xs text-[#475569] mt-1 tabular-nums">
                      Budget: <strong>{formatPkr(req.budget_min_pkr)}</strong> –{" "}
                      <strong>{formatPkr(req.budget_max_pkr)}</strong> · Bill:{" "}
                      {formatPkr(req.monthly_bill_pkr)}/mo
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-1 line-clamp-2">
                      {req.roof_type} · {req.notes}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            {selectedReq ? (
              <>
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-lg font-bold text-[#0F172A]">
                      Submit Proposal — {selectedReq.required_kw}kW{" "}
                      <span className="capitalize">{selectedReq.system_type}</span>{" "}
                      {selectedReq.karachi_area}
                    </h2>
                    <p className="text-xs text-[#475569] mt-0.5 tabular-nums">
                      REQ-{selectedReq.id} · Buyer Budget:{" "}
                      {formatPkr(selectedReq.budget_min_pkr)} –{" "}
                      {formatPkr(selectedReq.budget_max_pkr)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#005137] shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                    Escrow Guaranteed
                  </span>
                </div>

                <form onSubmit={handleSubmitProposal} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Quoted Price (PKR)
                      </label>
                      <input
                        type="number"
                        min={100000}
                        required
                        value={quotedPricePkr}
                        onChange={(e) => setQuotedPricePkr(Number(e.target.value))}
                        className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Installation Days
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        required
                        value={estimatedDays}
                        onChange={(e) => setEstimatedDays(Number(e.target.value))}
                        className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Solar Panel Brand
                      </label>
                      <input
                        type="text"
                        required
                        value={panelBrand}
                        onChange={(e) => setPanelBrand(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Inverter Brand
                      </label>
                      <input
                        type="text"
                        required
                        value={inverterBrand}
                        onChange={(e) => setInverterBrand(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Battery Details
                      </label>
                      <input
                        type="text"
                        required
                        value={batteryDetails}
                        onChange={(e) => setBatteryDetails(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Workmanship &amp; System Warranty (Years)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={25}
                        required
                        value={warrantyYears}
                        onChange={(e) => setWarrantyYears(Number(e.target.value))}
                        className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                      How We Meet Your Requirements
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={solutionDetails}
                      onChange={(e) => setSolutionDetails(e.target.value)}
                      className="w-full p-3 rounded-lg border border-[#E2E8F0] text-sm"
                    />
                  </div>

                  {/* Live Escrow Payout Preview (Matches Stitch Screen 5) */}
                  <div className="p-4 rounded-xl bg-[#F1F5F9] space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0F172A]">
                        Live Escrow Payout Preview
                      </span>
                      <span className="font-semibold text-[#005137]">
                        50% on Serial Check · 50% on Handover
                      </span>
                    </div>
                    <div className="flex justify-between text-[#475569]">
                      <span>Quoted Bid Price</span>
                      <span className="font-semibold text-[#0F172A] tabular-nums">
                        {formatPkr(payoutPreview.quotedPricePkr)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#475569]">
                      <span>-{payoutPreview.ratePercent}% Seller Commission</span>
                      <span className="font-semibold text-[#DC2626] tabular-nums">
                        -{formatPkr(payoutPreview.commissionPkr)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-[#E2E8F0]">
                      <span className="font-bold text-sm text-[#0F172A]">
                        Estimated Seller Net Payout
                      </span>
                      <span className="font-bold text-base text-[#006C4A] tabular-nums">
                        {formatPkr(payoutPreview.netPayoutPkr)}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-60 text-[#0F172A] font-semibold text-sm cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      {busy ? "Submitting..." : "Submit Proposal"}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <p className="text-sm text-[#64748B]">
                Select an open buyer requirement to submit a proposal.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Active Orders & Site Visits */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#0F172A] mb-1">
                Visit Date
              </label>
              <input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#0F172A] mb-1">
                Technician Name
              </label>
              <input
                type="text"
                value={techName}
                onChange={(e) => setTechName(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#0F172A] mb-1">
                CNIC Last 4
              </label>
              <input
                type="text"
                maxLength={4}
                value={techCnic}
                onChange={(e) => setTechCnic(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#0F172A] mb-1">
                Panel Serial Batch
              </label>
              <input
                type="text"
                value={panelSerial}
                onChange={(e) => setPanelSerial(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#0F172A] mb-1">
                Inverter Serial
              </label>
              <input
                type="text"
                value={inverterSerial}
                onChange={(e) => setInverterSerial(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs font-mono"
              />
            </div>
          </div>

          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#0F172A]">
                    #{order.order_code}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1F5F9] text-[#334155]">
                    {order.status.replaceAll("_", " ")}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#005137]">
                    Net Payout: {formatPkr(order.seller_payout_pkr)}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#0F172A] mt-1">
                  {order.capacity_kw}kW {order.karachi_area} — Buyer: {order.buyer_name} ({order.buyer_phone})
                </p>
                <p className="text-xs text-[#475569]">{order.address}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {order.status === "escrow_funded" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleOrderMilestone(order.id, "schedule_visit")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-xs font-semibold cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    Step 2: Dispatch CNIC Technician
                  </button>
                )}
                {order.status === "site_visit_scheduled" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleOrderMilestone(order.id, "verify_hardware")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#006C4A] hover:bg-[#005137] text-white text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Step 3: Log Serials &amp; Release Milestone 1 (50%)
                  </button>
                )}
                {order.status === "hardware_verified" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      handleOrderMilestone(order.id, "complete_installation")
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Step 4: Mark Installation Complete
                  </button>
                )}
                {order.status === "inspection_pending" && (
                  <span className="px-3 py-1.5 rounded-lg bg-[#ECFDF5] text-[#005137] text-xs font-semibold">
                    Awaiting Buyer Handover (Step 5)
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TAB 3: Publish Solar Listing */}
      {activeTab === "listing" && (
        <form
          onSubmit={handlePublishListing}
          className="bg-white border border-[#E2E8F0] rounded-xl p-6 max-w-2xl space-y-4"
        >
          <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-[#F59E0B]" />
            Publish New Turnkey Solar Power Plant
          </h2>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Package Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 12kW Hybrid Coastal Home Plant (DHA / Clifton)"
              value={sysTitle}
              onChange={(e) => setSysTitle(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Segment
              </label>
              <select
                value={sysSegment}
                onChange={(e) =>
                  setSysSegment(e.target.value as "residential" | "commercial")
                }
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                System Type
              </label>
              <select
                value={sysType}
                onChange={(e) =>
                  setSysType(e.target.value as "hybrid" | "on-grid" | "off-grid")
                }
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              >
                <option value="hybrid">Hybrid</option>
                <option value="on-grid">On-Grid</option>
                <option value="off-grid">Off-Grid</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Primary Karachi Area
              </label>
              <select
                value={sysArea}
                onChange={(e) => setSysArea(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              >
                {KARACHI_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Capacity (kW)
              </label>
              <input
                type="number"
                min={1}
                required
                value={sysKw}
                onChange={(e) => setSysKw(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Base Price (PKR)
              </label>
              <input
                type="number"
                min={100000}
                required
                value={sysPrice}
                onChange={(e) => setSysPrice(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Est. Monthly Savings (PKR)
              </label>
              <input
                type="number"
                min={5000}
                required
                value={sysSavings}
                onChange={(e) => setSysSavings(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              System Description
            </label>
            <textarea
              rows={3}
              required
              placeholder="Describe mounting structure, earthing, net-metering filing, and warranty."
              value={sysDesc}
              onChange={(e) => setSysDesc(e.target.value)}
              className="w-full p-3 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-semibold text-sm cursor-pointer"
          >
            {busy ? "Publishing..." : "Publish to Marketplace"}
          </button>
        </form>
      )}

      {/* TAB 4: Register as Certified Seller */}
      {activeTab === "register" && (
        <form
          onSubmit={handleRegisterSeller}
          className="bg-white border border-[#E2E8F0] rounded-xl p-6 max-w-2xl space-y-4"
        >
          <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#059669]" />
            Apply for PEC/AEDB Certified Seller Account
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Company / EPC Name
              </label>
              <input
                type="text"
                required
                placeholder="Sindh EcoPower Engineering"
                value={regBusiness}
                onChange={(e) => setRegBusiness(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Owner / Chief Engineer
              </label>
              <input
                type="text"
                required
                placeholder="Engr. Adeel Siddiqui"
                value={regOwner}
                onChange={(e) => setRegOwner(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Business Email
              </label>
              <input
                type="email"
                required
                placeholder="info@sindhecopower.pk"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                required
                placeholder="0300-7712345"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                PEC License Number
              </label>
              <input
                type="text"
                required
                value={regPec}
                onChange={(e) => setRegPec(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                AEDB Category
              </label>
              <select
                value={regAedb}
                onChange={(e) => setRegAedb(e.target.value as "C1" | "C2" | "C3")}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              >
                <option value="C1">C1 (Up to 1 MW)</option>
                <option value="C2">C2 (Up to 500 kW)</option>
                <option value="C3">C3 (Up to 250 kW)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Security Bond (PKR)
              </label>
              <input
                type="number"
                min={250000}
                step={50000}
                required
                value={regBond}
                onChange={(e) => setRegBond(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Segment Served
              </label>
              <select
                value={regSegment}
                onChange={(e) =>
                  setRegSegment(e.target.value as "residential" | "commercial" | "both")
                }
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              >
                <option value="both">Both Residential &amp; Commercial</option>
                <option value="residential">Residential Only</option>
                <option value="commercial">Commercial Only</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Primary Service Area
              </label>
              <select
                value={regArea}
                onChange={(e) => setRegArea(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              >
                {KARACHI_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              EPC Experience &amp; Capabilities
            </label>
            <textarea
              rows={3}
              required
              placeholder="Detail your Karachi solar track record, engineering team, and net-metering experience."
              value={regDesc}
              onChange={(e) => setRegDesc(e.target.value)}
              className="w-full p-3 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 rounded-lg bg-[#006C4A] hover:bg-[#005137] text-white font-semibold text-sm cursor-pointer"
          >
            {busy ? "Submitting Application..." : "Submit for PEC/AEDB Verification"}
          </button>
        </form>
      )}
    </div>
  );
}
