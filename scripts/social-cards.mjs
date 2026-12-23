// Draws the picture people see when a link is shared on LinkedIn, X or Slack.
//
// Runs after every build, over the finished pages, so a page can't be missed:
// BaseLayout leaves a small note in each page saying what its card shows, this
// draws it to dist/og/<path>.png and puts the final address into the page.
// The address ends in a hash of the picture, because LinkedIn and X keep the
// old one for days when the address stays the same.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";

const root = fileURLToPath(new URL("..", import.meta.url));
const { resolve } = createRequire(import.meta.url);
const font = (name, family, weight) => ({ name, weight, style: "normal", data: readFileSync(resolve(`@fontsource/${family}/files/${family}-latin-${weight}-normal.woff`)) });
const fonts = [font("Jakarta", "plus-jakarta-sans", 700), font("Noto", "noto-sans", 500), font("Noto", "noto-sans", 600)];
const seen = new Map();
const picture = (file) => {
  if (!seen.has(file)) {
    const type = file.endsWith(".svg") ? "image/svg+xml" : "image/png";
    seen.set(file, `data:${type};base64,${readFileSync(path.join(root, file)).toString("base64")}`);
  }
  return seen.get(file);
};
const character = (name) => picture(`src/logos/${name}.svg`);
export const stackFile = (name) => ["svg", "png"].map((type) => `public/logos/stack/${name}.${type}`).find((file) => existsSync(path.join(root, file)));

const h = (type, style, ...children) => ({ type, props: { style: { display: "flex", ...style }, children: children.flat().filter(Boolean) } });
const img = (src, size, style = {}) => ({ type: "img", props: { src, width: size, height: size, style: { objectFit: "contain", ...style } } });
const tile = (name, size) => h("div", { width: size, height: size, borderRadius: size * 0.24, background: "#ffffff", alignItems: "center", justifyContent: "center" }, img(picture(stackFile(name)), Math.round(size * 0.62)));
const tones = {
  wash: { back: "#e3e3ff", ink: "#231052", soft: "#3c2478", ground: "#231052", foot: "#f5f4fb" },
  ink: { back: "#231052", ink: "#ffffff", soft: "#d9d2f5", ground: "#160a36", foot: "#f5f4fb" },
  lime: { back: "#dce973", ink: "#231052", soft: "#2f1c5e", ground: "#231052", foot: "#f5f4fb" },
  pink: { back: "#f4dcfc", ink: "#231052", soft: "#3c2478", ground: "#231052", foot: "#f5f4fb" },
  sand: { back: "#f7ebd4", ink: "#231052", soft: "#3c2478", ground: "#231052", foot: "#f5f4fb" },
};

/** As many whole sentences as fit, so the text on a card never ends in "...". */
export function fit(text, room) {
  let kept = "";
  for (const sentence of text.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) ?? []) { if ((kept + sentence).length > room) break; kept += sentence; }
  if (kept) return kept.trim();
  const start = text.slice(0, room), end = Math.max(start.lastIndexOf(", "), start.lastIndexOf(": "), start.lastIndexOf("; "));
  const cut = start.slice(0, end > room * 0.4 ? end : start.lastIndexOf(" ")), open = cut.lastIndexOf(" (");
  return `${open > cut.lastIndexOf(")") ? cut.slice(0, open) : cut}.`;
}

/** card: { title, line, label, tone, characters: [], stack: [] } */
function draw({ title, line, label, tone = "wash", characters = [], stack = [], url }) {
  if (stack.length > 16) throw new Error(`The picture for "${title}" has ${stack.length} logos, and only 16 fit.`);
  const color = tones[tone] ?? tones.wash;
  const alone = characters.length === 1;
  const side = alone ? 400 : stack.length ? 430 : 0;
  const room = 1200 - 140 - (side ? side + 40 : 0);
  // Biggest size at which the title still fits in three lines (four when it has the whole width to itself).
  const lines = (size) => title.split(/\s+/).reduce(([count, used], word) => { const width = word.length * size * 0.56, next = used ? used + size * 0.27 + width : width; return next > room ? [count + 1, width] : [count, next]; }, [1, 0])[0];
  const longest = Math.max(...title.split(/\s+/).map((word) => word.length));
  const size = [104, 92, 80, 70, 62, 54, 48].find((candidate) => lines(candidate) <= (candidate > 80 ? 2 : 3) && longest * candidate * 0.58 <= room) ?? 44;
  return h("div", { width: 1200, height: 630, flexDirection: "column", background: color.back, color: color.ink, fontFamily: "Noto" },
    h("div", { flex: 1, padding: "56px 70px 0", justifyContent: "space-between", alignItems: characters.length > 1 ? "flex-start" : "center" },
      h("div", { flexDirection: "column", width: room },
        label && h("div", { fontSize: 28, fontWeight: 600, color: color.soft, marginBottom: 14 }, label),
        h("div", { fontFamily: "Jakarta", fontWeight: 700, fontSize: size, lineHeight: 1.04, letterSpacing: "-0.035em", display: "block", textWrap: "balance" }, title),
        line && h("div", { fontSize: 30, lineHeight: 1.4, color: color.soft, marginTop: 24, display: "block" }, fit(line, characters.length > 1 ? 130 : 150)),
      ),
      alone && h("div", { width: side, height: "100%", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: 24 }, stack.length > 0 && h("div", { gap: 18 }, stack.map((name) => tile(name, 104))), img(character(characters[0]), stack.length ? 320 : side, { marginBottom: -6 })),
      !characters.length && stack.length > 0 && h("div", { width: side, flexWrap: "wrap", justifyContent: "flex-end", gap: stack.length > 4 ? 16 : 24 },
        stack.map((name) => tile(name, stack.length > 4 ? 90 : 176))),
    ),
    characters.length > 1 && h("div", { height: 196, padding: "0 60px", justifyContent: "space-between", alignItems: "flex-end" },
      characters.map((name) => img(character(name), Math.min(190, 1040 / characters.length), { marginBottom: -4 }))),
    h("div", { height: 84, background: color.ground, color: color.foot, padding: "0 70px", alignItems: "center", justifyContent: "space-between", fontSize: 25, fontWeight: 600 },
      h("div", { alignItems: "center" }, img(picture("public/favicon.svg"), 38), h("div", { marginLeft: 16, fontFamily: "Jakarta", fontWeight: 700 }, "Diversio Engineering")),
      h("div", { color: "#cfc7ea", fontWeight: 500 }, url.length > 52 ? url.split("/").slice(0, 2).join("/") : url)),
  );
}

export const socialCards = {
  name: "social-cards",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      const dist = fileURLToPath(dir);
      const pages = (await readdir(dist, { recursive: true, withFileTypes: true })).filter((entry) => entry.name.endsWith(".html")).map((entry) => path.join(entry.parentPath, entry.name));
      const queue = [...pages];
      const work = async () => {
        for (let file = queue.pop(); file; file = queue.pop()) {
          const html = await readFile(file, "utf8");
          const note = html.match(/<script type="application\/json" data-card>([\s\S]*?)<\/script>/);
          if (!note) throw new Error(`${path.relative(dist, file)} has no social card. Does it use BaseLayout?`);
          const { address, ...card } = JSON.parse(note[1]);
          // A draft's link is private, so its picture can't show the real title or the link itself.
          if (address.includes("/blog/review/") && !(html.includes(`property="og:title" content="${card.title}"`) && html.includes(`property="og:description" content="${card.line}"`) && !card.url.includes("review")))
            throw new Error("The picture of a draft shows something about the draft.");
          const svg = await satori(draw(card), { width: 1200, height: 630, fonts });
          const png = new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng();
          await mkdir(path.dirname(path.join(dist, address)), { recursive: true });
          await writeFile(path.join(dist, address), png);
          const version = createHash("sha256").update(png).digest("hex").slice(0, 8);
          await writeFile(file, html.replace(note[0], "").replaceAll(`${address}"`, `${address}?v=${version}"`));
        }
      };
      await Promise.all(Array.from({ length: 4 }, work));
      logger.info(`${pages.length} social cards`);
    },
  },
};
