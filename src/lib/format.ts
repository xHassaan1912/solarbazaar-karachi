export const KARACHI_AREAS = [
  "DHA",
  "Clifton",
  "PECHS",
  "Gulshan-e-Iqbal",
  "Gulistan-e-Johar",
  "North Nazimabad",
  "Bahria Town Karachi",
  "Malir Cantt",
  "Korangi Industrial Area",
  "SITE Industrial Area",
  "Shahrah-e-Faisal",
  "Federal B Area",
] as const;

export type KarachiArea = (typeof KARACHI_AREAS)[number];

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function formatPkrCompact(amount: number): string {
  if (amount >= 10_000_000) {
    return `Rs. ${(amount / 10_000_000).toFixed(2)} Cr`;
  }
  if (amount >= 100_000) {
    return `Rs. ${(amount / 100_000).toFixed(1)} Lac`;
  }
  return formatPkr(amount);
}

/**
 * Estimates recommended solar plant size (kW) from a monthly K-Electric bill in PKR.
 * Uses approximate Karachi average tariff (~PKR 60/unit) and ~120 kWh/kW/month solar yield.
 */
export function estimateKwFromBill(monthlyBillPkr: number): number {
  if (!Number.isFinite(monthlyBillPkr) || monthlyBillPkr <= 0) {
    return 3;
  }
  const estimatedMonthlyUnits = monthlyBillPkr / 60;
  const rawKw = estimatedMonthlyUnits / 120;

  const standardSizes = [3, 5, 8, 10, 15, 20, 25, 30, 50, 75, 100];
  for (const size of standardSizes) {
    if (rawKw <= size) {
      return size;
    }
  }
  return Math.ceil(rawKw / 25) * 25;
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "****-*******";
  return `03**-***${digits.slice(-4)} (Unlocks on Escrow)`;
}
