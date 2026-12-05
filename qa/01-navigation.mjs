import { chromium } from "playwright";
import { makeLogger, summarize } from "./helpers.mjs";

const URL = "http://localhost:4321";
const results = [];
const log = makeLogger(results);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
page.on("pageerror", (e) => consoleErrors.push(e.message));

await page.goto(URL, { waitUntil: "networkidle" });

// Home (logo link)
await page.evaluate(() => window.scrollTo(0, 2000));
await page.getByLabel("Fit Wit Weir home").click();
await page.waitForTimeout(1200);
let y = await page.evaluate(() => window.scrollY);
log("Home (logo) scrolls to top", y < 50, `scrollY=${y}`);

const navTargets = [
  ["Find my plan", "finder"],
  ["Plans", "plans"],
  ["How it works", "how"],
  ["Challenge", "challenge"],
  ["FAQ", "faq"],
];

for (const [label, id] of navTargets) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("header").getByRole("link", { name: label, exact: true }).click();
  await page.waitForTimeout(1500);
  const inView = await page.evaluate((sectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  }, id);
  log(`Nav "${label}" scrolls to #${id}`, inView);
}

// Get started
await page.evaluate(() => window.scrollTo(0, 0));
await page.locator("header").getByRole("link", { name: "Get started" }).click();
await page.waitForTimeout(1500);
let startInView = await page.evaluate(() => {
  const el = document.getElementById("start");
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
});
log('Nav "Get started" scrolls to #start', startInView);

// Mobile menu nav
const mpage = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mpage.goto(URL, { waitUntil: "networkidle" });
await mpage.getByRole("button", { name: "Open menu" }).click();
await mpage.waitForTimeout(500);
const menuOpen = await mpage.locator("#main-nav").isVisible();
log("Mobile menu opens", menuOpen);
await mpage.locator("#main-nav").getByRole("link", { name: "Challenge", exact: true }).click();
await mpage.waitForTimeout(1500);
const mobileNavWorked = await mpage.evaluate(() => {
  const el = document.getElementById("challenge");
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
});
log("Mobile nav link scrolls to correct section and closes menu", mobileNavWorked);
const menuClosedAfterNav = !(await mpage.locator("#main-nav").isVisible());
log("Mobile menu closes after selecting a link", menuClosedAfterNav);
await mpage.close();

// Footer links
await page.goto(URL, { waitUntil: "networkidle" });
await page.locator("footer").scrollIntoViewIfNeeded();
const footerLinks = [
  ["Plans", "plans"],
  ["Challenge", "challenge"],
  ["Sign up", "start"],
];
for (const [label, id] of footerLinks) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("footer").getByRole("link", { name: label, exact: true }).click();
  await page.waitForTimeout(1500);
  const inView = await page.evaluate((sectionId) => {
    const el = document.getElementById(sectionId);
    const r = el.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  }, id);
  log(`Footer link "${label}" scrolls to #${id}`, inView);
}

// Footer WhatsApp + Instagram
const footerWaHref = await page.locator("footer").getByRole("link", { name: /WhatsApp/ }).getAttribute("href");
log("Footer WhatsApp link correct", footerWaHref === "https://wa.me/18765129755", footerWaHref);
const footerWaAttrs = await page.locator("footer").getByRole("link", { name: /WhatsApp/ }).evaluate((el) => ({ target: el.target, rel: el.rel }));
log("Footer WhatsApp link opens safely in new tab", footerWaAttrs.target === "_blank" && footerWaAttrs.rel.includes("noopener"));

const footerIgHref = await page.locator("footer").getByRole("link", { name: "@fit._wit_.weir" }).getAttribute("href");
log("Footer Instagram link correct", footerIgHref === "https://instagram.com/fit._wit_.weir", footerIgHref);

// Floating WhatsApp button
const floatHref = await page.getByLabel("Message Fit Wit Weir on WhatsApp").getAttribute("href");
log("Floating WhatsApp button has correct number", floatHref.startsWith("https://wa.me/18765129755"), floatHref);
const floatVisible = await page.getByLabel("Message Fit Wit Weir on WhatsApp").isVisible();
log("Floating WhatsApp button is visible", floatVisible);

await browser.close();

console.log("\n--- Console errors during navigation testing ---");
console.log(consoleErrors.length ? consoleErrors.join("\n") : "(none)");

const summary = summarize(results, "1. NAVIGATION");
process.exitCode = summary.failed.length ? 1 : 0;
