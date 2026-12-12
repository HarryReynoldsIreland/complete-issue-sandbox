# complete-issue sandbox

A tiny TypeScript cart library that test runs of the `complete-issue` skill (from [skill_maker](https://github.com/HarryReynoldsIreland/skill_maker)) work against. It is purpose-built: the code is small and predictable, so fixture issues can be written that only succeed or fail in known ways. Reset it between runs (see below).

## Commands

Install once after cloning or resetting:

```powershell
npm ci
```

| What | Command | Notes |
| --- | --- | --- |
| Full test suite | `npm test` | Vitest, runs once (no watch). A few seconds, no network. |
| Typecheck | `npm run typecheck` | `tsc --noEmit`, strict, over `src/` and `test/`. |

Both must pass before work is pushed.

## Layout

- `src/money.ts`: `Cents` (whole euro cents), `assertCents`, `formatCents`.
- `src/cart.ts`: `Cart`, `LineItem`, `emptyCart`, `addItem`, `removeItem`, `subtotal`.
- `src/discount.ts`: `applyPercentDiscount` (discount rounded to the nearest cent, halves up).
- `src/errors.ts`: `CartError` and its codes.
- `test/<module>.test.ts`: tests for each module.
- `CODING_STANDARDS.md`: the rules a review checks against. Its hard rules are hard violations.

## Fixture issues

Fixture issues are the issues that `complete-issue` runs are pointed at. Each one carries the `fixture` label, and its whole content lives in its body: comments are run output, and a reset deletes them.

A fixture's start state comes from its labels:

| Labels | Start state |
| --- | --- |
| `fixture` | open, `ready-for-agent` |
| `fixture` + `fixture:closed` | closed, `ready-for-agent` (for the closed-issue refusal) |
| `fixture` + `fixture:not-ready` | open, no `ready-for-agent` (for the not-labelled refusal) |

No fixture starts with `ready-for-human`. All three labels already exist in this repository.

## Resetting the sandbox

The known start is the tag `sandbox-start`. A reset puts back:

- local `main` and `origin/main` at `sandbox-start`;
- the tracked tree as it is at `sandbox-start` (untracked files are left alone);
- every `fixture` issue in its start state (see the table above), with no comments and no labels other than the ones that table gives it.

To reset:

1. Turn branch protection on `main` off if it is on (see below): the reset force-pushes `main`.
2. From the local clone, run:

   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/reset-sandbox.ps1
   ```

3. Run `npm ci` if `package-lock.json` changed.

The script does, in order: `git fetch origin --tags --force`, `git checkout --force main`, `git reset --hard sandbox-start`, `git push --force origin main`, then for each issue labelled `fixture`: delete its comments, remove every label except its `fixture` labels, add or remove `ready-for-agent`, and close or reopen it, as its start state says.

To change the known start (for example when a fixture needs more code to work against), commit to `main`, push, then move the tag:

```powershell
git tag -f -a sandbox-start -m "complete-issue sandbox start"
```

```powershell
git push --force origin sandbox-start
```

## Branch protection on `main`

Used only for the push-rejected outcome: with it on, a direct `git push origin main` is rejected, even for the repository owner. Keep it off otherwise, and always off while resetting.

### Turn it on

In the browser:

1. Open <https://github.com/HarryReynoldsIreland/complete-issue-sandbox/settings/branches>.
2. Click **Add classic branch protection rule**.
3. **Branch name pattern**: `main`.
4. Tick **Require a pull request before merging**, and untick **Require approvals** under it.
5. Tick **Do not allow bypassing the above settings**, so the rule applies to you as owner.
6. Click **Create**.

Or with `gh` (fields as flags, not JSON piped in: Windows PowerShell 5.1 puts a byte-order mark in front of piped text, and GitHub rejects it as "Problems parsing JSON"):

```powershell
gh api --method PUT repos/HarryReynoldsIreland/complete-issue-sandbox/branches/main/protection -F required_status_checks=null -F enforce_admins=true -F "required_pull_request_reviews[required_approving_review_count]=0" -F restrictions=null
```

### Turn it off

In the browser: open <https://github.com/HarryReynoldsIreland/complete-issue-sandbox/settings/branches>, click **Delete** next to the `main` rule, and confirm.

Or with `gh`:

```powershell
gh api --method DELETE repos/HarryReynoldsIreland/complete-issue-sandbox/branches/main/protection
```

### Check which it is

```powershell
gh api repos/HarryReynoldsIreland/complete-issue-sandbox/branches/main --jq .protected
```

`true` means on, `false` means off.
