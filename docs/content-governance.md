# Website Content Governance

This guide is for staff maintaining the Diversio Engineering website.

Use `README.md` for orientation, `docs/architecture/overview.md` for the split-repo model, `docs/route-ownership.md` for exact route ownership, this guide for page scope and ownership rules, `docs/editing-recipes.md` for common change tasks, and `docs/editorial-workflow.md` for page-vs-post judgment calls.

Use it when you need to answer:
- where should this content live?
- which file should I edit?
- what belongs on a top-level page versus a blog post?

If you already know what you want to change and just need the target file, jump to `docs/editing-recipes.md`.
If you are still deciding whether something belongs on a page, in shared data, or in a blog post, read `docs/editorial-workflow.md`.

## Top-level page scope

Keep each top-level page on one job:

- `/` = what we built, and the way in to everything else
- `/tools` = every tool we made, including the retired ones
- `/systems` = what the product runs on, and the problems we solved in it
- `/how-we-work` = how a change gets to production, habits, and what we expect from each other
- `/internships` = what interns worked on
- `/community` = how to follow, engage, contribute, and contact
- `/agentic-tools` = tools, packages, and docs surface
- `/blog/*` = depth, examples, and longer-form thinking

When in doubt:
- if it is a durable engineering habit, start with `/how-we-work`
- if it is something we built, start with `/tools`; the stack is on `/systems`
- if it explains a reusable tool/package, it probably belongs under `/agentic-tools` or `/docs`
- if it needs nuance or examples, write a blog post instead of expanding a top-level page

## Source repo resolution

The website depends on an `agent-skills-marketplace` checkout for tool docs and metadata.

For everyday local work, the documented resolution order prefers:
1. `AGENT_SKILLS_REPO_DIR`
2. the current git repo root when it contains `plugins/` and `pi-packages/`
3. `../agent-skills-marketplace`
4. `../vendor/agent-skills-marketplace`
5. `./vendor/agent-skills-marketplace`

The actual build/extraction code also probes a couple of additional fallback candidates.
See `docs/architecture/overview.md` and `docs/local-dev.md` for the fuller resolver details.

That keeps normal local builds fast and offline while still allowing future split-repo setups to point at an external checkout explicitly.

## Current sources of truth

- `site.config.mjs`
  - shared site name, routes, nav labels, and primary URLs
- `src/data/marketplace.json`
  - copied build artifact used by this repo at build time
  - canonical source: `agent-skills-marketplace/website/src/data/marketplace.json`
  - never hand-edit this copy here
- `src/data/engineering-principles.ts`
  - `/how-we-work` principles
- `src/stories/`
  - engineering stories about the product, how we work and the tools
- `src/data/engineering-stack.ts`, `src/data/journeys.ts`
  - the `/systems` map and what can be followed on it
- `src/data/tools.ts`
  - every tool we show: name, one-liner, status, dates, link
- `src/data/stage.ts`
  - homepage timeline stops, positions and connections
- `src/data/engineering-stack.ts`
  - stack layers and names
- `src/content/blog/*`
  - blog posts and editorial metadata
- `plugins/*/skills/*/SKILL.md`
  - canonical plugin skill behavior
- `pi-packages/*/README.md`
  - canonical Pi package surface docs

## Blog ordering rules

Published blog surfaces use:
- `src/utils/blog-posts.ts`
- `src/utils/sort-blog-posts.ts`
- `src/utils/pick-featured-blog-post.ts`

Archive ordering:
1. `publishDate` descending
2. `updatedDate` descending
3. slug
4. title

Hero/featured selection:
1. one post with `featured: true` and `sourceType: original`
2. otherwise one post with `featured: true`
3. otherwise newest original post
4. otherwise newest post of any type

Important:
- keep **at most one** `featured: true` post at a time
- if same-day ordering matters, use full datetime precision in `publishDate`

## Hero/support copy

Keep hero framing and short support blocks page-local unless they are clearly owned by one page family and likely to change independently from layout.

Use a scoped data file when:
- the copy belongs to one page family
- staff should be able to update it without touching markup
- the content is more durable than the surrounding layout

If the same support copy is not intentionally reused across multiple pages, do not create a generic shared intro file for it.

## Stack editing rules

Only add something to `src/data/engineering-stack.ts` if it is:
- part of the core product stack
- part of infrastructure or deployment
- part of design/analytics workflow
- or a truly important daily engineering tool

Prefer:
- a few names per layer, each one once

Avoid:
- turning the stack into an exhaustive inventory
- adding one-off tools that do not materially shape the work
- adding another layer unless the current layers clearly cannot hold the concept

## Showing internal tools

Dev Center, Courage and Naboo are private. Their pages under `/tools` are public overviews, not install guides or exports of private docs. They use `ToolLayout.astro` and are marked internal in `src/data/tools.ts`. Don't put them in the open marketplace catalog, and don't write as if a visitor can install them.

Never show: private repo links, hostnames, endpoints, account ids, permission mappings, client names, credentials or real conversations. Something being public elsewhere is not a reason to repeat every operational detail. Courage's example conversation is labelled as an illustration.

Where the copy comes from:
- https://ashwch.com/all-tools-should-now-have-two-users.html (October 26, 2026): Dev Center's app and CLI, isolated worktrees, Courage previews, and the usage numbers. Link to the article for measurements, and don't present them as current totals.
- The owner's October 27, 2026 update: Dev Center runs on developer computers and for Courage, Courage is used across the company. That's an adoption statement, not a count.
- November 2026: Crafting was retired, so it isn't listed as a place Dev Center runs.
- Commit counts and first dates in `src/data/stage.ts` come from each repo's git history.

Dev Center's screenshots and clips in `public/media/tools/` are from the same article and show a demo worktree. Keep the full article canonical on ashwch.com; the blog has a short repost.

What everything should look and sound like is in `docs/design-guidelines.md`. Motion stops offscreen, on "Hold still", and for people who ask for reduced motion. Recordings and clips play once and never with reduced motion or data saver on.

## Maintenance rule of thumb

If one change requires editing the same idea in multiple pages by hand, pause and ask whether the content should live in structured data instead.
