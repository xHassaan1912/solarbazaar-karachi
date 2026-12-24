CREATE TABLE IF NOT EXISTS sellers (
  id SERIAL PRIMARY KEY,
  business_name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  karachi_areas TEXT[] NOT NULL DEFAULT '{}',
  segment TEXT NOT NULL CHECK (segment IN ('residential', 'commercial', 'both')),
  pec_license_no TEXT NOT NULL,
  aedb_category TEXT NOT NULL CHECK (aedb_category IN ('C1', 'C2', 'C3')),
  security_bond_pkr INTEGER NOT NULL DEFAULT 500000,
  certification_status TEXT NOT NULL DEFAULT 'pending' CHECK (certification_status IN ('pending', 'verified', 'suspended')),
  years_experience INTEGER NOT NULL DEFAULT 1,
  completed_installations INTEGER NOT NULL DEFAULT 0,
  rating_avg NUMERIC(3, 2) NOT NULL DEFAULT 0.00,
  review_count INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS solar_systems (
  id SERIAL PRIMARY KEY,
  seller_id INTEGER NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  segment TEXT NOT NULL CHECK (segment IN ('residential', 'commercial')),
  system_type TEXT NOT NULL CHECK (system_type IN ('hybrid', 'on-grid', 'off-grid')),
  capacity_kw NUMERIC(6, 2) NOT NULL,
  price_pkr INTEGER NOT NULL,
  monthly_savings_pkr INTEGER NOT NULL,
  panel_brand TEXT NOT NULL,
  inverter_brand TEXT NOT NULL,
  battery_included BOOLEAN NOT NULL DEFAULT FALSE,
  net_metering_included BOOLEAN NOT NULL DEFAULT TRUE,
  warranty_years INTEGER NOT NULL DEFAULT 10,
  installation_days INTEGER NOT NULL DEFAULT 5,
  karachi_areas TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS requirement_requests (
  id SERIAL PRIMARY KEY,
  buyer_name TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  property_type TEXT NOT NULL CHECK (property_type IN ('residential', 'commercial')),
  karachi_area TEXT NOT NULL,
  address TEXT NOT NULL,
  monthly_bill_pkr INTEGER NOT NULL,
  required_kw NUMERIC(6, 2) NOT NULL,
  budget_min_pkr INTEGER NOT NULL,
  budget_max_pkr INTEGER NOT NULL,
  system_type TEXT NOT NULL CHECK (system_type IN ('hybrid', 'on-grid', 'off-grid')),
  roof_type TEXT NOT NULL DEFAULT 'RCC Concrete',
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'accepted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS proposals (
  id SERIAL PRIMARY KEY,
  requirement_id INTEGER NOT NULL REFERENCES requirement_requests(id) ON DELETE CASCADE,
  seller_id INTEGER NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  proposed_kw NUMERIC(6, 2) NOT NULL,
  quoted_price_pkr INTEGER NOT NULL,
  panel_brand TEXT NOT NULL,
  inverter_brand TEXT NOT NULL,
  battery_details TEXT NOT NULL DEFAULT 'Not included',
  estimated_days INTEGER NOT NULL DEFAULT 5,
  warranty_years INTEGER NOT NULL DEFAULT 10,
  solution_details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_code TEXT NOT NULL UNIQUE,
  system_id INTEGER REFERENCES solar_systems(id) ON DELETE SET NULL,
  proposal_id INTEGER REFERENCES proposals(id) ON DELETE SET NULL,
  seller_id INTEGER NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  buyer_name TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  property_type TEXT NOT NULL CHECK (property_type IN ('residential', 'commercial')),
  karachi_area TEXT NOT NULL,
  address TEXT NOT NULL,
  roof_type TEXT NOT NULL DEFAULT 'RCC Concrete',
  requirements_notes TEXT NOT NULL DEFAULT '',
  capacity_kw NUMERIC(6, 2) NOT NULL,
  base_price_pkr INTEGER NOT NULL,
  commission_rate_bps INTEGER NOT NULL DEFAULT 250,
  buyer_commission_pkr INTEGER NOT NULL,
  seller_commission_pkr INTEGER NOT NULL,
  buyer_total_pkr INTEGER NOT NULL,
  seller_payout_pkr INTEGER NOT NULL,
  escrow_released_pkr INTEGER NOT NULL DEFAULT 0,
  escrow_status TEXT NOT NULL DEFAULT 'funded' CHECK (escrow_status IN ('funded', 'milestone_1_released', 'frozen', 'released', 'refunded')),
  status TEXT NOT NULL DEFAULT 'escrow_funded' CHECK (status IN ('escrow_funded', 'site_visit_scheduled', 'hardware_verified', 'installing', 'inspection_pending', 'completed', 'disputed')),
  visit_date TEXT,
  technician_name TEXT,
  technician_cnic_last4 TEXT,
  panel_serial_no TEXT,
  inverter_serial_no TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS protection_claims (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  buyer_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('mismanagement', 'theft', 'fake_equipment', 'delay')),
  severity TEXT NOT NULL DEFAULT 'high' CHECK (severity IN ('high', 'critical')),
  description TEXT NOT NULL,
  claimed_amount_pkr INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved_refunded', 'resolved_reassigned')),
  admin_resolution_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  seller_id INTEGER NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  verified_purchase BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_solar_systems_seller ON solar_systems(seller_id);
CREATE INDEX IF NOT EXISTS idx_solar_systems_segment ON solar_systems(segment);
CREATE INDEX IF NOT EXISTS idx_proposals_requirement ON proposals(requirement_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller ON orders(seller_id);
CREATE INDEX IF NOT EXISTS idx_claims_order ON protection_claims(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_seller ON reviews(seller_id);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('buyer', 'seller', 'admin')),
  seller_id INTEGER REFERENCES sellers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
