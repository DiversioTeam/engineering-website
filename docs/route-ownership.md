# Route Ownership

This file documents which repo owns each public route at `engineering.diversio.com`.

## Why this split exists

The site renders from one repo (`engineering-website`) but some content lives in another (`agent-skills-marketplace`). This is deliberate:

- **Agentic Tools content is source-owned by the tools repo.** Skill definitions, package READMEs, and catalog metadata are maintained alongside the tools they describe. Copying them into this repo would create drift.
- **The broader engineering site is editorially independent.** How-we-work, tool pages, blog posts, and community pages are maintained here without coupling to tool releases.
- **One deployment, one domain.** Visitors see a single cohesive site at `engineering.diversio.com`. The split is a build-time concern, not a user-facing one.

**Column meanings**:
- **Rendered by**: which repo builds and deploys this page.
- **Source of truth**: which repo owns the canonical content. For Agentic Tools routes the content lives in `agent-skills-marketplace` and is resolved at build time via `site-docs.ts` extraction.

## Top-level routes

| Route | Rendered by | Source of truth |
|---|---|---|
| `/` (hub) | engineering-website | engineering-website (data files in repo) |
| `/systems` | engineering-website | engineering-website (`src/data/engineering-stack.ts`, `src/data/journeys.ts`) |
| `/how-we-work` | engineering-website | engineering-website |
| `/systems/<story>`, `/how-we-work/<story>`, `/tools/<tool>/<story>`, `/agentic-tools/<story>` | engineering-website | engineering-website (`src/stories/`) |
| `/tools` | engineering-website | engineering-website (`src/data/tools.ts`) |
| `/tools/<tool>` | engineering-website | engineering-website (`src/pages/tools/`; internal tools get a public overview, not their private docs) |
| `/llms.txt` | engineering-website | engineering-website (generated from `src/data/tools.ts`) |
| `/community` | engineering-website | engineering-website |
| `/internships` | engineering-website | engineering-website |
| `/agentic-tools` | engineering-website | agent-skills-marketplace (`marketplace.json`, catalog metadata) |
| `/blog` | engineering-website | engineering-website (`src/content/blog/`) |
| `/authors` | engineering-website | engineering-website (derived from blog content) |
| `/security` | engineering-website | engineering-website (static page) |
| `/terms` | engineering-website | engineering-website (static page) |
| `/404` | engineering-website | engineering-website (static page) |

## Agentic Tools deep-doc routes

| Route | Rendered by | Source of truth |
|---|---|---|
| `/docs` | engineering-website | agent-skills-marketplace (plugin/package index from `site-docs.ts`) |
| `/docs/<plugin-or-package>` | engineering-website | agent-skills-marketplace (`plugins/*`, `pi-packages/*` via `site-docs.ts`) |
| `/skills` | engineering-website | agent-skills-marketplace (skill index from `site-docs.ts`) |
| `/skills/<skill>` | engineering-website | agent-skills-marketplace (`plugins/*/skills/*/SKILL.md` via `site-docs.ts`) |
| `/pi` | engineering-website | agent-skills-marketplace (package index from `site-docs.ts`) |
| `/pi/<package>` | engineering-website | agent-skills-marketplace (`pi-packages/*/README.md` via `site-docs.ts`) |

## Static and support routes

| Route | Rendered by | Source of truth |
|---|---|---|
| `/_headers` | engineering-website | engineering-website (`public/_headers`) |
| `/_redirects` | engineering-website | engineering-website (`public/_redirects`) |
| `/og/*` (share pictures) | engineering-website | engineering-website (drawn during the build by `scripts/social-cards.mjs`) |
| `/casts/*` (terminal recordings), `/media/tools/*` (screenshots, clips) | engineering-website | engineering-website |
| `/systems/dev-center`, `/systems/courage`, `/registry` | redirects | `public/_redirects` |
| `/favicon.svg` | engineering-website | engineering-website |
| `/diversio-logo.svg` | engineering-website | engineering-website |

## Source resolution

The new repo resolves Agentic Tools content from an `agent-skills-marketplace` checkout at build time. Resolution order:

1. `AGENT_SKILLS_REPO_DIR` environment variable
2. Current git repo root (when it contains `plugins/` and `pi-packages/`)
3. `../` (parent directory)
4. `../agent-skills-marketplace` (sibling checkout)
5. `../vendor/agent-skills-marketplace` (vendored sibling)
6. `vendor/agent-skills-marketplace` (vendored in-project)

`src/data/site-docs.ts` does this during the build.

## Key boundaries

- **`agent-skills-marketplace`** is the canonical source for all tool docs, skill definitions, package READMEs, and catalog metadata. Edits to these must happen in ASM, not in `engineering-website`.
- **`engineering-website`** owns all page rendering, shared layouts, components, styles, blog content, and the production deployment. Edits to page structure, site identity, or editorial content happen here.
- **`marketplace.json`** in this repo is a build artifact (`src/data/marketplace.json`). It is copied from the ASM checkout before each build. It is not committed source. Do not hand-edit it. The canonical source is ASM's `website/src/data/marketplace.json`.

## Workflow ownership

Who owns each CI/deploy concern after the split.

| Concern | Owner | Notes |
|---|---|---|
| Build validation (PR gate) | engineering-website | `.github/workflows/validate-website.yml` |
| Preview deploys (PR review) | engineering-website | `.github/workflows/deploy-website-cloudflare-pages.yml` (same-repo PRs only) |
| Production deploys (push to main) | engineering-website | Same workflow, production job, uses `agent-skills-source.ref` lock file |
| Production deploys (ASM content update) | engineering-website (triggered by ASM) | `repository_dispatch` from ASM with exact SHA overrides lock file |
| Trigger dispatch (ASM main merge) | agent-skills-marketplace | ASM repo: `.github/workflows/trigger-engineering-website-deploy.yml` (main-only) |
| ASM-local build validation | agent-skills-marketplace | ASM repo: `.github/workflows/validate-website.yml` (read-only, does not deploy) |
| Old ASM deploy workflow | RETIRED | ASM repo: `.github/workflows/deploy-website-cloudflare-pages.yml` has `if: false` on all jobs |
| Cloudflare Pages project | engineering-website | Project `diversio-engineering`, credentials in repo secrets |
| Domain (engineering.diversio.com) | Cloudflare Pages | Configured in Cloudflare dashboard, not in repo |

## Related docs

- `docs/architecture/overview.md` — split-repo model and core code paths
- `docs/local-dev.md` — local development setup and fast-path workflow
- `docs/maintainer-quickstart.md` — common tasks and which files to edit
- `docs/quality/gates.md` — build gates and CI behavior
- `docs/content-governance.md` — page scope and source-of-truth rules
- `docs/editing-recipes.md` — "change X → edit Y" reference
- `docs/editorial-workflow.md` — page vs post vs shared-data decisions
