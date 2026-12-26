// Builds preview/: the site with navigation option A, and copies with options B and C, linked from the draft notice.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
export const out = `${root}preview/`;
const options = { a: "", b: "nav-b/", c: "nav-c/" };

rmSync(out, { recursive: true, force: true });
cpSync(`${root}site`, out, { recursive: true });
rmSync(`${out}manifest.webmanifest`);
cpSync(`${root}prototype/navigation.css`, `${out}css/navigation.css`);

for (const [option, dir] of Object.entries(options)) {
  mkdirSync(out + dir, { recursive: true });
  const up = dir && "../";
  for (const page of readdirSync(`${root}site`).filter((f) => f.endsWith(".html"))) {
    const links = Object.entries(options).map(([o, d]) =>
      `<a href="${up}${d}${page}"${o === option ? ' aria-current="true"' : ""}>${o.toUpperCase()}</a>`);
    const html = readFileSync(`${root}site/${page}`, "utf8")
      .replace(/ *<link rel="manifest".*\n/, "")
      .replace("<html ", `<html data-nav="${option}" `)
      .replace(/(<link rel="stylesheet" href="css\/)site(.css">)/, "$1site$2\n  $1navigation$2")
      .replace(/(class="draft"[^>]*>.*?)(<\/aside>)/, `$1 Compare the navigation: ${links.join(" ")}$2`)
      .replace(/((?:href|src|srcset)="|, )(css|js|img|icons|fonts)\//g, `$1${up}$2/`);
    writeFileSync(out + dir + page, html);
  }
}
console.log(`Preview ready in ${out}`);
