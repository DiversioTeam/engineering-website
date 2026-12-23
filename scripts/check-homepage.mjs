import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Check rendered output, so the homepage can't drift from the pages it links to.
const dist = (path) => new URL(`../dist/${path}`, import.meta.url);
const homepage = readFileSync(dist("index.html"), "utf8");
const cells = [...homepage.matchAll(/<li\b[^>]*data-slug="([^"]+)"[^>]*>\s*<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
assert.equal(cells.length, 11, "every tool we run is on the stage, and the two best known retired ones");
for (const [, slug, href, inner] of cells) {
  assert.match(inner, /<strong[^>]*>[^<]+<\/strong>/, `${slug}: name is always visible`);
  assert.match(inner, /class="job"[^>]*>[^<]+</, `${slug}: says what it does`);
  assert.match(inner, new RegExp(`data-logo="${slug}"[^>]*>[\\s\\S]*<path`), `${slug}: shows its own logo`);
  const [path, anchor] = href.replace(/^\//, "").split("#");
  const page = readFileSync(dist(`${path}/index.html`), "utf8");
  if (anchor) assert.ok(page.includes(`id="${anchor}"`), `${slug}: #${anchor} exists`);
}
const ids = [...homepage.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
assert.equal(new Set(ids).size, ids.length, "ids are unique, so no logo borrows another one's colours");
assert.equal([...homepage.matchAll(/<h1\b/g)].length, 1);
const { siteConfig } = await import("../site.config.mjs");
for (const [page, text] of [["llms.txt", readFileSync(dist("llms.txt"), "utf8")], ["homepage", homepage.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/)?.[0] ?? ""]]) {
  assert.ok(text.includes(siteConfig.defaultDescription), `${page}: describes the site`);
  assert.doesNotMatch(text, /undefined/, page);
}
console.log(`Homepage: ${cells.length} logos, all named and linked to a real place.`);
