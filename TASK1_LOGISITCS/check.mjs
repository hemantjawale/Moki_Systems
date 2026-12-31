import { chromium } from "playwright";
import { preview } from "vite";
import { route } from "./motion.js";
import assert from "node:assert/strict";

// The side camera ends with the trailer at -1.31 and the kingpin 4.35 units forward.
for (const aspect of [0.46, 1, 1.75, 2.17]) {
  const handoff = route(7.08, aspect);
  assert.ok(Math.abs(handoff.px - (4.35 - 1.31)) < 0.001);
  for (let frame = 0; frame <= 120; frame++) {
    const { px, py, width, height, trailing, angle } = route(
      7.08 + frame / 120,
      aspect,
    );
    assert.ok(
      px - 10.5 * Math.cos(trailing) > -width / 2,
      "Trailer leaves frame",
    );
    assert.ok(py + 4.4 * Math.sin(angle) < height / 2, "Cab leaves frame");
  }
}
const server = await preview({ preview: { host: "127.0.0.1", port: 4188 } });
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
try {
  for (const [width, height, reducedMotion] of [
    [1200, 740, "no-preference"],
    [390, 844, "no-preference"],
    [844, 390, "reduce"],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion,
    });
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (res) => {
      if (res.status() >= 400) errors.push(res.url());
    });
    await page.goto(server.resolvedUrls.local[0]);
    const still = reducedMotion === "reduce";
    await page.waitForSelector(still ? "canvas.yard" : 'canvas[class=""]');
    for (const t of [
      0, 1.2, 2.2, 3.2, 5, 6, 7.08, 7.28, 7.4, 7.55, 8, 9, 10, 11.55, 12.26, 13,
    ]) {
      await page.evaluate(
        (time) =>
          scrollTo(
            0,
            ((document.documentElement.scrollHeight - innerHeight) * time) / 13,
          ),
        t,
      );
      await page.waitForFunction(
        (t) =>
          Math.abs(
            document.querySelector("em").style.transform.slice(7, -1) -
              (0.05 + (0.95 * t) / 13),
          ) < 0.0002,
        t,
      );
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      await page.screenshot({
        path: ".playwright/" + width + "-" + t + ".jpg",
        quality: 85,
      });
    }
    await page.locator("#next").click();
    await page.waitForFunction(() => scrollY === 0);
    await page.locator("header .contact").click();
    await page.waitForFunction(() => !document.querySelector("#final").inert);
    await page.close();
    console.log("Passed", width, height, reducedMotion);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
