import { describe, expect, it } from "vitest";
import { assertCents, formatCents } from "../src/money";

describe("formatCents", () => {
  it("formats whole and fractional euros with two decimals", () => {
    expect(formatCents(1234)).toBe("€12.34");
    expect(formatCents(5)).toBe("€0.05");
    expect(formatCents(0)).toBe("€0.00");
  });
});

describe("formatCents with an invalid amount", () => {
  it("throws a CartError with code invalid-amount for fractions and negatives", () => {
    for (const amount of [12.5, -100]) {
      expect(() => formatCents(amount)).toThrow(
        expect.objectContaining({ name: "CartError", code: "invalid-amount" }),
      );
    }
  });
});

describe("assertCents", () => {
  it("returns a whole, non-negative amount unchanged", () => {
    expect(assertCents(0)).toBe(0);
    expect(assertCents(999)).toBe(999);
  });

  it("throws a CartError with code invalid-amount otherwise", () => {
    for (const amount of [0.1, -1, Number.NaN]) {
      expect(() => assertCents(amount)).toThrow(
        expect.objectContaining({ name: "CartError", code: "invalid-amount" }),
      );
    }
  });
});
