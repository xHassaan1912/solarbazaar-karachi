"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Lock,
  MapPin,
  Send,
  ShieldCheck,
  Star,
  CheckCircle2,
} from "lucide-react";
import type { RequirementWithProposals } from "@/lib/db/repositories";
import { calculateCommissionBreakdown } from "@/lib/commission";
import { KARACHI_AREAS, estimateKwFromBill, formatPkr } from "@/lib/format";
import { rankProposalsForBudget, isWithinBuyerBudget } from "@/features/requirements/helpers";

interface RequirementsViewProps {
  initialRequirements: RequirementWithProposals[];
}

export function RequirementsView({ initialRequirements }: RequirementsViewProps) {
  const router = useRouter();
  const [requirements, setRequirements] = useState(initialRequirements);
  const [selectedReqId, setSelectedReqId] = useState<number>(
    initialRequirements[0]?.id ?? 0
  );

  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [propertyType, setPropertyType] = useState<"residential" | "commercial">("residential");
  const [karachiArea, setKarachiArea] = useState<string>("DHA");
  const [address, setAddress] = useState("");
  const [monthlyBillPkr, setMonthlyBillPkr] = useState(75000);
  const [requiredKw, setRequiredKw] = useState(10);
  const [budgetMinPkr, setBudgetMinPkr] = useState(1300000);
  const [budgetMaxPkr, setBudgetMaxPkr] = useState(1550000);
  const [systemType, setSystemType] = useState<"hybrid" | "on-grid" | "off-grid">("hybrid");
  const [roofType, setRoofType] = useState("RCC Flat Roof");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [acceptingId, setAcceptingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const activeReq =
    requirements.find((r) => r.id === selectedReqId) ?? requirements[0] ?? null;

  const handleBillChange = (bill: number) => {
    setMonthlyBillPkr(bill);
    if (bill >= 5000) {
      setRequiredKw(estimateKwFromBill(bill));
    }
  };

  const handlePostRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/requirements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName,
          buyerPhone,
          propertyType,
          karachiArea,
          address,
          monthlyBillPkr: Number(monthlyBillPkr),
          requiredKw: Number(requiredKw),
          budgetMinPkr: Number(budgetMinPkr),
          budgetMaxPkr: Number(budgetMaxPkr),
          systemType,
          roofType,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Could not post requirement." });
        return;
      }

      const listRes = await fetch("/api/requirements");
      const listData = await listRes.json();
      if (listRes.ok && Array.isArray(listData.requirements)) {
        setRequirements(listData.requirements);
        setSelectedReqId(data.id);
      }

      setBuyerName("");
      setBuyerPhone("");
      setAddress("");
      setNotes("");
      setFeedback({
        type: "success",
        text: "Requirement posted! Certified Karachi sellers can now submit tailored proposals from the Seller Portal.",
      });
    } catch {
      setFeedback({ type: "error", text: "Network error while posting requirement." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptProposal = async (proposalId: number) => {
    setAcceptingId(proposalId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/proposals/${proposalId}/accept`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Failed to accept proposal." });
        return;
      }
      router.push(`/orders?created=${encodeURIComponent(data.order.order_code)}`);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error while funding escrow." });
    } finally {
      setAcceptingId(null);
    }
  };

  const sortedProposals = activeReq
    ? rankProposalsForBudget(
        activeReq.proposals,
        activeReq.budget_min_pkr,
        activeReq.budget_max_pkr
      )
    : [];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-7">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
          Post Your Solar Requirements &amp; Budget
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#475569] max-w-2xl">
          Submit your Karachi property specs once and compare itemized bids from AEDB-certified installers backed by security bonds.
        </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Column (40% -> 5 cols): Requirement Brief Form */}
        <section className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#0F172A]">Requirement Brief</h2>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#005137]">
              Escrow Protected
            </span>
          </div>

          <form onSubmit={handlePostRequirement} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Zainab Tariq"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#F59E0B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="0300-1234567"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#F59E0B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) =>
                    setPropertyType(e.target.value as "residential" | "commercial")
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:border-[#F59E0B]"
                >
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial / Industrial</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  System Type
                </label>
                <select
                  value={systemType}
                  onChange={(e) =>
                    setSystemType(e.target.value as "hybrid" | "on-grid" | "off-grid")
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:border-[#F59E0B]"
                >
                  <option value="hybrid">Hybrid (Battery Backup)</option>
                  <option value="on-grid">On-Grid (Net-Metering)</option>
                  <option value="off-grid">Off-Grid</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Karachi Area
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
                <select
                  value={karachiArea}
                  onChange={(e) => setKarachiArea(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:border-[#F59E0B]"
                >
                  {KARACHI_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}, Karachi
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Street / Plot Address
              </label>
              <input
                type="text"
                required
                placeholder="House 42-B, Street 11, Phase 6"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#F59E0B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Monthly K-Electric Bill (PKR)
                </label>
                <input
                  type="number"
                  min={5000}
                  step={5000}
                  required
                  value={monthlyBillPkr}
                  onChange={(e) => handleBillChange(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm tabular-nums focus:outline-none focus:border-[#F59E0B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Required Capacity (kW)
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  required
                  value={requiredKw}
                  onChange={(e) => setRequiredKw(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm tabular-nums focus:outline-none focus:border-[#F59E0B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Min Budget (PKR)
                </label>
                <input
                  type="number"
                  min={100000}
                  step={50000}
                  required
                  value={budgetMinPkr}
                  onChange={(e) => setBudgetMinPkr(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm tabular-nums focus:outline-none focus:border-[#F59E0B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Max Budget (PKR)
                </label>
                <input
                  type="number"
                  min={100000}
                  step={50000}
                  required
                  value={budgetMaxPkr}
                  onChange={(e) => setBudgetMaxPkr(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm tabular-nums focus:outline-none focus:border-[#F59E0B]"
                />
              </div>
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
                <option value="RCC Flat Roof">RCC Flat Roof (Concrete)</option>
                <option value="Elevated L2 Structure">Elevated L2 Structure</option>
                <option value="Industrial Tin Shed">Industrial Tin Shed</option>
                <option value="Pitched / Tile Roof">Pitched / Tile Roof</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Notes &amp; Preferences
              </label>
              <textarea
                rows={3}
                placeholder="Prefer Tier-1 N-Type panels with K-Electric green meter filing and 4-pole AC/DC surge arrestors."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#F59E0B]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-60 text-[#0F172A] font-semibold text-sm transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {submitting ? "Posting Requirement..." : "Post Requirement to Certified Sellers"}
            </button>
          </form>
        </section>

        {/* Right Column (60% -> 7 cols): Incoming Certified Seller Proposals */}
        <section className="lg:col-span-7">
          {/* Requirement Selector Pills */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {requirements.map((req) => {
              const selected = activeReq?.id === req.id;
              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => setSelectedReqId(req.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    selected
                      ? "bg-[#0F172A] text-white border-[#0F172A]"
                      : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#94A3B8]"
                  }`}
                >
                  {req.required_kw}kW {req.karachi_area} ({req.proposals.length} bids)
                </button>
              );
            })}
          </div>

          {activeReq && (
            <>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Incoming Certified Seller Proposals
                  </h2>
                  <p className="text-xs text-[#475569] mt-0.5">
                    Comparing {sortedProposals.length} verified{" "}
                    {sortedProposals.length === 1 ? "bid" : "bids"} for{" "}
                    <span className="font-semibold text-[#0F172A]">
                      {activeReq.required_kw}kW {activeReq.karachi_area}{" "}
                      <span className="capitalize">{activeReq.property_type}</span>
                    </span>{" "}
                    · Budget: {formatPkr(activeReq.budget_min_pkr)} –{" "}
                    {formatPkr(activeReq.budget_max_pkr)}
                  </p>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#005137] shrink-0">
                  {activeReq.status === "accepted"
                    ? "Escrow Funded"
                    : `${sortedProposals.length} Active Bids`}
                </span>
              </div>

              {sortedProposals.length === 0 ? (
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    No seller proposals submitted yet for this request.
                  </p>
                  <p className="text-xs text-[#475569] mt-1">
                    Switch to the <strong>Seller Portal</strong> in the top bar to submit a certified seller proposal live for this requirement!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {sortedProposals.map((proposal) => {
                    const comm = calculateCommissionBreakdown(
                      proposal.quoted_price_pkr,
                      activeReq.property_type,
                      proposal.proposed_kw
                    );
                    const inBudget = isWithinBuyerBudget(
                      proposal.quoted_price_pkr,
                      activeReq.budget_min_pkr,
                      activeReq.budget_max_pkr
                    );
                    return (
                      <article
                        key={proposal.id}
                        className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base font-bold text-[#0F172A]">
                                {proposal.seller_name}
                              </h3>
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] tabular-nums">
                                <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                                {Number(proposal.seller_rating_avg).toFixed(1)} (
                                {proposal.seller_review_count})
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#005137]">
                                <BadgeCheck className="w-3 h-3 text-[#059669]" />
                                AEDB {proposal.seller_aedb_category} Certified
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#005137]">
                                <ShieldCheck className="w-3 h-3 text-[#059669]" />
                                Security Bond Verified ({formatPkr(proposal.seller_security_bond_pkr)})
                              </span>
                              {inBudget && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFFBEB] text-[#92400E]">
                                  Within Budget
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="sm:text-right shrink-0">
                            <p className="text-xl font-bold text-[#0F172A] tabular-nums">
                              {formatPkr(proposal.quoted_price_pkr)}
                            </p>
                            <p className="text-[11px] text-[#475569] tabular-nums">
                              +{comm.ratePercent}% Buyer Protection Fee (
                              {formatPkr(comm.buyerCommissionPkr)})
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-lg bg-[#F1F5F9]">
                          <div>
                            <p className="text-[11px] font-medium text-[#64748B]">
                              Hardware Brands
                            </p>
                            <p className="text-xs font-semibold text-[#0F172A] mt-0.5">
                              {proposal.panel_brand} + {proposal.inverter_brand}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] font-medium text-[#64748B]">
                              Installation Timeline
                            </p>
                            <p className="text-xs font-semibold text-[#0F172A] mt-0.5">
                              {proposal.estimated_days} Working Days · {proposal.warranty_years}-Yr Warranty
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 p-3.5 rounded-lg border border-[#E2E8F0] bg-white">
                          <p className="text-[11px] font-semibold text-[#0F172A] mb-1">
                            How We Meet Your Requirements
                          </p>
                          <p className="text-xs text-[#475569] leading-relaxed">
                            {proposal.solution_details}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-end">
                          {proposal.status === "accepted" ? (
                            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#ECFDF5] text-[#005137] text-xs font-semibold">
                              <CheckCircle2 className="w-4 h-4" />
                              Proposal Accepted &amp; Escrow Funded
                            </span>
                          ) : activeReq.status === "accepted" ? (
                            <span className="text-xs text-[#64748B] font-medium">
                              Another bid was selected
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={acceptingId === proposal.id}
                              onClick={() => handleAcceptProposal(proposal.id)}
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#006C4A] hover:bg-[#005137] disabled:opacity-60 text-white font-semibold text-xs transition-colors cursor-pointer"
                            >
                              <Lock className="w-3.5 h-3.5" />
                              {acceptingId === proposal.id
                                ? "Funding Escrow..."
                                : "Accept Proposal & Fund Escrow"}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
