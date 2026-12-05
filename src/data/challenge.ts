export const CHALLENGE = {
  name: "The Lock In Challenge",
  durationWeeks: 8,
  priceUSD: 97,
  includes: [
    "Eight weeks of training",
    "Nutrition guidance",
    "Weekly targets",
    "Private WhatsApp accountability group",
    "Leaderboard",
    "Community support",
    "Consistency and accountability",
  ],
};

/**
 * Set this to a confirmed start date (e.g. "2027-03-01") once one exists.
 * Leave it `null` rather than guessing or reusing an old date — the section
 * falls back to a generic "opening soon" message so the page never shows a
 * start date that hasn't actually been decided.
 */
export const CHALLENGE_START_DATE: string | null = null;

export function getChallengeStartDateLabel(): string {
  if (!CHALLENGE_START_DATE) return "Next challenge intake opening soon.";

  const date = new Date(`${CHALLENGE_START_DATE}T00:00:00`);
  const formatted = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  return `Next challenge starts ${formatted}.`;
}
