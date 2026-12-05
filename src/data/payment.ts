import { PLANS, type PlanId } from "./plans";

export const JAMAICA_PAYMENT_NOTE = "Clients in Jamaica can pay by local card in JMD or USD.";

export const INTERNATIONAL_PAYMENT_NOTE = "International clients pay in US dollars through PayPal.";

export const AFTER_SIGNUP_NOTE = "After you sign up, Andre will send your payment instructions.";

interface PrepayOption {
  planId: PlanId;
  months: number;
  upfrontUSD: number;
}

/** The two coaching plans billed monthly both offer a 10% discount for
 * paying 3 months upfront. Only the months + discounted price are stored
 * here — the full price and savings are derived from each plan's
 * `monthlyUSD` in plans.ts, so the two numbers can never drift apart. */
const PREPAY_OPTIONS: PrepayOption[] = [
  { planId: "lock-in-coaching", months: 3, upfrontUSD: 405 },
  { planId: "vip-online-training", months: 3, upfrontUSD: 540 },
];

export interface PrepaySavings {
  planName: string;
  months: number;
  fullPriceUSD: number;
  upfrontUSD: number;
  savingsUSD: number;
  savingsPercent: number;
}

export const PREPAY_SAVINGS: PrepaySavings[] = PREPAY_OPTIONS.map((option) => {
  const plan = PLANS.find((p) => p.id === option.planId);
  if (!plan || plan.monthlyUSD === undefined) {
    throw new Error(`Prepay option references a plan without a monthlyUSD price: ${option.planId}`);
  }
  const fullPriceUSD = plan.monthlyUSD * option.months;
  const savingsUSD = fullPriceUSD - option.upfrontUSD;
  return {
    planName: plan.name,
    months: option.months,
    fullPriceUSD,
    upfrontUSD: option.upfrontUSD,
    savingsUSD,
    savingsPercent: Math.round((savingsUSD / fullPriceUSD) * 100),
  };
});
