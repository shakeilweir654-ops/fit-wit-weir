import { chromium } from "playwright";
import { makeLogger, summarize } from "./helpers.mjs";

const URL = "http://localhost:4321";
const results = [];
const log = makeLogger(results);
const SHOT_DIR =
  "C:/Users/shake/AppData/Local/Temp/claude/C--Users-shake/fc91d903-0561-407e-b084-cc1d08da3bdd/scratchpad/qa-responsive";

const BREAKPOINTS = [
  { name: "iPhone SE", width: 375, height: 667, touch: true },
  { name: "iPhone 14", width: 390, height: 844, touch: true },
  { name: "iPhone 14 Pro Max", width: 430, height: 932, touch: true },
  { name: "Android small (Galaxy S8)", width: 360, height: 740, touch: true },
  { name: "Android large (Pixel 7)", width: 412, height: 915, touch: true },
  { name: "Tablet portrait (iPad)", width: 768, height: 1024, touch: true },
  { name: "Tablet landscape (iPad)", width: 1024, height: 768, touch: true },
  { name: "Laptop", width: 1366, height: 768, touch: false },
  { name: "Desktop", width: 1920, height: 1080, touch: false },
];

const browser = await chromium.launch();
const consoleErrors = [];

for (const bp of BREAKPOINTS) {
  const page = await browser.newPage({ viewport: { width: bp.width, height: bp.height } });
  page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(`[${bp.name}] ${m.text()}`); });
  page.on("pageerror", (e) => consoleErrors.push(`[${bp.name} pageerror] ${e.message}`));

  await page.goto(URL, { waitUntil: "networkidle" });

  // 1. No horizontal overflow anywhere on the full page.
  const overflowCheck = await page.evaluate(() => {
    const docWidth = document.documentElement.scrollWidth;
    const clientWidth = document.documentElement.clientWidth;
    const offenders = [];
    if (docWidth > clientWidth) {
      document.querySelectorAll("body *").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.right > clientWidth + 1 && r.width > 0) {
          offenders.push({ tag: el.tagName, cls: (el.className || "").toString().slice(0, 60), right: Math.round(r.right) });
        }
      });
    }
    return { hasOverflow: docWidth > clientWidth, docWidth, clientWidth, offenders: offenders.slice(0, 3) };
  });
  log(`[${bp.name}] No horizontal overflow`, !overflowCheck.hasOverflow, JSON.stringify(overflowCheck.offenders));

  // 2. Every ACTUALLY visible element has positive dimensions (broken-layout
  // heuristic). `offsetParent !== null` correctly reflects real visibility
  // (unlike checking the element's own computed display/visibility, which
  // doesn't account for an ancestor being display:none — e.g. the mobile
  // nav's contents before the hamburger menu is opened).
  const zeroSizeVisible = await page.evaluate(() => {
    const candidates = [...document.querySelectorAll("img, button, a.btn, h1, h2")];
    return candidates.filter((el) => {
      const r = el.getBoundingClientRect();
      return el.offsetParent !== null && (r.width === 0 || r.height === 0) && el.textContent?.trim();
    }).map((el) => el.tagName + ":" + (el.textContent || "").slice(0, 30));
  });
  log(`[${bp.name}] No unexpectedly zero-size content elements`, zeroSizeVisible.length === 0, JSON.stringify(zeroSizeVisible));

  // 3. Tap targets: all visible buttons/primary links >= 44px tall on touch devices.
  if (bp.touch) {
    const smallTargets = await page.evaluate(() => {
      const els = [...document.querySelectorAll(".btn, button, a.btn")];
      return els
        .filter((el) => el.offsetParent !== null)
        .map((el) => ({ h: el.getBoundingClientRect().height, text: (el.textContent || "").trim().slice(0, 30) }))
        .filter((e) => e.h > 0 && e.h < 44);
    });
    log(`[${bp.name}] All visible tap targets >= 44px`, smallTargets.length === 0, JSON.stringify(smallTargets));
  }

  // 4. Images maintain correct aspect ratio (no squish/stretch distortion).
  const badAspect = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll("img")];
    return imgs
      .filter((img) => img.naturalWidth > 0 && img.offsetParent !== null)
      .map((img) => {
        const rendered = img.getBoundingClientRect();
        const naturalRatio = img.naturalWidth / img.naturalHeight;
        const renderedRatio = rendered.width / rendered.height;
        const objectFit = getComputedStyle(img).objectFit;
        // object-fit:cover/contain images are allowed to have a different
        // box ratio than their source image by design; only flag plain
        // images (no object-fit) whose box ratio is clearly distorted.
        if (objectFit === "cover" || objectFit === "contain") return null;
        const diff = Math.abs(naturalRatio - renderedRatio) / naturalRatio;
        return diff > 0.15 ? { src: img.src.split("/").pop(), naturalRatio, renderedRatio, diff } : null;
      })
      .filter(Boolean);
  });
  log(`[${bp.name}] Images maintain correct proportions`, badAspect.length === 0, JSON.stringify(badAspect));

  // Screenshot for manual visual review
  await page.screenshot({ path: `${SHOT_DIR}/${bp.name.replace(/[^a-z0-9]/gi, "-")}-top.png` });
  await page.locator("#plans").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOT_DIR}/${bp.name.replace(/[^a-z0-9]/gi, "-")}-pricing.png` });

  await page.close();
}

await browser.close();

console.log("\n--- Console errors during responsive testing ---");
console.log(consoleErrors.length ? consoleErrors.join("\n") : "(none)");

const summary = summarize(results, "5. RESPONSIVE");
process.exitCode = summary.failed.length ? 1 : 0;
