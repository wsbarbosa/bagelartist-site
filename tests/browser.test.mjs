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

test("a customer on a phone reaches every page from the bar at the bottom, Order and the footer", async () => {
  const page = await open("");
  const bar = page.getByRole("navigation", { name: "Main" });
  for (const [link, heading] of [["Menu", "Menu"], ["Locations", "Locations and hours"], ["Home", /Freshly Crafted/]]) {
    const box = await bar.getByRole("link", { name: link, exact: true }).boundingBox();
    assert.ok(box.height >= 44 && box.y > 700 && box.y + box.height <= 844, `${link} must be in the bar`);
    await bar.getByRole("link", { name: link, exact: true }).click();
    await page.getByRole("heading", { level: 1, name: heading }).waitFor();
    assert.equal(await bar.locator("[aria-current=page]").innerText(), link);
  }
  for (const link of ["Catering", "Contact"]) {
    await page.goto(server.url);
    await page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name: link }).click();
    await page.getByRole("heading", { level: 1, name: "Catering and contact" }).waitFor();
  }
  assert.ok(await page.getByRole("link", { name: "Message us on Instagram" }).isVisible());
  assert.match(await page.getByRole("link", { name: "Email about catering" }).getAttribute("href"), /^mailto:/);
  await bar.getByRole("link", { name: "Our Story" }).click();
  await page.waitForFunction(() => {
    const { top, bottom } = document.getElementById("story").getBoundingClientRect();
    return bottom > 100 && top < innerHeight / 2;
  });
  await page.getByRole("link", { name: "Bagel Artist home" }).click();
  await page.getByRole("heading", { level: 1, name: /Freshly Crafted/ }).waitFor();
});

test("the bar at the bottom of a phone covers neither the first buttons nor the end of the page", async () => {
  for (const size of [screens.small, screens.phone]) {
    const page = await open("index.html", size);
    const bar = await page.getByRole("navigation", { name: "Main" }).boundingBox();
    if (size === screens.phone) {
      for (const name of ["Order online", "See the menu"]) {
        const box = await page.getByRole("link", { name, exact: true }).boundingBox();
        assert.ok(box.y + box.height <= bar.y, `${name} is under the bar`);
      }
    }
    const inner = await page.locator(".top > nav ul").evaluate((e) => e.scrollWidth - e.clientWidth);
    assert.ok(inner <= 0, "the links are wider than the bar");
    const links = await page.locator(".top > nav a").evaluateAll((els) =>
      els.map((e) => [e.getBoundingClientRect().left, e.getBoundingClientRect().right, e.scrollWidth - e.clientWidth]));
    links.forEach(([left, , cut], i) => assert.ok(cut <= 0 && (!i || left >= links[i - 1][1] - 0.5), "links overlap"));
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    const last = await page.locator("footer a").last().boundingBox();
    assert.ok(last.y + last.height <= bar.y + 1, "the last link is under the bar");
    await page.close();
  }
});

test("the Order group holds pickup, delivery and catering, and says which links open Google", async () => {
  for (const size of [screens.small, screens.phone, screens.computer]) {
    const page = await open("menu.html", size);
    const group = page.locator(".order");
    await group.locator("summary").click();
    for (const name of ["Rothesay Avenue on Google", "City Market on Google", /^Call to order/, "Catering"]) {
      const box = await group.getByRole("link", { name }).boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= size[0] && box.height >= 44, `${name} at ${size}`);
    }
    await page.evaluate(axe);
    const { violations } = await page.evaluate(() => axe.run());
    assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes[0].html}`), []);
    await page.keyboard.press("Escape");
    assert.equal(await group.getAttribute("open"), null);
    await group.locator("summary").click();
    await page.mouse.click(5, size[1] - 5);
    assert.equal(await group.getAttribute("open"), null);
    await group.locator("summary").click();
    await group.getByRole("link", { name: "Catering" }).click();
    await page.getByRole("heading", { level: 1, name: "Catering and contact" }).waitFor();
    await page.close();
  }
});

test("computers show three links at the top, beside Order", async () => {
  const page = await open("index.html", screens.computer);
  const nav = page.getByRole("navigation", { name: "Main" });
  assert.deepEqual(await nav.getByRole("link").allInnerTexts(), ["Menu", "Locations", "Our Story"]);
  assert.ok((await nav.boundingBox()).y < 150);
});

test("nothing in the header overlaps", async () => {
  for (const size of [[320, 640], [360, 740], [390, 844], [799, 900], [800, 900], [1024, 768]]) {
    const page = await open("index.html", size);
    const boxes = await page.locator(".logo img, .top > nav, .order summary").evaluateAll((els) =>
      els.map((e) => e.getBoundingClientRect()).filter((r) => r.top < 200).map((r) => [r.left, r.right]).sort((a, b) => a[0] - b[0]));
    boxes.forEach(([left], i) => i && assert.ok(left >= boxes[i - 1][1], `overlap at ${size}`));
    await page.close();
  }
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
  for (const heading of ["A Passion for Bagels. A Heart for Community.", "What are you hungry for?", "Come say hello", "Order online", "Catering", "See what we’re baking"]) {
    assert.ok(await page.getByRole("heading", { level: 2, name: heading, exact: true }).isVisible(), heading);
  }
  const rows = await page.locator(".shop tr").allInnerTexts();
  assert.deepEqual(rows.map((r) => r.replace(/\s+/g, " ").trim()), storeHours.flat());
  assert.equal(await page.getByRole("link", { name: /Get directions/ }).count(), 2);
  assert.ok(await page.locator("footer").getByRole("link", { name: "(506) 647-4415" }).isVisible());
  await page.getByRole("link", { name: "Ask about catering" }).click();
  await page.getByRole("heading", { level: 1, name: "Catering and contact" }).waitFor();
});

test("each food card opens in place, one at a time, and leads to its part of the menu", async () => {
  for (const size of [screens.small, screens.phone, screens.computer]) {
    const page = await open("index.html", size);
    const cards = page.locator(".card");
    for (const [i, kind] of ["Sandwiches", "Bagels", "Cream cheese", "Coffee and drinks"].entries()) {
      if (i % 2) await cards.nth(i).locator("summary").click();
      else {
        await cards.nth(i).locator("summary").focus();
        await page.keyboard.press("Enter");
      }
      await page.waitForFunction((n) => document.querySelectorAll(".card")[n].open && document.querySelectorAll(".card[open]").length === 1, i);
      const overlap = await cards.evaluateAll((els) => {
        const b = els.map((e) => e.getBoundingClientRect());
        return b.some((p, n) => b.some((q, m) => m > n && p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 6 && q.top < p.bottom - 6));
      });
      assert.equal(overlap, false, `${kind} covers another card at ${size}`);
      assert.ok(await cards.nth(i).getByRole("heading", { name: kind }).isVisible());
      assert.ok(await cards.nth(i).getByRole("link", { name: `See all ${kind.toLowerCase()}` }).isVisible());
    }
    await cards.nth(3).locator("summary").click();
    assert.equal(await page.locator(".card[open]").count(), 0);
    await page.close();
  }
  for (const [i, kind] of ["Sandwiches", "Bagels", "Cream cheese", "Coffee and drinks"].entries()) {
    const page = await open("index.html");
    await page.locator(".card summary").nth(i).click();
    await page.getByRole("link", { name: `See all ${kind.toLowerCase()}` }).click();
    await page.waitForURL(/menu\.html#/);
    await page.waitForFunction((k) => {
      const h = [...document.querySelectorAll("h2")].find((e) => e.textContent === k);
      const { top, bottom } = h.getBoundingClientRect();
      return h.closest("details").open && top >= 60 && bottom <= innerHeight;
    }, kind);
    await page.close();
  }
});

test("menu sections open and close, and the links at the top open them", async () => {
  const page = await open("menu.html");
  const total = await page.locator(".module li").count();
  assert.equal(total, 51, "the whole verified menu must be there");
  await page.getByRole("navigation", { name: "Menu sections" }).getByRole("link", { name: "Bagels" }).click();
  await page.waitForFunction(() => document.getElementById("bagels").open);
  await page.locator("#bagels summary").click();
  assert.equal(await page.locator("#bagels").getAttribute("open"), null);
});

test("the journey moves by button, timeline, keyboard and swipe, and marks where you are", async () => {
  for (const size of [screens.small, screens.phone, screens.computer]) {
    const page = await open("journey.html", size);
    const chapters = page.locator(".chapter");
    // Waits for the scrolling to end too, so that the next click never aims at a moving button.
    const showing = async (n) => {
      const arrived = page.waitForFunction((i) => {
        const box = document.querySelectorAll(".chapter")[i].getBoundingClientRect();
        const now = document.querySelector(".timeline [aria-current=step]");
        const place = `${box.left} ${box.top}`;
        const still = window.lastPlace === place;
        window.lastPlace = place;
        return still && Math.abs(box.left) < 2 && box.top < innerHeight / 2 && box.bottom > innerHeight / 3
          && [...document.querySelectorAll(".timeline a")].indexOf(now) === i;
      }, n, { polling: 100, timeout: 10_000 });
      await arrived.catch(async () => {
        const state = await page.evaluate(() => ({
          address: location.hash,
          slide: document.querySelector(".slides").scrollLeft / innerWidth,
          tops: [...document.querySelectorAll(".chapter")].map((e) => Math.round(e.getBoundingClientRect().top))[0],
          marked: document.querySelector(".timeline [aria-current=step]")?.textContent,
        }));
        assert.fail(`chapter ${n + 1} never settled at ${size}: ${JSON.stringify(state)}`);
      });
    };
    const labels = await page.locator(".timeline b").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right]));
    labels.forEach(([left, right], i) => {
      assert.ok(left >= 0 && right <= size[0], `label ${i} is cut at ${size}`);
      if (i) assert.ok(left >= labels[i - 1][1] - 0.5, `labels ${i - 1} and ${i} overlap at ${size}`);
    });
    await page.getByRole("link", { name: "Begin", exact: true }).click();
    await showing(0);
    const places = [];
    for (let n = 0; n < 6; n++) {
      const wide = await chapters.nth(n).evaluate((c) =>
        [...c.querySelectorAll("h2, p, .button")].filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5).length);
      assert.equal(wide, 0, `chapter ${n + 1} is cut off at ${size}`);
      const [prev, next] = await chapters.nth(n).locator(".turns a").evaluateAll((els) => els.map((e) => e.offsetLeft + e.offsetWidth / 2 - e.closest(".chapter").offsetLeft));
      assert.ok(prev < size[0] / 2 && next > size[0] / 2, "Previous is on the left, Next on the right");
      places.push(await chapters.nth(n).locator(".turns").evaluate((e) => e.offsetTop));
      if (n < 5) {
        await chapters.nth(n).getByRole("link", { name: /^Next chapter/ }).click();
        await showing(n + 1);
      }
    }
    assert.equal(new Set(places).size, 1, "the buttons stay at the same height in every chapter");
    await chapters.nth(5).getByRole("link", { name: /^Previous/ }).click();
    await showing(4);
    await page.getByRole("navigation", { name: "Chapters" }).getByRole("link", { name: /Summer\s2022/ }).click();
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

test("without JavaScript the Order group, the cards and the journey still work", async () => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(server.url + "index.html");
  await page.locator(".order summary").click();
  assert.ok(await page.getByRole("link", { name: "Rothesay Avenue on Google" }).isVisible());
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Menu" }).click();
  await page.getByRole("heading", { level: 1, name: "Menu" }).waitFor();
  await page.locator("#drinks summary").click();
  assert.ok(await page.getByText("London Fog").isVisible());
  await page.goto(server.url + "journey.html");
  await page.locator(".chapter").first().getByRole("link", { name: /^Next chapter/ }).click();
  await page.waitForTimeout(900);
  assert.ok(Math.abs((await page.locator(".chapter").nth(1).boundingBox()).x) < 2);
  await context.close();
});

test("the story on the front page leads to the journey", async () => {
  const page = await open("index.html");
  await page.getByRole("link", { name: "Discover Our Journey" }).click();
  await page.getByRole("heading", { level: 1, name: /^Two journeys/ }).waitFor();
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
