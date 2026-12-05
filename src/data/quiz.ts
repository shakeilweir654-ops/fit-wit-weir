import type { PlanId } from "./plans";

export type SupportLevel = "self" | "check" | "live";
export type History = "yes" | "some" | "no";
export type Budget = "low" | "mid" | "high";

export interface QuizAnswers {
  sup: SupportLevel | null;
  hist: History | null;
  bud: Budget | null;
}

export const QUIZ_QUESTIONS = [
  {
    name: "sup" as const,
    legend: "How much support do you want?",
    options: [
      { value: "self" as SupportLevel, label: "Just give me the plan" },
      { value: "check" as SupportLevel, label: "Coach me and check my form" },
      { value: "live" as SupportLevel, label: "Train me live" },
    ],
  },
  {
    name: "hist" as const,
    legend: "Have you stuck with a plan on your own before?",
    options: [
      { value: "yes" as History, label: "Yes, I'm self-driven" },
      { value: "some" as History, label: "Sometimes" },
      { value: "no" as History, label: "I usually fall off" },
    ],
  },
  {
    name: "bud" as const,
    legend: "What's your budget per month?",
    options: [
      { value: "low" as Budget, label: "Under US$40" },
      { value: "mid" as Budget, label: "Around US$150" },
      { value: "high" as Budget, label: "US$200 is fine" },
    ],
  },
];

/**
 * The quiz only ever recommends one of the three training tiers — Meal Only
 * is a standalone add-on, not a level of training support, so it's never a
 * quiz outcome and doesn't appear in this ladder. Position in this array
 * (0/1/2) is what IDEAL_PLAN_BY_NEED, BUDGET_CAP, WHY_BY_INDEX and
 * WHY_WHEN_CAPPED_BY_INDEX below are indexed by — deliberately independent
 * of PLANS' own array order in plans.ts, so reordering or adding plans
 * there (e.g. Meal Only) can never silently shift what this quiz recommends.
 */
const TRAINING_LADDER: PlanId[] = ["program-only", "lock-in-coaching", "vip-online-training"];

/**
 * The plan that best matches how much support someone wants, purely on
 * support level + track record — budget not yet considered. Index is a
 * position in TRAINING_LADDER (0 = Program Only, 1 = Lock In Coaching,
 * 2 = VIP).
 *
 * Reasoning baked in here:
 * - "Just give me the plan" + a history of sticking to plans alone stays at
 *   Program Only — more coaching would be support they don't need.
 * - Any support level, combined with "I usually fall off", needs real
 *   accountability — floor rises to at least Lock In Coaching.
 * - "Coach me and check my form" wants form correction, which Program Only
 *   doesn't include — floor is Lock In Coaching.
 * - "Train me live" wants live sessions as the default experience, which
 *   only Lock In Coaching and VIP offer — floor is Lock In Coaching, rising
 *   to VIP (4 live sessions/week) given any sign more support helps.
 */
const IDEAL_PLAN_BY_NEED: Record<SupportLevel, Record<History, number>> = {
  self: { yes: 0, some: 0, no: 2 },
  check: { yes: 1, some: 1, no: 2 },
  live: { yes: 2, some: 2, no: 2 },
};

/** The most expensive TRAINING_LADDER position each budget tier can afford. */
const BUDGET_CAP: Record<Budget, number> = { low: 0, mid: 1, high: 2 };

export interface Recommendation {
  /** The recommended plan — always within the visitor's stated budget. */
  planId: PlanId;
  /** The plan their support/history answers alone would ideally call for,
   * before budget is applied. Equal to planId unless budget capped it. */
  idealPlanId: PlanId;
  /** Position in TRAINING_LADDER for planId — used to look up WHY_BY_INDEX /
   * WHY_WHEN_CAPPED_BY_INDEX without re-deriving it at the call site. */
  ladderIndex: number;
  idealLadderIndex: number;
  /** True when their budget capped the recommendation below what their
   * support/history answers would otherwise call for. */
  cappedByBudget: boolean;
}

export function getRecommendation(answers: QuizAnswers): Recommendation | null {
  const { sup, hist, bud } = answers;
  if (!sup || !hist || !bud) return null;

  const idealLadderIndex = IDEAL_PLAN_BY_NEED[sup][hist];
  const cap = BUDGET_CAP[bud];
  // The budget never gets overridden: the visitor's stated budget is always
  // the ceiling, so a plan more expensive than they said they'd pay is never
  // the headline recommendation.
  const ladderIndex = Math.min(idealLadderIndex, cap);

  return {
    planId: TRAINING_LADDER[ladderIndex],
    idealPlanId: TRAINING_LADDER[idealLadderIndex],
    ladderIndex,
    idealLadderIndex,
    cappedByBudget: idealLadderIndex > ladderIndex,
  };
}

/** Used when this plan is the genuine best fit for the visitor's stated
 * support/history needs (not just what their budget could stretch to).
 * Indexed by TRAINING_LADDER position. */
export const WHY_BY_INDEX = [
  "You know how to stay on track. A custom plan plus weekly check-ins will keep you moving.",
  "Live sessions with me 3 times a week, plus weekly check-ins, keep you accountable when motivation dips.",
  "Training live with me 4 times a week means you never skip and never guess.",
];

/** Used instead of WHY_BY_INDEX when the budget capped the recommendation
 * below what the visitor's support/history answers would ideally call for —
 * the reasoning should lead with the budget fit, not claim a level of
 * self-direction they didn't say they had. Only indices 0 and 1 are
 * reachable here: a capped recommendation is, by construction, exactly at
 * the visitor's budget ceiling, and index 2 is already the top of the range.
 * Indexed by TRAINING_LADDER position. */
export const WHY_WHEN_CAPPED_BY_INDEX = [
  "This keeps you within your budget while still giving you a complete custom program to follow.",
  "This keeps you within your budget while adding live coaching sessions and weekly accountability.",
];
