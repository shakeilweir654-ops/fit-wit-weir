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

async function reset() {
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.locator("#start").scrollIntoViewIfNeeded();
}

// --- Empty submission ---
await reset();
await page.getByRole("button", { name: "Review and send on WhatsApp" }).click();
await page.waitForTimeout(150);
let err = await page.locator('[role="alert"]').textContent();
log("Empty submission shows validation error", err.includes("your name") && err.includes("your WhatsApp number") && err.includes("your country") && err.includes("a plan"), err);
log("Empty submission does not show message preview", (await page.locator("pre").count()) === 0);

// --- Missing individual required fields ---
await reset();
await page.fill("#f-name", "Solo Name");
await page.getByRole("button", { name: "Review and send on WhatsApp" }).click();
await page.waitForTimeout(150);
err = await page.locator('[role="alert"]').textContent();
log("Missing WhatsApp/country/plan (name only filled) flags exactly those 3", err.includes("WhatsApp") && err.includes("country") && err.includes("a plan") && !err.includes("your name"), err);

// --- Valid submission ---
await reset();
await page.fill("#f-name", "Valid Person");
await page.fill("#f-wa", "+1 876 555 1234");
await page.fill("#f-country", "Jamaica");
await page.selectOption("#f-plan", { label: "Lock In Coaching (US$150/month)" });
await page.getByRole("button", { name: "Review and send on WhatsApp" }).click();
await page.waitForTimeout(150);
log("Valid submission (no email) succeeds", (await page.locator("pre").count()) === 1);
let msg = await page.locator("pre").textContent();
log("Valid submission message shows 'Email: -' when blank", msg.includes("Email: -"));

// --- Optional email ---
await page.getByRole("button", { name: "Edit my details" }).click();
await page.fill("#f-email", "person@example.com");
await page.getByRole("button", { name: "Review and send on WhatsApp" }).click();
await page.waitForTimeout(150);
msg = await page.locator("pre").textContent();
log("Optional email, when filled, appears correctly in message", msg.includes("Email: person@example.com"));

// --- All 6 package selections ---
const planOptions = [
  "Meal Only (US$25 one-time)",
  "Program Only (US$35 one-time)",
  "Lock In Coaching (US$150/month)",
  "VIP Online Training (US$200/month)",
  "Lock In Challenge (US$97)",
  "Not sure yet, help me choose",
];
for (const plan of planOptions) {
  await reset();
  await page.fill("#f-name", "Plan Tester");
  await page.fill("#f-wa", "+1 555 000 1111");
  await page.fill("#f-country", "USA");
  await page.selectOption("#f-plan", { label: plan });
  await page.getByRole("button", { name: "Review and send on WhatsApp" }).click();
  await page.waitForTimeout(150);
  const text = await page.locator("pre").textContent();
  log(`Package "${plan}" submits and appears correctly in message`, text.includes(`Plan: ${plan}`));
}

// --- Long additional notes ---
await reset();
await page.fill("#f-name", "Long Notes Tester");
await page.fill("#f-wa", "+1 555 222 3333");
await page.fill("#f-country", "Canada");
await page.selectOption("#f-plan", { label: "Program Only (US$35 one-time)" });
const longNote = "A".repeat(1000) + " end-of-note-marker";
await page.fill("#f-msg", longNote);
await page.getByRole("button", { name: "Review and send on WhatsApp" }).click();
await page.waitForTimeout(150);
msg = await page.locator("pre").textContent();
log("Long additional notes (1000+ chars) are preserved in full", msg.includes("end-of-note-marker") && msg.includes("A".repeat(1000)));
const waHrefLong = await page.getByRole("link", { name: "Open WhatsApp and send" }).getAttribute("href");
const decodedLong = decodeURIComponent(waHrefLong.split("?text=")[1] ?? "");
log("Long message still produces a valid (non-truncated) WhatsApp URL", decodedLong.includes("end-of-note-marker") && decodedLong.includes("A".repeat(1000)));

// --- Special characters ---
await reset();
await page.fill("#f-name", "O'Brien & Søn <Test> \"Quoted\" 日本語 emoji 🎉");
await page.fill("#f-wa", "+1 (555) 123-4567");
await page.fill("#f-country", "Côte d'Ivoire");
await page.selectOption("#f-plan", { label: "Program Only (US$35 one-time)" });
await page.fill("#f-msg", "Line one\nLine two with \"quotes\" and & ampersand and <tags> and 100% & $signs");
await page.getByRole("button", { name: "Review and send on WhatsApp" }).click();
await page.waitForTimeout(150);
msg = await page.locator("pre").textContent();
log("Special characters (unicode, emoji, quotes, HTML-like) preserved exactly in preview", msg.includes("O'Brien & Søn <Test> \"Quoted\" 日本語 emoji 🎉") && msg.includes("Côte d'Ivoire"));
const waHrefSpecial = await page.getByRole("link", { name: "Open WhatsApp and send" }).getAttribute("href");
let decodedOk = false;
try {
  const decoded = decodeURIComponent(waHrefSpecial.split("?text=")[1]);
  decodedOk = decoded.includes("O'Brien & Søn <Test> \"Quoted\" 日本語 emoji 🎉") && decoded.includes("Côte d'Ivoire");
} catch {
  decodedOk = false;
}
log("WhatsApp URL correctly encodes special/unicode characters (round-trips exactly)", decodedOk);

// --- Copy-message functionality ---
await context_grantClipboard(page);
await page.getByRole("button", { name: "Copy message" }).click();
await page.waitForTimeout(150);
const copyLabel = await page.getByRole("button", { name: /Copied|Copy message|Select the text/ }).textContent();
log("Copy message button provides feedback after click", copyLabel === "Copied" || copyLabel.includes("Select the text"), copyLabel);
if (copyLabel === "Copied") {
  const clipboardContent = await page.evaluate(() => navigator.clipboard.readText());
  // Windows normalizes \n to \r\n at the OS clipboard layer — invisible when
  // pasted anywhere, so normalize before comparing rather than treat it as
  // a content mismatch.
  const normalize = (s) => s.replace(/\r\n/g, "\n");
  log("Clipboard contains the exact message (line-ending-normalized)", normalize(clipboardContent) === normalize(msg), clipboardContent.slice(0, 50));
}

async function context_grantClipboard(p) {
  try {
    await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  } catch {
    /* some browsers/contexts don't support this; copy test will fall back gracefully */
  }
}

// --- Mobile submission ---
const mpage = await browser.newPage({ viewport: { width: 390, height: 844 } });
mpage.on("pageerror", (e) => consoleErrors.push(`[mobile] ${e.message}`));
await mpage.goto(URL, { waitUntil: "networkidle" });
await mpage.locator("#start").scrollIntoViewIfNeeded();
await mpage.fill("#f-name", "Mobile Submitter");
await mpage.fill("#f-wa", "+1 876 999 8888");
await mpage.fill("#f-country", "Jamaica");
await mpage.selectOption("#f-plan", { label: "VIP Online Training (US$200/month)" });
await mpage.getByRole("button", { name: "Review and send on WhatsApp" }).click();
await mpage.waitForTimeout(150);
log("Mobile submission succeeds", (await mpage.locator("pre").count()) === 1);
const mobileOverflow = await mpage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
log("No horizontal overflow during mobile submission", !mobileOverflow);
await mpage.close();

await browser.close();

console.log("\n--- Console errors during registration testing ---");
console.log(consoleErrors.length ? consoleErrors.join("\n") : "(none)");

const summary = summarize(results, "4. REGISTRATION");
process.exitCode = summary.failed.length ? 1 : 0;
