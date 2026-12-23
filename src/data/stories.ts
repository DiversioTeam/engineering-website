// The engineering stories: src/stories/<tool>/<slug>.astro. Each one shows up in full on its
// tool's page and on a page of its own, so it can be shared with its own title and picture.
// A story file says what it is in `export const story`, and the rest is written like any page.
import { toolBySlug } from "./tools";
export interface StoryNote {
  title: string;
  /** One or two sentences. Lists, search results and the share picture use it. */
  line: string;
  order: number;
  /** Which part of engineering it belongs to, on /systems. */
  area?: string;
  /** Stack logos for the share picture. Without them it shows the tool. */
  stack?: string[];
}
type StoryModule = { default: (props: Record<string, never>) => unknown; story: StoryNote };
const files = import.meta.glob<StoryModule>("../stories/*/*.astro", { eager: true });

/** Where a group of stories lives. */
const pages: Record<string, { name: string; href: string }> = { systems: { name: "Systems", href: "/systems" }, "how-we-work": { name: "How we work", href: "/how-we-work" } };
export const homeOf = (group: string) => pages[group] ?? { name: toolBySlug(group).name, href: toolBySlug(group).href };
/** Stories about one of our tools, as opposed to the product or the team. */
export const isToolStory = (group: string) => !(group in pages);

export const stories = Object.entries(files).map(([path, file]) => {
  const [group, slug] = path.split("/").slice(-2).map((part) => part.replace(".astro", ""));
  if (!file.story) throw new Error(`${path} needs an exported "story".`);
  return { group, slug, ...file.story, href: `${homeOf(group).href}/${slug}`, Content: file.default };
}).sort((a, b) => a.order - b.order);
export type Story = (typeof stories)[number];
export const storiesOf = (group: string) => stories.filter((story) => story.group === group);
