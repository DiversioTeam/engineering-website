// Additional open-source projects to highlight outside the main Agentic Tools
// registry.
//
// Why a separate data file instead of hardcoding the cards in a page?
// - the homepage and community page both need the same list
// - project order is intentional and should be easy to review
// - adding/removing a repo should be a small data edit, not a page rewrite
export const openSourceProjects = [
  {
    name: "local-ci",
    repo: "DiversioTeam/local-ci-runner",
    category: "Developer workflow",
    description: "Runs your repo's checks on your own machine and posts the result to GitHub.",
    url: "https://github.com/DiversioTeam/local-ci-runner",
  },
  {
    name: "rex-agents",
    repo: "DiversioTeam/rex-agents",
    category: "Agents",
    description: "Lets coding agents in Rex read each other's work and ask for a second opinion.",
    url: "https://github.com/DiversioTeam/rex-agents",
  },
  {
    name: "rextop",
    repo: "DiversioTeam/rextop",
    category: "Agents",
    description: "Shows what coding agents left in memory, and what you can probably remove.",
    url: "https://github.com/DiversioTeam/rextop",
  },
  {
    name: "site-lens",
    repo: "DiversioTeam/site-lens",
    category: "Websites",
    description: "Checks a website's SEO, accessibility and AI search readiness from one local binary.",
    url: "https://github.com/DiversioTeam/site-lens",
  },
  {
    name: "pi-cmux",
    repo: "DiversioTeam/pi-cmux",
    category: "Shared runtime",
    description: "Split panes, workspace tabs and notifications for Pi in cmux.",
    url: "https://github.com/DiversioTeam/pi-cmux",
  },
  {
    name: "clickup-mcp",
    repo: "DiversioTeam/clickup-mcp",
    category: "MCP",
    description: "ClickUp tasks and workspaces for any MCP client.",
    url: "https://github.com/DiversioTeam/clickup-mcp",
  },
  {
    name: "gemini-cli-mcp",
    repo: "DiversioTeam/gemini-cli-mcp",
    category: "MCP",
    description: "Gemini CLI as an MCP server.",
    url: "https://github.com/DiversioTeam/gemini-cli-mcp",
  },
];
