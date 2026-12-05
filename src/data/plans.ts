import { CHALLENGE } from "./challenge";

export type PlanId = "meal-only" | "program-only" | "lock-in-coaching" | "vip-online-training";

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
    id: "meal-only",
    formLabel: "Meal Only (US$25 one-time)",
    name: "Meal Only",
    blurb: "Just the custom meal plan, built around food you enjoy.",
    amount: "$25",
    period: "USD, one-time",
    items: [
      "Custom meal plan built around foods you enjoy",
      "Branded PDF delivered within 48 hours",
    ],
    note: "This is a one-time purchase, not a subscription. No training program or check-ins are included — pair it with Program Only if you want both.",
    cta: "Choose Meal Only",
    badge: "ONE-TIME PURCHASE",
  },
  {
    id: "program-only",
    formLabel: "Program Only (US$35 one-time)",
    name: "Program Only",
    blurb: "A training plan built just for you, with weekly check-ins.",
    amount: "$35",
    period: "USD, one-time",
    items: [
      "One custom 8-week training program",
      "Weekly check-ins with personal feedback",
      "WhatsApp access on weekends",
      "Branded PDF delivered within 48 hours",
    ],
    note: "This is a one-time purchase, not a subscription. After 8 weeks, you can purchase another program for US$35. Doesn't include a meal plan — add Meal Only if you want one.",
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
      "Custom 8-week training program and meal plan, included together",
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
  /** One value per plan in PLANS, in the same order. */
  values: string[];
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  { label: "Price", values: ["US$25 one-time", "US$35 one-time", "US$150 / month", "US$200 / month"] },
  {
    label: "Custom training program",
    values: ["No", "One 8-week program", "Yes, new phase every 8 weeks", "Yes, adjusted whenever you need"],
  },
  {
    label: "Custom meal plan",
    values: ["Yes", "No — add Meal Only", "Yes", "Yes, adjusted whenever you need"],
  },
  { label: "Weekly check-ins", values: ["No", "Yes", "Yes", "Yes"] },
  { label: "Form-check reviews", values: ["No", "No", "Yes", "Yes"] },
  { label: "WhatsApp availability", values: ["No ongoing access", "Weekends only", "3 days a week", "Every day"] },
  {
    label: "Live sessions",
    values: ["No", "No", "3 sessions a week", "4 sessions a week"],
  },
  { label: "Commitment period", values: ["None", "None", "3 months", "3 months"] },
];
