import { CartError } from "./errors";

/** An amount of money in whole euro cents. Always a non-negative integer. */
export type Cents = number;

/** Returns `amount` unchanged, or throws if it is not a non-negative integer. */
export function assertCents(amount: number): Cents {
  if (!Number.isInteger(amount) || amount < 0) {
    throw new CartError("invalid-amount", `Not a whole, non-negative number of cents: ${amount}`);
  }
  return amount;
}

export function formatCents(amount: Cents): string {
  assertCents(amount);
  const euros = Math.floor(amount / 100);
  const cents = String(amount % 100).padStart(2, "0");
  return `€${euros}.${cents}`;
}
