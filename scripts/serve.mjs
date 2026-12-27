// Small local server for trying and testing the site. Not for production.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const siteDir = fileURLToPath(new URL("../site/", import.meta.url));

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

export function start(port = 0) {
  const server = createServer(async (req, res) => {
    let status = 200;
    let file;
    try {
      const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      file = normalize(join(siteDir, path.endsWith("/") ? `${path}index.html` : path));
      if (!file.startsWith(siteDir) || file.endsWith(sep)) throw new Error("outside the site");
      const body = await readFile(file);
      res.writeHead(status, { "Content-Type": types[extname(file)] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      status = 404;
      res.writeHead(status, { "Content-Type": types[".html"] });
      res.end(await readFile(join(siteDir, "404.html")));
    }
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => {
      resolve({ url: `http://localhost:${server.address().port}/`, close: () => server.close() });
    });
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await start(Number(process.env.PORT ?? 8080));
  console.log(`Bagel Artist site: ${url}  (press Ctrl+C to stop)`);
}
