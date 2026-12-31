// The two pictures a chat app shows for an invite's link, from invite-preview.html and the words on
// the pages themselves. Chat apps keep a picture by its address, so give these new names in build.py
// when they change. Needs Playwright (NODE_PATH).
//   node templates/invite-preview.mjs
import { readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const { chromium } = createRequire(import.meta.url)(process.env.NODE_PATH + "/playwright");
const site = fileURLToPath(new URL("..", import.meta.url));
const browser = await chromium.launch();
for (const folder of ["i", "i/two"]) {
  const html = readFileSync(join(site, folder, "index.html"), "utf8"), of = (id) => html.match(new RegExp(`id="${id}"[^>]*>(.*?)</(?:h1|p|a)>`, "s"))[1];
  const name = html.match(/og:image" content="[^"]*\/invite\/([\w-]+)\.jpg/)[1], out = join(site, "assets/invite", name + ".jpg");
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto("file://" + encodeURI(join(site, "templates/invite-preview.html")));
  await page.evaluate(([ask, line, button]) => { document.getElementById("ask").innerHTML = ask.replace("/assets", "../assets"); document.getElementById("line").innerHTML = line; document.getElementById("in").innerHTML = button; }, [of("ask"), of("line"), of("in")]);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth)); await page.evaluate(() => document.fonts.ready);
  // Under 300 KB, or WhatsApp may leave it out.
  for (let quality = 92; quality > 50; quality -= 6) { await page.screenshot({ path: out, type: "jpeg", quality }); if (statSync(out).size < 290_000) break; }
  console.log(name, Math.round(statSync(out).size / 1024), "KB");
}
await browser.close();
