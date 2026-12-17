#!/usr/bin/env python3
"""Une las partes del tablero v2 (head.html + *.js) en dashboard/v2/index.html."""
import pathlib
d = pathlib.Path(__file__).resolve().parent.parent / 'dashboard' / 'v2'
js = '\n'.join((d / f).read_text(encoding='utf-8') for f in ['core.js', 'data.js', 'ui.js', 'ui2.js'])
html = (d / 'head.html').read_text(encoding='utf-8') + '<script>\n(function(){\n' + js + '\n})();\n</script>\n</body>\n</html>\n'
(d / 'index.html').write_text(html, encoding='utf-8')
print('index.html', len(html.encode()), 'bytes')
