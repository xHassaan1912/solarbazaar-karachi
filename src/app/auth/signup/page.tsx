"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Building2,
  Home,
  ShieldCheck,
  Sun,
  UserPlus,
} from "lucide-react";
import { KARACHI_AREAS } from "@/lib/format";

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<"buyer" | "seller">("buyer");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  // Seller-only fields
  const [businessName, setBusinessName] = useState("");
  const [pecLicenseNo, setPecLicenseNo] = useState("PEC-C1-");
  const [aedbCategory, setAedbCategory] = useState<"C1" | "C2" | "C3">("C1");
  const [karachiArea, setKarachiArea] = useState<string>("DHA");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          fullName,
          email,
          phone,
          password,
          ...(role === "seller"
            ? { businessName, pecLicenseNo, aedbCategory, karachiArea }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
        if (data.fields) setFieldErrors(data.fields);
        return;
      }
      router.push(role === "seller" ? "/seller" : "/");
      router.refresh();
    } catch {
      setError("Network error while creating account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-8 h-8 rounded-lg bg-[#F59E0B] flex items-center justify-center text-[#0F172A]">
            <Sun className="w-5 h-5" />
          </span>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Create Your SolarBazaar Account
          </h1>
        </div>
        <p className="text-sm text-[#475569] mb-6">
          First, tell us whether you are joining as a Buyer or a Certified Solar Seller in Karachi.
        </p>

        {/* Role Picker: Buyer vs Seller */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setRole("buyer")}
            className={`text-left p-4 rounded-xl border-2 transition-colors cursor-pointer ${
              role === "buyer"
                ? "border-[#F59E0B] bg-[#FFFBEB]"
                : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <Home className="w-5 h-5 text-[#D97706]" />
              {role === "buyer" && (
                <span className="text-[11px] font-bold text-[#92400E] bg-[#FEF3C7] px-2 py-0.5 rounded-full">
                  Selected
                </span>
              )}
            </div>
            <p className="text-sm font-bold text-[#0F172A]">I am a Buyer</p>
            <p className="text-xs text-[#475569] mt-0.5">
              Order residential or commercial solar plants with escrow protection.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setRole("seller")}
            className={`text-left p-4 rounded-xl border-2 transition-colors cursor-pointer ${
              role === "seller"
                ? "border-[#059669] bg-[#ECFDF5]"
                : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <Building2 className="w-5 h-5 text-[#059669]" />
              {role === "seller" && (
                <span className="text-[11px] font-bold text-[#005137] bg-[#D1FAE5] px-2 py-0.5 rounded-full">
                  Selected
                </span>
              )}
            </div>
            <p className="text-sm font-bold text-[#0F172A]">I am a Certified Seller</p>
            <p className="text-xs text-[#475569] mt-0.5">
              Submit proposals to Karachi buyers and list PEC/AEDB solar plants.
            </p>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Hassaan Nauman"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={`w-full h-10 px-3 rounded-lg border text-sm ${
                  fieldErrors.fullName ? "border-[#DC2626]" : "border-[#E2E8F0]"
                }`}
              />
              {fieldErrors.fullName && (
                <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.fullName}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                required
                placeholder="0300-1234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`w-full h-10 px-3 rounded-lg border text-sm ${
                  fieldErrors.phone ? "border-[#DC2626]" : "border-[#E2E8F0]"
                }`}
              />
              {fieldErrors.phone && (
                <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.phone}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full h-10 px-3 rounded-lg border text-sm ${
                  fieldErrors.email ? "border-[#DC2626]" : "border-[#E2E8F0]"
                }`}
              />
              {fieldErrors.email && (
                <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.email}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full h-10 px-3 rounded-lg border text-sm ${
                  fieldErrors.password ? "border-[#DC2626]" : "border-[#E2E8F0]"
                }`}
              />
              {fieldErrors.password && (
                <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.password}</p>
              )}
            </div>
          </div>

          {role === "seller" && (
            <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-3">
              <p className="text-xs font-bold text-[#005137] flex items-center gap-1.5">
                <BadgeCheck className="w-4 h-4 text-[#059669]" />
                Seller Certification Details (Verified by Admin)
              </p>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Company / Solar EPC Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Clifton Clean Energy Pvt Ltd"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className={`w-full h-10 px-3 rounded-lg border bg-white text-sm ${
                    fieldErrors.businessName ? "border-[#DC2626]" : "border-[#E2E8F0]"
                  }`}
                />
                {fieldErrors.businessName && (
                  <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.businessName}</p>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    PEC License No.
                  </label>
                  <input
                    type="text"
                    required
                    value={pecLicenseNo}
                    onChange={(e) => setPecLicenseNo(e.target.value)}
                    className={`w-full h-10 px-3 rounded-lg border bg-white text-sm font-mono ${
                      fieldErrors.pecLicenseNo ? "border-[#DC2626]" : "border-[#E2E8F0]"
                    }`}
                  />
                  {fieldErrors.pecLicenseNo && (
                    <p className="text-[11px] text-[#DC2626] mt-1">{fieldErrors.pecLicenseNo}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    AEDB Category
                  </label>
                  <select
                    value={aedbCategory}
                    onChange={(e) =>
                      setAedbCategory(e.target.value as "C1" | "C2" | "C3")
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm"
                  >
                    <option value="C1">C1 (Up to 1 MW)</option>
                    <option value="C2">C2 (Up to 500 kW)</option>
                    <option value="C3">C3 (Up to 250 kW)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Primary Area
                  </label>
                  <select
                    value={karachiArea}
                    onChange={(e) => setKarachiArea(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm"
                  >
                    {KARACHI_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-sm transition-colors cursor-pointer ${
              role === "seller"
                ? "bg-[#006C4A] hover:bg-[#005137] text-white"
                : "bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A]"
            }`}
          >
            <UserPlus className="w-4 h-4" />
            {submitting
              ? "Creating Account..."
              : role === "seller"
                ? "Sign Up as Certified Seller"
                : "Sign Up as Buyer"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#475569]">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
            Protected by SolarBazaar Escrow
          </span>
          <Link href="/auth/login" className="font-semibold text-[#D97706] hover:underline">
            Already have an account? Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
