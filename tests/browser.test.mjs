// Opens the site in a real browser, as a customer on a phone and on a computer would.
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import { start } from "../scripts/serve.mjs";

const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const preinstalled = "/opt/pw-browsers/chromium";
const pages = ["index.html", "menu.html", "locations.html", "contact.html", "journey.html", "404.html"];
const screens = { small: [320, 640], phone: [390, 844], tablet: [820, 1180], computer: [1440, 900] };
const storeHours = [
  ["Tuesday to Saturday 8 a.m. to 2 p.m.", "Sunday and Monday Closed"],
  ["Monday to Friday 8:30 a.m. to 6 p.m.", "Saturday 8 a.m. to 5 p.m.", "Sunday Closed"],
];
let server;
let browser;

before(async () => {
  server = await start();
  browser = await chromium.launch(
    existsSync(preinstalled) ? { executablePath: preinstalled } : { channel: "chrome" },
  );
});
after(async () => {
  await browser?.close();
  server?.close();
});

async function open(path, [width, height] = screens.phone) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.problems = [];
  page.on("console", (m) => m.type() === "error" && page.problems.push(m.text()));
  page.on("request", (r) => r.url().startsWith(server.url) || page.problems.push(`outside request: ${r.url()}`));
  await page.goto(server.url + path);
  return page;
}

for (const [name, size] of Object.entries(screens)) {
  test(`${name}: pages fit, load cleanly and pass the accessibility scan`, async () => {
    for (const path of pages) {
      const page = await open(path, size);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(extra <= 0, `${path} scrolls sideways by ${extra}px`);
      const cut = await page.evaluate(() =>
        [...document.querySelectorAll("h1, h2, h3, .button, .phone a, td")]
          .filter((e) => !e.closest(".chapter:not(:first-child)")) // later chapters wait off screen
          .filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5)
          .map((e) => e.textContent),
      );
      assert.deepEqual(cut, [], `${path} cuts text off at the edge`);
      assert.equal(await page.locator("h1").count(), 1, path);
      await page.evaluate(axe);
      const { violations } = await page.evaluate(() => axe.run());
      assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes[0].html}`), [], path);
      assert.deepEqual(page.problems, [], path);
      await page.close();
    }
  });
}

test("a customer on a phone reaches the menu, a location and a way to get in touch", async () => {
  const page = await open("");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const [link, heading] of [
    ["Menu", "Menu"],
    ["Locations", "Locations and hours"],
    ["Catering", "Catering and contact"],
  ]) {
    const box = await nav.getByRole("link", { name: link, exact: true }).boundingBox();
    assert.ok(box.height >= 44 && box.y < 844, `${link} must be easy to tap on the first screen`);
    await nav.getByRole("link", { name: link, exact: true }).click();
    await page.getByRole("heading", { level: 1, name: heading }).waitFor();
    assert.equal(await nav.locator("[aria-current=page]").innerText(), link);
  }
  assert.ok(await page.getByRole("link", { name: "Message us on Instagram" }).isVisible());
  assert.match(await page.getByRole("link", { name: "Email about catering" }).getAttribute("href"), /^mailto:/);
  await nav.getByRole("link", { name: "Our story" }).click();
  await page.waitForFunction(() => {
    const { top, bottom } = document.getElementById("story").getBoundingClientRect();
    return bottom > 100 && top < innerHeight / 2;
  });
  await page.getByRole("link", { name: "Bagel Artist home" }).click();
  await page.getByRole("heading", { level: 1, name: /Freshly Crafted/ }).waitFor();
});

test("menu, locations, hours, ordering and catering are each one or two taps away", async () => {
  const page = await open("index.html");
  const { height } = page.viewportSize();
  for (const link of ["Order online", "See the menu"]) {
    const box = await page.getByRole("link", { name: link }).boundingBox();
    assert.ok(box.y + box.height <= height && box.height >= 44, `${link} must be on the first screen`);
  }
  await page.getByRole("link", { name: "Order online" }).click();
  assert.match(page.url(), /#order$/);
  assert.equal(await page.getByRole("link", { name: "Call to order" }).getAttribute("href"), "tel:+15066474415");
  for (const [store, id] of [["Rothesay Avenue", "ChIJDRkGqM2zp0wR6LnFkF2nHAE"], ["City Market", "ChIJqYNsQX6zp0wRoASPci_-3Q4"]]) {
    const href = await page.getByRole("link", { name: `Order from ${store}` }).getAttribute("href");
    assert.equal(href, `https://www.google.com/maps/search/?api=1&query=Bagel+Artist+${store.replace(" ", "+")}&query_place_id=${id}`);
  }
  for (const heading of ["A Passion for Bagels. A Heart for Community.", "Menu", "Come say hello", "Order online", "Catering"]) {
    assert.ok(await page.getByRole("heading", { level: 2, name: heading, exact: true }).isVisible(), heading);
  }
  const rows = await page.locator(".shop tr").allInnerTexts();
  assert.deepEqual(rows.map((r) => r.replace(/\s+/g, " ").trim()), storeHours.flat());
  assert.equal(await page.getByRole("link", { name: /Get directions/ }).count(), 2);
  assert.ok(await page.locator("footer").getByRole("link", { name: "(506) 647-4415" }).isVisible());
  await page.getByRole("link", { name: "Ask about catering" }).click();
  await page.getByRole("heading", { level: 1, name: "Catering and contact" }).waitFor();
});

test("each kind of food on the front page opens its part of the menu", async () => {
  for (const kind of ["Sandwiches", "Bagels", "Cream cheese", "Coffee and drinks"]) {
    const page = await open("index.html");
    await page.locator(".kinds").getByRole("link", { name: kind }).click();
    const title = page.getByRole("heading", { level: 2, name: kind, exact: true });
    await title.waitFor();
    await page.waitForFunction((k) => {
      const h = [...document.querySelectorAll("h2")].find((e) => e.textContent === k).getBoundingClientRect();
      return h.top >= 0 && h.bottom <= innerHeight;
    }, kind);
    await page.close();
  }
});

test("the journey slides chapter by chapter, by button, link, keyboard and swipe", async () => {
  for (const size of [screens.small, screens.phone, screens.computer]) {
    const page = await open("journey.html", size);
    const chapters = page.locator(".chapter");
    const total = await chapters.count();
    const showing = (n) =>
      page.waitForFunction((i) => {
        const box = document.querySelectorAll(".chapter")[i].getBoundingClientRect();
        return Math.abs(box.left) < 2 && box.top < innerHeight / 2 && box.bottom > innerHeight / 3;
      }, n);
    for (let n = 1; n < total; n++) {
      await chapters.nth(n - 1).locator(".go").click();
      await showing(n);
      const wide = await chapters.nth(n).evaluate((c) =>
        [...c.querySelectorAll("h2, p, .button")].filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5).length,
      );
      assert.equal(wide, 0, `chapter ${n + 1} is cut off at ${size}`);
    }
    await chapters.nth(total - 1).getByRole("link", { name: /^Back to/ }).click();
    await showing(total - 2);
    await page.getByRole("navigation", { name: "Chapters" }).getByRole("link", { name: "Start" }).click();
    await showing(0);
    await page.locator(".slides").focus();
    await page.keyboard.press("ArrowRight");
    await showing(1);
    await page.mouse.move(size[0] / 2, size[1] / 2);
    await page.mouse.wheel(size[0] * 0.6, 0);
    await showing(2);
    await page.close();
  }
});

test("the story on the front page leads to the journey", async () => {
  const page = await open("index.html");
  await page.getByRole("link", { name: "Discover Our Journey" }).click();
  await page.getByRole("heading", { level: 1, name: /^Two journeys/ }).waitFor();
});

test("the bar at the bottom of a phone never covers the end of the page", async () => {
  const page = await open("index.html", screens.small);
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  const last = await page.locator("footer a").last().boundingBox();
  const bar = await page.getByRole("navigation", { name: "Main" }).boundingBox();
  assert.ok(last.y + last.height <= bar.y + 1);
  const links = await page.locator("header nav a").evaluateAll((els) =>
    els.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right, r.height]),
  );
  links.sort((a, b) => a[0] - b[0]);
  for (const [i, [left, , height]] of links.entries()) {
    assert.ok(height >= 44);
    if (i) assert.ok(left >= links[i - 1][1] - 0.5, "links overlap");
  }
});

test("nothing moves for people who ask for less motion", async () => {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  for (const path of pages) {
    await page.goto(server.url + path);
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0, path);
  }
});

test("both locations show an address, directions and the hours on their Google listings", async () => {
  const page = await open("locations.html");
  const places = [
    ["rothesay", "615 Rothesay Avenue, Unit 103", storeHours[0]],
    ["city-market", "47 Charlotte Street, Stall 9", storeHours[1]],
  ];
  for (const [id, address, hours] of places) {
    const card = page.locator(`#${id}`);
    assert.match(await card.innerText(), new RegExp(address));
    const rows = await card.locator("tr").allInnerTexts();
    assert.deepEqual(rows.map((r) => r.replace(/\s+/g, " ").trim()), hours);
    assert.ok(await card.getByRole("link", { name: /Get directions/ }).isVisible());
  }
});

test("a wrong address shows the helpful page, and files outside the site stay private", async () => {
  for (const path of ["nope.html", "..%2fpackage.json", "%"]) {
    const res = await fetch(server.url + path);
    assert.equal(res.status, 404, path);
    assert.match(await res.text(), /We can’t find that page/, path);
  }
});

test("the first visit stays light on a phone", async () => {
  for (const path of pages) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
    const sizes = [];
    page.on("response", async (r) => sizes.push(r.body().then((b) => b.length)));
    await page.goto(server.url + path, { waitUntil: "networkidle" });
    const total = (await Promise.all(sizes)).reduce((a, b) => a + b, 0);
    assert.ok(total < 400_000, `${path} downloads ${total} bytes`);
    const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").length);
    assert.ok(loaded >= 2, `${path}: the typefaces do not load`);
  }
});

test("the browser accepts the site as installable", async () => {
  const page = await open("");
  const cdp = await page.context().newCDPSession(page);
  const { errors } = await cdp.send("Page.getAppManifest");
  assert.deepEqual(errors, []);
  const { installabilityErrors } = await cdp.send("Page.getInstallabilityErrors");
  // Private browsing windows, which tests use, never allow installation.
  assert.deepEqual(installabilityErrors.map((e) => e.errorId).filter((e) => e !== "in-incognito"), []);
});
