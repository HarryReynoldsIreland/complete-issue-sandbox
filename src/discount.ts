import { CartError } from "./errors";
import { assertCents, type Cents } from "./money";

/**
 * Takes `percent` (a whole number from 0 to 100) off `amount`.
 * The discount is rounded to the nearest cent, with halves rounding up,
 * so the customer never pays a fraction of a cent.
 */
export function applyPercentDiscount(amount: Cents, percent: number): Cents {
  assertCents(amount);
  if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
    throw new CartError("invalid-percent", `Percent must be a whole number from 0 to 100: ${percent}`);
  }
  const discount = Math.round((amount * percent) / 100);
  return amount - discount;
}
