#!/usr/bin/env python3
"""Incrusta la app FENIXOBD (dashboard/v2/index.html) en firmware/clio_scanner/index_html.h.

Correr desde la carpeta clio-scanner:
    python3 tools/build_v2.py     # arma dashboard/v2/index.html desde sus partes
    python3 tools/build_web.py    # la comprime y la mete en el firmware

Hay que volver a correrlo cada vez que se toca la app, antes de compilar.

La pagina va comprimida con gzip (de ~125 KB a ~35 KB): el ESP32 la manda tal
cual con "Content-Encoding: gzip" y el navegador la descomprime. Se sacan los
enlaces a Google Fonts porque en la red del equipo no hay internet (la app usa
la letra del sistema).
"""
import gzip
import pathlib
import re

root = pathlib.Path(__file__).resolve().parent.parent
src = root / "dashboard" / "v2" / "index.html"
dst = root / "firmware" / "clio_scanner" / "index_html.h"

html = src.read_text(encoding="utf-8")
html = re.sub(r'<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\s*', "", html)
if "fonts.googleapis" in html:
    raise SystemExit("quedo un enlace a Google Fonts")

gz = gzip.compress(html.encode("utf-8"), compresslevel=9, mtime=0)
lines = []
for i in range(0, len(gz), 20):
    lines.append("  " + ",".join(f"0x{b:02x}" for b in gz[i:i + 20]) + ",")

out = (
    "// Archivo generado por tools/build_web.py a partir de dashboard/v2/index.html. NO EDITAR A MANO.\n"
    "#pragma once\n#include <pgmspace.h>\n#include <stdint.h>\n#include <stddef.h>\n"
    f"static const size_t INDEX_HTML_GZ_LEN = {len(gz)};\n"
    "static const uint8_t INDEX_HTML_GZ[] PROGMEM = {\n" + "\n".join(lines) + "\n};\n"
)
dst.write_text(out, encoding="utf-8")
print(f"ok: {dst.relative_to(root)} ({len(html)} bytes de HTML -> {len(gz)} bytes gzip)")
