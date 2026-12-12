export type CartErrorCode = "invalid-amount" | "invalid-quantity" | "invalid-percent";

/** The only error this library throws. Callers branch on `code`. */
export class CartError extends Error {
  readonly code: CartErrorCode;

  constructor(code: CartErrorCode, message: string) {
    super(message);
    this.name = "CartError";
    this.code = code;
  }
}
