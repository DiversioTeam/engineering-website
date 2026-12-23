// The part of docs/design-guidelines.md about writing that a script can check.
// It reads our own pages, stories, components and data. Not checked: the posts themselves
// (they're reposts) and the skill docs, which live in agent-skills-marketplace.
import { readdirSync, readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const list = (folder, ending) => readdirSync(new URL(folder, root), { recursive: true }).filter((file) => ending.test(file)).map((file) => `${folder}${file}`);
const files = [...list("src/pages/", /\.astro$/), ...list("src/components/", /\.astro$/), ...list("src/layouts/", /\.astro$/), ...list("src/stories/", /\.astro$/), ...list("src/scripts/", /\.ts$/), ...list("src/data/", /\.ts$/), "site.config.mjs"];

const everywhere = [
  [/—/, "has an em dash, use a comma or two sentences"],
  [/(?<=[\s.!?])[:;]-?[)DP(](?=[\s<"`']|$)/, "has an emoticon, those are for social posts"],
  [/\p{Emoji_Presentation}/u, "has an emoji"],
  [/\b(?:10x|game.chang\w+|leverag\w+|streamlin\w+|seamless\w*|robust|cutting.edge|best.in.class|world.class|supercharg\w+|unlock\w*|empower\w*|delve|landscape|multiplier|effortless\w*|blazing\w*|revolution\w+|at scale)\b/i, "sounds like marketing, say what it does"],
  [/\bDiversio (?:solved|learned|migrated|treats|built|believes|uses|moved)\b/, "talks about us from outside, say “we”"],
  [/\b(?:this is where it (?:got|gets)|here's the (?:thing|catch|twist)|then we found out|turns out that isn't|(?:was|is) the (?:easy|hard) part|(?:than|as) you'd think|than it sounds|that still isn't enough|sounds careful|the hard way)\b/i, "is a teaser, start with what happened"],
  [/\b(?:kinda|gotta|wanna)\b|\b(?:learnt|maths)\b/i, "doesn't fit how the rest of the site is written"],
];

// Comments and styles aren't copy. Lines are kept so that the line numbers stay right.
const blank = (text) => text.replace(/[^\n]/g, " ");
const copyOf = (source) => source.replace(/<style[\s\S]*?<\/style>/g, blank).replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, blank).replace(/(^|[\s;{}])\/\/[^\n]*/g, blank);
const problems = [];
for (const file of files) {
  const copy = copyOf(readFileSync(new URL(file, root), "utf8"));
  copy.split("\n").forEach((line, index) => {
    for (const [pattern, why] of everywhere) { const match = line.match(pattern); if (match) problems.push(`${file}:${index + 1} “${match[0].trim()}” ${why}`); }
  });
  if (!file.startsWith("src/stories/")) continue;
  const paragraphs = [...copy.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(([, text]) => text.replace(/<[^>]+>/g, "")).filter((text) => text.split(" ").length > 6);
  const prose = paragraphs.join("\n"), count = (pattern) => (prose.match(pattern) ?? []).length, words = prose.split(/\s+/).length;
  const so = paragraphs.filter((text) => /^So\b/.test(text)).length, softeners = count(/\b(?:quite|a bit|really|just|pretty much|kind of|sort of)\b/gi);
  if (so > 1) problems.push(`${file}: ${so} paragraphs start with “So”, one is enough`);
  if (count(/\bfirst version\b/gi) > 1) problems.push(`${file}: says “first version” ${count(/\bfirst version\b/gi)} times, once is enough`);
  if (softeners > 3) problems.push(`${file}: ${softeners} of “quite”, “a bit”, “really” or “just” in ${words} words, keep the ones that change the meaning`);
  if (count(/\bif\b[^.!?\n]{4,120}\bthen\b/gi) > 2) problems.push(`${file}: more than two “if … then”, most of them don't need the “then”`);
  if (/!(?=\s|$)/m.test(prose)) problems.push(`${file}: has an exclamation mark in a paragraph`);
}
for (const file of list("src/content/blog/", /\.md$/)) {
  const front = readFileSync(new URL(file, root), "utf8").split(/^---$/m)[1] ?? "";
  if (/^draft: true/m.test(front)) continue;
  const summary = front.match(/^summary: (.*)$/m)?.[1] ?? "";
  for (const [pattern, why] of everywhere) { const match = summary.match(pattern); if (match) problems.push(`${file}: the summary has “${match[0]}”, which ${why}`); }
  if (/\bThis is (?:how|why|what)\b/.test(summary)) problems.push(`${file}: the summary only says what the post is about, say what happened`);
  if (/\bDiversio\b/.test(summary)) problems.push(`${file}: the summary says “Diversio”, say “we”`);
}
if (problems.length) { console.error(`Writing: ${problems.length} to fix. See docs/design-guidelines.md.\n${problems.join("\n")}`); process.exit(1); }
console.log(`Writing: ${files.length} files follow the guidelines.`);
