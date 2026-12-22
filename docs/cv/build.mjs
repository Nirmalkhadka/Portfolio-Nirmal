// Renders docs/cv/cv.html to public/cv/Nirmal_Khadka_CV.pdf (one US Letter page).
// Usage: node docs/cv/build.mjs
import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = pathToFileURL(path.join(here, "cv.html")).href;
const out = path.join(here, "../../public/cv/Nirmal_Khadka_CV.pdf");

const browser = await chromium.launch();
// Viewport = printable width of a Letter page with 0.55in side margins.
const page = await browser.newPage({ viewport: { width: Math.round((8.5 - 1.1) * 96), height: 1000 } });
await page.goto(src, { waitUntil: "load" });
await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true, tagged: true });

// Fail loudly if the content spilled onto a second page.
await page.emulateMedia({ media: "print" });
const tooTall = await page.evaluate(() => document.body.scrollHeight > (11 - 0.36 - 0.32) * 96);
await browser.close();
if (tooTall) {
  console.error("CV no longer fits on one page; tighten cv.html.");
  process.exit(1);
}
console.log("Wrote", path.relative(process.cwd(), out));
