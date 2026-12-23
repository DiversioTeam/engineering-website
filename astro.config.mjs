import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import { siteConfig } from "./site.config.mjs";
import { socialCards } from "./scripts/social-cards.mjs";

// Pages are served at /page/, and Cloudflare answers /page with a redirect.
// Templates keep the short form; the built links get the slash.
const slashLinks = {
  name: "slash-links",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      for (const entry of await readdir(fileURLToPath(dir), { recursive: true, withFileTypes: true })) {
        if (!entry.name.endsWith(".html")) continue;
        const file = `${entry.parentPath}/${entry.name}`;
        const html = await readFile(file, "utf8");
        await writeFile(file, html.replace(/(<a\b[^>]*?\shref="\/(?!\/)[^"#?.]*[^"#?.\/])(?=["#?])/g, "$1/"));
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: siteConfig.siteUrl,
  output: "static",
  integrations: [slashLinks, socialCards],
  // Preserve Astro 6's HTML whitespace semantics instead of Astro 7's JSX-style compression.
  compressHTML: true,
  build: {
    // Cloudflare-friendly: no inline assets > 4KB
    inlineStylesheets: "auto",
  },
  // Cloudflare-specific: ensure assets use content hashing for immutable caching
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
