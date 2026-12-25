// The three "Handmade Happiness" previews, checked as a customer would use them.
// Delete this file together with previews/ once the owner has chosen one.
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { start } from "../scripts/serve.mjs";

const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const preinstalled = "/opt/pw-browsers/chromium";
const dir = fileURLToPath(new URL("../previews/", import.meta.url));
const pages = ["handmade-classic.html", "handmade-retro.html", "handmade-editorial.html"];
const screens = [[320, 640], [390, 844], [820, 1180], [1440, 900]];
let server;
let browser;

before(async () => {
  server = await start(0, dir);
  browser = await chromium.launch(
    existsSync(preinstalled) ? { executablePath: preinstalled } : { channel: "chrome" },
  );
});
after(async () => {
  await browser?.close();
  server?.close();
});

async function open(path, [width, height] = [390, 844], options = {}) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce", ...options });
  page.problems = [];
  page.on("console", (m) => m.type() === "error" && page.problems.push(m.text()));
  page.on("request", (r) => r.url().startsWith(server.url) || page.problems.push(`outside request: ${r.url()}`));
  await page.goto(server.url + path);
  return page;
}

for (const size of screens) {
  test(`previews at ${size.join("x")} fit and pass the accessibility scan`, async () => {
    for (const path of ["index.html", ...pages]) {
      const page = await open(path, size);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(extra <= 0, `${path} scrolls sideways by ${extra}px`);
      const cut = await page.evaluate(() =>
        [...document.querySelectorAll("h1, h1 *, h2, h3, .button, summary")]
          .filter((e) => e.checkVisibility() && e.getBoundingClientRect().right > innerWidth + 0.5)
          .map((e) => e.textContent),
      );
      assert.deepEqual(cut, [], `${path} cuts text off at the edge`);
      await page.evaluate(axe);
      const { violations } = await page.evaluate(() => axe.run());
      assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes[0].html}`), [], path);
      assert.deepEqual(page.problems, [], path);
      await page.close();
    }
  });
}

test("the chooser opens each preview", async () => {
  const page = await open("");
  for (const [i, name] of ["Classic", "Retro", "Editorial"].entries()) {
    await page.getByRole("link", { name }).click();
    assert.ok(page.url().endsWith(pages[i]));
    await page.getByRole("link", { name: "See all three" }).click();
  }
});

test("each preview answers the five things a customer comes for", async () => {
  for (const path of pages) {
    const page = await open(path);
    for (const link of ["Order online", "See the menu"]) {
      const box = await page.getByRole("link", { name: link }).boundingBox();
      assert.ok(box.y + box.height <= 844 && box.height >= 44, `${path}: ${link} must be on the first screen`);
    }
    const text = (await page.locator("body").textContent()).replace(/\s+/g, " ");
    for (const fact of ["615 Rothesay Avenue, Unit 103", "47 Charlotte Street, Stall 9", "To confirm"]) {
      assert.ok(text.includes(fact), `${path}: ${fact}`);
    }
    const rows = await page.locator(".shop tr").allInnerTexts();
    assert.deepEqual(rows.map((r) => r.replace(/\s+/g, " ").trim()), [
      "Tuesday to Saturday 8 a.m. to 2 p.m.",
      "Sunday and Monday Closed",
      "Monday to Friday 8:30 a.m. to 6 p.m.",
      "Saturday 8 a.m. to 5 p.m.",
      "Sunday Closed",
    ]);
    assert.equal(await page.getByRole("link", { name: /Get directions/ }).count(), 2);
    assert.equal(await page.getByRole("link", { name: "Call to order" }).getAttribute("href"), "tel:+15066474415");
    assert.ok(await page.getByRole("link", { name: "Ask about catering" }).isVisible());
    await page.close();
  }
});

test("navigation on a phone reaches every section", async () => {
  for (const path of pages) {
    const page = await open(path);
    for (const [link, id] of [["Menu", "menu"], ["Our story", "story"], ["Locations", "visit"], ["Catering", "catering"]]) {
      const target = page.locator("header nav").getByRole("link", { name: link, exact: true });
      if (!(await target.isVisible())) await page.locator("header summary").click();
      assert.ok((await target.boundingBox()).height >= 44, `${path}: ${link} is too small to tap`);
      await target.click();
      await page.waitForFunction((x) => {
        const { top, bottom } = document.getElementById(x).getBoundingClientRect();
        return bottom > 100 && top < innerHeight / 2;
      }, id);
    }
    await page.close();
  }
});

test("a menu category shows its items", async () => {
  const classic = await open(pages[0]);
  await classic.locator("a", { hasText: "Cream cheese" }).first().click();
  await classic.getByText("Rosemary Garlic").waitFor();

  const retro = await open(pages[1]);
  assert.ok(!(await retro.getByText("Rosemary Garlic").isVisible()));
  await retro.locator("a", { hasText: "Cream cheese" }).click();
  await retro.getByText("Rosemary Garlic").waitFor();

  const editorial = await open(pages[2]);
  assert.ok(!(await editorial.getByText("Rosemary Garlic").isVisible()));
  await editorial.getByRole("radio", { name: "Sandwiches" }).focus();
  for (let i = 0; i < 2; i++) await editorial.keyboard.press("ArrowDown");
  await editorial.getByText("Rosemary Garlic").waitFor();
});

test("a bar fixed at the bottom never covers the end of the page", async () => {
  for (const path of pages) {
    const page = await open(path, [320, 640]);
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    const nav = page.getByRole("navigation", { name: "Main" });
    if (!(await nav.count())) continue;
    const bar = await nav.boundingBox();
    const last = await page.locator("footer a").last().boundingBox();
    assert.ok(last.y + last.height <= bar.y + 1, path);
    const edges = await nav.locator("a").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right]));
    for (const [i, [left, right]] of edges.entries()) {
      assert.ok(right <= 320 && (!i || left >= edges[i - 1][1] - 0.5), `${path}: links overlap`);
    }
    await page.close();
  }
});

test("nothing moves for people who ask for less motion", async () => {
  for (const path of pages) {
    const page = await open(path);
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0, path);
    await page.close();
  }
});

test("the first visit stays light, and the three typefaces load", async () => {
  for (const path of pages) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
    const sizes = [];
    page.on("response", (r) => sizes.push(r.body().then((b) => [r.url(), b.length])));
    await page.goto(server.url + path, { waitUntil: "networkidle" });
    const list = await Promise.all(sizes);
    const sum = (l) => l.reduce((a, [, n]) => a + n, 0);
    assert.ok(sum(list) < 400_000, `${path} downloads ${sum(list)} bytes`);
    assert.ok(sum(list.filter(([u]) => u.endsWith(".woff2"))) < 65_000, `${path}: fonts are too heavy`);
    const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replaceAll('"', "")));
    for (const f of ["Shrikhand", "Plus Jakarta Sans", "Caveat"]) assert.ok(loaded.includes(f), `${path}: ${f}`);
    await page.close();
  }
});

test("previews stay drafts, run no script and carry no photo metadata", () => {
  for (const path of ["index.html", ...pages]) {
    const text = readFileSync(dir + path, "utf8");
    assert.match(text, /<meta name="robots" content="noindex">/, path);
    assert.doesNotMatch(text, /<(form|script|iframe)\b/i, path);
    assert.doesNotMatch(text, /647-4315|timeshift|payroll|open now|google rating/i, path);
  }
  for (const f of readdirSync(`${dir}shared`).filter((f) => /\.(webp|png)$/.test(f))) {
    assert.doesNotMatch(readFileSync(`${dir}shared/${f}`, "latin1"), /EXIF|XMP |eXIf/, f);
  }
});
