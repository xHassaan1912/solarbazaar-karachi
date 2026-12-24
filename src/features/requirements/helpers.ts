export function isWithinBuyerBudget(
  quotedPricePkr: number,
  budgetMinPkr: number,
  budgetMaxPkr: number
): boolean {
  return quotedPricePkr >= budgetMinPkr && quotedPricePkr <= budgetMaxPkr;
}

export function rankProposalsForBudget<
  T extends { quoted_price_pkr: number; seller_rating_avg: number },
>(proposals: T[], budgetMinPkr: number, budgetMaxPkr: number): T[] {
  return [...proposals].sort((a, b) => {
    const aFit = isWithinBuyerBudget(a.quoted_price_pkr, budgetMinPkr, budgetMaxPkr) ? 1 : 0;
    const bFit = isWithinBuyerBudget(b.quoted_price_pkr, budgetMinPkr, budgetMaxPkr) ? 1 : 0;
    if (aFit !== bFit) return bFit - aFit;
    return a.quoted_price_pkr - b.quoted_price_pkr;
  });
}
