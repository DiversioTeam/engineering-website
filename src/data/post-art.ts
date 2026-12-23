// What stands on a post's cover, on /blog, the homepage, the post itself and its share picture.
export interface PostArt { characters: string[]; stack: string[]; tone: "wash" | "ink" | "lime" | "pink" | "sand" }
const art: Record<string, PostArt> = {
  "all-tools-should-now-have-two-users": { characters: ["dev-center"], stack: ["claude-code"], tone: "wash" },
  "managing-context-metadata-django-pghistory": { characters: [], stack: ["postgresql", "django"], tone: "sand" },
  "evolving-engineering-recruitment-at-diversio-in-the-age-of-ai": { characters: ["diversio", "naboo"], stack: [], tone: "pink" },
  "no-code-by-hand-agentic-platform-acceleration": { characters: [], stack: ["claude-code", "codex", "pi"], tone: "lime" },
  "from-postman-to-bruno-how-ai-changed-our-api-workflow": { characters: [], stack: ["bruno", "django"], tone: "sand" },
  "protecting-our-own-tenant-in-a-multi-tenant-saas": { characters: ["diversio"], stack: ["postgresql", "aws"], tone: "ink" },
  "the-monolith-that-made-ai-actually-useful": { characters: [], stack: ["react", "django", "terraform", "github"], tone: "wash" },
  "how-we-use-ai-like-engineers": { characters: ["little-person"], stack: ["claude-code"], tone: "pink" },
  "autonomous-code-reviews": { characters: ["little-person"], stack: ["github"], tone: "wash" },
};
export const artOf = (slug: string): PostArt => art[slug] ?? { characters: ["diversio"], stack: [], tone: "wash" };
