"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShieldCheck, Sun } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Marketplace" },
  { href: "/requirements", label: "Post Requirements" },
  { href: "/orders", label: "My Orders" },
  { href: "/sellers", label: "Certified Sellers" },
  { href: "/seller", label: "Seller Portal" },
  { href: "/admin", label: "Admin" },
];

type Role = "Buyer" | "Seller" | "Admin";

function getActiveRole(pathname: string): Role {
  if (pathname.startsWith("/admin")) return "Admin";
  if (pathname.startsWith("/seller") && !pathname.startsWith("/sellers")) return "Seller";
  return "Buyer";
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const activeRole = getActiveRole(pathname);

  const handleRoleSwitch = (role: Role) => {
    if (role === "Buyer") router.push("/");
    if (role === "Seller") router.push("/seller");
    if (role === "Admin") router.push("/admin");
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
          {NAV_ITEMS.map((item) => {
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

        <div
          className="inline-flex items-center p-1 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] shrink-0"
          role="group"
          aria-label="Demo role switcher"
        >
          {(["Buyer", "Seller", "Admin"] as const).map((role) => {
            const selected = activeRole === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => handleRoleSwitch(role)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer ${
                  selected
                    ? "bg-white text-[#0F172A] shadow-xs"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                {role}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile quick nav */}
      <div className="md:hidden border-t border-[#E2E8F0] px-4 py-2 flex items-center gap-4 overflow-x-auto bg-white">
        {NAV_ITEMS.map((item) => {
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
