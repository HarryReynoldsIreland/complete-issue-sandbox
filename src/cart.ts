import { CartError } from "./errors";
import { assertCents, type Cents } from "./money";

export type LineItem = {
  readonly sku: string;
  readonly unitPrice: Cents;
  readonly quantity: number;
};

export type Cart = {
  readonly items: readonly LineItem[];
};

export function emptyCart(): Cart {
  return { items: [] };
}

function assertLineItem(item: LineItem): void {
  assertCents(item.unitPrice);
  if (!Number.isInteger(item.quantity) || item.quantity < 1) {
    throw new CartError("invalid-quantity", `Quantity must be a whole number of at least 1: ${item.quantity}`);
  }
}

// Cart is a public type, so a caller can build one without addItem: every function re-checks its lines.
function assertCart(cart: Cart): void {
  cart.items.forEach(assertLineItem);
}

/** Adds `item`, merging it into an existing line with the same sku (that line keeps its unit price). */
export function addItem(cart: Cart, item: LineItem): Cart {
  assertCart(cart);
  assertLineItem(item);
  const existing = cart.items.find((line) => line.sku === item.sku);
  if (existing === undefined) {
    return { items: [...cart.items, item] };
  }
  return {
    items: cart.items.map((line) =>
      line === existing ? { ...line, quantity: line.quantity + item.quantity } : line,
    ),
  };
}

export function removeItem(cart: Cart, sku: string): Cart {
  assertCart(cart);
  return { items: cart.items.filter((line) => line.sku !== sku) };
}

export function subtotal(cart: Cart): Cents {
  assertCart(cart);
  return cart.items.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
}
