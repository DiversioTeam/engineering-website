// Every tool we show, in one place. Used by the homepage stage, /tools and the
// tool pages. Long stories live in src/pages/tools/<slug>.astro.
//
// `kind` decides where it is listed:
//   open     -> anyone can install it
//   internal -> we can talk about it, not link to it
//   retired  -> we stopped using it, or most of it
export type ToolKind = "open" | "internal" | "retired";

export interface Tool {
  slug: string;
  name: string;
  kind: ToolKind;
  /** Four or five words, shown under the name on the homepage. */
  job: string;
  /** What it did before we retired it, for the homepage timeline's earlier years. */
  usedTo?: string;
  /** One sentence for lists. */
  line: string;
  href: string;
  language: string;
  since: string;
  until?: string;
  repo?: string;
  install?: string;
  /** What it is built with or made for, as slugs from engineering-stack.ts. Shown on its page. */
  stack?: string[];
}

const github = (repo: string) => `https://github.com/DiversioTeam/${repo}`;

export const tools: Tool[] = [
  {
    slug: "dev-center", stack: ["rust"], name: "Dev Center", kind: "internal", language: "Rust", since: "Oct 2026", href: "/tools/dev-center",
    job: "Runs our stack per worktree",
    line: "An app and a CLI for running our whole stack. Every git worktree gets its own database, ports and URLs, and we share the same live terminals with our agents.",
  },
  {
    slug: "courage", stack: ["typescript", "nodejs", "sqlite", "slack"], name: "Courage", kind: "internal", language: "TypeScript", since: "Oct 2026", href: "/tools/courage",
    job: "Our agent in Slack",
    line: "The agent we ask in Slack to look into something, fix it or put up a preview. It opens and reviews pull requests as well, and we do the merging.",
  },
  {
    slug: "little-person", stack: ["python", "github"], name: "little-person", kind: "internal", language: "Python", since: "Apr 2026", href: "/tools/little-person",
    job: "Reviews pull requests",
    line: "Our code reviewer. We request a review from it on GitHub, and it leaves comments and approves the pull request or asks for changes.",
  },
  {
    slug: "local-ci", stack: ["go", "github"], name: "local-ci", kind: "open", language: "Go", since: "Jun 2026", href: "/tools/local-ci", repo: github("local-ci-runner"),
    job: "CI on your own machine", install: "brew install diversioteam/tap/local-ci",
    line: "Runs a repo's checks on your own machine and posts the result to GitHub for the exact commit it tested.",
  },
  {
    slug: "rex-agents", stack: ["typescript", "nodejs", "rex"], name: "rex-agents", kind: "open", language: "TypeScript", since: "Dec 2026", href: "/tools/rex-agents", repo: github("rex-agents"),
    job: "Lets agents talk to each other", install: "brew install diversioteam/tap/rex-agents",
    line: "Lets Claude Code, Codex, Antigravity and Pi find each other in Rex, read each other's sessions and ask for a second opinion.",
  },
  {
    slug: "rextop", stack: ["rust", "rex"], name: "rextop", kind: "open", language: "Rust", since: "Dec 2026", href: "/tools/rextop", repo: github("rextop"),
    job: "Finds agent leftovers", install: "brew install diversioteam/tap/rextop",
    line: "Shows what your coding agents left in memory and what you can probably remove.",
  },
  {
    slug: "site-lens", stack: ["go", "sqlite"], name: "Site Lens", kind: "open", language: "Go", since: "May 2026", href: "/tools/site-lens", repo: github("site-lens"),
    job: "Checks websites", install: "brew install diversioteam/tap/site-lens",
    line: "Crawls a site and checks its SEO, accessibility and how ready it is for AI search, all on your own machine.",
  },
  {
    slug: "agent-skills", name: "Agent Skills", kind: "open", language: "Markdown", since: "Nov 2025", href: "/agentic-tools", repo: github("agent-skills-marketplace"),
    job: "Our workflows as skills", install: "claude plugin marketplace add DiversioTeam/agent-skills-marketplace",
    line: "Our review, commit, release and docs workflows as skills that work in Claude Code, Codex, Pi and Antigravity.",
  },
  {
    slug: "pi-cmux", name: "pi-cmux", kind: "open", language: "TypeScript", since: "May 2026", href: "/tools#pi-cmux", repo: github("pi-cmux"),
    job: "Split panes for Pi",
    line: "A small library that our Pi extensions use for opening panes and workspaces in cmux.",
  },
  {
    slug: "naboo", name: "Naboo", kind: "retired", language: "Python", since: "Sep 2022", until: "Oct 2026", href: "/tools#naboo",
    job: "Mostly retired now", usedTo: "Watches our PRs",
    line: "Used to look after our pull requests, CI and releases. Most of that has moved to local-ci and Courage, so it only does one small thing on GitHub now.",
  },
  {
    slug: "just-dev", name: "just dev", kind: "retired", language: "Shell", since: "Feb 2026", until: "Oct 2026", href: "/tools#just-dev",
    job: "Replaced by Dev Center", usedTo: "Starts the stack",
    line: "One command to start everything in tmux or Docker. We kept it going for eight months and 34 pull requests, and then replaced it with Dev Center.",
  },
  {
    slug: "launchpad", name: "Launchpad", kind: "retired", language: "Go", since: "Mar 2026", until: "Oct 2026", href: "/tools#launchpad",
    job: "Set up laptops for AI tools",
    line: "A desktop app that set up a laptop for Claude and Codex, made for people here who don't use a terminal.",
  },
  {
    slug: "survey-validator", name: "SurveyMonkey validator", kind: "retired", language: "Python", since: "Mar 2026", until: "Nov 2026", href: "/tools#survey-validator",
    job: "Checked surveys before launch",
    line: "Checked our SurveyMonkey surveys and documents for mistakes before they went out. The checks are still in use, they're just part of Courage now.",
  },
];

/** Small ones without a logo or a page: listed on /tools, /community and llms.txt. */
export const smallTools = [
  { name: "clickup-mcp", line: "ClickUp tasks for any MCP client.", repo: github("clickup-mcp") },
  { name: "gemini-cli-mcp", line: "Gemini CLI as an MCP server.", repo: github("gemini-cli-mcp") },
];

export const toolBySlug = (slug: string) => {
  const tool = tools.find((candidate) => candidate.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
};

export const kindLabel: Record<ToolKind, string> = { open: "Open source", internal: "Internal", retired: "Retired" };
