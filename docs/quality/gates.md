# Quality Gates

This repo does not currently have separate lint, unit-test, or dedicated type-check
wrapper commands. The primary gate is a clean Astro production build with the
correct ASM inputs present, with `scripts/check-writing.mjs` before it and
`scripts/check-homepage.mjs`, `scripts/check-tool-pages.mjs` and `scripts/check-sharing.mjs`
after it (all run through `npm run build`). The writing check reads our own copy and names the
line and the rule from `docs/design-guidelines.md`. The homepage
check verifies that every tool shows its own logo, is named and links to a real page, and that
`llms.txt` lists the tools. The tools check verifies each tool page, a small
private-link denylist, that recordings hold no home paths or credentials, that
videos never autoplay, that every internal link works, ends in a slash (added by `astro.config.mjs`) and skips redirects,
and the Dev Center repost's external canonical. It does not replace an editorial
privacy review: watch every new recording to the end before publishing it.

## Required Commands

```bash
# Sync the copied marketplace artifact from ASM
cp ../agent-skills-marketplace/website/src/data/marketplace.json src/data/marketplace.json

# Install dependencies when package.json changes or on first setup
npm install --package-lock=false

# Main verification gate
npm run build

# Optional: simulate CI's pinned ASM checkout locally
./scripts/checkout-asm.sh $(cat agent-skills-source.ref)
```

## Active Type Gate

- There is no separate `ty`, `pyright`, or `mypy` gate in this repo.
- The effective gate is `npm run build`, because Astro compilation catches route,
  import, schema, and many TypeScript/content errors during static generation.
- CI runs the same build with Node 24, so local success should be measured
  against that exact command path.

## Golden Rules

- Never hand-edit `src/data/marketplace.json`.
- Edit Agentic Tools docs in ASM, not in this repo.
- Keep only one `featured: true` blog post at a time.
- Add or retire a tool in `src/data/tools.ts`, never in a page.
- Keep `agentSkillsRepoUrl` pointed at ASM so `/community` contribution links stay correct.

## Common Failures

- Missing `src/data/marketplace.json`
  - Copy it from the ASM checkout before building.
- Build cannot find ASM source docs
  - Set `AGENT_SKILLS_REPO_DIR` or keep ASM as `../agent-skills-marketplace`.
- Multiple featured blog posts
  - Fix the frontmatter so only one post has `featured: true`.
- A logo on the homepage links nowhere
  - Its `href` in `src/data/tools.ts` has no built page.
- `Writing: … to fix`
  - Rewrite the sentence. Only change the list in `scripts/check-writing.mjs` if the rule itself is wrong.
- `"li" also styles the <li> in the text`
  - Put the demo's class in front of that selector in the story's `<style>`.
- Two pages share the same title, description or picture
  - Give one of them its own. `scripts/check-sharing.mjs` names both pages.
- LinkedIn still shows an old picture
  - The address changes with the picture, but LinkedIn keeps a page for about a week. Its Post Inspector fetches it again.
- Changed docs that are actually source-owned by ASM
  - Move the edit to ASM and then rebuild this repo against the new SHA/content.

## CI Notes

- Workflow: `.github/workflows/validate-website.yml`
  - Job: `build-website`
  - Verifies: checkout this repo, read `agent-skills-source.ref`, checkout ASM at that SHA, copy `marketplace.json`, install dependencies, run `npm run build`
- Workflow: `.github/workflows/deploy-website-cloudflare-pages.yml`
  - Job: `deploy-preview`
  - Verifies/builds: same build path, then deploys preview output to Cloudflare Pages for same-repo PRs or manual preview runs
  - Job: `deploy-production`
  - Verifies/builds: same build path, then deploys production from `main` or ASM `repository_dispatch`

## Environment And Runtime Expectations

- Local Node version must satisfy `>=22.12.0`.
- CI currently uses Node 24.
- Preview and production deploys require `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- `CLOUDFLARE_PAGES_PROJECT` defaults to `diversio-engineering` when unset.

## Current Harness Gap

The build is the main safety net today. If recurring failures start clustering
around a specific workflow, add a wrapper command, a focused doc, or a new CI
check rather than relying on tribal memory.
