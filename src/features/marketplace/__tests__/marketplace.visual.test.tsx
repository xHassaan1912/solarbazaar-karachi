import { describe, test } from "vitest";
import { render } from "vitest-browser-react";
import { takeSnapshot } from "@uiverify/vitest";
import { MarketplaceView } from "@/features/marketplace";
import { OrdersTrackerView, SystemCheckoutView } from "@/features/orders";
import { AdminDashboardView } from "@/features/admin";
import SignupPage from "@/app/auth/signup/page";
import type {
  OrderWithDetails,
  SolarSystemWithSeller,
} from "@/lib/db/repositories";

const fixtureSystems: SolarSystemWithSeller[] = [
  {
    id: 1,
    seller_id: 1,
    title: "10kW Hybrid Residential Solar Plant (DHA / Clifton)",
    segment: "residential",
    system_type: "hybrid",
    capacity_kw: 10,
    price_pkr: 1480000,
    monthly_savings_pkr: 68000,
    panel_brand: "Longi Hi-MO 6 585W (Tier-1)",
    inverter_brand: "Inverex Nitrox 10kW 3-Phase",
    battery_included: true,
    net_metering_included: true,
    warranty_years: 12,
    installation_days: 4,
    karachi_areas: ["DHA", "Clifton"],
    description: "Complete 10kW hybrid plant with 10kWh lithium battery and KE net-metering.",
    status: "active",
    created_at: "2026-12-24T00:00:00Z",
    seller_name: "Karachi SunGrid Engineers",
    seller_pec_license: "PEC-C1-48219",
    seller_aedb_category: "C1",
    seller_certification_status: "verified",
    seller_security_bond_pkr: 1500000,
    seller_rating_avg: 4.9,
    seller_review_count: 42,
    seller_phone: "03**-***5890 (Unlocks on Escrow)",
  },
  {
    id: 2,
    seller_id: 3,
    title: "50kW Industrial Factory Rooftop Power Plant",
    segment: "commercial",
    system_type: "on-grid",
    capacity_kw: 50,
    price_pkr: 5100000,
    monthly_savings_pkr: 360000,
    panel_brand: "JA Solar 590W N-Type Bifacial",
    inverter_brand: "Huawei SUN2000 50kW",
    battery_included: false,
    net_metering_included: true,
    warranty_years: 15,
    installation_days: 10,
    karachi_areas: ["Korangi Industrial Area"],
    description: "Industrial shed plant with wind-tested clamps and KE net-metering.",
    status: "active",
    created_at: "2026-12-24T00:00:00Z",
    seller_name: "Korangi Industrial Power Co.",
    seller_pec_license: "PEC-C1-10492",
    seller_aedb_category: "C1",
    seller_certification_status: "verified",
    seller_security_bond_pkr: 3000000,
    seller_rating_avg: 4.85,
    seller_review_count: 19,
    seller_phone: "03**-***9084 (Unlocks on Escrow)",
  },
];

const fixtureOrders: OrderWithDetails[] = [
  {
    id: 1,
    order_code: "SK-2026-1042",
    system_id: 1,
    proposal_id: null,
    seller_id: 1,
    seller_name: "Karachi SunGrid Engineers",
    seller_phone: "0300-2145890",
    seller_pec_license: "PEC-C1-48219",
    seller_security_bond_pkr: 1500000,
    system_title: "10kW Hybrid Residential Solar Plant",
    buyer_name: "Ahsan Raza",
    buyer_phone: "0300-5192044",
    property_type: "residential",
    karachi_area: "DHA",
    address: "House 19-A, DHA Phase 5, Karachi",
    roof_type: "RCC Concrete",
    requirements_notes: "Elevated L2 structure",
    capacity_kw: 10,
    base_price_pkr: 1480000,
    commission_rate_bps: 250,
    buyer_commission_pkr: 37000,
    seller_commission_pkr: 37000,
    buyer_total_pkr: 1517000,
    seller_payout_pkr: 1443000,
    escrow_released_pkr: 721500,
    escrow_status: "milestone_1_released",
    status: "inspection_pending",
    visit_date: "2026-12-26",
    technician_name: "Engr. Kashif Nadeem",
    technician_cnic_last4: "4821",
    panel_serial_no: "LNG-HM6-2026-88412..88429",
    inverter_serial_no: "INV-NTX10K-993412",
    created_at: "2026-12-24T00:00:00Z",
  },
];

describe("SolarBazaar Karachi visual captures", () => {
  test("Marketplace Home", async () => {
    await render(<MarketplaceView initialSystems={fixtureSystems} />);
    await takeSnapshot("marketplace-home");
  });

  test("System Detail & Escrow Checkout", async () => {
    await render(
      <SystemCheckoutView
        system={fixtureSystems[0]}
        reviews={[]}
        defaultBuyerName="Ahsan Raza"
        defaultBuyerPhone="0300-5192044"
      />
    );
    await takeSnapshot("system-checkout");
  });

  test("Role-Based Sign Up (Buyer vs Seller)", async () => {
    await render(<SignupPage />);
    await takeSnapshot("auth-signup");
  });

  test("Managed Order & Escrow Protection", async () => {
    await render(<OrdersTrackerView initialOrders={fixtureOrders} />);
    await takeSnapshot("orders-escrow-protection");
  });

  test("Admin Accountability & Claims Desk", async () => {
    await render(
      <AdminDashboardView
        initialData={{
          kpis: {
            totalEscrowHeldPkr: 795500,
            totalCommissionEarnedPkr: 113500,
            verifiedSellersCount: 5,
            openClaimsCount: 1,
          },
          sellers: [
            {
              id: 6,
              business_name: "Coastal Ray Solar Pvt Ltd",
              owner_name: "Farhan Sheikh",
              email: "apply@coastalraysolar.pk",
              phone: "0312-9045112",
              karachi_areas: ["Bahria Town Karachi", "Malir Cantt"],
              segment: "both",
              pec_license_no: "PEC-C2-91045",
              aedb_category: "C2",
              security_bond_pkr: 600000,
              certification_status: "pending",
              years_experience: 3,
              completed_installations: 42,
              rating_avg: 0,
              review_count: 0,
              description: "Pending installer",
              created_at: "2026-12-24T00:00:00Z",
            },
          ],
          claims: [
            {
              id: 1,
              order_id: 1,
              order_code: "SK-2026-1042",
              seller_id: 1,
              seller_name: "Karachi SunGrid Engineers",
              seller_security_bond_pkr: 1500000,
              base_price_pkr: 1480000,
              escrow_status: "frozen",
              buyer_name: "Ahsan Raza",
              category: "fake_equipment",
              severity: "critical",
              description: "Panel serial numbers did not match Tier-1 manifest.",
              claimed_amount_pkr: 250000,
              status: "open",
              admin_resolution_notes: "",
              created_at: "2026-12-24T00:00:00Z",
            },
          ],
        }}
      />
    );
    await takeSnapshot("admin-accountability-desk");
  });
});
