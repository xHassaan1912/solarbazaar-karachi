import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { getSql } from "@/lib/db/client";
import { seedDatabase } from "@/lib/db/seed";
import { ensureDefaultUsersSeeded } from "@/lib/auth-server";

// Also load .env.local if present
import dotenv from "dotenv";
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function main() {
  const sql = getSql();
  const schemaPath = path.resolve(process.cwd(), "src/lib/db/schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");

  const statements = schemaSql
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  console.log(`Applying ${statements.length} SQL statements to Neon Postgres...`);
  for (const stmt of statements) {
    await sql.query(stmt);
  }
  console.log("Schema applied successfully.");

  const result = await seedDatabase();
  const seededUsers = await ensureDefaultUsersSeeded();
  console.log("Seed result:", { ...result, seededUsers });
}

main().catch((err) => {
  console.error("Database setup failed:", err);
  process.exit(1);
});
