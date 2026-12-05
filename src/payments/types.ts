/**
 * Payment data model — ARCHITECTURE ONLY, NOT LIVE.
 *
 * These types describe the data a future backend would store. Nothing here
 * is imported by the running app. See ../../docs/payments-architecture.md
 * for the full design, open questions, and what this deliberately does not
 * do yet.
 */
import { CHALLENGE } from "../data/challenge";
import { PREPAY_SAVINGS } from "../data/payment";
import { PLANS, type PlanId } from "../data/plans";

export type PaymentProviderId = "paypal" | "inkress" | "fygaro" | "wipay" | "handypay";

export type Currency = "USD" | "JMD";

export type OrderStatus = "pending" | "paid" | "failed" | "refunded";

export type SubscriptionStatus = "active" | "past_due" | "canceled";

/** What's being purchased. Mirrors the 6 real price points — not invented
 * here, derived from the existing single sources of truth so this can never
 * show a different price than the live pricing cards. */
export type PurchaseItemId =
  | PlanId // "program-only" | "lock-in-coaching" | "vip-online-training" (monthly)
  | "lock-in-coaching-3mo" // the US$405 prepay option
  | "vip-online-training-3mo" // the US$540 prepay option
  | "lock-in-challenge";

export interface PurchaseItem {
  id: PurchaseItemId;
  name: string;
  amount: number;
  currency: Currency;
  /** Whether this item creates a recurring Subscription or a one-off Order.
   * The two "-3mo" entries are marked `undetermined` rather than guessed —
   * see open question #1 in the architecture doc; this must be resolved
   * before either is implemented. */
  billing: "one-time" | "recurring-monthly" | "undetermined";
}

/** The 6 purchasable items, with real amounts imported from the live data
 * files — editing a price in plans.ts/challenge.ts/payment.ts updates this
 * catalog automatically, exactly like every other part of the site. */
export const PRICING_CATALOG: PurchaseItem[] = [
  ...PLANS.map((plan): PurchaseItem => ({
    id: plan.id,
    name: plan.name,
    amount: plan.monthlyUSD ?? Number(plan.amount.replace(/[^0-9.]/g, "")),
    currency: "USD",
    billing: plan.monthlyUSD !== undefined ? "recurring-monthly" : "one-time",
  })),
  ...PREPAY_SAVINGS.map((prepay): PurchaseItem => ({
    id: (prepay.planName === "Lock In Coaching"
      ? "lock-in-coaching-3mo"
      : "vip-online-training-3mo") as PurchaseItemId,
    name: `${prepay.planName} (${prepay.months} months upfront)`,
    amount: prepay.upfrontUSD,
    currency: "USD",
    billing: "undetermined",
  })),
  {
    id: "lock-in-challenge",
    name: CHALLENGE.name,
    amount: CHALLENGE.priceUSD,
    currency: "USD",
    billing: "one-time",
  },
];

/** One attempted purchase. Created the moment a visitor starts checkout;
 * status only ever changes via a verified webhook (never a frontend
 * redirect) — see architecture doc §3.2. */
export interface Order {
  id: string;
  itemId: PurchaseItemId;
  amount: number;
  currency: Currency;
  status: OrderStatus;
  provider: PaymentProviderId;
  /** The provider's own identifier for this transaction, used to match
   * incoming webhooks back to this Order and to de-duplicate retried
   * webhook deliveries. */
  providerReference: string | null;
  client: {
    name: string;
    whatsapp: string;
    email: string | null;
    country: string;
  };
  createdAt: string;
  paidAt: string | null;
}

/** Only exists for the two recurring monthly plans. A one-time purchase
 * (Program Only, the Challenge, and — pending open question #1 — possibly
 * the 3-month prepay options) is just an Order with no Subscription. */
export interface Subscription {
  id: string;
  orderId: string;
  planId: Extract<PlanId, "lock-in-coaching" | "vip-online-training">;
  status: SubscriptionStatus;
  providerSubscriptionId: string;
  currentPeriodEnd: string;
  canceledAt: string | null;
}

/** An append-only record of every verified webhook received — an audit
 * trail for debugging and for the admin dashboard's payment history view. */
export interface PaymentEvent {
  id: string;
  orderId: string;
  provider: PaymentProviderId;
  type: string;
  /** The provider's own event ID, used for idempotency: if we've already
   * recorded this ID, a retried webhook delivery is a no-op. */
  providerEventId: string;
  receivedAt: string;
  rawPayload: unknown;
}
