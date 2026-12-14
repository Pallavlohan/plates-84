import pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent; W = ROOT / 'web'; OUT = ROOT / 'dist'; OUT.mkdir(exist_ok=True)
fonts = (ROOT / 'fonts' / 'fonts.css').read_text()
css = (W / 'rig.css').read_text() + '\n' + (W / 'app.css').read_text()
order = ['data.js', 'rig.js', 'body.js', 'engine.js', 'ui-core.js', 'ui-today.js', 'ui-train.js', 'ui-food.js', 'ui-progress.js', 'ui-flows.js']
js = '\n'.join((W / f).read_text() for f in order) + '\nwindow.U.init();\n'
html = (W / 'shell.html').read_text().replace('/*@FONTS*/', fonts).replace('/*@CSS*/', css).replace('/*@JS*/', js)
(OUT / 'index.html').write_text(html)
dev = (W / 'shell.html').read_text().replace('/*@FONTS*/', fonts).replace('/*@CSS*/', css).replace('/*@JS*/', '').replace('<script>\n\n</script>', ''.join(f'<script src="../web/{f}"></script>\n' for f in order) + '<script>window.U.init();</script>')
(OUT / 'dev.html').write_text(dev)
print('built', (OUT / 'index.html').stat().st_size, 'bytes')
