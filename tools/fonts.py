import base64, pathlib
from fontTools import subset
src = pathlib.Path("/usr/share/fonts/truetype/google-fonts/ofl")
faces = [("Anton", 400, src/"anton/Anton-Regular.ttf"),
         ("Fira Sans", 400, src/"firasans/FiraSans-Regular.ttf"),
         ("Fira Sans", 500, src/"firasans/FiraSans-Medium.ttf"),
         ("Fira Sans", 600, src/"firasans/FiraSans-SemiBold.ttf"),
         ("Fira Sans", 700, src/"firasans/FiraSans-Bold.ttf")]
uni = "U+0020-007E,U+00A0-00FF,U+2010-2027,U+2030-203A,U+2190-2199,U+2212,U+2264-2265,U+2022,U+2026,U+2122,U+2009,U+202F"
css = []
out = pathlib.Path("/home/claude/plates/fonts")
for fam, wt, path in faces:
    o = out / f"{path.stem}.woff2"
    opts = subset.Options(); opts.flavor = "woff2"; opts.layout_features = ["kern", "liga", "tnum", "frac", "case"]
    f = subset.load_font(str(path), opts)
    s = subset.Subsetter(opts); s.populate(unicodes=subset.parse_unicodes(uni)); s.subset(f)
    subset.save_font(f, str(o), opts)
    b = base64.b64encode(o.read_bytes()).decode()
    css.append(f"@font-face{{font-family:'{fam}';font-weight:{wt};font-style:normal;font-display:block;src:url(data:font/woff2;base64,{b}) format('woff2')}}")
    print(o.name, o.stat().st_size)
(out / "fonts.css").write_text("\n".join(css))
print("css", (out / "fonts.css").stat().st_size)
