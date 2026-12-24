export function formatClaimCategory(
  category: "mismanagement" | "theft" | "fake_equipment" | "delay"
): string {
  switch (category) {
    case "fake_equipment":
      return "Fake Equipment";
    case "theft":
      return "Theft";
    case "mismanagement":
      return "Mismanagement";
    case "delay":
      return "Severe Delay";
  }
}

export function isBondSufficientForClaim(
  securityBondPkr: number,
  claimedAmountPkr: number
): boolean {
  return securityBondPkr >= claimedAmountPkr;
}
