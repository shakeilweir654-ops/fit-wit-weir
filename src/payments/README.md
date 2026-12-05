# `src/payments/` — architecture scaffold, not live code

**Nothing in this directory is imported by `App.tsx` or any rendered
component.** It exists purely as reviewable type definitions and reference
data for the payment integration described in
[`docs/payments-architecture.md`](../../docs/payments-architecture.md).
There is no backend, no payment SDK, and no UI that uses any of this yet.

- `types.ts` — the planned data model (`Order`, `Subscription`,
  `PaymentEvent`) and the pricing catalog, which imports its numbers from
  the real `src/data/plans.ts` / `challenge.ts` / `payment.ts` rather than
  restating them, so it can't drift from the live prices.
- `providers.ts` — the candidate payment providers from the architecture
  research, as plain reference data (name, region fit, status), not SDK
  integrations. `status: "candidate"` on every entry — none are approved or
  connected.

When a provider is approved, the next real step is a backend (none exists
today — see §3.1 and §8 of the architecture doc) that implements the API
contract in §5 using these types.
