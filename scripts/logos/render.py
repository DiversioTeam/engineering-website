"""Turn src/logos/*.svg into PNGs with the installed Chrome, for the social cards and for READMEs.

    uv run --with playwright python scripts/logos/render.py                 # 512 px into scripts/logos/png
    uv run --with playwright python scripts/logos/render.py SVG_DIR OUT_DIR
"""

import asyncio
import shutil
import sys
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[2]
SIZE = 512


async def main() -> None:
    source, out = map(Path, sys.argv[1:3]) if len(sys.argv) > 2 else (ROOT / "src" / "logos", ROOT / "scripts" / "logos" / "png")
    out.mkdir(parents=True, exist_ok=True)
    chrome = shutil.which("google-chrome") or shutil.which("chromium")
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=chrome)
        page = await browser.new_page(viewport={"width": SIZE, "height": SIZE})
        for svg in sorted(source.glob("*.svg")):
            art = svg.read_text().replace("<svg ", f'<svg style="display:block;width:{SIZE}px;height:{SIZE}px" ', 1)
            await page.set_content(f'<body style="margin:0;background:transparent">{art}')
            await page.screenshot(path=out / f"{svg.stem}.png", omit_background=True)
        await browser.close()


asyncio.run(main())
