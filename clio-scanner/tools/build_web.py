#!/usr/bin/env python3
"""Incrusta dashboard/index.html en firmware/clio_scanner/index_html.h.

Correr desde la carpeta clio-scanner:  python3 tools/build_web.py
Hay que volver a correrlo cada vez que se toca el tablero, antes de compilar.
"""
import pathlib
import sys

root = pathlib.Path(__file__).resolve().parent.parent
src = root / "dashboard" / "index.html"
dst = root / "firmware" / "clio_scanner" / "index_html.h"

html = src.read_text(encoding="utf-8")
delim = "CLIOHTML"
if f"){delim}\"" in html:
    sys.exit("el HTML contiene el delimitador del raw string; cambiar `delim`")

out = (
    "// Archivo generado por tools/build_web.py a partir de dashboard/index.html. NO EDITAR A MANO.\n"
    "#pragma once\n#include <pgmspace.h>\n"
    f"static const char INDEX_HTML[] PROGMEM = R\"{delim}({html}){delim}\";\n"
)
dst.write_text(out, encoding="utf-8")
print(f"ok: {dst.relative_to(root)} ({len(html)} bytes de HTML)")
