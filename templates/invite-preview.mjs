// The two pictures and films a chat app shows for an invite's link, from invite-preview.html and the
// words on the pages themselves. Chat apps keep a picture by its address, so give these new names in
// build.py when they change. Needs Playwright (NODE_PATH) and ffmpeg.
//   node templates/invite-preview.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const { chromium } = createRequire(import.meta.url)(process.env.NODE_PATH + "/playwright");
const site = fileURLToPath(new URL("..", import.meta.url)), fps = 24, frames = 60;
const browser = await chromium.launch();
await Promise.all(["i", "i/two"].map(async (folder) => {
  const html = readFileSync(join(site, folder, "index.html"), "utf8"), of = (id) => html.match(new RegExp(`id="${id}"[^>]*>(.*?)</(?:h1|p|a)>`, "s"))[1];
  const name = html.match(/invite\/([\w-]+)\.mp4/)[1], shots = mkdtempSync(join(tmpdir(), "invite-"));
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto("file://" + encodeURI(join(site, "templates/invite-preview.html")));
  await page.evaluate(([ask, line, button]) => { document.getElementById("ask").innerHTML = ask.replace("/assets", "../assets"); document.getElementById("line").innerHTML = line; document.getElementById("in").innerHTML = button; }, [of("ask"), of("line"), of("in")]);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth)); await page.evaluate(() => document.fonts.ready);
  for (let n = 0; n < frames; n++) {
    await page.evaluate((at) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = at; }), (n / fps) * 1000);
    await page.screenshot({ path: join(shots, `${String(n).padStart(3, "0")}.png`) });
  }
  const out = join(site, "assets/invite", name);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", join(shots, "%03d.png"), "-c:v", "libx264", "-preset", "veryslow", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out + ".mp4"]);
  // Under 300 KB, or WhatsApp may leave it out.
  for (let q = 3; q < 12; q++) { execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(shots, "000.png"), "-frames:v", "1", "-q:v", String(q), out + ".jpg"]); if (statSync(out + ".jpg").size < 290_000) break; }
  console.log(name, Math.round(statSync(out + ".jpg").size / 1024), "KB picture,", Math.round(statSync(out + ".mp4").size / 1024), "KB film");
  rmSync(shots, { recursive: true });
}));
await browser.close();
