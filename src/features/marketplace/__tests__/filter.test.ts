import { describe, expect, it } from "vitest";
import { filterMarketplaceSystems, getSystemImagePath } from "@/features/marketplace/filter";

const sampleSystems = [
  {
    id: 1,
    segment: "residential" as const,
    system_type: "hybrid" as const,
    capacity_kw: 10,
    price_pkr: 1_480_000,
    karachi_areas: ["DHA", "Clifton"],
  },
  {
    id: 2,
    segment: "commercial" as const,
    system_type: "on-grid" as const,
    capacity_kw: 50,
    price_pkr: 5_100_000,
    karachi_areas: ["Korangi Industrial Area"],
  },
];

describe("Marketplace filter & image helpers (TDD)", () => {
  it("filters by property type, system type, capacity, budget, and Karachi area", () => {
    const residential = filterMarketplaceSystems(sampleSystems, {
      segment: "residential",
      systemType: "hybrid",
      minKw: 8,
      maxBudgetPkr: 1_600_000,
      karachiArea: "DHA",
    });
    expect(residential).toHaveLength(1);
    expect(residential[0].id).toBe(1);

    const commercial = filterMarketplaceSystems(sampleSystems, {
      segment: "commercial",
      systemType: "all",
      minKw: 25,
      maxBudgetPkr: 6_000_000,
      karachiArea: "Korangi Industrial Area",
    });
    expect(commercial).toHaveLength(1);
    expect(commercial[0].id).toBe(2);
  });

  it("maps system IDs deterministically to local Stitch solar images", () => {
    expect(getSystemImagePath(1)).toBe("/images/solar/image_1.png");
    expect(getSystemImagePath(6)).toBe("/images/solar/image_1.png");
  });
});
