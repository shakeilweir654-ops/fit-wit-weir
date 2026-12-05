/**
 * Candidate payment providers — REFERENCE DATA ONLY, NOT CONNECTED.
 *
 * This is the research from docs/payments-architecture.md §2, structured
 * for reference. Every entry is `status: "candidate"` — none has been
 * approved, none has an account, none is integrated. No SDK for any of
 * these is installed as a project dependency.
 */
import type { PaymentProviderId } from "./types";

export interface PaymentProviderCandidate {
  id: PaymentProviderId;
  name: string;
  status: "candidate";
  servesInternationalUSD: boolean;
  servesJamaicaJMD: boolean;
  /** Confirmed supports true recurring/subscription billing, not just
   * one-time charges. `null` means sources disagreed or it's unconfirmed —
   * verify directly with the provider before relying on this for the
   * monthly Coaching/VIP plans. */
  recurringBillingConfirmed: boolean | null;
  hasServerVerifiableWebhooks: boolean;
  notes: string;
}

export const PAYMENT_PROVIDER_CANDIDATES: PaymentProviderCandidate[] = [
  {
    id: "paypal",
    name: "PayPal",
    status: "candidate",
    servesInternationalUSD: true,
    servesJamaicaJMD: false,
    recurringBillingConfirmed: true,
    hasServerVerifiableWebhooks: true,
    notes:
      "Already in use for international clients per the existing site copy. Certificate-based (RSA) webhook signature verification. Jamaican accounts can't withdraw directly to a Jamaican bank account — typically routes through a US bank account, Wise, or Payoneer; confirm this still matches Andre's actual setup.",
  },
  {
    id: "inkress",
    name: "Inkress",
    status: "candidate",
    servesInternationalUSD: true,
    servesJamaicaJMD: true,
    recurringBillingConfirmed: null,
    hasServerVerifiableWebhooks: true,
    notes:
      "Jamaica-built payment API with webhooks signed via HS256 JWT (confirmed via their published SDK source, not just marketing copy) — of the local options, the clearest fit for 'verify server-side' out of the box. Confirm recurring/subscription support directly before relying on it for monthly plans.",
  },
  {
    id: "fygaro",
    name: "Fygaro",
    status: "candidate",
    servesInternationalUSD: false,
    servesJamaicaJMD: true,
    recurringBillingConfirmed: true,
    hasServerVerifiableWebhooks: true,
    notes:
      "Supports recurring invoices and WhatsApp-linked payment flows, which fits this business's existing style. No conventional REST API — integration is via 'Fygaro Links' and a payment-button webhook (signed, but a narrower integration surface than Inkress).",
  },
  {
    id: "wipay",
    name: "WiPay",
    status: "candidate",
    servesInternationalUSD: false,
    servesJamaicaJMD: true,
    recurringBillingConfirmed: null,
    hasServerVerifiableWebhooks: false,
    notes:
      "Licensed Caribbean payment facilitator, multi-currency (JMD/USD). Sources directly contradicted each other on whether recurring/subscription billing is actually supported — needs a direct answer from WiPay before considering it for the monthly plans.",
  },
  {
    id: "handypay",
    name: "HandyPay",
    status: "candidate",
    servesInternationalUSD: false,
    servesJamaicaJMD: true,
    recurringBillingConfirmed: false,
    hasServerVerifiableWebhooks: false,
    notes:
      "Simple JMD/USD card acceptance via payment links with fast (reported daily) local payouts. Looks built for one-time charges (Program Only, the Challenge) rather than recurring subscriptions.",
  },
];
