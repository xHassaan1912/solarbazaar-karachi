import { getSql } from "@/lib/db/client";
import { calculateCommissionBreakdown } from "@/lib/commission";

export async function seedDatabase(): Promise<{ seeded: boolean; counts: Record<string, number> }> {
  const sql = getSql();

  const existing = await sql`SELECT COUNT(*)::int AS count FROM sellers`;
  if ((existing[0]?.count ?? 0) > 0) {
    return {
      seeded: false,
      counts: { sellers: existing[0].count as number },
    };
  }

  // 1. Seed 6 Karachi Solar Sellers (5 verified, 1 pending for live admin demo)
  const sellers = await sql`
    INSERT INTO sellers (
      business_name, owner_name, email, phone, karachi_areas, segment,
      pec_license_no, aedb_category, security_bond_pkr, certification_status,
      years_experience, completed_installations, rating_avg, review_count, description
    ) VALUES
    (
      'Karachi SunGrid Engineers', 'Tariq Mahmood', 'info@karachisungrid.pk', '0300-2145890',
      ARRAY['DHA', 'Clifton', 'PECHS', 'Bahria Town Karachi'], 'both',
      'PEC-C1-48219', 'C1', 1500000, 'verified',
      9, 312, 4.90, 2,
      'AEDB C1 certified turnkey solar EPC serving DHA, Clifton, and commercial rooftops with K-Electric net-metering.'
    ),
    (
      'Indus Volt Solar Solutions', 'Salman Siddiqui', 'sales@indusvolt.pk', '0321-8894120',
      ARRAY['Gulshan-e-Iqbal', 'Gulistan-e-Johar', 'North Nazimabad', 'Federal B Area'], 'residential',
      'PEC-C2-31904', 'C2', 750000, 'verified',
      6, 185, 4.75, 2,
      'Specialist in hybrid residential solar systems with lithium battery backup built for Karachi load-shedding.'
    ),
    (
      'Korangi Industrial Power Co.', 'Kamran Qureshi', 'projects@korangipower.pk', '0333-5519084',
      ARRAY['Korangi Industrial Area', 'SITE Industrial Area', 'Shahrah-e-Faisal', 'DHA'], 'commercial',
      'PEC-C1-10492', 'C1', 3000000, 'verified',
      12, 94, 4.85, 1,
      'Heavy-duty 25kW to 500kW commercial and factory solar plants with industrial earthing and KE HT/LT net-metering.'
    ),
    (
      'Clifton Clean Energy', 'Ayesha Raza', 'hello@cliftonclean.pk', '0301-7723419',
      ARRAY['Clifton', 'DHA', 'Malir Cantt', 'PECHS'], 'both',
      'PEC-C1-60215', 'C1', 1200000, 'verified',
      7, 218, 4.80, 1,
      'Premium Tier-1 Longi & Sungrow installations with 5-day turnkey delivery and live monitoring apps.'
    ),
    (
      'Nazimabad Solar Tech', 'Bilal Ahmed', 'contact@nazimabadsolar.pk', '0345-6120987',
      ARRAY['North Nazimabad', 'Gulshan-e-Iqbal', 'Federal B Area', 'Malir Cantt'], 'residential',
      'PEC-C3-77412', 'C3', 500000, 'verified',
      4, 109, 4.50, 1,
      'Budget-friendly residential 3kW to 10kW hybrid and on-grid packages for Karachi families.'
    ),
    (
      'Coastal Ray Solar Pvt Ltd', 'Farhan Sheikh', 'apply@coastalraysolar.pk', '0312-9045112',
      ARRAY['Bahria Town Karachi', 'Malir Cantt', 'Gulistan-e-Johar'], 'both',
      'PEC-C2-91045', 'C2', 600000, 'pending',
      3, 42, 0.00, 0,
      'Newly applied Karachi installer awaiting live AEDB/PEC verification from SolarBazaar Admin.'
    )
    RETURNING id, business_name
  `;

  const [sungrid, indus, korangi, clifton, nazimabad] = sellers;

  // 2. Seed 10 Residential & Commercial Solar Power Plants
  const systems = await sql`
    INSERT INTO solar_systems (
      seller_id, title, segment, system_type, capacity_kw, price_pkr, monthly_savings_pkr,
      panel_brand, inverter_brand, battery_included, net_metering_included,
      warranty_years, installation_days, karachi_areas, description
    ) VALUES
    (
      ${sungrid.id}, '10kW Hybrid Residential Solar Plant (DHA / Clifton)', 'residential', 'hybrid', 10, 1480000, 68000,
      'Longi Hi-MO 6 585W (Tier-1)', 'Inverex Nitrox 10kW 3-Phase', TRUE, TRUE, 12, 4,
      ARRAY['DHA', 'Clifton', 'PECHS', 'Bahria Town Karachi'],
      'Complete 10kW hybrid plant with 10kWh lithium battery, L2 galvanized structure, AC/DC surge protection, and K-Electric net-metering.'
    ),
    (
      ${sungrid.id}, '15kW On-Grid Luxury Home Plant + KE Net-Metering', 'residential', 'on-grid', 15, 1750000, 98000,
      'Canadian Solar N-Type 590W', 'Sungrow 15kW On-Grid', FALSE, TRUE, 15, 5,
      ARRAY['DHA', 'Clifton', 'Bahria Town Karachi'],
      'Ideal for 500-1000 sq yd bungalows running 4-5 inverter ACs with full K-Electric bidirectional green meter filing.'
    ),
    (
      ${indus.id}, '5kW Hybrid Home Backup System (No Load-Shedding)', 'residential', 'hybrid', 5, 790000, 34000,
      'JA Solar 580W Bifacial', 'Inverex Nitrox 5kW SP', TRUE, TRUE, 10, 3,
      ARRAY['Gulshan-e-Iqbal', 'Gulistan-e-Johar', 'North Nazimabad', 'Federal B Area'],
      'Runs 2 inverter ACs, fridge, lights, and fans seamlessly during Karachi load-shedding with 48V 100Ah lithium battery.'
    ),
    (
      ${indus.id}, '8kW Hybrid Family Package (Gulshan & Johar)', 'residential', 'hybrid', 8, 1190000, 54000,
      'Jinko N-Type 585W', 'Growatt 8kW Hybrid', TRUE, TRUE, 10, 4,
      ARRAY['Gulshan-e-Iqbal', 'Gulistan-e-Johar', 'North Nazimabad'],
      'Balanced 8kW hybrid system with elevated rust-proof coastal-grade frame designed for Karachi humidity.'
    ),
    (
      ${nazimabad.id}, '3kW Starter Hybrid Solar Kit (Apartment / Portion)', 'residential', 'hybrid', 3, 465000, 19500,
      'Jinko 575W Mono PERC', 'Fronus 3.2kW Hybrid', TRUE, FALSE, 7, 2,
      ARRAY['North Nazimabad', 'Federal B Area', 'Gulshan-e-Iqbal'],
      'Affordable 3kW solar backup for 1 inverter AC, refrigerator, Wi-Fi, and 4 fans.'
    ),
    (
      ${clifton.id}, '12kW Smart Hybrid Villa System', 'residential', 'hybrid', 12, 1690000, 82000,
      'Longi Hi-MO 7 595W', 'Solis 12kW Hybrid', TRUE, TRUE, 12, 4,
      ARRAY['Clifton', 'DHA', 'Malir Cantt', 'PECHS'],
      'Coastal anti-corrosion anodized aluminum mounting with real-time mobile app generation tracking.'
    ),
    (
      ${korangi.id}, '30kW Commercial Office & Clinic Solar Plant', 'commercial', 'on-grid', 30, 3150000, 210000,
      'Longi Hi-MO 6 585W (Tier-1)', 'Sungrow 30kW Commercial', FALSE, TRUE, 15, 7,
      ARRAY['Shahrah-e-Faisal', 'DHA', 'Korangi Industrial Area', 'SITE Industrial Area'],
      'Commercial rooftop plant engineered for offices, clinics, and plazas with full K-Electric commercial net-metering.'
    ),
    (
      ${korangi.id}, '50kW Industrial Factory Rooftop Power Plant', 'commercial', 'on-grid', 50, 5100000, 360000,
      'JA Solar 590W N-Type Bifacial', 'Huawei SUN2000 50kW', FALSE, TRUE, 15, 10,
      ARRAY['Korangi Industrial Area', 'SITE Industrial Area'],
      'High-yield industrial shed installation with DC/AC combiner panels, lightning arresters, and 2-year free O&M cleaning.'
    ),
    (
      ${korangi.id}, '100kW Warehouse & Cold-Storage Solar Plant', 'commercial', 'on-grid', 100, 9600000, 720000,
      'Canadian Solar 600W Bifacial', 'Huawei SUN2000 100kW', FALSE, TRUE, 15, 14,
      ARRAY['Korangi Industrial Area', 'SITE Industrial Area', 'Shahrah-e-Faisal'],
      'Turnkey 100kW commercial power plant with SCADA monitoring, transformer synchronization, and PEC-certified engineering sign-off.'
    ),
    (
      ${clifton.id}, '25kW Commercial Hybrid School / Restaurant Plant', 'commercial', 'hybrid', 25, 3450000, 185000,
      'Longi Hi-MO 6 585W', 'Inverex Nitrox 25kW HV Hybrid', TRUE, TRUE, 12, 8,
      ARRAY['Clifton', 'DHA', 'PECHS', 'Shahrah-e-Faisal'],
      'Zero-downtime commercial hybrid system with high-voltage lithium rack backup for restaurants, schools, and software houses.'
    )
    RETURNING id, title, price_pkr
  `;

  // 3. Seed 3 Open Buyer Requirements
  const reqs = await sql`
    INSERT INTO requirement_requests (
      buyer_name, buyer_phone, property_type, karachi_area, address,
      monthly_bill_pkr, required_kw, budget_min_pkr, budget_max_pkr,
      system_type, roof_type, notes
    ) VALUES
    (
      'Zainab Tariq', '0300-8812345', 'residential', 'DHA', 'House 42-B, Street 11, Phase 6, DHA Karachi',
      75000, 10, 1300000, 1550000, 'hybrid', 'RCC Concrete',
      'Need 10kW hybrid with lithium battery for 3 inverter ACs + K-Electric net-metering. Must use Tier-1 panels with serial verification.'
    ),
    (
      'Hamza Textile Works', '0321-4490123', 'commercial', 'Korangi Industrial Area', 'Plot 18-C, Sector 24, Korangi Industrial Area',
      380000, 50, 4800000, 5500000, 'on-grid', 'Industrial Tin Shed',
      'Daytime textile stitching unit running 9am-6pm. Need 50kW on-grid plant with wind-tested clamps and KE net-metering.'
    ),
    (
      'Usman Ghani', '0333-7741209', 'residential', 'Gulshan-e-Iqbal', 'Block 13-D, Gulshan-e-Iqbal, Karachi',
      38000, 5, 700000, 850000, 'hybrid', 'RCC Concrete',
      'Looking for 5kW hybrid system to eliminate afternoon load-shedding and cut our K-Electric bill by 80%.'
    )
    RETURNING id
  `;

  // 4. Seed 4 Seller Proposals answering buyer requirements
  await sql`
    INSERT INTO proposals (
      requirement_id, seller_id, proposed_kw, quoted_price_pkr,
      panel_brand, inverter_brand, battery_details, estimated_days, warranty_years, solution_details
    ) VALUES
    (
      ${reqs[0].id}, ${sungrid.id}, 10, 1440000,
      'Longi Hi-MO 6 585W (18 panels)', 'Inverex Nitrox 10kW 3-Phase', '10kWh Narada Lithium Wall-Mount', 4, 12,
      'We will install 18x Longi 585W Tier-1 panels on coastal-grade L2 galvanized frames, wire separate heavy/light load DBs, log every panel serial number in escrow before Milestone 1, and complete K-Electric green meter documentation.'
    ),
    (
      ${reqs[0].id}, ${clifton.id}, 10, 1495000,
      'Canadian Solar 590W N-Type (17 panels)', 'Solis 10kW Hybrid', '10.2kWh Pylontech Lithium', 3, 12,
      'Includes anti-rust anodized aluminum railing for DHA sea-breeze protection, AC/DC SPD earthing bore, and 24/7 WhatsApp monitoring support.'
    ),
    (
      ${reqs[1].id}, ${korangi.id}, 50, 5050000,
      'JA Solar 590W Bifacial (85 panels)', 'Huawei SUN2000 50kW', 'Grid-Tied (No battery needed)', 9, 15,
      'Non-penetrating standing-seam industrial clamps so your factory shed never leaks, full DC string protection, and dedicated PEC engineer sign-off for KE industrial net-metering.'
    ),
    (
      ${reqs[2].id}, ${indus.id}, 5, 780000,
      'JA Solar 580W Bifacial (9 panels)', 'Inverex Nitrox 5kW SP', '5.1kWh Lithium 48V 100Ah', 3, 10,
      'Turnkey 3-day residential install with dedicated earthing, smart Wi-Fi dongle, and complete net-metering application.'
    )
  `;

  // 5. Seed 2 Managed Orders (1 active site visit, 1 completed)
  const order1Comm = calculateCommissionBreakdown(1480000, "residential", 10);
  const order2Comm = calculateCommissionBreakdown(790000, "residential", 5);

  const insertedOrders = await sql`
    INSERT INTO orders (
      order_code, system_id, seller_id, buyer_name, buyer_phone,
      property_type, karachi_area, address, roof_type, requirements_notes,
      capacity_kw, base_price_pkr, commission_rate_bps, buyer_commission_pkr,
      seller_commission_pkr, buyer_total_pkr, seller_payout_pkr,
      escrow_released_pkr, escrow_status, status,
      visit_date, technician_name, technician_cnic_last4, panel_serial_no, inverter_serial_no
    ) VALUES
    (
      'SK-2026-1042', ${systems[0].id}, ${sungrid.id}, 'Ahsan Raza', '0300-5192044',
      'residential', 'DHA', 'House 19-A, Khayaban-e-Mujahid, DHA Phase 5', 'RCC Concrete',
      '10kW Hybrid with elevated structure for 2 cars shading.',
      10, ${order1Comm.basePricePkr}, ${order1Comm.rateBps}, ${order1Comm.buyerCommissionPkr},
      ${order1Comm.sellerCommissionPkr}, ${order1Comm.buyerTotalPkr}, ${order1Comm.sellerPayoutPkr},
      ${order1Comm.milestone1PayoutPkr}, 'milestone_1_released', 'inspection_pending',
      '2026-12-26', 'Engr. Kashif Nadeem', '4821', 'LNG-HM6-2026-88412..88429', 'INV-NTX10K-993412'
    ),
    (
      'SK-2026-1038', ${systems[2].id}, ${indus.id}, 'Sanaullah Khan', '0321-9981203',
      'residential', 'Gulshan-e-Iqbal', 'Flat 402, Block 7, Gulshan-e-Iqbal', 'RCC Concrete',
      '5kW Hybrid backup for 2 ACs and home office.',
      5, ${order2Comm.basePricePkr}, ${order2Comm.rateBps}, ${order2Comm.buyerCommissionPkr},
      ${order2Comm.sellerCommissionPkr}, ${order2Comm.buyerTotalPkr}, ${order2Comm.sellerPayoutPkr},
      ${order2Comm.sellerPayoutPkr}, 'released', 'completed',
      '2026-12-18', 'Engr. Danish Ali', '7319', 'JAS-580B-2026-44101..44109', 'INV-NTX5K-551204'
    )
    RETURNING id
  `;

  // 6. Seed Verified Buyer Reviews
  await sql`
    INSERT INTO reviews (seller_id, order_id, buyer_name, rating, comment, verified_purchase) VALUES
    (${sungrid.id}, ${insertedOrders[0].id}, 'Ahsan Raza', 5, 'Verified every Longi panel serial number before installation. Neat cabling and punctual CNIC-verified crew.', TRUE),
    (${sungrid.id}, NULL, 'Dr. Nadia Kamal', 5, 'Our 15kW DHA Phase 8 system dropped our K-Electric bill from Rs. 115,000 to zero.', TRUE),
    (${indus.id}, ${insertedOrders[1].id}, 'Sanaullah Khan', 5, 'Installed in 3 days in Gulshan. Escrow protection gave my family complete peace of mind.', TRUE),
    (${indus.id}, NULL, 'Imran Siddiqui', 4, 'Great hybrid backup performance. Net-metering meter took 3 weeks with KE, seller handled all paperwork.', TRUE),
    (${korangi.id}, NULL, 'Al-Fatah Packaging Pvt Ltd', 5, 'Installed 50kW on our Korangi factory shed with zero roof leakage and exact promised output.', TRUE),
    (${clifton.id}, NULL, 'Farah Jabeen', 5, 'Super professional team, anti-rust mounting for Clifton weather is top notch.', TRUE),
    (${nazimabad.id}, NULL, 'Waseem Akram', 4, 'Best 3kW budget package in North Nazimabad, honest pricing.', TRUE)
  `;

  return {
    seeded: true,
    counts: {
      sellers: sellers.length,
      systems: systems.length,
      requirements: reqs.length,
      orders: insertedOrders.length,
    },
  };
}
