import { chromium } from "playwright";
import { makeLogger, summarize } from "./helpers.mjs";

const URL = "http://localhost:4321";
const results = [];
const log = makeLogger(results);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
page.on("pageerror", (e) => consoleErrors.push(e.message));

await page.goto(URL, { waitUntil: "networkidle" });

// --- Keyboard navigation: Tab through the page, confirm nothing traps focus ---
const tabStops = [];
for (let i = 0; i < 25; i++) {
  await page.keyboard.press("Tab");
  const info = await page.evaluate(() => {
    const el = document.activeElement;
    return el ? { tag: el.tagName, text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30) } : null;
  });
  tabStops.push(info);
}
const stuckOnBody = tabStops.every((t) => t?.tag === "BODY");
log("Tab key moves focus through interactive elements (not stuck)", !stuckOnBody, JSON.stringify(tabStops.slice(0, 5)));
const uniqueStops = new Set(tabStops.map((t) => JSON.stringify(t)));
log("Tab sequence advances (not stuck in a focus loop immediately)", uniqueStops.size > 5, `unique stops: ${uniqueStops.size}`);

// --- Focus visibility: focused element has a visible outline ---
await page.locator("header").getByRole("link", { name: "Find my plan" }).focus();
const outlineStyle = await page.evaluate(() => {
  const el = document.activeElement;
  const cs = getComputedStyle(el, null);
  return { outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor };
});
log("Focused nav link has a visible focus outline", outlineStyle.outlineStyle !== "none" && outlineStyle.outlineWidth !== "0px", JSON.stringify(outlineStyle));

// --- Accessible labels: every input/select/textarea has an associated label ---
await page.locator("#start").scrollIntoViewIfNeeded();
const unlabeled = await page.evaluate(() => {
  const fields = [...document.querySelectorAll("input, select, textarea")];
  return fields
    .filter((f) => {
      const id = f.id;
      const hasExplicitLabel = id && document.querySelector(`label[for="${id}"]`);
      // Equally valid per HTML spec: <label>text<input/></label> — the
      // wrapping label associates implicitly, no id/for needed.
      const hasImplicitLabel = !!f.closest("label");
      const hasAriaLabel = f.getAttribute("aria-label") || f.getAttribute("aria-labelledby");
      return !hasExplicitLabel && !hasImplicitLabel && !hasAriaLabel;
    })
    .map((f) => f.tagName + "#" + f.id);
});
log("Every form field has an associated label", unlabeled.length === 0, JSON.stringify(unlabeled));

// Icon-only buttons have accessible names
const iconButtons = await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button, a")];
  return btns
    .filter((b) => !b.textContent?.trim())
    .map((b) => ({ tag: b.tagName, ariaLabel: b.getAttribute("aria-label"), hasTitle: !!b.title }));
});
const unnamedIconButtons = iconButtons.filter((b) => !b.ariaLabel && !b.hasTitle);
log("All icon-only buttons/links have an accessible name (aria-label)", unnamedIconButtons.length === 0, JSON.stringify(unnamedIconButtons));

// --- Image alt text ---
const imgsWithoutAlt = await page.evaluate(() =>
  [...document.querySelectorAll("img")].filter((img) => !img.alt || !img.alt.trim()).map((img) => img.src.split("/").pop())
);
log("Every image has non-empty alt text", imgsWithoutAlt.length === 0, JSON.stringify(imgsWithoutAlt));

// --- Color contrast (WCAG AA: 4.5:1 normal text, 3:1 large text) ---
function relLuminance([r, g, b]) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}
function contrastRatio(rgb1, rgb2) {
  const l1 = relLuminance(rgb1);
  const l2 = relLuminance(rgb2);
  const [lighter, darker] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}
function parseRgb(str) {
  const m = str.match(/\d+/g);
  return m ? m.slice(0, 3).map(Number) : [0, 0, 0];
}

const contrastSamples = await page.evaluate(() => {
  function findBg(el) {
    let node = el;
    while (node) {
      const bg = getComputedStyle(node).backgroundColor;
      if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") return bg;
      node = node.parentElement;
    }
    return "rgb(10, 15, 20)"; // page --color-bg fallback
  }
  const samples = [];
  const selectors = [
    ["body p.lead", "hero lead paragraph"],
    ["#plans h2", "pricing heading"],
    [".kick", "kicker label"],
    ["footer p", "footer copyright text"],
    ["#faq summary", "FAQ question"],
  ];
  for (const [sel, label] of selectors) {
    const el = document.querySelector(sel);
    if (!el) continue;
    const cs = getComputedStyle(el);
    samples.push({ label, color: cs.color, bg: findBg(el), fontSize: parseFloat(cs.fontSize), fontWeight: cs.fontWeight });
  }
  return samples;
});

for (const sample of contrastSamples) {
  const ratio = contrastRatio(parseRgb(sample.color), parseRgb(sample.bg));
  const isLarge = sample.fontSize >= 24 || (sample.fontSize >= 18.66 && parseInt(sample.fontWeight) >= 700);
  const threshold = isLarge ? 3 : 4.5;
  log(`Color contrast OK for "${sample.label}" (${ratio.toFixed(2)}:1, needs ${threshold}:1)`, ratio >= threshold, `color=${sample.color} bg=${sample.bg}`);
}

// --- Form errors: role=alert present and announced ---
await page.getByRole("button", { name: "Review and send on WhatsApp" }).click();
await page.waitForTimeout(150);
const alertRole = await page.locator('[role="alert"]').count();
log("Validation error uses role=alert for screen reader announcement", alertRole >= 1);
const alertText = await page.locator('[role="alert"]').textContent();
log("Error message is descriptive, not generic", alertText.length > 15 && !/^error$/i.test(alertText.trim()));

// --- Accordion accessibility (re-verify as part of full QA pass) ---
await page.locator("#faq").scrollIntoViewIfNeeded();
const firstDetails = page.locator("#faq details").first();
await firstDetails.locator("summary").focus();
await page.keyboard.press("Enter");
await page.waitForTimeout(150);
log("FAQ accordion opens via keyboard (Enter)", await firstDetails.evaluate((el) => el.open));
await page.keyboard.press("Enter");
await page.waitForTimeout(150);
log("FAQ accordion closes via keyboard (Enter)", !(await firstDetails.evaluate((el) => el.open)));

await browser.close();

console.log("\n--- Console errors during accessibility testing ---");
console.log(consoleErrors.length ? consoleErrors.join("\n") : "(none)");

const summary = summarize(results, "6. ACCESSIBILITY");
process.exitCode = summary.failed.length ? 1 : 0;
