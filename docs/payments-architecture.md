# Payment Integration Architecture

**Status: NOT ACTIVE.** Nothing in this document or the accompanying
`src/payments/` scaffold is wired into the live site. No payment provider
account has been created, no SDK has been installed, and no UI on the site
offers to charge a card. The WhatsApp sign-up flow (`SignupForm.tsx`) remains
the only live way a visitor registers, unchanged. This document exists so
that when you're ready to approve a provider, the engineering groundwork —
data model, security model, API contract — is already thought through and
reviewable, rather than decided under time pressure.

---

## 1. What needs to be supported

| Package | Amount | Billing type |
|---|---|---|
| Meal Only | US$25 | One-time |
| Program Only | US$35 | One-time |
| Lock In Coaching | US$150 | Recurring, monthly |
| VIP Online Training | US$200 | Recurring, monthly |
| Lock In Coaching, 3 months upfront | US$405 | **See open question #1 below** |
| VIP, 3 months upfront | US$540 | **See open question #1 below** |
| Lock In Challenge | US$97 | One-time |

These amounts are already the single source of truth in
`src/data/plans.ts`, `src/data/challenge.ts`, and the derived
`PREPAY_SAVINGS` in `src/data/payment.ts`. The payments scaffold imports
from there rather than re-stating the numbers, so a price change still only
happens in one place.

---

## 2. Provider research (not a final decision — see §7)

You asked me to investigate rather than assume. Here's what I found. Treat
the specifics (fees, exact feature support) as a starting point for your own
conversations with each provider's sales/support team, not settled fact —
some of this comes from third-party blog posts rather than the providers'
own documentation, and terms change.

### Why Stripe isn't an option as things stand
Stripe does not accept Jamaica as a merchant/business country. The only way
to use Stripe would be incorporating a business entity in a Stripe-supported
country — a legal and accounting decision, not a technical one, and well
outside what I'd recommend deciding as a side effect of a payments
architecture task.

### International clients (USD) — PayPal, already in use
The site already tells clients "International clients pay in USD through
PayPal," so this isn't a new relationship to establish. Two things worth
knowing for the integration itself:
- PayPal's **webhook verification is certificate-based** (PayPal signs each
  webhook with an RSA signature tied to a certificate it publishes) — this
  is a solid mechanism for the "never trust the frontend" requirement below.
- **Jamaican PayPal accounts can't withdraw directly to a Jamaican bank
  account** — withdrawal typically routes through a US bank account, or a
  service like Wise or Payoneer. That's a business/banking detail for you
  and Andre to confirm still works the way it currently does, independent
  of any website changes.

### Jamaica-local processing (JMD + USD, local bank settlement)
PayPal doesn't solve for Jamaican clients who want to pay in JMD by local
card, or for settlement straight to a Jamaican bank account. A few
Caribbean/Jamaica-focused processors came up repeatedly:

- **Inkress** — has an actual Payment API plus webhooks with HS256 JWT
  signature verification (confirmed via their published SDK source, not
  just marketing copy) — of the local options, this is the one most clearly
  built for the "verify webhooks server-side" pattern this architecture
  needs.
- **Fygaro** — supports recurring invoices (a plausible fit for the monthly
  coaching/VIP subscriptions) and WhatsApp-linked payment flows, which fits
  this business's existing WhatsApp-centric style. It doesn't have a
  conventional REST API — integration is through "Fygaro Links" and a
  webhook-style payment-button hook.
- **WiPay** — a licensed Caribbean payment facilitator, multi-currency
  (JMD/USD). Sources disagreed on whether recurring/subscription billing is
  actually supported — this needs a direct answer from WiPay before
  considering it for the monthly plans.
- **HandyPay** — simple JMD/USD card acceptance via payment links, fast
  local payouts (reported daily). Looks more suited to one-time charges
  (Program Only, the Challenge) than recurring subscriptions.
- **Lynk (NCB)** — Jamaica's own bank-backed mobile wallet; most useful for
  local JMD customers specifically, not international ones.

**No pricing, uptime, support-quality, or contractual claim above should be
treated as verified** — I searched current sources, but a 10-minute sales
call with each shortlisted provider confirming subscription support, actual
fees, and payout timing is a required step before you commit, not optional
due diligence.

---

## 3. Recommended architecture pattern

### 3.1 Why a backend becomes unavoidable here
Today the site is 100% static — no server, no database (confirmed
repeatedly across earlier work on this project). That's exactly why the
WhatsApp flow works: Andre is the "backend," manually. Real payment
processing changes that. The three requirements you listed —
*"never trust a frontend success message without server-side verification,"
make status *available to an admin dashboard*, and *never store card
details"* — are, together, a description of needing a minimal backend.
There's no way to satisfy "verify server-side" without a server to do the
verifying. This is the main architectural shift this task implies, and it's
worth being upfront about rather than pretending a client-only trick gets
you there.

### 3.2 The pattern: hosted checkout + webhook verification
Regardless of which provider you approve, the shape of the integration
should be the same:

1. Visitor picks a package and clicks "Pay now" (a future addition,
   alongside — not replacing — "Sign up on WhatsApp").
2. The frontend calls a backend endpoint: *"create a checkout session for
   Lock In Coaching, US$150/month."*
3. The backend creates an `Order` record with status `pending`, then asks
   the payment provider for a hosted checkout URL and redirects the
   visitor there.
4. **Card details are entered on the provider's own page, never on this
   site.** This is what satisfies "never store card details directly" —
   it's not a policy we have to remember to follow, it's a property of the
   architecture: our server never receives a card number, so there's
   nothing to (accidentally or deliberately) store.
5. The provider processes the payment and redirects the visitor back to a
   "thank you" page — but **that redirect is never treated as proof of
   payment.** A redirect is just a browser following a link; anyone could
   type that URL in manually. This is the literal mechanism behind "never
   trust a frontend success message."
6. Independently, the provider sends a **webhook** — a server-to-server
   HTTP request — to our backend, signed so we can verify it really came
   from the provider (not spoofed). Only *this* signed, server-verified
   event updates the `Order`'s status to `paid`.
7. The admin dashboard reads `Order`/`Payment` status from the database —
   it never asks the frontend "was this paid?", it asks the database that
   the webhook already updated.

### 3.3 Idempotency
Payment providers retry webhook delivery (network blips, timeouts). The
webhook handler needs to recognize "I've already processed this exact
event" and do nothing the second time, rather than mark something paid
twice or send a duplicate confirmation. This is a standard, well-understood
pattern (store the provider's event ID, check it before processing) — flagged
here so it's not forgotten when this gets built, not because it needs a
decision from you now.

---

## 4. Data model

See `src/payments/types.ts` for the actual TypeScript. Summary:

- **`Order`** — one row per attempted purchase: which package, amount,
  currency, status (`pending` / `paid` / `failed` / `refunded`), which
  provider, the client's contact info (name/WhatsApp/email — the same
  fields already collected in the sign-up form, so a future payment flow
  can reuse that data rather than asking twice).
- **`Subscription`** — for the two recurring monthly plans: links to the
  provider's own subscription ID, current status (`active` / `past_due` /
  `canceled`), next billing date. A one-time Program Only or Challenge
  purchase is just an `Order` with no `Subscription`.
- **`PaymentEvent`** — an append-only log of every verified webhook
  received, so there's always an audit trail of exactly what the provider
  told us and when — useful both for debugging and for the admin dashboard
  showing "payment history," not just current status.

## 5. API contract a future backend would need

Not implemented — this is the shape it would take, for your and any future
developer's reference:

| Endpoint | Purpose |
|---|---|
| `POST /api/checkout` | Create an `Order`, return a hosted checkout URL |
| `POST /api/webhooks/{provider}` | Receive and verify provider webhooks, update `Order`/`Subscription` status |
| `GET /api/admin/orders` | List orders + status, for the dashboard (requires admin auth — see §6) |
| `GET /api/admin/orders/:id` | One order's full detail + event history |

## 6. Admin dashboard

"Make payment status available to the admin dashboard" implies an admin
dashboard exists or will — today, nothing on this site requires a login at
all. At minimum, this needs:

- **Authentication** — even a single hardcoded admin account needs a real
  login (hashed password or a managed auth provider), not a client-side
  "if password === X" check, which anyone could read in the shipped
  JavaScript and bypass entirely.
- A simple **view of `Order`s** (package, amount, status, client contact,
  date) and **`Subscription`s** (active/past-due/canceled, next billing
  date) — a plain table is enough to start; this doesn't need to be
  elaborate to satisfy the requirement.

This is scoped as "known, not yet built" rather than designed in detail
here, since its shape depends on decisions in §7 (especially backend
hosting) that affect how authentication would even work.

## 7. Security checklist, mapped to what you asked for

| Your requirement | How the architecture satisfies it |
|---|---|
| Never trust a frontend success message without server-side verification | Order status changes **only** on a verified webhook (§3.2 step 6), never on the browser's redirect |
| Never store card details directly | Hosted checkout means card data never reaches our server (§3.2 step 4) |
| Payment status available to admin dashboard | `Order`/`Subscription` tables are the dashboard's data source (§4, §6) |
| Support JMD and USD | Provider-agnostic `currency` field on `Order`; routing which provider handles which currency is a config decision, not a code constraint |
| Support international clients | PayPal path retained for USD; local processor handles JMD |
| Secure payment confirmation | Webhook signature verification (provider-specific, e.g. PayPal's certificate-based RSA scheme) before any status change |

---

## 8. Open questions that need your decision before this goes further

1. **What actually happens with the US$405 / US$540 three-month payments?**
   Is this a one-time charge that simply covers 3 months (after which the
   client needs to pay again — either another 3-month lump sum or switches
   to the US$150/US$200 monthly plan)? Or should it become a recurring
   charge every 3 months automatically? The current site copy ("pay 3
   months upfront and save 10%") reads like the former, but the FAQ's "give
   7 days' notice before your next billing date" implies *some* billing
   continues afterward. This changes the data model (one-time `Order` vs. a
   `Subscription` with a 3-month interval) and I don't want to guess at a
   business policy.
2. **Which provider(s), specifically?** My research narrows the field but
   does not pick one — per your instruction, that's your call once you've
   verified current fees/features directly with each candidate.
3. **Where would the backend live?** A few genuinely different paths —
   serverless functions (if you stay on a host like Netlify/Vercel/Cloudflare),
   a small standalone server, or a managed backend-as-a-service — have
   different costs and operational overhead. This is a real infrastructure
   decision, not just a code choice.
4. **How should admin login work?** A single shared password is the
   simplest starting point but has real limits (no audit trail of who did
   what); a proper auth provider is more robust but adds a dependency and
   possibly a small recurring cost.

## 9. What this pass deliberately did *not* do

- No payment provider account was created.
- No payment SDK was installed as a dependency.
- No UI anywhere on the site offers to charge a card, nor references any
  provider by name to visitors.
- The WhatsApp sign-up flow is completely unchanged and remains the only
  live registration path.
- No backend, database, or admin login exists yet — `src/payments/` is
  type definitions and reference data only, never imported by `App.tsx` or
  any rendered component, so it has zero effect on the live site.
