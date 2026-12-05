"""Browser checks for per-capture notes; pass the extracted index.html path."""
import asyncio
import sys
from pathlib import Path

from playwright.async_api import async_playwright


async def main():
    index = Path(sys.argv[1]).resolve()
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await browser.new_context(viewport={"width": 1280, "height": 1200})
        page = await context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))

        await page.goto(index.as_uri(), wait_until="load")
        assert await page.locator("textarea.capture-note").count() == 39
        await page.screenshot(path="/tmp/browser/notes/index.png")

        desktop_note = page.get_by_role("textbox", name="Notes for Overview — Desktop")
        await desktop_note.fill("Review chart labels and tablet spacing")
        await desktop_note.press("Tab")
        assert await page.get_by_role("status", name="").count() >= 1
        assert await page.locator("#capture-note-2-status").inner_text() == "Saved on this device."

        search = page.get_by_role("searchbox", name="Search captures and notes")
        await search.fill("chart labels")
        assert await page.locator("main figure:visible").count() == 1
        assert await page.locator("main figure:visible img").get_attribute("alt") == "Overview — Desktop"
        await page.screenshot(path="/tmp/browser/notes/search.png")

        await page.reload(wait_until="load")
        desktop_note = page.get_by_role("textbox", name="Notes for Overview — Desktop")
        assert await desktop_note.input_value() == "Review chart labels and tablet spacing"
        await page.get_by_role("searchbox", name="Search captures and notes").fill("tablet spacing")
        assert await page.locator("main figure:visible").count() == 1

        mobile = await context.new_page(viewport={"width": 390, "height": 844})
        await mobile.goto(index.as_uri(), wait_until="load")
        assert await mobile.locator("textarea.capture-note").count() == 39
        assert await mobile.evaluate("document.documentElement.scrollWidth <= innerWidth")
        await mobile.screenshot(path="/tmp/browser/notes/mobile.png")

        assert not errors, errors
        print("PASS: 39 accessible note fields, local save/reload, note search, mobile width, no page errors")
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())