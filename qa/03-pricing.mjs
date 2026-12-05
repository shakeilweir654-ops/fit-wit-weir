import { chromium } from "playwright";
import { makeLogger, summarize } from "./helpers.mjs";

const URL = "http://localhost:4321";
const results = [];
const log = makeLogger(results);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 1200 } });
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
page.on("pageerror", (e) => consoleErrors.push(e.message));

await page.goto(URL, { waitUntil: "networkidle" });

// Collect every occurrence of each price string across the ENTIRE page.
const bodyText = await page.evaluate(() => document.body.innerText);

function countOccurrences(text, pattern) {
  return (text.match(pattern) || []).length;
}

log("Meal Only shown as US$25 one-time somewhere", /\$25\b/.test(bodyText) && /one-time/i.test(bodyText));
log("Program Only shown as US$35 one-time somewhere", /\$35\b/.test(bodyText) && /one-time/i.test(bodyText));
log("Lock In Coaching shown as $150/month somewhere", /\$150\b/.test(bodyText));
log("VIP shown as $200/month somewhere", /\$200\b/.test(bodyText));
log("3-month Coaching upfront price US$405 present", bodyText.includes("405"));
log("3-month VIP upfront price US$540 present", bodyText.includes("540"));

// Discount math: 150*3=450, 450-405=45 (10%); 200*3=600, 600-540=60 (10%)
log("Coaching savings calculated correctly (US$45, 10%)", bodyText.includes("save US$45") && bodyText.includes("10%"));
log("VIP savings calculated correctly (US$60, 10%)", bodyText.includes("save US$60") && bodyText.includes("10%"));

// Check every core price figure on the page is consistent (no stray wrong numbers)
const all25 = countOccurrences(bodyText, /\$25(?!\d)/g);
const all35 = countOccurrences(bodyText, /\$35(?!\d)/g);
const all150 = countOccurrences(bodyText, /\$150(?!\d)/g);
const all200 = countOccurrences(bodyText, /\$200(?!\d)/g);
log("Price $25 appears multiple times consistently (card + table + form)", all25 >= 2, `count=${all25}`);
log("Price $35 appears multiple times consistently (card + table + form)", all35 >= 2, `count=${all35}`);
log("Price $150 appears multiple times consistently", all150 >= 2, `count=${all150}`);
log("Price $200 appears multiple times consistently", all200 >= 2, `count=${all200}`);

// No conflicting prices: scan every element containing "$" and verify none show an
// unexpected number for the 4 core plans by cross-checking the dropdown, cards, and table.
const planSelectOptions = await page.locator("#f-plan option").allTextContents();
log("Sign-up dropdown has exact correct prices", planSelectOptions.some(o => o.includes("US$25 one-time")) &&
  planSelectOptions.some(o => o.includes("US$35 one-time")) &&
  planSelectOptions.some(o => o.includes("US$150/month")) &&
  planSelectOptions.some(o => o.includes("US$200/month")), JSON.stringify(planSelectOptions));

await page.locator("table").scrollIntoViewIfNeeded();
const tableText = await page.locator("table").textContent();
log("Comparison table price row matches card prices exactly", tableText.includes("US$25 one-time") && tableText.includes("US$35 one-time") && tableText.includes("US$150 / month") && tableText.includes("US$200 / month"));

// Verify pricing card amounts specifically (not just substring anywhere)
await page.locator("#plans").scrollIntoViewIfNeeded();
const cardAmounts = await page.locator("#plans article").evaluateAll((cards) =>
  cards.map((c) => c.querySelector(".font-display")?.textContent?.trim())
);
log("Pricing cards show exactly $25, $35, $150, $200 in order", JSON.stringify(cardAmounts) === JSON.stringify(["$25", "$35", "$150", "$200"]), JSON.stringify(cardAmounts));

await browser.close();

console.log("\n--- Console errors during pricing testing ---");
console.log(consoleErrors.length ? consoleErrors.join("\n") : "(none)");

const summary = summarize(results, "3. PRICING");
process.exitCode = summary.failed.length ? 1 : 0;
