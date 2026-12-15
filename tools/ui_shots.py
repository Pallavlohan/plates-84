#!/usr/bin/env python3
"""Screenshot named screens of the app in headless Chrome, at phone size, into shots/v2/<name>.png.

The screens are the shot('<name>', ...) setups in test/ui.check.js. Usage:

    python3 tools/ui_shots.py [NAME ...] [--width 393] [--height 817] [--scale 1]

With no names, every screen is captured. shots/ is git-ignored.
"""
import argparse, pathlib, re, sys

import ui_check

OUT = ui_check.ROOT / 'shots' / 'v2'


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('names', nargs='*')
    ap.add_argument('--width', type=int, default=393)
    ap.add_argument('--height', type=int, default=817)
    ap.add_argument('--scale', type=float, default=1)
    a = ap.parse_args()
    known = re.findall(r"""shot\('([\w-]+)'""", (ui_check.ROOT / 'test' / 'ui.check.js').read_text())
    names = a.names or known
    bad = [n for n in names if n not in known]
    if bad:
        print('Unknown screens: ' + ', '.join(bad) + '\nKnown: ' + ', '.join(known))
        return 1
    chrome = ui_check.find_chrome()
    if not chrome:
        print('Screenshots skipped: no Chrome found (set CHROME_PATH)')
        return 0
    page = ui_check.build_page(True)
    OUT.mkdir(parents=True, exist_ok=True)
    failed = 0
    for n in names:
        path = OUT / f'{n}.png'
        r = ui_check.run_chrome(chrome, page.as_uri() + f'#shot={n}', a.width, a.height,
                                [f'--screenshot={path}', f'--force-device-scale-factor={a.scale}'], budget=4000)
        if r.returncode or not path.exists():
            failed += 1
            print(f'FAILED {n}: ' + ' '.join(r.stderr.strip().splitlines()[-3:]))
        else:
            print(path.relative_to(ui_check.ROOT))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
