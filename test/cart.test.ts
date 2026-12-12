import { describe, expect, it } from "vitest";
import { addItem, type Cart, emptyCart, removeItem, subtotal } from "../src/cart";

describe("emptyCart", () => {
  it("has no items", () => {
    expect(emptyCart().items).toEqual([]);
  });
});

describe("subtotal", () => {
  it("is zero for an empty cart", () => {
    expect(subtotal(emptyCart())).toBe(0);
  });

  it("sums unit price times quantity over every line", () => {
    let cart = emptyCart();
    cart = addItem(cart, { sku: "mug", unitPrice: 1250, quantity: 2 });
    cart = addItem(cart, { sku: "tea", unitPrice: 399, quantity: 3 });
    expect(subtotal(cart)).toBe(3697);
  });
});

describe("addItem", () => {
  it("merges a sku already in the cart into one line", () => {
    let cart = emptyCart();
    cart = addItem(cart, { sku: "mug", unitPrice: 1250, quantity: 1 });
    cart = addItem(cart, { sku: "mug", unitPrice: 1250, quantity: 2 });
    expect(cart.items).toEqual([{ sku: "mug", unitPrice: 1250, quantity: 3 }]);
  });

  it("leaves the cart it was given unchanged", () => {
    const before = addItem(emptyCart(), { sku: "mug", unitPrice: 1250, quantity: 1 });
    addItem(before, { sku: "mug", unitPrice: 1250, quantity: 1 });
    addItem(before, { sku: "tea", unitPrice: 399, quantity: 1 });
    expect(before.items).toEqual([{ sku: "mug", unitPrice: 1250, quantity: 1 }]);
  });
});

describe("addItem with invalid input", () => {
  it("throws invalid-quantity for a zero, negative or fractional quantity", () => {
    for (const quantity of [0, -1, 1.5]) {
      expect(() => addItem(emptyCart(), { sku: "mug", unitPrice: 1250, quantity })).toThrow(
        expect.objectContaining({ name: "CartError", code: "invalid-quantity" }),
      );
    }
  });

  it("throws invalid-amount for a unit price that is not whole cents", () => {
    expect(() => addItem(emptyCart(), { sku: "mug", unitPrice: 12.5, quantity: 1 })).toThrow(
      expect.objectContaining({ name: "CartError", code: "invalid-amount" }),
    );
  });
});

describe("cart functions given a cart with an invalid line", () => {
  // Cart is a public type, so a caller can build one without going through addItem.
  const fractionalPrice: Cart = { items: [{ sku: "mug", unitPrice: 12.5, quantity: 1 }] };
  const zeroQuantity: Cart = { items: [{ sku: "mug", unitPrice: 1250, quantity: 0 }] };

  it("subtotal throws invalid-amount for a unit price that is not whole cents", () => {
    expect(() => subtotal(fractionalPrice)).toThrow(
      expect.objectContaining({ name: "CartError", code: "invalid-amount" }),
    );
  });

  it("subtotal throws invalid-quantity for a quantity below 1", () => {
    expect(() => subtotal(zeroQuantity)).toThrow(
      expect.objectContaining({ name: "CartError", code: "invalid-quantity" }),
    );
  });

  it("addItem throws instead of carrying the invalid line forward", () => {
    expect(() => addItem(fractionalPrice, { sku: "tea", unitPrice: 399, quantity: 1 })).toThrow(
      expect.objectContaining({ name: "CartError", code: "invalid-amount" }),
    );
  });

  it("removeItem throws instead of carrying the invalid line forward", () => {
    expect(() => removeItem(zeroQuantity, "tea")).toThrow(
      expect.objectContaining({ name: "CartError", code: "invalid-quantity" }),
    );
  });
});

describe("removeItem", () => {
  it("removes the whole line for a sku and keeps the others", () => {
    let cart = emptyCart();
    cart = addItem(cart, { sku: "mug", unitPrice: 1250, quantity: 2 });
    cart = addItem(cart, { sku: "tea", unitPrice: 399, quantity: 1 });
    expect(removeItem(cart, "mug").items).toEqual([{ sku: "tea", unitPrice: 399, quantity: 1 }]);
  });

  it("returns an equal cart when the sku is not in it", () => {
    const cart = addItem(emptyCart(), { sku: "tea", unitPrice: 399, quantity: 1 });
    expect(removeItem(cart, "mug")).toEqual(cart);
  });
});
