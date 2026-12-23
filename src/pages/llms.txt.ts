// https://llmstxt.org: a short, plain map of the site for language models.
import type { APIRoute } from "astro";
import { kindLabel, smallTools, tools } from "../data/tools";
import { getPublishedBlogPosts } from "../utils/blog-posts";
import { siteConfig } from "../../site.config.mjs";

export const GET: APIRoute = async () => {
  const url = (path: string) => (path.startsWith("http") ? path : siteConfig.siteUrl + path.replace(/\/?(#.*)?$/, "/$1"));
  const posts = await getPublishedBlogPosts();
  const body = [
    `# ${siteConfig.siteName}`, "", `> ${siteConfig.defaultDescription}`, "",
    "## Tools", "", ...tools.map((tool) => `- [${tool.name}](${url(tool.href)}): ${kindLabel[tool.kind]}. ${tool.line}`), ...smallTools.map((tool) => `- [${tool.name}](${tool.repo}): Open source. ${tool.line}`), "",
    "## Team", "", `- [How we work](${url("/how-we-work")}): what we care about, how a change ships, our stack`, `- [Interns](${url("/internships")}): what interns have built here`, "",
    "## Writing", "", ...posts.map((post) => `- [${post.data.title}](${url(`/blog/${(post.data.slug ?? post.id).replace(/\.md$/, "")}`)}): ${post.data.summary}`), "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
