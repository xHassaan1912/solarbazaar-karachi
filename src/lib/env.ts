export function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new Error(
      "Missing DATABASE_URL environment variable. Pull it from Neon into .env.local."
    );
  }
  return url;
}
