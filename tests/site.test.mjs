// Checks on the files themselves: links, unconfirmed content, privacy and the older pages.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { siteDir } from "../scripts/serve.mjs";

const root = join(siteDir, "..");
const pages = readdirSync(siteDir).filter((f) => f.endsWith(".html"));
const html = Object.fromEntries(pages.map((f) => [f, readFileSync(join(siteDir, f), "utf8")]));
const files = readdirSync(siteDir, { recursive: true }).filter((f) => statSync(join(siteDir, f)).isFile());

const phone = "tel:+15066474415"; // the only number the owner confirmed
const email = "mailto:bagelartistsj@gmail.com"; // given by the owner for catering

test("every local link, anchor and image leads somewhere", () => {
  for (const [page, text] of Object.entries(html)) {
    const refs = [...text.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    for (const [, set] of text.matchAll(/srcset="([^"]+)"/g)) {
      refs.push(...set.split(",").map((s) => s.trim().split(" ")[0]));
    }
    for (const ref of refs.filter((r) => !r.startsWith("https://") && r !== phone && r.split("?")[0] !== email)) {
      assert.doesNotMatch(ref, /^(\/|\w+:)/, `${page}: ${ref} must be relative so any host works`);
      const [file, id] = ref.split("#");
      assert.ok(existsSync(join(siteDir, file || page)), `${page}: ${ref} does not exist`);
      if (id) assert.ok(html[file || page].includes(`id="${id}"`), `${page}: ${ref} has no target`);
    }
  }
});

test("links to other sites go only to the ones we chose", () => {
  const allowed = ["www.google.com", "sjcitymarket.ca", "www.instagram.com", "www.facebook.com", "www.tiktok.com"];
  for (const [page, text] of Object.entries(html)) {
    for (const [, host] of text.matchAll(/https?:\/\/([^/"]+)/g)) {
      assert.ok(allowed.includes(host), `${page}: unexpected site ${host}`);
    }
  }
});

test("header and footer are the same on every page", () => {
  const part = (text, tag) =>
    text.match(new RegExp(`<${tag}[ >][\\s\\S]*?</${tag}>`))[0].replaceAll(' aria-current="page"', "");
  for (const tag of ["header", "footer"]) {
    assert.equal(new Set(Object.values(html).map((t) => part(t, tag))).size, 1, `${tag} differs`);
  }
});

test("until launch, every page is a draft hidden from search engines", () => {
  for (const [page, text] of Object.entries(html)) {
    assert.match(text, /<meta name="robots" content="noindex">/, page);
    assert.match(text, /class="draft"/, page);
  }
});

test("no form, outside script, payment, rating or staff link", () => {
  for (const [page, text] of Object.entries(html)) {
    assert.doesNotMatch(text, /<(form|input|iframe)\b/i, page);
    assert.deepEqual(text.match(/<script\b.*/gi), ['<script src="js/site.js" defer></script>'], page);
    assert.doesNotMatch(text, /checkout|order now|google rating|★|open now/i, page);
    assert.doesNotMatch(text, /timesheet|timeshift|payroll|employee|chatgpt\.site|team portal/i, page);
  }
});

test("no page shows a price", () => {
  for (const [page, text] of Object.entries(html)) assert.doesNotMatch(text, /\$\s*\d|\d\.\d\d\b|prices?\b/i, page);
});

test("images carry no camera or location data", () => {
  for (const f of files.filter((f) => /\.(webp|png|jpe?g)$/.test(f))) {
    const bytes = readFileSync(join(siteDir, f)).toString("latin1");
    assert.doesNotMatch(bytes, /Exif\0|EXIF|eXIf|XMP |xmpmeta/, f);
  }
});

test("the older published pages are unchanged", () => {
  const baseline = {
    "index.html": "c0ec27a201d9c6e86bfdd400960ba5d2b028ab4ad1f0d583d72571e6f51cd774",
    "oauth-callback.html": "df703b2436d273129f6cbf1a7de7510e557c4f617219982ad814ac7bcd6ca445",
    "privacy-policy.html": "c650accd998a46cff09481823aae7ffbe6732622914690b4fd1e869f9c2fc86b",
    "support.html": "c2b7b7a569589c89ceee4d664ac501d74520baca2361a628995011beca8d1610",
    "terms.html": "0245eb3950f5723dc8f9009e86381f34204389b8a569c39cc6ed796bf20448ff",
  };
  for (const [f, hash] of Object.entries(baseline)) {
    assert.equal(createHash("sha256").update(readFileSync(join(root, f))).digest("hex"), hash, f);
  }
});

test("the photography register covers every photo place and every photo file", () => {
  const register = readFileSync(join(root, "docs/photography-register.md"), "utf8");
  for (const [page, text] of Object.entries(html)) {
    for (const [, id] of text.matchAll(/data-asset="([^"]+)"/g)) assert.ok(register.includes(id), `${page}: ${id}`);
  }
  for (const f of files.filter((f) => f.startsWith("img/"))) assert.ok(register.includes(f), f);
});

test("social links go to the profiles the owner gave, on every page", () => {
  for (const [page, text] of Object.entries(html)) {
    for (const url of ["https://www.instagram.com/bagel.artist/", "https://www.facebook.com/bagelartist", "https://www.tiktok.com/@bagel.artist"]) {
      assert.ok(text.match(/<footer>[\s\S]*<\/footer>/)[0].includes(`"${url}"`), `${page}: ${url} must be in the footer`);
    }
  }
});

test("milestone labels show seasons and years, never months", () => {
  const nav = html["journey.html"].match(/<nav class="timeline"[\s\S]*?<\/nav>/)[0];
  const years = [...html["journey.html"].matchAll(/<li class="chapter[\s\S]*?class="year">([^<]+)/g)].map((m) => m[1]);
  assert.deepEqual(years, ["Summer 2022", "Fall 2022", "2023", "Fall 2024", "2025", "Summer 2026"]);
  assert.deepEqual([...nav.matchAll(/<b>([^<]+)/g)].map((m) => m[1]), years);
});
