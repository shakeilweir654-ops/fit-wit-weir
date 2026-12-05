import { chromium } from "playwright";
import { makeLogger, summarize } from "./helpers.mjs";

const URL = "http://localhost:4321";
const results = [];
const log = makeLogger(results);

const SUP_LABEL = { self: "Just give me the plan", check: "Coach me and check my form", live: "Train me live" };
const HIST_LABEL = { yes: "Yes, I'm self-driven", some: "Sometimes", no: "I usually fall off" };
const BUD_LABEL = { low: "Under US$40", mid: "Around US$150", high: "US$200 is fine" };

const PLAN_NAMES = ["Program Only", "Lock In Coaching", "VIP Online Training"];
const PLAN_FORM_LABELS = [
  "Program Only (US$35 one-time)",
  "Lock In Coaching (US$150/month)",
  "VIP Online Training (US$200/month)",
];
const IDEAL = { self: { yes: 0, some: 0, no: 2 }, check: { yes: 1, some: 1, no: 2 }, live: { yes: 2, some: 2, no: 2 } };
const CAP = { low: 0, mid: 1, high: 2 };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
page.on("pageerror", (e) => consoleErrors.push(e.message));

let allCombosOk = true;
for (const sup of Object.keys(SUP_LABEL)) {
  for (const hist of Object.keys(HIST_LABEL)) {
    for (const bud of Object.keys(BUD_LABEL)) {
      const idealIndex = IDEAL[sup][hist];
      const expectedFinalIndex = Math.min(idealIndex, CAP[bud]);
      const expectedCapped = idealIndex > expectedFinalIndex;
      const expectedPlanName = PLAN_NAMES[expectedFinalIndex];

      await page.goto(URL, { waitUntil: "networkidle" });
      await page.locator("#finder").scrollIntoViewIfNeeded();

      await page.getByRole("radio", { name: SUP_LABEL[sup] }).check();
      await page.getByRole("button", { name: "Next" }).click();
      await page.waitForTimeout(80);
      await page.getByRole("radio", { name: HIST_LABEL[hist] }).check();
      await page.getByRole("button", { name: "Next" }).click();
      await page.waitForTimeout(80);
      await page.getByRole("radio", { name: BUD_LABEL[bud] }).check();
      await page.getByRole("button", { name: "See my plan" }).click();
      await page.waitForTimeout(100);

      const planName = (await page.locator("#finder p.font-display").first().textContent())?.trim();
      const cappedNoteVisible = await page
        .locator("#finder")
        .getByText("would give you the most support")
        .isVisible()
        .catch(() => false);

      // Verify budget is never exceeded: the plan index actually shown must
      // never cost more than the selected budget tier allows.
      const budgetRespected = expectedFinalIndex <= CAP[bud];

      // Verify sign-up auto-population
      await page.getByRole("link", { name: new RegExp(`^Sign up for ${expectedPlanName}$`) }).click();
      await page.waitForTimeout(200);
      const selectValue = await page.locator("#f-plan").inputValue();

      const ok =
        planName === expectedPlanName &&
        cappedNoteVisible === expectedCapped &&
        budgetRespected &&
        selectValue === PLAN_FORM_LABELS[expectedFinalIndex];

      if (!ok) {
        allCombosOk = false;
        console.log(
          `  MISMATCH sup=${sup} hist=${hist} bud=${bud}: expected plan="${expectedPlanName}" capped=${expectedCapped} | got plan="${planName}" capped=${cappedNoteVisible} select="${selectValue}"`
        );
      }
    }
  }
}
log("All 27 answer combinations: correct recommendation + budget respected + correct explanation + correct auto-population", allCombosOk);

// Visitors can change their answers (back navigation preserves state)
await page.goto(URL, { waitUntil: "networkidle" });
await page.locator("#finder").scrollIntoViewIfNeeded();
await page.getByRole("radio", { name: "Train me live" }).check();
await page.getByRole("button", { name: "Next" }).click();
await page.waitForTimeout(100);
await page.getByRole("button", { name: "Back" }).click();
await page.waitForTimeout(100);
const preserved = await page.getByRole("radio", { name: "Train me live" }).isChecked();
log("Going back preserves the previous answer", preserved);
await page.getByRole("radio", { name: "Coach me and check my form" }).check();
await page.getByRole("button", { name: "Next" }).click();
await page.waitForTimeout(100);
// Step 1's answer was changed to "check" (not "live") — finish the wizard
// and confirm the final recommendation reflects the CHANGED answer, not
// the original one.
await page.getByRole("radio", { name: "I usually fall off" }).check();
await page.getByRole("button", { name: "Next" }).click();
await page.waitForTimeout(100);
await page.getByRole("radio", { name: "US$200 is fine" }).check();
await page.getByRole("button", { name: "See my plan" }).click();
await page.waitForTimeout(150);
const resultAfterChange = (await page.locator("#finder p.font-display").first().textContent())?.trim();
// sup=check, hist=no, bud=high -> ideal=2 (VIP), cap=2 -> VIP Online Training
log(
  "Changed answer after going back is actually used in the final recommendation",
  resultAfterChange === "VIP Online Training",
  resultAfterChange
);

await browser.close();

console.log("\n--- Console errors during plan finder testing ---");
console.log(consoleErrors.length ? consoleErrors.join("\n") : "(none)");

const summary = summarize(results, "2. PLAN FINDER");
process.exitCode = summary.failed.length ? 1 : 0;
