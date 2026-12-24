import { getSql } from "@/lib/db/client";
import { calculateCommissionBreakdown, type Segment } from "@/lib/commission";
import {
  evaluateClaimResolution,
  evaluateMilestoneTransition,
  type ClaimResolutionAction,
  type EscrowStatus,
  type MilestoneAction,
  type OrderStatus,
} from "@/lib/validation";

export interface SellerRecord {
  id: number;
  business_name: string;
  owner_name: string;
  email: string;
  phone: string;
  karachi_areas: string[];
  segment: "residential" | "commercial" | "both";
  pec_license_no: string;
  aedb_category: "C1" | "C2" | "C3";
  security_bond_pkr: number;
  certification_status: "pending" | "verified" | "suspended";
  years_experience: number;
  completed_installations: number;
  rating_avg: number;
  review_count: number;
  description: string;
  created_at: string;
}

export interface SolarSystemWithSeller {
  id: number;
  seller_id: number;
  title: string;
  segment: Segment;
  system_type: "hybrid" | "on-grid" | "off-grid";
  capacity_kw: number;
  price_pkr: number;
  monthly_savings_pkr: number;
  panel_brand: string;
  inverter_brand: string;
  battery_included: boolean;
  net_metering_included: boolean;
  warranty_years: number;
  installation_days: number;
  karachi_areas: string[];
  description: string;
  status: "active" | "paused";
  created_at: string;
  seller_name: string;
  seller_pec_license: string;
  seller_aedb_category: string;
  seller_certification_status: string;
  seller_security_bond_pkr: number;
  seller_rating_avg: number;
  seller_review_count: number;
  seller_phone: string;
}

export interface RequirementWithProposals {
  id: number;
  buyer_name: string;
  buyer_phone: string;
  property_type: Segment;
  karachi_area: string;
  address: string;
  monthly_bill_pkr: number;
  required_kw: number;
  budget_min_pkr: number;
  budget_max_pkr: number;
  system_type: "hybrid" | "on-grid" | "off-grid";
  roof_type: string;
  notes: string;
  status: "open" | "accepted";
  created_at: string;
  proposals: ProposalWithSeller[];
}

export interface ProposalWithSeller {
  id: number;
  requirement_id: number;
  seller_id: number;
  proposed_kw: number;
  quoted_price_pkr: number;
  panel_brand: string;
  inverter_brand: string;
  battery_details: string;
  estimated_days: number;
  warranty_years: number;
  solution_details: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
  seller_name: string;
  seller_pec_license: string;
  seller_aedb_category: string;
  seller_security_bond_pkr: number;
  seller_rating_avg: number;
  seller_review_count: number;
}

export interface OrderWithDetails {
  id: number;
  order_code: string;
  system_id: number | null;
  proposal_id: number | null;
  seller_id: number;
  seller_name: string;
  seller_phone: string;
  seller_pec_license: string;
  seller_security_bond_pkr: number;
  system_title: string | null;
  buyer_name: string;
  buyer_phone: string;
  property_type: Segment;
  karachi_area: string;
  address: string;
  roof_type: string;
  requirements_notes: string;
  capacity_kw: number;
  base_price_pkr: number;
  commission_rate_bps: number;
  buyer_commission_pkr: number;
  seller_commission_pkr: number;
  buyer_total_pkr: number;
  seller_payout_pkr: number;
  escrow_released_pkr: number;
  escrow_status: EscrowStatus;
  status: OrderStatus;
  visit_date: string | null;
  technician_name: string | null;
  technician_cnic_last4: string | null;
  panel_serial_no: string | null;
  inverter_serial_no: string | null;
  created_at: string;
}

export interface ProtectionClaimWithOrder {
  id: number;
  order_id: number;
  order_code: string;
  seller_id: number;
  seller_name: string;
  seller_security_bond_pkr: number;
  base_price_pkr: number;
  escrow_status: EscrowStatus;
  buyer_name: string;
  category: "mismanagement" | "theft" | "fake_equipment" | "delay";
  severity: "high" | "critical";
  description: string;
  claimed_amount_pkr: number;
  status: "open" | "investigating" | "resolved_refunded" | "resolved_reassigned";
  admin_resolution_notes: string;
  created_at: string;
}

export interface ReviewRecord {
  id: number;
  seller_id: number;
  order_id: number | null;
  buyer_name: string;
  rating: number;
  comment: string;
  verified_purchase: boolean;
  created_at: string;
}

export async function listSystems(filters?: {
  segment?: string;
  systemType?: string;
  karachiArea?: string;
  maxBudgetPkr?: number;
  minKw?: number;
  certifiedOnly?: boolean;
}): Promise<SolarSystemWithSeller[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT
      s.id, s.seller_id, s.title, s.segment, s.system_type,
      s.capacity_kw::float AS capacity_kw, s.price_pkr, s.monthly_savings_pkr,
      s.panel_brand, s.inverter_brand, s.battery_included, s.net_metering_included,
      s.warranty_years, s.installation_days, s.karachi_areas, s.description,
      s.status, s.created_at,
      sel.business_name AS seller_name,
      sel.pec_license_no AS seller_pec_license,
      sel.aedb_category AS seller_aedb_category,
      sel.certification_status AS seller_certification_status,
      sel.security_bond_pkr AS seller_security_bond_pkr,
      sel.rating_avg::float AS seller_rating_avg,
      sel.review_count AS seller_review_count,
      sel.phone AS seller_phone
    FROM solar_systems s
    JOIN sellers sel ON sel.id = s.seller_id
    WHERE s.status = 'active'
    ORDER BY sel.rating_avg DESC, s.price_pkr ASC
  `) as SolarSystemWithSeller[];

  return rows.filter((item) => {
    if (filters?.certifiedOnly !== false && item.seller_certification_status !== "verified") {
      return false;
    }
    if (filters?.segment && filters.segment !== "all" && item.segment !== filters.segment) {
      return false;
    }
    if (filters?.systemType && filters.systemType !== "all" && item.system_type !== filters.systemType) {
      return false;
    }
    if (
      filters?.karachiArea &&
      filters.karachiArea !== "all" &&
      !item.karachi_areas.includes(filters.karachiArea)
    ) {
      return false;
    }
    if (filters?.maxBudgetPkr && item.price_pkr > filters.maxBudgetPkr) {
      return false;
    }
    if (filters?.minKw && item.capacity_kw < filters.minKw) {
      return false;
    }
    return true;
  });
}

export async function getSystemById(id: number): Promise<SolarSystemWithSeller | null> {
  const sql = getSql();
  const rows = (await sql`
    SELECT
      s.id, s.seller_id, s.title, s.segment, s.system_type,
      s.capacity_kw::float AS capacity_kw, s.price_pkr, s.monthly_savings_pkr,
      s.panel_brand, s.inverter_brand, s.battery_included, s.net_metering_included,
      s.warranty_years, s.installation_days, s.karachi_areas, s.description,
      s.status, s.created_at,
      sel.business_name AS seller_name,
      sel.pec_license_no AS seller_pec_license,
      sel.aedb_category AS seller_aedb_category,
      sel.certification_status AS seller_certification_status,
      sel.security_bond_pkr AS seller_security_bond_pkr,
      sel.rating_avg::float AS seller_rating_avg,
      sel.review_count AS seller_review_count,
      sel.phone AS seller_phone
    FROM solar_systems s
    JOIN sellers sel ON sel.id = s.seller_id
    WHERE s.id = ${id}
    LIMIT 1
  `) as SolarSystemWithSeller[];
  return rows[0] ?? null;
}

export async function createSystem(input: {
  sellerId: number;
  title: string;
  segment: Segment;
  systemType: "hybrid" | "on-grid" | "off-grid";
  capacityKw: number;
  pricePkr: number;
  monthlySavingsPkr: number;
  panelBrand: string;
  inverterBrand: string;
  batteryIncluded: boolean;
  netMeteringIncluded: boolean;
  warrantyYears: number;
  installationDays: number;
  karachiAreas: string[];
  description: string;
}): Promise<{ id: number }> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO solar_systems (
      seller_id, title, segment, system_type, capacity_kw, price_pkr,
      monthly_savings_pkr, panel_brand, inverter_brand, battery_included,
      net_metering_included, warranty_years, installation_days, karachi_areas, description
    ) VALUES (
      ${input.sellerId}, ${input.title}, ${input.segment}, ${input.systemType},
      ${input.capacityKw}, ${input.pricePkr}, ${input.monthlySavingsPkr},
      ${input.panelBrand}, ${input.inverterBrand}, ${input.batteryIncluded},
      ${input.netMeteringIncluded}, ${input.warrantyYears}, ${input.installationDays},
      ${input.karachiAreas}, ${input.description}
    )
    RETURNING id
  `;
  return { id: rows[0].id as number };
}

export async function listSellers(status?: string): Promise<SellerRecord[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id, business_name, owner_name, email, phone, karachi_areas, segment,
      pec_license_no, aedb_category, security_bond_pkr, certification_status,
      years_experience, completed_installations, rating_avg::float AS rating_avg,
      review_count, description, created_at
    FROM sellers
    ORDER BY
      CASE certification_status WHEN 'verified' THEN 1 WHEN 'pending' THEN 2 ELSE 3 END,
      rating_avg DESC
  `) as SellerRecord[];

  if (status && status !== "all") {
    return rows.filter((r) => r.certification_status === status);
  }
  return rows;
}

export async function getSellerWithDetails(id: number): Promise<{
  seller: SellerRecord;
  systems: SolarSystemWithSeller[];
  reviews: ReviewRecord[];
} | null> {
  const sql = getSql();
  const sellerRows = (await sql`
    SELECT
      id, business_name, owner_name, email, phone, karachi_areas, segment,
      pec_license_no, aedb_category, security_bond_pkr, certification_status,
      years_experience, completed_installations, rating_avg::float AS rating_avg,
      review_count, description, created_at
    FROM sellers
    WHERE id = ${id}
    LIMIT 1
  `) as SellerRecord[];

  const seller = sellerRows[0];
  if (!seller) return null;

  const [systems, reviewRows] = await Promise.all([
    listSystems({ certifiedOnly: false }).then((all) =>
      all.filter((s) => s.seller_id === id)
    ),
    sql`
      SELECT id, seller_id, order_id, buyer_name, rating, comment, verified_purchase, created_at
      FROM reviews
      WHERE seller_id = ${id}
      ORDER BY created_at DESC
    `,
  ]);

  return { seller, systems, reviews: reviewRows as ReviewRecord[] };
}

export async function registerSeller(input: {
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  karachiAreas: string[];
  segment: "residential" | "commercial" | "both";
  pecLicenseNo: string;
  aedbCategory: "C1" | "C2" | "C3";
  securityBondPkr: number;
  yearsExperience: number;
  description: string;
}): Promise<SellerRecord> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO sellers (
      business_name, owner_name, email, phone, karachi_areas, segment,
      pec_license_no, aedb_category, security_bond_pkr, certification_status,
      years_experience, description
    ) VALUES (
      ${input.businessName}, ${input.ownerName}, ${input.email}, ${input.phone},
      ${input.karachiAreas}, ${input.segment}, ${input.pecLicenseNo},
      ${input.aedbCategory}, ${input.securityBondPkr}, 'pending',
      ${input.yearsExperience}, ${input.description}
    )
    RETURNING
      id, business_name, owner_name, email, phone, karachi_areas, segment,
      pec_license_no, aedb_category, security_bond_pkr, certification_status,
      years_experience, completed_installations, rating_avg::float AS rating_avg,
      review_count, description, created_at
  `) as SellerRecord[];
  return rows[0];
}

export async function updateSellerCertification(
  sellerId: number,
  status: "verified" | "pending" | "suspended"
): Promise<SellerRecord | null> {
  const sql = getSql();
  const rows = (await sql`
    UPDATE sellers
    SET certification_status = ${status}
    WHERE id = ${sellerId}
    RETURNING
      id, business_name, owner_name, email, phone, karachi_areas, segment,
      pec_license_no, aedb_category, security_bond_pkr, certification_status,
      years_experience, completed_installations, rating_avg::float AS rating_avg,
      review_count, description, created_at
  `) as SellerRecord[];
  return rows[0] ?? null;
}

export async function listRequirementsWithProposals(): Promise<RequirementWithProposals[]> {
  const sql = getSql();
  const [reqs, props] = await Promise.all([
    sql`
      SELECT
        id, buyer_name, buyer_phone, property_type, karachi_area, address,
        monthly_bill_pkr, required_kw::float AS required_kw, budget_min_pkr,
        budget_max_pkr, system_type, roof_type, notes, status, created_at
      FROM requirement_requests
      ORDER BY created_at DESC
    `,
    sql`
      SELECT
        p.id, p.requirement_id, p.seller_id, p.proposed_kw::float AS proposed_kw,
        p.quoted_price_pkr, p.panel_brand, p.inverter_brand, p.battery_details,
        p.estimated_days, p.warranty_years, p.solution_details, p.status, p.created_at,
        sel.business_name AS seller_name,
        sel.pec_license_no AS seller_pec_license,
        sel.aedb_category AS seller_aedb_category,
        sel.security_bond_pkr AS seller_security_bond_pkr,
        sel.rating_avg::float AS seller_rating_avg,
        sel.review_count AS seller_review_count
      FROM proposals p
      JOIN sellers sel ON sel.id = p.seller_id
      ORDER BY p.quoted_price_pkr ASC
    `,
  ]);

  const proposalsByReq = new Map<number, ProposalWithSeller[]>();
  for (const prop of props as ProposalWithSeller[]) {
    const existing = proposalsByReq.get(prop.requirement_id) ?? [];
    existing.push(prop);
    proposalsByReq.set(prop.requirement_id, existing);
  }

  return (reqs as Omit<RequirementWithProposals, "proposals">[]).map((req) => ({
    ...req,
    proposals: proposalsByReq.get(req.id) ?? [],
  }));
}

export async function createRequirement(input: {
  buyerName: string;
  buyerPhone: string;
  propertyType: Segment;
  karachiArea: string;
  address: string;
  monthlyBillPkr: number;
  requiredKw: number;
  budgetMinPkr: number;
  budgetMaxPkr: number;
  systemType: "hybrid" | "on-grid" | "off-grid";
  roofType: string;
  notes: string;
}): Promise<{ id: number }> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO requirement_requests (
      buyer_name, buyer_phone, property_type, karachi_area, address,
      monthly_bill_pkr, required_kw, budget_min_pkr, budget_max_pkr,
      system_type, roof_type, notes
    ) VALUES (
      ${input.buyerName}, ${input.buyerPhone}, ${input.propertyType},
      ${input.karachiArea}, ${input.address}, ${input.monthlyBillPkr},
      ${input.requiredKw}, ${input.budgetMinPkr}, ${input.budgetMaxPkr},
      ${input.systemType}, ${input.roofType}, ${input.notes}
    )
    RETURNING id
  `;
  return { id: rows[0].id as number };
}

export async function submitProposal(input: {
  requirementId: number;
  sellerId: number;
  proposedKw: number;
  quotedPricePkr: number;
  panelBrand: string;
  inverterBrand: string;
  batteryDetails: string;
  estimatedDays: number;
  warrantyYears: number;
  solutionDetails: string;
}): Promise<{ id: number }> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO proposals (
      requirement_id, seller_id, proposed_kw, quoted_price_pkr,
      panel_brand, inverter_brand, battery_details, estimated_days,
      warranty_years, solution_details
    ) VALUES (
      ${input.requirementId}, ${input.sellerId}, ${input.proposedKw},
      ${input.quotedPricePkr}, ${input.panelBrand}, ${input.inverterBrand},
      ${input.batteryDetails}, ${input.estimatedDays}, ${input.warrantyYears},
      ${input.solutionDetails}
    )
    RETURNING id
  `;
  return { id: rows[0].id as number };
}

function generateOrderCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SK-2026-${randomDigits}`;
}

export async function createDirectOrder(input: {
  systemId: number;
  buyerName: string;
  buyerPhone: string;
  propertyType: Segment;
  karachiArea: string;
  address: string;
  roofType: string;
  requirementsNotes: string;
  visitDate?: string;
}): Promise<OrderWithDetails> {
  const sql = getSql();
  const system = await getSystemById(input.systemId);
  if (!system) {
    throw new Error("Solar system not found.");
  }

  const comm = calculateCommissionBreakdown(
    system.price_pkr,
    input.propertyType,
    system.capacity_kw
  );
  const orderCode = generateOrderCode();

  const rows = await sql`
    INSERT INTO orders (
      order_code, system_id, seller_id, buyer_name, buyer_phone,
      property_type, karachi_area, address, roof_type, requirements_notes,
      capacity_kw, base_price_pkr, commission_rate_bps, buyer_commission_pkr,
      seller_commission_pkr, buyer_total_pkr, seller_payout_pkr,
      escrow_released_pkr, escrow_status, status, visit_date
    ) VALUES (
      ${orderCode}, ${system.id}, ${system.seller_id}, ${input.buyerName},
      ${input.buyerPhone}, ${input.propertyType}, ${input.karachiArea},
      ${input.address}, ${input.roofType}, ${input.requirementsNotes},
      ${system.capacity_kw}, ${comm.basePricePkr}, ${comm.rateBps},
      ${comm.buyerCommissionPkr}, ${comm.sellerCommissionPkr},
      ${comm.buyerTotalPkr}, ${comm.sellerPayoutPkr},
      0, 'funded', 'escrow_funded', ${input.visitDate ?? null}
    )
    RETURNING id
  `;

  const created = await getOrderById(rows[0].id as number);
  if (!created) throw new Error("Failed to load created order.");
  return created;
}

export async function acceptProposalIntoOrder(proposalId: number): Promise<OrderWithDetails> {
  const sql = getSql();
  const propRows = await sql`
    SELECT
      p.id, p.requirement_id, p.seller_id, p.proposed_kw::float AS proposed_kw,
      p.quoted_price_pkr, p.solution_details,
      r.buyer_name, r.buyer_phone, r.property_type, r.karachi_area, r.address, r.roof_type
    FROM proposals p
    JOIN requirement_requests r ON r.id = p.requirement_id
    WHERE p.id = ${proposalId}
    LIMIT 1
  `;
  const row = propRows[0];
  if (!row) {
    throw new Error("Proposal not found.");
  }

  const comm = calculateCommissionBreakdown(
    Number(row.quoted_price_pkr),
    row.property_type as Segment,
    Number(row.proposed_kw)
  );
  const orderCode = generateOrderCode();

  await sql`UPDATE proposals SET status = 'accepted' WHERE id = ${proposalId}`;
  await sql`
    UPDATE proposals SET status = 'rejected'
    WHERE requirement_id = ${row.requirement_id} AND id <> ${proposalId}
  `;
  await sql`
    UPDATE requirement_requests SET status = 'accepted'
    WHERE id = ${row.requirement_id}
  `;

  const inserted = await sql`
    INSERT INTO orders (
      order_code, proposal_id, seller_id, buyer_name, buyer_phone,
      property_type, karachi_area, address, roof_type, requirements_notes,
      capacity_kw, base_price_pkr, commission_rate_bps, buyer_commission_pkr,
      seller_commission_pkr, buyer_total_pkr, seller_payout_pkr,
      escrow_released_pkr, escrow_status, status
    ) VALUES (
      ${orderCode}, ${proposalId}, ${row.seller_id}, ${row.buyer_name},
      ${row.buyer_phone}, ${row.property_type}, ${row.karachi_area},
      ${row.address}, ${row.roof_type}, ${row.solution_details},
      ${row.proposed_kw}, ${comm.basePricePkr}, ${comm.rateBps},
      ${comm.buyerCommissionPkr}, ${comm.sellerCommissionPkr},
      ${comm.buyerTotalPkr}, ${comm.sellerPayoutPkr},
      0, 'funded', 'escrow_funded'
    )
    RETURNING id
  `;

  const order = await getOrderById(inserted[0].id as number);
  if (!order) throw new Error("Failed to load accepted proposal order.");
  return order;
}

export async function listOrders(): Promise<OrderWithDetails[]> {
  const sql = getSql();
  return (await sql`
    SELECT
      o.id, o.order_code, o.system_id, o.proposal_id, o.seller_id,
      sel.business_name AS seller_name,
      sel.phone AS seller_phone,
      sel.pec_license_no AS seller_pec_license,
      sel.security_bond_pkr AS seller_security_bond_pkr,
      sys.title AS system_title,
      o.buyer_name, o.buyer_phone, o.property_type, o.karachi_area,
      o.address, o.roof_type, o.requirements_notes,
      o.capacity_kw::float AS capacity_kw, o.base_price_pkr,
      o.commission_rate_bps, o.buyer_commission_pkr, o.seller_commission_pkr,
      o.buyer_total_pkr, o.seller_payout_pkr, o.escrow_released_pkr,
      o.escrow_status, o.status, o.visit_date, o.technician_name,
      o.technician_cnic_last4, o.panel_serial_no, o.inverter_serial_no,
      o.created_at
    FROM orders o
    JOIN sellers sel ON sel.id = o.seller_id
    LEFT JOIN solar_systems sys ON sys.id = o.system_id
    ORDER BY o.created_at DESC
  `) as OrderWithDetails[];
}

export async function getOrderById(id: number): Promise<OrderWithDetails | null> {
  const orders = await listOrders();
  return orders.find((o) => o.id === id) ?? null;
}

export async function advanceOrderMilestone(
  orderId: number,
  input: {
    action: MilestoneAction;
    visitDate?: string;
    technicianName?: string;
    technicianCnicLast4?: string;
    panelSerialNo?: string;
    inverterSerialNo?: string;
  }
): Promise<OrderWithDetails> {
  const sql = getSql();
  const existing = await getOrderById(orderId);
  if (!existing) throw new Error("Order not found.");

  const transition = evaluateMilestoneTransition({
    currentStatus: existing.status,
    currentEscrowStatus: existing.escrow_status,
    ...input,
  });

  const nextReleasedPkr =
    transition.releaseFraction === 1
      ? existing.seller_payout_pkr
      : transition.releaseFraction === 0.5
        ? Math.floor(existing.seller_payout_pkr / 2)
        : existing.escrow_released_pkr;

  await sql`
    UPDATE orders
    SET
      status = ${transition.nextStatus},
      escrow_status = ${transition.nextEscrowStatus},
      escrow_released_pkr = ${nextReleasedPkr},
      visit_date = COALESCE(${input.visitDate ?? null}, visit_date),
      technician_name = COALESCE(${input.technicianName ?? null}, technician_name),
      technician_cnic_last4 = COALESCE(${input.technicianCnicLast4 ?? null}, technician_cnic_last4),
      panel_serial_no = COALESCE(${input.panelSerialNo ?? null}, panel_serial_no),
      inverter_serial_no = COALESCE(${input.inverterSerialNo ?? null}, inverter_serial_no)
    WHERE id = ${orderId}
  `;

  if (transition.nextStatus === "completed") {
    await sql`
      UPDATE sellers
      SET completed_installations = completed_installations + 1
      WHERE id = ${existing.seller_id}
    `;
  }

  const updated = await getOrderById(orderId);
  if (!updated) throw new Error("Failed to load updated order.");
  return updated;
}

export async function fileProtectionClaim(input: {
  orderId: number;
  buyerName: string;
  category: "mismanagement" | "theft" | "fake_equipment" | "delay";
  severity?: "high" | "critical";
  description: string;
  claimedAmountPkr: number;
}): Promise<{ claimId: number }> {
  const sql = getSql();
  const severity =
    input.severity ?? (input.category === "theft" || input.category === "fake_equipment" ? "critical" : "high");

  await sql`
    UPDATE orders
    SET escrow_status = 'frozen', status = 'disputed'
    WHERE id = ${input.orderId}
  `;

  const rows = await sql`
    INSERT INTO protection_claims (
      order_id, buyer_name, category, severity, description, claimed_amount_pkr
    ) VALUES (
      ${input.orderId}, ${input.buyerName}, ${input.category},
      ${severity}, ${input.description}, ${input.claimedAmountPkr}
    )
    RETURNING id
  `;

  return { claimId: rows[0].id as number };
}

export async function listProtectionClaims(): Promise<ProtectionClaimWithOrder[]> {
  const sql = getSql();
  return (await sql`
    SELECT
      c.id, c.order_id, o.order_code, o.seller_id,
      sel.business_name AS seller_name,
      sel.security_bond_pkr AS seller_security_bond_pkr,
      o.base_price_pkr, o.escrow_status, c.buyer_name, c.category,
      c.severity, c.description, c.claimed_amount_pkr, c.status,
      c.admin_resolution_notes, c.created_at
    FROM protection_claims c
    JOIN orders o ON o.id = c.order_id
    JOIN sellers sel ON sel.id = o.seller_id
    ORDER BY
      CASE c.status WHEN 'open' THEN 1 WHEN 'investigating' THEN 2 ELSE 3 END,
      c.created_at DESC
  `) as ProtectionClaimWithOrder[];
}

export async function resolveProtectionClaim(
  claimId: number,
  action: ClaimResolutionAction,
  adminNotes: string
): Promise<{ resolved: boolean }> {
  const sql = getSql();
  const claimRows = await sql`
    SELECT c.id, c.order_id, o.seller_id
    FROM protection_claims c
    JOIN orders o ON o.id = c.order_id
    WHERE c.id = ${claimId}
    LIMIT 1
  `;
  const claim = claimRows[0];
  if (!claim) throw new Error("Protection claim not found.");

  const outcome = evaluateClaimResolution(action);

  await sql`
    UPDATE protection_claims
    SET status = ${outcome.claimStatus}, admin_resolution_notes = ${adminNotes}
    WHERE id = ${claimId}
  `;

  await sql`
    UPDATE orders
    SET escrow_status = ${outcome.escrowStatus}, status = ${outcome.orderStatus}
    WHERE id = ${claim.order_id}
  `;

  if (outcome.suspendSeller) {
    await sql`
      UPDATE sellers
      SET certification_status = 'suspended'
      WHERE id = ${claim.seller_id}
    `;
  }

  return { resolved: true };
}

export async function addReview(input: {
  sellerId: number;
  orderId?: number;
  buyerName: string;
  rating: number;
  comment: string;
}): Promise<{ id: number; ratingAvg: number; reviewCount: number }> {
  const sql = getSql();
  const inserted = await sql`
    INSERT INTO reviews (seller_id, order_id, buyer_name, rating, comment, verified_purchase)
    VALUES (${input.sellerId}, ${input.orderId ?? null}, ${input.buyerName}, ${input.rating}, ${input.comment}, TRUE)
    RETURNING id
  `;

  const stats = await sql`
    SELECT
      ROUND(AVG(rating)::numeric, 2)::float AS rating_avg,
      COUNT(*)::int AS review_count
    FROM reviews
    WHERE seller_id = ${input.sellerId}
  `;

  const ratingAvg = Number(stats[0]?.rating_avg ?? input.rating);
  const reviewCount = Number(stats[0]?.review_count ?? 1);

  await sql`
    UPDATE sellers
    SET rating_avg = ${ratingAvg}, review_count = ${reviewCount}
    WHERE id = ${input.sellerId}
  `;

  return {
    id: inserted[0].id as number,
    ratingAvg,
    reviewCount,
  };
}

export async function getAdminOverview() {
  const [sellers, orders, claims] = await Promise.all([
    listSellers(),
    listOrders(),
    listProtectionClaims(),
  ]);

  const totalEscrowHeldPkr = orders
    .filter((o) => o.escrow_status === "funded" || o.escrow_status === "milestone_1_released" || o.escrow_status === "frozen")
    .reduce((sum, o) => sum + (o.buyer_total_pkr - o.escrow_released_pkr), 0);

  const totalCommissionEarnedPkr = orders
    .filter((o) => o.escrow_status !== "refunded")
    .reduce((sum, o) => sum + o.buyer_commission_pkr + o.seller_commission_pkr, 0);

  const verifiedSellersCount = sellers.filter((s) => s.certification_status === "verified").length;
  const openClaimsCount = claims.filter((c) => c.status === "open" || c.status === "investigating").length;

  return {
    kpis: {
      totalEscrowHeldPkr,
      totalCommissionEarnedPkr,
      verifiedSellersCount,
      openClaimsCount,
    },
    sellers,
    claims,
    orders,
  };
}
