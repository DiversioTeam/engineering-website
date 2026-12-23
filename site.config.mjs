// Central website configuration.
//
// Why this file exists:
// - brand/domain strings were starting to drift across layouts, pages, and docs
// - the site is no longer a single landing page; it now has multiple sections
// - future changes like a hostname move or nav rename should happen in one place
//
// Mental model:
// - content pages decide *what they say*
// - this file decides *what the site is called*, *where sections live*, and
//   *which public GitHub destinations shared UI links should use*
//
// If you rename a section or move a top-level route, update this file first,
// then update any page copy that refers to the old name.
export const siteConfig = {
  siteName: "Diversio Engineering",
  siteUrl: "https://engineering.diversio.com",
  toolsSectionName: "Agent Skills",
  blogSectionName: "Writing",

  // Two distinct GitHub URLs — they serve different purposes:
  //
  // githubUrl (org-level)
  //   Used by: Header icon, Footer "GitHub" link
  //   Points to: https://github.com/DiversioTeam
  //   Why: General "find us on GitHub" link — not repo-specific.
  //
  // agentSkillsRepoUrl (repo-specific)
  //   Used by: /community contribution paths (featured repo card, issues, PRs, contributing guide)
  //   Points to: https://github.com/DiversioTeam/agent-skills-marketplace
  //   Why: The /community page has an Agentic Tools contribution section.
  //        Those links must point to the ASM repo where issues, PRs, and
  //        CONTRIBUTING.md actually live. Changing this to engineering-website
  //        would silently break every contribution link on /community.
  //
  // If a future page needs to link to the engineering-website repo itself,
  // add a separate engineeringWebsiteRepoUrl entry at that time.
  githubUrl: "https://github.com/DiversioTeam",
  agentSkillsRepoUrl: "https://github.com/DiversioTeam/agent-skills-marketplace",
  defaultDescription:
    "How we build Diversio: the systems it runs on, the problems we had to work out, how our team works, and the tools we made along the way.",
  routes: {
    home: "/",
    howWeWork: "/how-we-work",
    tools: "/tools",
    systems: "/systems",
    skillsCatalog: "/agentic-tools",
    docs: "/docs",
    skills: "/skills",
    pi: "/pi",
    blog: "/blog",
    community: "/community",
    internships: "/internships",
    security: "/security",
    terms: "/terms",
  },
  navItems: [
    // `peek` is the tool that looks out from under the header when you point at the link.
    { label: "Systems", href: "/systems", key: "systems", peek: "dev-center" },
    { label: "How we work", href: "/how-we-work", key: "howWeWork", peek: "little-person" },
    { label: "Tools", href: "/tools", key: "tools", peek: "" },
    { label: "Interns", href: "/internships", key: "internships", peek: "naboo" },
    { label: "Writing", href: "/blog", key: "blog", peek: "courage" },
  ],
};

export default siteConfig;
