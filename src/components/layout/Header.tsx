"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, ShieldCheck, Sun, UserCircle2 } from "lucide-react";
import type { AuthUser } from "@/lib/auth";

const ALL_NAV_ITEMS = [
  { href: "/", label: "Marketplace", roles: ["guest", "buyer", "seller", "admin"] },
  { href: "/requirements", label: "Post Requirements", roles: ["guest", "buyer", "admin"] },
  { href: "/orders", label: "My Orders", roles: ["buyer", "admin"] },
  { href: "/sellers", label: "Certified Sellers", roles: ["guest", "buyer", "seller", "admin"] },
  { href: "/seller", label: "Seller Portal", roles: ["seller", "admin"] },
  { href: "/admin", label: "Admin", roles: ["admin"] },
];

interface HeaderProps {
  currentUser: AuthUser | null;
}

export function Header({ currentUser }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const activeRole = currentUser?.role ?? "guest";
  const navItems = ALL_NAV_ITEMS.filter((item) => item.roles.includes(activeRole));

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="w-8 h-8 rounded-lg bg-[#F59E0B] flex items-center justify-center text-[#0F172A] shadow-xs">
            <Sun className="w-5 h-5 stroke-[2.2]" />
          </span>
          <span className="font-display font-bold text-[17px] tracking-tight text-[#0F172A]">
            SolarBazaar Karachi
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 h-full">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/systems")
                : item.href === "/seller"
                  ? pathname === "/seller"
                  : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`h-full inline-flex items-center text-sm font-medium border-b-2 transition-colors duration-150 ${
                  isActive
                    ? "border-[#F59E0B] text-[#0F172A] font-semibold"
                    : "border-transparent text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Real Auth Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {currentUser ? (
            <>
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0]">
                <UserCircle2 className="w-4 h-4 text-[#475569]" />
                <span className="text-xs font-semibold text-[#0F172A] max-w-[130px] truncate">
                  {currentUser.full_name}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    currentUser.role === "admin"
                      ? "bg-[#FEF2F2] text-[#DC2626]"
                      : currentUser.role === "seller"
                        ? "bg-[#ECFDF5] text-[#005137]"
                        : "bg-[#FEF3C7] text-[#92400E]"
                  }`}
                >
                  {currentUser.role}
                </span>
              </div>
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{loggingOut ? "..." : "Log Out"}</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="px-3.5 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A]"
              >
                Log In
              </Link>
              <Link
                href="/auth/signup"
                className="px-3.5 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-xs font-semibold text-[#0F172A]"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile quick nav */}
      <div className="md:hidden border-t border-[#E2E8F0] px-4 py-2 flex items-center gap-4 overflow-x-auto bg-white">
        {navItems.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`text-xs font-semibold whitespace-nowrap ${
                isActive ? "text-[#D97706]" : "text-[#475569]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Trust Strip */}
      <div className="bg-[#ECFDF5] border-t border-[#D1FAE5] py-1.5 px-4">
        <div className="max-w-[1280px] mx-auto flex items-center justify-center gap-2 text-xs font-semibold text-[#005137] text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" />
          <span>
            PEC/AEDB Certified Sellers · 100% Milestone Escrow Protected · 2.5% Residential / 1.5% Commercial Fee Each Side · Theft &amp; Mismanagement Guaranteed
          </span>
        </div>
      </div>
    </header>
  );
}
