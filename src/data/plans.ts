import { CHALLENGE } from "./challenge";

export type PlanId = "program-only" | "lock-in-coaching" | "vip-online-training";

export interface Plan {
  id: PlanId;
  /** Exact label used in the signup form's plan <select> — keep this the single
   * source of truth so the dropdown, pricing cards and comparison table never drift. */
  formLabel: string;
  name: string;
  blurb: string;
  amount: string;
  period: string;
  /** Numeric monthly price in USD, for plans billed monthly — used only to
   * compute the 3-month prepay savings. Undefined for one-time plans. */
  monthlyUSD?: number;
  items: string[];
  note: string;
  cta: string;
  /** Small label pill shown on the card, e.g. "MOST POPULAR" or
   * "ONE-TIME PURCHASE". Purely informational badges (not `popular`) render
   * in a neutral outline style instead of the solid recommended style. */
  badge?: string;
  popular?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: "program-only",
    formLabel: "Program Only (US$60 one-time)",
    name: "Program Only",
    blurb: "A plan built just for you, with weekly check-ins.",
    amount: "$60",
    period: "USD, one-time",
    items: [
      "One custom 8-week training program",
      "Custom meal plan built around foods you enjoy",
      "Weekly check-ins with personal feedback",
      "WhatsApp access on weekends",
      "Branded PDF delivered within 48 hours",
    ],
    note: "This is a one-time purchase, not a subscription. After 8 weeks, you can purchase another program for US$60.",
    cta: "Choose Program Only",
    badge: "ONE-TIME PURCHASE",
  },
  {
    id: "lock-in-coaching",
    formLabel: "Lock In Coaching (US$150/month)",
    name: "Lock In Coaching",
    blurb: "Full coaching plus live training with me 3 times a week.",
    amount: "$150",
    period: "USD / month",
    monthlyUSD: 150,
    items: [
      "Everything in Program Only",
      "3 live 1-on-1 training sessions a week on WhatsApp video",
      "Form-check video reviews",
      "WhatsApp access 3 days a week",
      "New program phase every 8 weeks",
    ],
    note: "3-month minimum.",
    cta: "Choose Lock In Coaching",
    badge: "MOST POPULAR",
    popular: true,
  },
  {
    id: "vip-online-training",
    formLabel: "VIP Online Training (US$200/month)",
    name: "VIP Online Training",
    blurb: "Maximum training: 4 live sessions a week.",
    amount: "$200",
    period: "USD / month",
    monthlyUSD: 200,
    items: [
      "Everything in Lock In Coaching",
      "4 live 1-on-1 training sessions a week on WhatsApp video",
      "WhatsApp access every day",
      "Program and meal plan adjusted whenever you need",
    ],
    note: "3-month minimum.",
    cta: "Apply for VIP",
  },
];

export const CHALLENGE_PLAN_LABEL = `Lock In Challenge (US$${CHALLENGE.priceUSD})`;

/** All options for the signup form's plan <select>, in display order. */
export const FORM_PLAN_OPTIONS = [
  ...PLANS.map((p) => p.formLabel),
  CHALLENGE_PLAN_LABEL,
  "Not sure yet, help me choose",
];

export interface ComparisonRow {
  label: string;
  values: [string, string, string];
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  { label: "Price", values: ["US$60 one-time", "US$150 / month", "US$200 / month"] },
  {
    label: "Custom training program",
    values: ["One 8-week program", "Yes, new phase every 8 weeks", "Yes, adjusted whenever you need"],
  },
  {
    label: "Custom meal plan",
    values: ["Yes", "Yes", "Yes, adjusted whenever you need"],
  },
  { label: "Weekly check-ins", values: ["Yes", "Yes", "Yes"] },
  { label: "Form-check reviews", values: ["No", "Yes", "Yes"] },
  { label: "WhatsApp availability", values: ["Weekends only", "3 days a week", "Every day"] },
  {
    label: "Live sessions",
    values: ["No", "3 sessions a week", "4 sessions a week"],
  },
  { label: "Commitment period", values: ["None", "3 months", "3 months"] },
];
