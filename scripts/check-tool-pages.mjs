import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const dist = (path) => new URL(`../dist/${path}`, import.meta.url);
const read = (path) => readFileSync(dist(path), "utf8");
const exists = (href) => existsSync(dist(href.replace(/^\//, "")));

// These public pages must not turn into links to private places.
const privatePlaces = /team\.diversio\.com|internal-share\.diversio\.com|slack\.com\/archives|github\.com\/DiversioTeam\/(?:courage|dev-center|naboo|launchpad|monolith)(?:[\/"?#]|$)/i;

const index = read("tools/index.html");
const pages = readdirSync(dist("tools/"), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
assert.ok(pages.length >= 6);
for (const slug of pages) {
  const page = read(`tools/${slug}/index.html`);
  assert.equal([...page.matchAll(/<h1\b/g)].length, 1, `${slug}: one page heading`);
  assert.ok(index.includes(`href="/tools/${slug}/"`), `${slug}: listed on /tools`);
  assert.doesNotMatch(page, privatePlaces, slug);
  for (const [, tag] of page.matchAll(/<video\b([^>]*)>/g)) {
    assert.match(tag, /controls/); assert.match(tag, /preload="none"/); assert.doesNotMatch(tag, /autoplay/);
  }
  for (const [, href] of page.matchAll(/(?:src|poster|data-cast|data-cast-phone)="(\/(?:media|casts)\/[^"]+)"/g)) assert.ok(exists(href), `${slug}: ${href} is missing`);
}
assert.doesNotMatch(index, privatePlaces);
// A story's demo and its text share one <style>, so a bare "li { display: flex }" that is meant for the demo
// also breaks a list in the text. It happened once, so every rule for a plain tag has to name its demo first.
const storyFiles = readdirSync(new URL("../src/stories/", import.meta.url), { recursive: true }).filter((file) => file.endsWith(".astro"));
for (const file of storyFiles) {
  const source = readFileSync(new URL(`../src/stories/${file}`, import.meta.url), "utf8"), css = source.match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1] ?? "";
  const text = source.replace(/^---[\s\S]*?\n---/, "").replace(/<(Exhibit|style|script)\b[\s\S]*?<\/\1>/g, "");
  const tags = new Set([...text.matchAll(/<([a-z][a-z0-9]*)\b/g)].map(([, tag]) => tag));
  for (const [, selectors] of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{/g)) for (const selector of selectors.split(",")) {
    const tag = selector.trim().match(/^([a-z][a-z0-9]*)(?![\w-])/)?.[1];
    assert.ok(!tag || !tags.has(tag), `src/stories/${file}: "${selector.trim()}" also styles the <${tag}> in the text, put the demo's class in front of it`);
  }
}
// The same goes for the engineering stories, wherever they live.
const stories = storyFiles.map((file) => file.replace(".astro", "")).map((file) => (/^(systems|how-we-work)\//.test(file) ? file : file.startsWith("agent-skills/") ? file.replace("agent-skills", "agentic-tools") : `tools/${file}`));
for (const story of stories) {
  const page = read(`${story}/index.html`);
  assert.doesNotMatch(page, privatePlaces, story);
  assert.match(page, /data-share/, `${story}: can be shared`);
  assert.match(page, /class="exhibit/, `${story}: has something to try`);
}
for (const slug of ["dev-center", "courage", "little-person"]) assert.match(read(`tools/${slug}/index.html`), /private/i, `${slug}: says it is not public`);
for (const slug of ["courage", "little-person"]) assert.match(read(`tools/${slug}/index.html`), /This one is made up/, `${slug}: says its example is invented`);

// Terminal recordings are text, so check them for things that should never be public.
const secrets = /\/Users\/(?!Shared\/)|\/home\/(?!demo\b)|\/tmp\/claude|op:\/\/|gh[pousr]_[A-Za-z0-9]{20}|sk-[A-Za-z0-9-]{20}|AKIA[0-9A-Z]{16}|@diversio\.com/;
for (const file of readdirSync(dist("casts/"))) {
  const output = read(`casts/${file}`).trim().split("\n").slice(1).map((line) => JSON.parse(line)).filter((event) => event[1] === "o").map((event) => event[2]).join("");
  const match = output.replace(/\u001b\[[0-9;?]*[a-zA-Z]/g, "").match(secrets);
  assert.ok(!match, `${file}: contains "${match?.[0]}"`);
}

// Everything in these folders is published, so a file no page uses is a file nobody looked at.
const everyPage = readdirSync(dist(""), { recursive: true, withFileTypes: true }).filter((entry) => entry.name.endsWith(".html")).map((entry) => readFileSync(`${entry.parentPath}/${entry.name}`, "utf8")).join("\n");
const unused = ["casts", "media/tools"].flatMap((folder) => readdirSync(dist(`${folder}/`)).map((file) => `/${folder}/${file}`))
  // Phone clips are named by their stem, see src/scripts/media.ts.
  .filter((path) => !everyPage.includes(path) && !(/\.phone\.(mp4|jpg)$/.test(path) && everyPage.includes(`"${path.replace(/\.(mp4|jpg)$/, "")}"`)));
assert.deepEqual(unused, [], "published media that no page uses");

// The player is loaded by a script, so nothing else notices when it is missing (it was once, because of .gitignore).
const media = readFileSync(new URL("../src/scripts/media.ts", import.meta.url), "utf8");
const vendored = [...media.matchAll(/"(\/vendor\/[^"]+)"/g)].map(([, path]) => path);
assert.ok(vendored.length >= 2);
const tracked = execFileSync("git", ["ls-files", "public/vendor"], { cwd: new URL("..", import.meta.url), encoding: "utf8" });
for (const path of vendored) assert.ok(exists(path) && tracked.includes(`public${path}`), `${path}: is missing or not committed`);

// Every link inside the site has to go somewhere.
const redirects = new Set(readFileSync(dist("_redirects"), "utf8").split("\n").filter((line) => line.startsWith("/")).map((line) => line.split(/\s+/)[0]));
const broken = new Set();
for (const entry of readdirSync(dist(""), { recursive: true, withFileTypes: true })) {
  if (!entry.name.endsWith(".html")) continue;
  const html = readFileSync(`${entry.parentPath}/${entry.name}`, "utf8");
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)/g)) {
    if (href.startsWith("//")) continue;
    if (!/\.\w+$/.test(href) && !href.endsWith("/")) broken.add(`${href} (needs a trailing slash)`);
    else if (redirects.has(href)) broken.add(`${href} (goes through a redirect)`);
    else if (!exists(href) || (!/\.\w+$/.test(href) && href !== "/" && !exists(`${href.replace(/\/$/, "")}/index.html`))) broken.add(href);
  }
}
assert.deepEqual([...broken], [], "broken internal links");

const blogIndex = read("blog/index.html");
assert.match(blogIndex, /<h2 class="featured-post-title"[^>]*><a href="\/blog\/all-tools-should-now-have-two-users\/"/);
const repost = read("blog/all-tools-should-now-have-two-users/index.html");
assert.match(repost, /<link\b[^>]*rel="canonical"[^>]*href="https:\/\/ashwch\.com\/all-tools-should-now-have-two-users\.html"/);
assert.match(repost, /Originally published/);
console.log(`Tools: ${pages.length} pages and ${stories.length} stories, private boundaries kept, recordings clean, no broken links.`);
