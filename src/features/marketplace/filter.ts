export interface FilterableSystem {
  id: number;
  segment: "residential" | "commercial";
  system_type: "hybrid" | "on-grid" | "off-grid";
  capacity_kw: number;
  price_pkr: number;
  karachi_areas: string[];
}

export interface MarketplaceFilterState {
  segment: "all" | "residential" | "commercial";
  systemType: "all" | "hybrid" | "on-grid" | "off-grid";
  minKw: number;
  maxBudgetPkr: number;
  karachiArea: string;
}

export function filterMarketplaceSystems<T extends FilterableSystem>(
  systems: T[],
  filters: MarketplaceFilterState
): T[] {
  return systems.filter((item) => {
    if (filters.segment !== "all" && item.segment !== filters.segment) {
      return false;
    }
    if (filters.systemType !== "all" && item.system_type !== filters.systemType) {
      return false;
    }
    if (filters.minKw > 0 && item.capacity_kw < filters.minKw) {
      return false;
    }
    if (filters.maxBudgetPkr > 0 && item.price_pkr > filters.maxBudgetPkr) {
      return false;
    }
    if (
      filters.karachiArea !== "all" &&
      !item.karachi_areas.includes(filters.karachiArea)
    ) {
      return false;
    }
    return true;
  });
}

export function getSystemImagePath(systemId: number): string {
  const index = ((Math.abs(systemId) - 1) % 5) + 1;
  return `/images/solar/image_${index}.png`;
}
