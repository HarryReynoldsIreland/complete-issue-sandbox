# Coding standards

These apply to everything under `src/` and `test/`.

## Hard rules

Breaking any of these is a hard violation. A review must flag it, and the change is not done until it is fixed.

1. **Money is whole cents.** Every amount of money is an integer number of euro cents, typed `Cents` (from `src/money.ts`). No function takes or returns money as a decimal number of euros, and no amount is ever a fraction of a cent.
2. **Named exports only.** No `export default`.
3. **Never mutate an argument.** A function that takes a `Cart` (or any other object) returns a new value and leaves what it was given unchanged.
4. **Errors are `CartError`s.** Invalid input throws a `CartError` (from `src/errors.ts`) with a `code`. Never throw a plain `Error`, and never return `null` or `undefined` to signal bad input. A new kind of failure gets a new `CartErrorCode`.
5. **Every exported function is tested** in `test/<module>.test.ts`, where `<module>` is the file under `src/` it lives in.
6. **No `any`.** Not written out, and not through a cast such as `as any`.

## Preferences

Judgement calls. A review may suggest these but must not block on them.

- Keep functions short and give them names that say what they do.
- Comments say why, not what.
- Test through the exported functions, not through internals.
