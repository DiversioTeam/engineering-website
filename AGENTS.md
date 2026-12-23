# AGENTS.md

## What This Repo Is

Astro static site for `engineering.diversio.com` (renders and deploys public
engineering pages). Agentic Tools content is source-owned by
`DiversioTeam/agent-skills-marketplace` (ASM) and resolved here at build time.

## Commands

```bash
npm install --package-lock=false
cp ../agent-skills-marketplace/website/src/data/marketplace.json src/data/marketplace.json
npm run build                    # Production static build
npm run dev                      # Local preview server
./scripts/checkout-asm.sh $(cat agent-skills-source.ref)
```

If ASM is not a sibling checkout, set
`export AGENT_SKILLS_REPO_DIR=/absolute/path/to/agent-skills-marketplace`.

## Non-Negotiable Rules & Gotchas

- **Do not hand-edit `src/data/marketplace.json`:** It is an untracked build
  artifact copied from ASM. Edit Agentic Tools docs in ASM
  (`plugins/*/skills/*/SKILL.md`, `pi-packages/*/README.md`,
  `pi-packages/*/skills/*/SKILL.md`).
- **Site config & content invariants:** Keep `agentSkillsRepoUrl` in
  `site.config.mjs` pointing at ASM (`/community` depends on it). Keep at most
  one blog post with `featured: true`. Every tool we show lives once in
  `src/data/tools.ts`; the homepage, `/tools`, the tool pages and `llms.txt`
  all read it.
- **Design and writing:** read [docs/design-guidelines.md](docs/design-guidelines.md)
  before changing anything a visitor can see: tone, colours, logos, characters,
  motion, demos and sharing. `scripts/check-writing.mjs` checks what a script can
  (em dashes, hype, teasers, repeated openings), a person has to read the rest.
- **Engineering stories:** one file per story in `src/stories/<group>/`. It shows
  up on the group's page and on a page of its own. Each needs something the
  reader can try. See [docs/editing-recipes.md](docs/editing-recipes.md).
- **Sharing:** every page needs its own title and description, and its picture is
  drawn from them during the build (`card` on the layout changes it). The build
  fails when two pages share one.
- **Not only the homepage:** look at every page you touch on a phone and a
  desktop. Show things with logos, characters or an exhibit before adding text.
- **Private tools:** Dev Center, Courage and other internal tools may be shown,
  but never link a private repo or show hostnames, client names, accounts,
  permissions or real conversations. Record demos in a throwaway repo. The build
  scans recordings, a person still has to look. See
  [docs/content-governance.md](docs/content-governance.md).
- **Visual inspection:** For layout, page, or OG image changes, preview locally
  (`npm run dev`) and open the pictures in `dist/og/` before finishing.

## Task Routes

Load deeper docs only when working on that area:

- [docs/maintainer-quickstart.md](docs/maintainer-quickstart.md) &
  [docs/editing-recipes.md](docs/editing-recipes.md) — fast task-to-file routing
  and edit recipes.
- [docs/architecture/overview.md](docs/architecture/overview.md) &
  [docs/route-ownership.md](docs/route-ownership.md) — split-repo model,
  ownership boundaries, and build/deploy flow.
- [docs/quality/gates.md](docs/quality/gates.md) — build gates, CI jobs, and
  recurring failures.
- [docs/runbooks/development.md](docs/runbooks/development.md) &
  [docs/local-dev.md](docs/local-dev.md) — daily loop, ASM pinning, and setup.
- [docs/runbooks/blog-authoring.md](docs/runbooks/blog-authoring.md),
  [docs/content-governance.md](docs/content-governance.md),
  [docs/editorial-workflow.md](docs/editorial-workflow.md) — blog frontmatter,
  ashwch.com cross-post workflow, and editorial governance.

## Completion & Permissions

- Local `npm run build` and `npm run dev` are safe locally without external writes.
- Require explicit authorization before pushing branches, opening PRs, or
  triggering deployments.
