// Exercise both graph routes in real browser engines at wide and narrow widths.
import assert from "node:assert/strict";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium, webkit } from "playwright";

let server;
async function origin() {
  if (process.env.WIKI_URL) return new URL(process.env.WIKI_URL);
  server = spawn(process.execPath, [fileURLToPath(new URL("./serve-built-site.mjs", import.meta.url))], {
    stdio: ["ignore", "pipe", "inherit"], env: { ...process.env, HOST: "127.0.0.1", PORT: "0" },
  });
  const [line] = await once(server.stdout, "data");
  return new URL(JSON.parse(line.toString()).url);
}

async function exercise(browser, base, width, is3D) {
  const route = new URL(is3D ? "graph/three-dimensional/" : "graph/two-dimensional/", base);
  const page = await browser.newPage({ viewport: { width, height: 920 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", request => {
    const url = new URL(request.request().url());
    if (url.origin === base.origin) return request.continue();
    errors.push(url.href);
    return request.abort();
  });
  const response = await page.goto(route.href, { waitUntil: "domcontentloaded" });
  assert.equal(response.status(), 200, route.href);
  const shell = page.locator(".graph-frame");
  await shell.scrollIntoViewIfNeeded();
  await page.locator(".graph-text-alternative a[href$='graph.json']").waitFor({state: "attached"});
  const frame = await (await shell.elementHandle()).contentFrame();
  const status = frame.locator("#status");
  await frame.locator("#status[data-ready], #status[data-error]").waitFor();
  assert.equal(await status.getAttribute("data-ready"), "true", [await status.innerText(), ...errors].join(" "));
  assert.equal(new URL(frame.url()).pathname, new URL(is3D ? "assets/graphify/graph-3d.html" :
    "assets/graphify/graph.html", base).pathname);
  // A nonzero canvas element alone could conceal a failed WebGL context or empty scene.
  await frame.waitForFunction(three => {
    const canvas = document.querySelector("#scene canvas");
    if (!canvas || canvas.clientWidth < innerWidth - 2 || canvas.clientHeight < innerHeight - 2) return false;
    if (!canvas.getContext(three ? "webgl2" : "2d")) return false;
    const copy = document.createElement("canvas");
    copy.width = 200;
    copy.height = 120;
    const ctx = copy.getContext("2d");
    ctx.drawImage(canvas, 0, 0, copy.width, copy.height);
    const pixels = ctx.getImageData(0, 0, copy.width, copy.height).data;
    let visible = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] > 0 && Math.abs(pixels[i] - pixels[i + 2]) > 40) visible++;
    }
    return visible > 20;
  }, is3D);
  await frame.locator("#zoom-in").click();
  await frame.locator("#zoom-out").click();
  const search = frame.getByRole("searchbox");
  await search.fill("medication");
  await search.press("Enter");
  await frame.locator("#info b").first().waitFor();
  assert.equal(await frame.locator("#info b").first().innerText(), "Medication");
  assert.equal(await frame.locator("#info a").getAttribute("href"), "../../wiki/guidance-domains/medication/");
  await frame.locator("#info button").first().click();
  assert.notEqual(await frame.locator("#info b").first().innerText(), "Medication");
  await search.fill("SRC-005");
  await search.press("Enter");
  assert.equal(await frame.locator("#info a").getAttribute("href"), "../../wiki/sources/#src-005");
  await frame.locator("#reset").click();
  assert.ok(await frame.locator("#info").isHidden());
  assert.ok(await frame.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  assert.deepEqual(errors, []);
  console.log(browser.browserType().name(), width, route.pathname, await status.innerText(), "rendered and interactive");
  await page.close();
}

try {
  const base = await origin();
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      for (const width of [1440, 390]) {
        for (const is3D of [false, true]) await exercise(browser, base, width, is3D);
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  server?.kill();
}
