// The stack, in one place: the map on /systems, the ground under the footer and the logo chips.
//
// Every logo is public/logos/stack/<slug>.svg or .png, a square mark that still reads at 24px.
// `use` is one factual sentence about what it does for us. Check it against the code before changing it.
export interface StackItem { slug: string; name: string; use: string; href?: string }
export interface StackLayer { slug: string; label: string; /** Why this part of the stack looks like it does. */ why: string; items: StackItem[] }

export const engineeringStack: StackLayer[] = [
  {
    slug: "apps", label: "What people use", why: "The Diversio dashboard shows survey results, and Optimo is our app for HR teams. Both are React apps, and they share one component library.",
    items: [
      { slug: "react", name: "React", use: "Both apps are written in it. The Diversio dashboard is older and still has some Redux-Saga in it, Optimo doesn't." },
      { slug: "typescript", name: "TypeScript", use: "Types for both apps and for the shared components, so a wrong prop is caught when we build it." },
      { slug: "vite", name: "Vite", use: "Builds both apps and runs them locally." },
      { slug: "diversio", name: "Our design system", use: "The buttons, charts and tables that all our apps share. It's a package, and each app decides when to upgrade." },
      { slug: "storybook", name: "Storybook", use: "Every shared component has its stories here, more than 450 files of them, so you can see it on its own before using it." },
      { slug: "figma", name: "Figma", use: "Where a new screen usually starts, before it turns into components." },
      { slug: "astro", name: "Astro", use: "Builds this website." },
    ],
  },
  {
    slug: "backend", label: "Backend", why: "One Django project that we've been working on for years. Everything is in one place, which also makes it easier for agents to find things.",
    items: [
      { slug: "django", name: "Django", use: "Runs the whole product. The older APIs use Django REST Framework, and the newer ones use Django Ninja with typed schemas." },
      { slug: "python", name: "Python", use: "The backend, the background workers and all of our analysis code." },
      { slug: "bruno", name: "Bruno", use: "Our API requests live in the repo as files, 767 of them, so they get reviewed along with the code they call." },
    ],
  },
  {
    slug: "data", label: "Data", why: "Almost everything is in PostgreSQL. We only add something else when it has a job that PostgreSQL shouldn't be doing. New ideas start in a notebook, and most of them never have to become product code.",
    items: [
      { slug: "postgresql", name: "PostgreSQL", use: "Holds all of the product's data." },
      { slug: "redis", name: "Redis", use: "The cache, and the queues for background jobs. Slow analysis has its own queue so that it can't hold up notifications." },
      { slug: "mixpanel", name: "Mixpanel", use: "Tells us which parts of the product people actually use." },
      { slug: "sentry", name: "Sentry", use: "Where errors show up, usually before anyone tells us about them." },
      { slug: "jupyter", name: "Jupyter", use: "For looking at data before we decide what to build with it." },
      { slug: "colab", name: "Colab", use: "The same thing when we need a GPU, like for training a small model." },
    ],
  },
  {
    slug: "platform", label: "Where it runs", why: "Everything is written down as code, so a change to a server gets a pull request like any other change.",
    items: [
      { slug: "aws", name: "AWS", use: "Runs the backend in containers, and serves the dashboard's files." },
      { slug: "cloudflare", name: "Cloudflare", use: "Serves one of our frontends, and this website." },
      { slug: "docker", name: "Docker", use: "Builds the images that the backend runs in." },
      { slug: "terraform", name: "Terraform", use: "Describes the infrastructure. Our shared modules have versions, and each environment picks one." },
      { slug: "terragrunt", name: "Terragrunt", use: "Puts those modules together for each environment." },
    ],
  },
  {
    slug: "delivery", label: "How it ships", why: "The checks run on our own machines now, and hosted CI is mostly for deploying.",
    items: [
      { slug: "slack", name: "Slack", use: "Where a lot of the work starts, usually with someone asking Courage about something." },
      { slug: "github", name: "GitHub", use: "Issues, pull requests and reviews, including the ones little-person does." },
      { slug: "githubactions", name: "GitHub Actions", use: "Deploys some of our repos, like this website and one of the frontends." },
      { slug: "circleci", name: "CircleCI", use: "Deploys the backend and the main dashboard. It used to run our tests as well." },
      { slug: "pytest", name: "pytest", use: "The backend tests. We only run the ones that a change can break, and then all of them before a release." },
      { slug: "cypress", name: "Cypress", use: "Clicks through the main dashboard from start to end." },
    ],
  },
  {
    slug: "languages", label: "What our tools are built with", why: "Rust or Go when we want a single file that starts right away, and TypeScript when most of the work is talking to other services.",
    items: [
      { slug: "rust", name: "Rust", use: "Dev Center, rextop and our finance engine are written in it. The finance engine helps us close the books every month, and no AI model touches the numbers." },
      { slug: "go", name: "Go", use: "local-ci and Site Lens are written in it. Each of them is a single file that runs on Mac and Linux." },
      { slug: "nodejs", name: "Node.js", use: "Runs Courage and rex-agents, which are both written in TypeScript." },
      { slug: "sqlite", name: "SQLite", use: "Courage and Site Lens both keep their state in a SQLite file." },
      { slug: "homebrew", name: "Homebrew", use: "How you install most of our open source tools, all from one tap." },
    ],
  },
  {
    slug: "machines", label: "On our own machines", why: "Everyone picks their own editor and terminal. The things that start the product and check the code are the same for all of us.",
    items: [
      { slug: "rex", name: "Rex", use: "The terminal a lot of our agents run in, on our laptops and on servers. rex-agents and rextop are both made for it." },
      { slug: "zed", name: "Zed", use: "The editor some of us use." },
      { slug: "cmux", name: "cmux", use: "A terminal made for having a lot of agents open. pi-cmux is our library for it." },
      { slug: "ghostty", name: "Ghostty", use: "The other terminal you'll see on our screens." },
      { slug: "uv", name: "uv", use: "Installs Python and all the packages. It also takes care of the virtualenvs." },
      { slug: "ruff", name: "Ruff", use: "Formats and lints the Python code, on every commit." },
    ],
  },
  {
    slug: "agents", label: "Agents", why: "We use a few of them, because they're good at different things and they find each other's mistakes.",
    items: [
      { slug: "claude-code", name: "Claude Code", use: "Writes and reviews a lot of our code." },
      { slug: "codex", name: "Codex", use: "Writes and reviews most of the rest, and is often the second opinion." },
      { slug: "gemini", name: "Antigravity", use: "Google's agent. We mostly ask it for another view on a plan." },
      { slug: "pi", name: "Pi", use: "A small open source agent that you can extend. Several of our packages are for it." },
    ],
  },
];

/** Every technology by its slug, with the layer it belongs to. */
export const technology = (slug: string) => {
  const found = engineeringStack.flatMap((layer) => layer.items.map((item) => ({ ...item, layer: layer.slug }))).find((item) => item.slug === slug);
  if (!found) throw new Error(`"${slug}" is not in the stack.`);
  return found;
};

/** What the tools stand on in the footer. */
export const ground = ["react", "typescript", "vite", "storybook", "django", "python", "postgresql", "redis", "aws", "cloudflare", "terraform", "github", "circleci", "slack", "rust", "go", "rex", "claude-code", "codex", "pi"].map(technology);
