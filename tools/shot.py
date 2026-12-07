import sys, os, asyncio
from playwright.async_api import async_playwright
async def main(url, out, w, h, full):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None, args=["--no-sandbox","--allow-file-access-from-files"])
        pg = await b.new_page(viewport={"width": int(w), "height": int(h)})
        msgs = []
        pg.on("console", lambda m: msgs.append(f"{m.type}: {m.text}"))
        pg.on("pageerror", lambda e: msgs.append(f"PAGEERROR: {e}"))
        await pg.goto(url)
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=out, full_page=full == "1")
        for m in msgs: print(m)
        await b.close()
asyncio.run(main(*sys.argv[1:6]))
