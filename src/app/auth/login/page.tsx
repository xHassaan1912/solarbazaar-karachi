"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, ShieldCheck, Sun } from "lucide-react";

const DEMO_ACCOUNTS = [
  { label: "Demo Buyer", email: "buyer@solarbazaar.pk", role: "buyer" },
  { label: "Demo Seller", email: "seller@solarbazaar.pk", role: "seller" },
  { label: "Demo Admin", email: "admin@solarbazaar.pk", role: "admin" },
] as const;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        return;
      }
      const role = data.user?.role;
      if (role === "admin") router.push("/admin");
      else if (role === "seller") router.push("/seller");
      else router.push("/");
      router.refresh();
    } catch {
      setError("Network error while logging in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-8 h-8 rounded-lg bg-[#F59E0B] flex items-center justify-center text-[#0F172A]">
            <Sun className="w-5 h-5" />
          </span>
          <h1 className="text-2xl font-bold text-[#0F172A]">Log In to SolarBazaar</h1>
        </div>
        <p className="text-sm text-[#475569] mb-5">
          Sign in as a Buyer, Certified Seller, or Admin to manage orders, proposals, and escrow protection.
        </p>

        {/* Quick 1-click Demo Fill for Hackathon Pitch */}
        <div className="mb-5 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
          <p className="text-[11px] font-semibold text-[#475569] mb-2">
            Quick Demo Accounts (password: <span className="font-mono">demo1234</span>)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword("demo1234");
                }}
                className="px-2.5 py-1.5 rounded-md bg-white border border-[#E2E8F0] hover:border-[#F59E0B] text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="buyer@solarbazaar.pk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-60 text-[#0F172A] font-semibold text-sm cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {submitting ? "Signing In..." : "Log In"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#475569]">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
            Role-Verified Access
          </span>
          <Link href="/auth/signup" className="font-semibold text-[#D97706] hover:underline">
            New here? Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
