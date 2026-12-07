import sys, json, asyncio
from playwright.async_api import async_playwright
import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "dist" / "index.html").as_uri()
CHROME = os.environ.get("CHROME_PATH") or None  # unset = Playwright's bundled Chromium
SHOTS = ROOT / "shots" / "ui"
SHOTS.mkdir(parents=True, exist_ok=True)
def mockdate(iso):
    return """(() => { const fixed = new Date('%s').getTime(); const D = Date; const off = fixed - D.now();
      class MD extends D { constructor(...a) { if (a.length === 0) super(D.now() + off); else super(...a); } static now() { return D.now() + off; } }
      window.Date = MD; })();""" % iso
async def run(scen):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        for sc in scen:
            ctx = await b.new_context(viewport={"width": 400, "height": 860}, device_scale_factor=2, has_touch=True, is_mobile=True)
            pg = await ctx.new_page()
            errs = []
            pg.on("console", lambda m: errs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
            pg.on("pageerror", lambda e: errs.append(f"PAGEERROR: {e}"))
            await pg.add_init_script(mockdate(sc.get("date", "2026-12-03T20:00:00")))
            if sc.get("state") is not None:
                await pg.add_init_script("localStorage.setItem('plates84.v1', %s);" % json.dumps(json.dumps(sc["state"])))
            await pg.goto(URL)
            await pg.wait_for_timeout(500)
            for a in sc["actions"]:
                kind = a[0]
                try:
                    if kind == "click": await pg.click(a[1], timeout=3000); await pg.wait_for_timeout(a[2] if len(a) > 2 else 450)
                    elif kind == "eval": r = await pg.evaluate(a[1]); (print("  eval ->", str(r)[:300]) if r is not None else None); await pg.wait_for_timeout(350)
                    elif kind == "wait": await pg.wait_for_timeout(a[1])
                    elif kind == "scroll": await pg.evaluate(f"(document.querySelector('{a[1]}')||document.scrollingElement).scrollTop = {a[2]}"); await pg.wait_for_timeout(300)
                    elif kind == "shot": await pg.screenshot(path=str(SHOTS / f"{a[1]}.png")); print("  shot", a[1])
                    elif kind == "fill": await pg.fill(a[1], a[2]); await pg.press(a[1], "Enter"); await pg.wait_for_timeout(300)
                except Exception as e:
                    errs.append(f"ACTION {a[:2]} failed: {str(e).splitlines()[0]}")
            print(sc["name"], "errors:" if errs else "clean", *errs[:12], sep="\n  " if errs else " ")
            await ctx.close()
        await b.close()
scen = json.load(open(sys.argv[1]))
asyncio.run(run(scen))
