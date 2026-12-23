import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";

// People share single pages of this site on LinkedIn, X and Slack, so every one of them needs
// its own title, description and picture. Reads the built pages, the same as those sites do.
const dist = new URL("../dist/", import.meta.url).pathname;
const meta = (html, key) => html.match(new RegExp(`<meta\\b(?=[^>]*\\b(?:property|name)="${key}")[^>]*\\bcontent="([^"]*)"`))?.[1];
const seen = { "og:title": new Map(), "og:description": new Map(), "og:image": new Map() };
let count = 0;
for (const entry of readdirSync(dist, { recursive: true, withFileTypes: true })) {
  if (!entry.name.endsWith(".html")) continue;
  const file = `${entry.parentPath}/${entry.name}`, page = file.replace(dist, "/").replace(/\/+/g, "/").replace(/index\.html$/, ""), html = readFileSync(file, "utf8");
  if (/http-equiv="refresh"/.test(html)) continue;
  count++;
  // Not about sharing, but this is the check that opens every page.
  if (html.includes('href="#main"')) assert.match(html, /<main\b[^>]*\bid="main"/, `${page}: "Skip to content" has nowhere to go`);
  for (const key of ["og:title", "og:description", "og:image", "og:url", "og:image:alt", "twitter:card"]) assert.ok(meta(html, key), `${page}: has no ${key}`);
  assert.equal(meta(html, "twitter:card"), "summary_large_image", `${page}: shows a large picture`);
  const image = new URL(meta(html, "og:image"));
  assert.equal(image.origin, "https://engineering.diversio.com", `${page}: the picture has a full address`);
  assert.ok(image.searchParams.get("v"), `${page}: a changed picture gets a new address, or LinkedIn keeps the old one`);
  const picture = `${dist}${image.pathname.slice(1)}`;
  assert.ok(existsSync(picture), `${page}: ${image.pathname} is missing`);
  const png = readFileSync(picture); assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], `${page}: the picture is 1200 by 630`);
  assert.ok(png.length < 1_000_000, `${page}: the picture is under 1 MB`);
  if (/<meta\b[^>]*name="robots"[^>]*noindex/.test(html)) continue;
  for (const [key, pages] of Object.entries(seen)) {
    const value = key === "og:image" ? image.pathname : meta(html, key);
    assert.ok(!pages.has(value), `${page} and ${pages.get(value)} share the same ${key}: ${value}`);
    pages.set(value, page);
  }
}
console.log(`Sharing: ${count} pages, each with its own title, description and picture.`);
