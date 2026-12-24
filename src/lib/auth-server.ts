import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getSql } from "@/lib/db/client";
import {
  hashPassword,
  SESSION_COOKIE_NAME,
  verifyPassword,
  type AuthUser,
} from "@/lib/auth";

const SESSION_DAYS = 7;

export async function createSession(userId: number): Promise<string> {
  const sql = getSql();
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await sql`
    INSERT INTO sessions (token, user_id, expires_at)
    VALUES (${token}, ${userId}, ${expiresAt.toISOString()})
  `;

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return token;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const sql = getSql();
    const rows = (await sql`
      SELECT u.id, u.full_name, u.email, u.phone, u.role, u.seller_id
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token = ${token} AND s.expires_at > NOW()
      LIMIT 1
    `) as AuthUser[];

    return rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const sql = getSql();
    await sql`DELETE FROM sessions WHERE token = ${token}`;
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function registerUserAccount(input: {
  role: "buyer" | "seller";
  fullName: string;
  email: string;
  phone: string;
  password: string;
  businessName?: string;
  pecLicenseNo?: string;
  aedbCategory?: "C1" | "C2" | "C3";
  karachiArea?: string;
}): Promise<AuthUser> {
  const sql = getSql();
  const normalizedEmail = input.email.toLowerCase();

  const existing = await sql`
    SELECT id FROM users WHERE LOWER(email) = ${normalizedEmail} LIMIT 1
  `;
  if (existing.length > 0) {
    throw new Error("An account with this email already exists. Please log in instead.");
  }

  let sellerId: number | null = null;
  if (input.role === "seller") {
    const sellerRows = await sql`
      INSERT INTO sellers (
        business_name, owner_name, email, phone, karachi_areas, segment,
        pec_license_no, aedb_category, security_bond_pkr, certification_status,
        years_experience, description
      ) VALUES (
        ${input.businessName ?? `${input.fullName} Solar`},
        ${input.fullName},
        ${normalizedEmail},
        ${input.phone},
        ${[input.karachiArea || "DHA"]},
        'both',
        ${input.pecLicenseNo ?? "PEC-PENDING"},
        ${input.aedbCategory ?? "C2"},
        500000,
        'pending',
        2,
        'Registered via SolarBazaar Karachi Seller Signup. Awaiting Admin PEC/AEDB verification.'
      )
      RETURNING id
    `;
    sellerId = sellerRows[0].id as number;
  }

  const passwordHash = hashPassword(input.password);
  const userRows = (await sql`
    INSERT INTO users (full_name, email, phone, password_hash, role, seller_id)
    VALUES (${input.fullName}, ${normalizedEmail}, ${input.phone}, ${passwordHash}, ${input.role}, ${sellerId})
    RETURNING id, full_name, email, phone, role, seller_id
  `) as AuthUser[];

  const user = userRows[0];
  await createSession(user.id);
  return user;
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<AuthUser> {
  const sql = getSql();
  const normalizedEmail = email.toLowerCase();

  const rows = await sql`
    SELECT id, full_name, email, phone, role, seller_id, password_hash
    FROM users
    WHERE LOWER(email) = ${normalizedEmail}
    LIMIT 1
  `;
  const row = rows[0];
  if (!row || !verifyPassword(password, String(row.password_hash))) {
    throw new Error("Invalid email or password.");
  }

  const user: AuthUser = {
    id: Number(row.id),
    full_name: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone),
    role: row.role as AuthUser["role"],
    seller_id: row.seller_id ? Number(row.seller_id) : null,
  };

  await createSession(user.id);
  return user;
}

export async function ensureDefaultUsersSeeded(): Promise<number> {
  const sql = getSql();
  const existing = await sql`SELECT COUNT(*)::int AS count FROM users`;
  if ((existing[0]?.count ?? 0) > 0) return 0;

  const firstSeller = await sql`SELECT id FROM sellers ORDER BY id ASC LIMIT 1`;
  const linkedSellerId = firstSeller[0]?.id ? Number(firstSeller[0].id) : null;
  const demoHash = hashPassword("demo1234");

  await sql`
    INSERT INTO users (full_name, email, phone, password_hash, role, seller_id) VALUES
    ('Ahsan Raza (Demo Buyer)', 'buyer@solarbazaar.pk', '0300-5192044', ${demoHash}, 'buyer', NULL),
    ('Tariq Mahmood (SunGrid Seller)', 'seller@solarbazaar.pk', '0300-2145890', ${demoHash}, 'seller', ${linkedSellerId}),
    ('SolarBazaar Admin', 'admin@solarbazaar.pk', '0300-0000001', ${demoHash}, 'admin', NULL)
    ON CONFLICT (email) DO NOTHING
  `;
  return 3;
}
