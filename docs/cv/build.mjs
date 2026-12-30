// Renders docs/cv/cv.html to public/cv/Nirmal_Khadka_CV.pdf (one US Letter page).
// Usage: node docs/cv/build.mjs
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const here = path.dirname(fileURLToPath(import.meta.url));
const html = readFileSync(path.join(here, "cv.html"));
const out = path.join(here, "../../public/cv/Nirmal_Khadka_CV.pdf");
const server = createServer((req, res) => {
  if (req.url === "/cv.html") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
  } else if (req.url === "/nirmal.webp") {
    res.writeHead(200, { "content-type": "image/webp" });
    res.end(readFileSync(path.join(here, "../../public/nirmal.webp")));
  } else {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(4173, "127.0.0.1", resolve));

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
// Viewport = printable width of a Letter page with 0.55in side margins.
const page = await browser.newPage({ viewport: { width: Math.round((8.5 - 1.1) * 96), height: 1000 } });
await page.goto("http://127.0.0.1:4173/cv.html", { waitUntil: "load" });
await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true, tagged: true });

// Fail loudly if the content spilled onto a second page.
await page.emulateMedia({ media: "print" });
const tooTall = await page.evaluate(() => document.body.scrollHeight > (11 - 0.36 - 0.32) * 96);
await browser.close();
server.close();
if (tooTall) {
  console.error("CV no longer fits on one page; tighten cv.html.");
  process.exit(1);
}
console.log("Wrote", path.relative(process.cwd(), out));
