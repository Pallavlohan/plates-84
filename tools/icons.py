from PIL import Image, ImageDraw, ImageFont
import pathlib
RES = pathlib.Path('./android/app/src/main/res')
FONT = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
INK, RED = (14, 20, 32, 255), (229, 65, 45, 255)
def plate(size, frac, mono=False, bg=None, rounded=False):
    S = size * 4
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if bg:
        if rounded: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=bg)
        else: d.ellipse([0, 0, S - 1, S - 1], fill=bg)
    r = S * frac / 2; c = S / 2
    col = (255, 255, 255, 255) if mono else RED
    d.ellipse([c - r, c - r, c + r, c + r], fill=col)
    if not mono:
        ri = r * 0.80
        d.ellipse([c - ri, c - ri, c + ri, c + ri], outline=(0, 0, 0, 52), width=max(2, int(S * 0.012)))
        rh = r * 0.30
    f = ImageFont.truetype(FONT, int(r * 0.92))
    tw = d.textlength('84', font=f)
    bbox = d.textbbox((0, 0), '84', font=f)
    th = bbox[3] - bbox[1]
    txt = (0, 0, 0, 0) if mono else (255, 255, 255, 255)
    if mono:
        m = Image.new('L', (S, S), 0); md = ImageDraw.Draw(m)
        md.text((c - tw / 2, c - th / 2 - bbox[1]), '84', font=f, fill=255)
        a = im.split()[3]; a = Image.composite(Image.new('L', (S, S), 0), a, m); im.putalpha(a)
    else:
        d.text((c - tw / 2, c - th / 2 - bbox[1]), '84', font=f, fill=txt)
    return im.resize((size, size), Image.LANCZOS)
dens = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
for k, m in dens.items():
    p = RES / f'mipmap-{k}'; p.mkdir(parents=True, exist_ok=True)
    fg = int(108 * m)
    plate(fg, 0.60).save(p / 'ic_launcher_foreground.png')
    plate(fg, 0.60, mono=True).save(p / 'ic_launcher_mono.png')
    lg = int(48 * m)
    plate(lg, 0.78, bg=INK, rounded=True).save(p / 'ic_launcher.png')
    plate(lg, 0.78, bg=INK).save(p / 'ic_launcher_round.png')
prev = Image.new('RGBA', (560, 200), (40, 40, 40, 255))
prev.paste(plate(192, 0.78, bg=INK, rounded=True), (10, 4), plate(192, 0.78, bg=INK, rounded=True))
fgi = plate(192, 0.60); bgc = Image.new('RGBA', (192, 192), INK); bgc.alpha_composite(fgi)
mask = Image.new('L', (192, 192), 0); ImageDraw.Draw(mask).ellipse([0, 0, 191, 191], fill=255)
prev.paste(bgc, (214, 4), mask)
mo = plate(192, 0.60, mono=True); mb = Image.new('RGBA', (192, 192), (60, 70, 90, 255)); mb.alpha_composite(mo)
prev.paste(mb, (418, 4), mask)
prev.save('./shots/icons.png')
print('icons ok')
