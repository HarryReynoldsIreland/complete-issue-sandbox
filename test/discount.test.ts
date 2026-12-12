import { describe, expect, it } from "vitest";
import { applyPercentDiscount } from "../src/discount";

describe("applyPercentDiscount", () => {
  it("takes the percentage off the amount", () => {
    expect(applyPercentDiscount(1000, 15)).toBe(850);
    expect(applyPercentDiscount(1000, 0)).toBe(1000);
    expect(applyPercentDiscount(1000, 100)).toBe(0);
  });

  it("rounds the discount to the nearest cent, halves rounding up", () => {
    expect(applyPercentDiscount(999, 10)).toBe(899);
    expect(applyPercentDiscount(1005, 10)).toBe(904);
    expect(applyPercentDiscount(1004, 10)).toBe(904);
  });

  it("throws invalid-percent for a percent outside 0-100 or not whole", () => {
    for (const percent of [-5, 101, 12.5]) {
      expect(() => applyPercentDiscount(1000, percent)).toThrow(
        expect.objectContaining({ name: "CartError", code: "invalid-percent" }),
      );
    }
  });
});
