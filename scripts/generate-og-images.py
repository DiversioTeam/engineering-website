#!/usr/bin/env python3
"""Generate branded Open Graph images for website pages.

Why this script exists
----------------------
The site now has many route types: hub pages, docs pages, skill pages, Pi pages,
and blog pages. A single default social image makes all of those links look the
same when shared in Slack, X, LinkedIn, or Discord.

This script keeps previews specific and repeatable:
- read marketplace metadata from the same JSON the site already uses
- read skill and blog frontmatter from repo-local source files
- generate static PNG assets into `website/public/og/`
- let page code reference those assets by stable file name

The site does not render OG images dynamically at request time.
That keeps previews deterministic and easy to cache.

Route naming convention
----------------------
A route usually maps to one predictable image name:

    /                      -> public/og-default.png
    /agentic-tools         -> public/og/agentic-tools.png
    /docs/dev-workflow     -> public/og/docs-dev-workflow.png
    /skills/dev-workflow   -> public/og/skill-dev-workflow.png
    /pi/dev-workflow       -> public/og/pi-dev-workflow.png
    /blog/my-post          -> public/og/blog-my-post.png

Typical workflow
----------------
1. Update marketplace metadata, skill docs, or blog frontmatter.
2. Re-run this script.
3. Rebuild the Astro site.
4. Check the generated page metadata and the PNG itself.

Commands:

    python3 website/scripts/generate-og-images.py
    cd website && npm run build
"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
MARKETPLACE_JSON = ROOT / "src" / "data" / "marketplace.json"
BLOG_DIR = ROOT / "src" / "content" / "blog"
OUTPUT_DIR = ROOT / "public" / "og"


def is_agent_skills_repo_root(candidate: Path) -> bool:
    return (candidate / "plugins").exists() and (candidate / "pi-packages").exists()


def resolve_source_repo_root() -> Path:
    configured = Path(os.environ["AGENT_SKILLS_REPO_DIR"]).expanduser().resolve() if os.environ.get("AGENT_SKILLS_REPO_DIR", "").strip() else None
    candidates = [
        configured,
        ROOT.parent,
        (ROOT.parent / "agent-skills-marketplace").resolve(),
        (ROOT.parent / "vendor" / "agent-skills-marketplace").resolve(),
        (ROOT / "vendor" / "agent-skills-marketplace").resolve(),
    ]
    for candidate in candidates:
        if candidate and is_agent_skills_repo_root(candidate):
            return candidate
    raise RuntimeError(
        "Could not locate the agent-skills-marketplace source repo. Set AGENT_SKILLS_REPO_DIR to a checkout containing plugins/ and pi-packages/."
    )


SOURCE_REPO_ROOT = resolve_source_repo_root()
PLUGINS_DIR = SOURCE_REPO_ROOT / "plugins"
PI_PACKAGES_DIR = SOURCE_REPO_ROOT / "pi-packages"

WIDTH = 1200
HEIGHT = 630
INK = "#231052"
PURPLE = "#5B34E9"
WASH = "#E3E3FF"
TANGERINE = "#FFD861"
PAPER = "#FFFFFF"
SOFT = "#E3E3FF"

FONT_DIR = ROOT / "public" / "fonts"
# Rendered from src/logos/*.svg by scripts/logos/render.py, so CI only needs Pillow.
LOGO_DIR = ROOT / "scripts" / "logos" / "png"


def load_font(name: str, size: int, weight: int) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(FONT_DIR / name), size=size)
    font.set_variation_by_axes([weight] if len(font.get_variation_axes()) == 1 else [weight, 100])
    return font


FONT_BRAND = load_font("plus-jakarta-sans.woff2", 30, 700)
FONT_TITLE = load_font("plus-jakarta-sans.woff2", 84, 700)
FONT_TITLE_LONG = load_font("plus-jakarta-sans.woff2", 62, 700)
FONT_BODY = load_font("noto-sans.woff2", 32, 400)
FONT_META = load_font("noto-sans.woff2", 26, 500)


def normalize_display_text(value: str) -> str:
    return (
        value.replace("\u2014", ": ")
        .replace("\u2013", "-")
        .replace("  ", " ")
        .strip()
    )


def draw_wrapped_text(
    draw: ImageDraw.ImageDraw,
    text: str,
    xy: tuple[int, int],
    font: ImageFont.ImageFont,
    fill: str,
    width_px: int,
    line_spacing: int = 10,
    max_lines: int | None = None,
) -> int:
    words = text.split()
    lines: list[str] = []
    current = ""

    for word in words:
        trial = word if not current else f"{current} {word}"
        if draw.textbbox((0, 0), trial, font=font)[2] <= width_px:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)

    if max_lines is not None and len(lines) > max_lines:
        lines = lines[:max_lines]
        lines[-1] = lines[-1].rstrip(" .,;") + "…"

    x, y = xy
    for line in lines:
        draw.text((x, y), line, font=font, fill=fill)
        bbox = draw.textbbox((x, y), line, font=font)
        y = bbox[3] + line_spacing
    return y


def identifier_to_title(identifier: str) -> str:
    return " ".join(part.upper() if len(part) <= 2 else part.capitalize() for part in identifier.split("-") if part)


def parse_frontmatter(raw: str) -> dict[str, object]:
    match = re.match(r"^---\n([\s\S]*?)\n---\n?", raw)
    if not match:
        return {}

    result: dict[str, object] = {}
    lines = match.group(1).splitlines()
    index = 0
    while index < len(lines):
        line = lines[index]
        scalar = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", line)
        if not scalar:
            index += 1
            continue

        key, raw_value = scalar.group(1), scalar.group(2).strip()
        if raw_value in {">",">-","|"}:
            block: list[str] = []
            index += 1
            while index < len(lines) and (lines[index].startswith(" ") or lines[index].startswith("\t")):
                block.append(lines[index].strip())
                index += 1
            result[key] = " ".join(part for part in block if part).strip()
            continue

        if raw_value == "":
            nested: dict[str, str] = {}
            index += 1
            while index < len(lines):
                nested_match = re.match(r"^\s+([A-Za-z0-9_-]+):\s*(.*)$", lines[index])
                if not nested_match:
                    break
                nested_key, nested_value = nested_match.group(1), nested_match.group(2).strip()
                nested[nested_key] = nested_value.strip().strip('"').strip("'")
                index += 1
            result[key] = nested
            continue

        cleaned = raw_value.strip().strip('"').strip("'")
        result[key] = cleaned
        index += 1

    return result


def markdown_title(raw: str, fallback: str) -> str:
    frontmatter = re.match(r"^---\n[\s\S]*?\n---\n?", raw)
    content = raw[frontmatter.end():] if frontmatter else raw
    match = re.search(r"^#\s+(.+)$", content, re.M)
    return match.group(1).strip() if match else fallback


def asset_slug(value: str) -> str:
    return value.replace("/", "-")


def create_card(*, title: str, description: str, footer_path: str, output: Path, logo: str = "agent-skills") -> None:
    """Render one card: what the page is, in the site's own type, next to a logo."""
    image = Image.new("RGB", (WIDTH, HEIGHT), WASH)
    draw = ImageDraw.Draw(image)
    art = Image.open(LOGO_DIR / f"{logo}.png").convert("RGBA").resize((430, 430), Image.LANCZOS)
    image.paste(art, (WIDTH - 470, 100), art)

    left = 72
    draw.text((left, 62), "Diversio Engineering", font=FONT_BRAND, fill=PURPLE)
    title = normalize_display_text(title)
    font = FONT_TITLE if len(title) <= 24 else FONT_TITLE_LONG
    y = draw_wrapped_text(draw, title, (left, 160), font, INK, width_px=640, line_spacing=10, max_lines=3)
    draw_wrapped_text(draw, normalize_display_text(description), (left, y + 26), FONT_BODY, INK, width_px=620, line_spacing=12, max_lines=2 if y > 370 else 3)
    draw.text((left, HEIGHT - 84), footer_path, font=FONT_META, fill=INK)

    output.parent.mkdir(parents=True, exist_ok=True)
    image.save(output, format="PNG", optimize=True)


def load_marketplace() -> dict:
    return json.loads(MARKETPLACE_JSON.read_text())


def collect_skill_docs() -> list[dict[str, str]]:
    marketplace = load_marketplace()
    plugin_lookup = {plugin["name"]: plugin for plugin in marketplace.get("plugins", [])}
    pi_lookup = {pkg["name"]: pkg for pkg in marketplace.get("piPackages", [])}
    skills: list[dict[str, str]] = []

    for path in PLUGINS_DIR.glob("*/skills/*/SKILL.md"):
        raw = path.read_text()
        frontmatter = parse_frontmatter(raw)
        skill_name = path.parent.name
        plugin_name = path.parents[2].name
        plugin = plugin_lookup.get(plugin_name, {})
        skills.append(
            {
                "name": skill_name,
                "title": markdown_title(raw, identifier_to_title(skill_name)).replace(" Skill", ""),
                "description": frontmatter.get("description", plugin.get("description", "Reusable skill from Diversio Engineering.")),
                "footer": f"engineering.diversio.com/skills/{skill_name}",
                "output": str(OUTPUT_DIR / f"skill-{skill_name}.png"),
            }
        )

    for path in PI_PACKAGES_DIR.glob("*/skills/*/SKILL.md"):
        raw = path.read_text()
        frontmatter = parse_frontmatter(raw)
        skill_name = path.parent.name
        package_name = path.parents[2].name
        pkg = pi_lookup.get(package_name, {})
        skills.append(
            {
                "name": skill_name,
                "title": markdown_title(raw, identifier_to_title(skill_name)).replace(" Skill", ""),
                "description": frontmatter.get("description", pkg.get("description", "Pi-local skill from Diversio Engineering.")),
                "footer": f"engineering.diversio.com/skills/{skill_name}",
                "output": str(OUTPUT_DIR / f"skill-{skill_name}.png"),
            }
        )

    return skills


def collect_blog_posts() -> list[dict[str, str]]:
    posts: list[dict[str, str]] = []
    for path in BLOG_DIR.glob("*.md"):
        raw = path.read_text()
        frontmatter = parse_frontmatter(raw)
        if frontmatter.get("draft", "false").lower() == "true":
            continue
        slug = str(frontmatter.get("slug") or path.stem)
        posts.append(
            {
                "slug": slug,
                "title": str(frontmatter.get("title", identifier_to_title(slug))),
                "description": str(frontmatter.get("summary", "Engineering writing from Diversio Engineering.")),
                "sourceType": str(frontmatter.get("sourceType", "original")),
                "footer": f"engineering.diversio.com/blog/{slug}",
                "output": str(OUTPUT_DIR / f"blog-{asset_slug(slug)}.png"),
            }
        )
    return posts


def main() -> None:
    marketplace = load_marketplace()
    plugins = marketplace.get("plugins", [])
    pi_packages = marketplace.get("piPackages", [])
    skill_docs = collect_skill_docs()
    blog_posts = collect_blog_posts()

    # Section-level pages.
    section_cards = [
        {
            "title": "Engineering at Diversio",
            "logo": "courage",
            "description": "The tools we build and use, and how we work.",
            "footer": "engineering.diversio.com/",
            "output": ROOT / "public" / "og-default.png",
        },
        {
            "logo": "dev-center",
            "title": "How we work",
            "description": "What we care about, and how a change gets to production.",
            "footer": "engineering.diversio.com/how-we-work",
            "output": OUTPUT_DIR / "how-we-work.png",
        },
        {
            "title": "Tools",
            "description": "The open source, internal and retired tools from our team.",
            "footer": "engineering.diversio.com/tools",
            "output": OUTPUT_DIR / "tools.png",
            "logo": "rextop",
        },
        {
            "title": "Dev Center",
            "description": "Runs our whole stack for every git worktree.",
            "footer": "engineering.diversio.com/tools/dev-center",
            "output": OUTPUT_DIR / "tools-dev-center.png",
            "logo": "dev-center",
        },
        {
            "title": "Courage",
            "description": "The agent we ask in Slack to look into things and fix them.",
            "footer": "engineering.diversio.com/tools/courage",
            "output": OUTPUT_DIR / "tools-courage.png",
            "logo": "courage",
        },
        {
            "title": "little-person",
            "description": "Our code reviewer. We request a review from it on GitHub.",
            "footer": "engineering.diversio.com/tools/little-person",
            "output": OUTPUT_DIR / "tools-little-person.png",
            "logo": "little-person",
        },
        {
            "title": "local-ci",
            "description": "Runs your repo's checks on your own machine.",
            "footer": "engineering.diversio.com/tools/local-ci",
            "output": OUTPUT_DIR / "tools-local-ci.png",
            "logo": "local-ci",
        },
        {
            "title": "rex-agents",
            "description": "Lets coding agents ask each other questions.",
            "footer": "engineering.diversio.com/tools/rex-agents",
            "output": OUTPUT_DIR / "tools-rex-agents.png",
            "logo": "rex-agents",
        },
        {
            "title": "rextop",
            "description": "Shows what your coding agents left in memory.",
            "footer": "engineering.diversio.com/tools/rextop",
            "output": OUTPUT_DIR / "tools-rextop.png",
            "logo": "rextop",
        },
        {
            "title": "Site Lens",
            "description": "SEO, accessibility and AI readiness checks in one binary.",
            "footer": "engineering.diversio.com/tools/site-lens",
            "output": OUTPUT_DIR / "tools-site-lens.png",
            "logo": "site-lens",
        },
        {
            "title": "Agent Skills",
            "description": "Our review, commit and release workflows as skills.",
            "footer": "engineering.diversio.com/agentic-tools",
            "output": OUTPUT_DIR / "agentic-tools.png",
        },
        {
            "title": "Agent Skills Docs",
            "description": "Maintainer docs for authoring, packaging, distribution, and validation.",
            "footer": "engineering.diversio.com/docs",
            "output": OUTPUT_DIR / "docs-index.png",
        },
        {
            "title": "Skill Docs",
            "description": "Deep documentation for individual plugin skills and Pi-local skills.",
            "footer": "engineering.diversio.com/skills",
            "output": OUTPUT_DIR / "skills-index.png",
        },
        {
            "title": "Pi Extensions",
            "description": "Pi package and extension docs for commands, tools, packaged skills, and install flows.",
            "footer": "engineering.diversio.com/pi",
            "output": OUTPUT_DIR / "pi-index.png",
        },
        {
            "title": "Contribute",
            "description": "How to contribute to the open Agent Skills repository across issues, pull requests, docs, and validation workflows.",
            "footer": "engineering.diversio.com/community",
            "output": OUTPUT_DIR / "community.png",
        },
        {
            "title": "Security",
            "description": "Security guidance for markdown skills, Pi package extensions, and published docs.",
            "footer": "engineering.diversio.com/security",
            "output": OUTPUT_DIR / "security.png",
        },
        {
            "title": "Interns",
            "description": "What interns at Diversio work on.",
            "footer": "engineering.diversio.com/internships",
            "output": OUTPUT_DIR / "internships.png",
            "logo": "naboo",
        },
        {
            "title": "Terms of Use",
            "description": "Terms for Diversio Engineering and its open-source tools and docs.",
            "footer": "engineering.diversio.com/terms",
            "output": OUTPUT_DIR / "terms.png",
        },
        {
            "title": "Page Not Found",
            "description": "The page you asked for is missing or has moved inside Diversio Engineering.",
            "footer": "engineering.diversio.com/404",
            "output": OUTPUT_DIR / "404.png",
        },
        {
            "title": "Writing",
            "description": "Mostly what we got wrong first.",
            "footer": "engineering.diversio.com/blog",
            "output": OUTPUT_DIR / "blog-index.png",
        },
        {
            "title": "Skill Docs",
            "description": "Deep documentation for individual skills across Agent Skills and Pi packages.",
            "footer": "engineering.diversio.com/skills",
            "output": OUTPUT_DIR / "skill-default.png",
        },
        {
            "title": "Package Docs",
            "description": "Bundle-level docs for plugins and Pi packages in Diversio Engineering.",
            "footer": "engineering.diversio.com/docs",
            "output": OUTPUT_DIR / "docs-default.png",
        },
        {
            "title": "Writing",
            "description": "Original posts and article pages from Diversio Engineering.",
            "footer": "engineering.diversio.com/blog",
            "output": OUTPUT_DIR / "blog-default.png",
        },
        {
            "title": "Pi Packages",
            "description": "Pi-native extensions, commands, tools, and packaged skills from Diversio Engineering.",
            "footer": "engineering.diversio.com/pi",
            "output": OUTPUT_DIR / "pi-package-default.png",
        },
    ]

    for card in section_cards:
        create_card(
            title=card["title"],
            description=card["description"],
            footer_path=card["footer"],
            output=card["output"],
            logo=card.get("logo", "agent-skills"),
        )

    # Bundle docs pages.
    for plugin in plugins:
        create_card(
            title=plugin["title"],
            description=plugin["description"],
            footer_path=f"engineering.diversio.com/docs/{plugin['name']}",
            output=OUTPUT_DIR / f"docs-{plugin['name']}.png",
        )

    for pkg in pi_packages:
        create_card(
            title=pkg["title"],
            description=pkg["description"],
            footer_path=f"engineering.diversio.com/docs/{pkg['name']}",
            output=OUTPUT_DIR / f"docs-{pkg['name']}.png",
        )

        create_card(
            title=pkg["title"],
            description=pkg["description"],
            footer_path=f"engineering.diversio.com/pi/{pkg['name']}",
            output=OUTPUT_DIR / f"pi-{pkg['name']}.png",
        )

    # Skill pages.
    for skill in skill_docs:
        create_card(
            title=skill["title"],
            description=skill["description"],
            footer_path=skill["footer"],
            output=Path(skill["output"]),
        )

    # Blog posts.
    for post in blog_posts:
        create_card(
            title=post["title"],
            description=post["description"],
            footer_path=post["footer"],
            output=Path(post["output"]),
        )


if __name__ == "__main__":
    main()
