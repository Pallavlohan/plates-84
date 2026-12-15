#!/usr/bin/env python3
"""Run the in-page UI checks (test/ui.check.js) and the stress test (test/stress.js) in headless Chrome.

No dependencies: it builds dist/ui-test.html (the app plus the checks) and reads the result back with
Chrome's --dump-dom. Exits 1 on any failed check or page error. Usage:

    python3 tools/ui_check.py [--only today,workout] [--width 393] [--height 817] [--no-build]

Chrome is found in this order: $CHROME_PATH, Playwright's chrome-headless-shell, Google Chrome, then
chromium or google-chrome on PATH. With none, the checks are skipped (exit 0) with a message.
"""
import argparse, glob, html, json, os, pathlib, re, shutil, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / 'dist' / 'ui-test.html'

ERRS = ("<script>window.__errs=[];addEventListener('error',e=>__errs.push('error: '+(e.message||e.type)));"
        "(()=>{const ce=console.error.bind(console);console.error=(...a)=>{__errs.push('console.error: '+a.map(String).join(' '));ce(...a);};})();</script>")

RUNNER = r"""<script>
addEventListener('load', () => setTimeout(() => {
  const h = new URLSearchParams(location.hash.slice(1)), shot = h.get('shot'), only = h.get('only') || '';
  if (shot) { try { window.UISHOT[shot](); } catch (e) { (window.__errs = window.__errs || []).push('shot: ' + e.message); } return; }
  const out = { pass: 0, fails: [] }, sel = only ? only.split(',') : null;
  if (!sel || sel.includes('stress')) {
    try { const r = JSON.parse(window.STRESS()); if (r.count) out.fails.push('stress: ' + r.count + ' errors: ' + r.errors.slice(0, 6).join(' | ')); else out.pass++; }
    catch (e) { out.fails.push('stress: threw ' + e.message); }
  }
  const r = window.UICHECK(only);
  out.pass += r.pass; out.fails = out.fails.concat(r.fails); out.errs = window.__errs || [];
  const p = document.createElement('pre'); p.id = 'uitest'; p.hidden = true; p.textContent = JSON.stringify(out); document.body.appendChild(p);
}, 300));
</script>"""


def build_page(build=True):
    """Write dist/ui-test.html from a fresh build of the app plus the fixture, stress test and checks."""
    if build or not (ROOT / 'dist' / 'index.html').exists():
        subprocess.run([sys.executable, str(ROOT / 'tools' / 'build.py')], check=True, stdout=subprocess.DEVNULL)
    page = (ROOT / 'dist' / 'index.html').read_text()
    fix = (ROOT / 'test' / 'state30.json').read_text().strip()
    stress = (ROOT / 'test' / 'stress.js').read_text().strip().rstrip(';')
    checks = (ROOT / 'test' / 'ui.check.js').read_text()
    for name, src in (('test/stress.js', stress), ('test/ui.check.js', checks)):
        if '</script' in src.lower():
            sys.exit(f'{name} must not contain a closing script tag')
    page = page.replace('<body>', '<body>' + ERRS, 1)
    tail = (f'<script>window.FIX30 = {fix};\nwindow.STRESS = function () {{ return {stress}\n}};\n</script>'
            f'<script>\n{checks}\n</script>{RUNNER}')
    head, sep, rest = page.rpartition('</body>')
    if not sep:
        sys.exit('dist/index.html has no </body>')
    PAGE.write_text(head + tail + sep + rest)
    return PAGE


def find_chrome():
    env = os.environ.get('CHROME_PATH')
    if env and os.path.exists(env):
        return env
    shells = glob.glob(os.path.expanduser(
        '~/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-*/chrome-headless-shell'))
    if shells:
        num = lambda p: int(re.search(r'chromium_headless_shell-(\d+)', p).group(1))
        return max(shells, key=num)
    mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    if os.path.exists(mac):
        return mac
    for name in ('chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable'):
        p = shutil.which(name)
        if p:
            return p
    return None


def run_chrome(chrome, url, width, height, extra, budget=30000):
    with tempfile.TemporaryDirectory(prefix='plates84-ui-') as prof:
        args = [chrome, '--headless', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
                '--touch-events=enabled', '--mute-audio', '--hide-scrollbars', '--no-first-run',
                f'--user-data-dir={prof}', f'--virtual-time-budget={budget}', f'--window-size={width},{height}']
        return subprocess.run(args + extra + [url], capture_output=True, text=True, timeout=300)


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--only', default='', help='comma-separated sections, e.g. today,workout')
    ap.add_argument('--width', type=int, default=393)
    ap.add_argument('--height', type=int, default=817)
    ap.add_argument('--no-build', action='store_true', help='use the existing dist/index.html')
    a = ap.parse_args()
    chrome = find_chrome()
    if not chrome:
        print('UI checks skipped: no Chrome found (set CHROME_PATH)')
        return 0
    page = build_page(not a.no_build)
    url = page.as_uri() + (f'#only={a.only}' if a.only else '')
    r = run_chrome(chrome, url, a.width, a.height, ['--dump-dom'])
    m = re.search(r'<pre id="uitest" hidden="">(.*?)</pre>', r.stdout, re.S) or re.search(r'<pre id="uitest"[^>]*>(.*?)</pre>', r.stdout, re.S)
    if not m:
        print('UI checks: no result from the page (it crashed or did not finish)')
        print('\n'.join(r.stderr.strip().splitlines()[-8:]))
        return 1
    res = json.loads(html.unescape(m.group(1)))
    fails, errs = res.get('fails', []), res.get('errs', [])
    print(f"UI checks: {res.get('pass', 0)} passed, {len(fails)} failed" + (f' at {a.width}x{a.height}' if (a.width, a.height) != (393, 817) else ''))
    for f in fails:
        print('  FAIL ' + f)
    for e in errs[:20]:
        print('  PAGE ' + e)
    return 1 if fails or errs else 0


if __name__ == '__main__':
    sys.exit(main())
