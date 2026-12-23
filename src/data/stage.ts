// The homepage stage. Positions are art-directed; growth is real.
//
// `commits` is each repository's commit count at the end of every stop below,
// from `git log` on 23 December 2026. just dev and little-person live inside
// another repository, so their numbers are the commits touching their own files there.
// The two retired tools that are only on /tools are left out. Only the
// log-scaled size reaches the page, never the counts themselves.
export interface Stop { id: string; label: string; note: string }

export const stops: Stop[] = [
  { id: "2022", label: "Sep 2022", note: "Naboo's first commit. It was an intern's project to keep track of what every pull request still needed." },
  { id: "2025", label: "Nov 2025", note: "We put our review and commit workflows into one repo as skills, so that every agent follows the same ones." },
  { id: "2026-02", label: "Feb 2026", note: "just dev landed as a single 6,737-line commit, so we could start everything with one command." },
  { id: "2026-05", label: "May 2026", note: "little-person started reviewing our pull requests in April. We added pi-cmux and Site Lens the month after." },
  { id: "2026-06", label: "Jun 2026", note: "We started moving our checks from hosted CI to our own machines with local-ci." },
  { id: "2026-10", label: "Oct 2026", note: "Dev Center replaced just dev. We also started Courage the same month, and it took over most of what Naboo was doing." },
  { id: "today", label: "Dec 2026", note: "rex-agents and rextop are the newest ones, mostly because we run a lot of agents side by side now." },
];

export interface Cell {
  slug: string;
  /** Centre of the logo, in percent of the stage. */
  x: number; y: number;
  /** Width at full growth, in percent of the stage width. */
  size: number;
  commits: number[];
  /** Index of the stop where it was retired. */
  retiredAt?: number;
}

export const cells: Cell[] = [
  { slug: "dev-center", x: 51, y: 27, size: 18, commits: [0, 0, 0, 0, 0, 246, 340] },
  { slug: "courage", x: 73.5, y: 43, size: 20.5, commits: [0, 0, 0, 0, 0, 639, 2279] },
  { slug: "local-ci", x: 56.5, y: 76, size: 14.5, commits: [0, 0, 0, 0, 13, 42, 67] },
  { slug: "agent-skills", x: 92, y: 15, size: 15, commits: [0, 21, 115, 189, 196, 289, 342] },
  { slug: "rex-agents", x: 92.5, y: 77, size: 12.5, commits: [0, 0, 0, 0, 0, 0, 129] },
  { slug: "site-lens", x: 38.5, y: 78, size: 11.5, commits: [0, 0, 0, 23, 23, 23, 56] },
  { slug: "rextop", x: 75, y: 84.5, size: 10, commits: [0, 0, 0, 0, 0, 0, 15] },
  { slug: "pi-cmux", x: 71, y: 10, size: 8.5, commits: [0, 0, 0, 13, 13, 15, 17] },
  { slug: "little-person", x: 92, y: 46.5, size: 11, commits: [0, 0, 0, 15, 15, 45, 150] },
  { slug: "naboo", x: 21.5, y: 80, size: 12, commits: [21, 327, 337, 353, 372, 381, 387], retiredAt: 5 },
  { slug: "just-dev", x: 6.5, y: 81, size: 9, commits: [0, 0, 3, 18, 20, 26, 29], retiredAt: 5 },
];

/** Who really depends on whom, among the tools we still run. The number overrides how far a line bends: pinned packages, or `.local-ci.toml` in the repo. */
export const threads: [string, string, number?][] = [
  ["courage", "dev-center"], ["courage", "local-ci"], ["courage", "agent-skills"],
  ["dev-center", "local-ci"], ["site-lens", "local-ci"], ["rextop", "local-ci"], ["rex-agents", "local-ci", 4],
  ["agent-skills", "pi-cmux"], ["agent-skills", "rex-agents", 150], ["little-person", "agent-skills"],
];

/** 0 before the first commit, then 0.45 to 1 on a log scale against its own final size. */
export function growth(cell: Cell, stop: number) {
  const now = cell.commits[stop];
  if (!now) return 0;
  return Math.round((0.45 + 0.55 * (Math.log(now + 1) / Math.log(Math.max(...cell.commits) + 1))) * 100) / 100;
}
