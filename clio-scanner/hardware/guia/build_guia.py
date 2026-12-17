#!/usr/bin/env python3
"""Arma la guia interactiva de armado (index.html) con el dibujo real de la placa.

Entradas: placa.json (export_geo.py), bom.json (gen_bom.py), guia.css, guia.js
Salida:   index.html (un solo archivo, es lo que se publica como artefacto)
"""
import html
import json
import math
import os

HERE = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(HERE, "placa.json"), encoding="utf-8"))
BOM = json.load(open(os.path.join(HERE, "bom.json"), encoding="utf-8"))
FPS = {f["ref"]: f for f in G["fps"]}
W, H = G["w"], G["h"]
BX, BY, K = 282, 78, 10          # origen de la placa en el dibujo y px por mm
VW, VH = 1290, 720


def pad(ref, n):
    for p in FPS[ref]["pads"]:
        if p["n"] == str(n):
            return p["p"]
    raise KeyError((ref, n))


def f(v):
    return f"{v:.3f}".rstrip("0").rstrip(".")


# ------------------------------------------------------------------ la placa
def board_svg():
    o = []
    o.append(f'<rect x="0" y="0" width="{W}" height="{H}" rx="2" fill="#0e4a35" stroke="#072a1e" stroke-width=".25"/>')
    # pistas de la cara de arriba, apenas mas claras que la mascara
    o.append('<g fill="none" stroke="#16624a" stroke-linecap="round">')
    for t in G["tracks"]:
        if t["l"] == "F":
            o.append(f'<line x1="{t["a"][0]}" y1="{t["a"][1]}" x2="{t["b"][0]}" y2="{t["b"][1]}" stroke-width="{t["w"]}"/>')
    o.append("</g>")
    # serigrafia
    o.append(f'<path d="{"".join(G["silkpaths"])}" fill="none" stroke="#e9f1ec" stroke-width=".13" stroke-linecap="round" opacity=".9"/>')
    o.append('<g fill="#e9f1ec" font-family="ui-monospace,Menlo,Consolas,monospace" dominant-baseline="central">')
    for s in G["silk"]:
        if s["l"] != "F":
            continue
        anc = {-1: "start", 0: "middle", 1: "end"}[s.get("j", 0)]
        rot = f' transform="rotate({-s["rot"]} {s["p"][0]} {s["p"][1]})"' if s["rot"] else ""
        wt = ' font-weight="700"' if s.get("b") else ""
        o.append(f'<text x="{s["p"][0]}" y="{s["p"][1]}" font-size="{f(s["s"] * 1.28)}" text-anchor="{anc}"{rot}{wt}>{html.escape(s["t"])}</text>')
    o.append("</g>")
    # islas de soldar
    for fp in G["fps"]:
        for p in fp["pads"]:
            x, y = p["p"]
            if not p["n"]:      # agujero de montaje
                o.append(f'<circle cx="{x}" cy="{y}" r="1.1" fill="#0b0f14" stroke="#072a1e" stroke-width=".2"/>')
                continue
            sx, sy = p["sx"], p["sy"]
            if p["rot"] in (90.0, 270.0):
                sx, sy = sy, sx
            if p["sh"] == "c":
                if abs(sx - sy) < 0.01:
                    o.append(f'<circle cx="{x}" cy="{y}" r="{f(sx / 2)}" fill="#d9b45b"/>')
                else:
                    o.append(f'<rect x="{f(x - sx / 2)}" y="{f(y - sy / 2)}" width="{sx}" height="{sy}" rx="{f(min(sx, sy) / 2)}" fill="#d9b45b"/>')
            else:
                o.append(f'<rect x="{f(x - sx / 2)}" y="{f(y - sy / 2)}" width="{sx}" height="{sy}" rx=".15" fill="#d9b45b"/>')
            o.append(f'<circle cx="{x}" cy="{y}" r="{f(p["drill"] / 2)}" fill="#0b0f14"/>')
    return "\n".join(o)


# ------------------------------------------------------------- componentes
BAND = {"negro": "#111", "marron": "#7b3f00", "rojo": "#e02020", "naranja": "#ff8c00", "amarillo": "#ffd60a",
        "verde": "#2e9e4f", "violeta": "#8a3fc0", "dorado": "#d4af37"}
RCOL = {"4,7k": ["amarillo", "violeta", "rojo"], "2,2k": ["rojo", "rojo", "rojo"], "15k": ["marron", "verde", "naranja"],
        "22k": ["rojo", "rojo", "naranja"], "47k": ["amarillo", "violeta", "naranja"], "100k": ["marron", "negro", "amarillo"],
        "330": ["naranja", "naranja", "marron"], "510": ["verde", "marron", "marron"]}


def solder(ref):
    return "".join(f'<circle cx="{p["p"][0]}" cy="{p["p"][1]}" r=".62" fill="#cfd6dc" stroke="#8b949e" stroke-width=".1"/>'
                   for p in FPS[ref]["pads"])


def axial(ref, L, D, body, extra):
    """Componente acostado entre sus dos islas. `extra(L, D)` dibuja en el sistema del cuerpo (pata 1 a la izquierda)."""
    a, b = pad(ref, 1), pad(ref, 2)
    cx, cy = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
    o = f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}" stroke="#b9c0c7" stroke-width=".55" stroke-linecap="round"/>' + solder(ref)
    o += f'<g transform="translate({f(cx)} {f(cy)}) rotate({f(ang)})">{body(L, D)}{extra(L, D)}</g>'
    return o


def res(ref):
    fp = FPS[ref]
    big = "0309" in fp["fpn"]
    L, D = (9.0, 3.2) if big else (6.3, 2.5)
    cols = RCOL[fp["val"]]

    def body(L, D):
        return (f'<rect x="{-L/2}" y="{-D/2}" width="{L}" height="{D}" rx="{f(D*0.42)}" fill="#dcc08f" stroke="#8a6a3a" stroke-width=".15"/>')

    def bands(L, D):
        o = ""
        for i, c in enumerate(cols):
            x = -L * 0.33 + i * L * 0.17
            o += f'<rect x="{f(x)}" y="{-D/2}" width="{f(L*0.09)}" height="{D}" fill="{BAND[c]}"/>'
        o += f'<rect x="{f(L*0.27)}" y="{-D/2}" width="{f(L*0.08)}" height="{D}" fill="{BAND["dorado"]}"/>'
        return o
    return axial(ref, L, D, body, bands)


def diode(ref):
    v = FPS[ref]["val"]
    if v == "1N4148":
        L, D, fill, st, band = 3.9, 1.9, "#ff8c42", "#b35a1a", "#111"
    elif v == "1N5819":
        L, D, fill, st, band = 5.2, 2.7, "#1b1d21", "#5d6670", "#cfd6dc"
    else:
        L, D, fill, st, band = 7.4, 3.6, "#1b1d21", "#5d6670", "#cfd6dc"

    def body(L, D):
        return f'<rect x="{-L/2}" y="{-D/2}" width="{L}" height="{D}" rx="{f(D*0.22)}" fill="{fill}" stroke="{st}" stroke-width=".15"/>'

    def bnd(L, D):      # la banda va del lado de la pata 1 (catodo)
        return f'<rect x="{f(-L/2 + L*0.1)}" y="{-D/2}" width="{f(L*0.14)}" height="{D}" fill="{band}"/>'
    return axial(ref, L, D, body, bnd)


def to92(ref):
    fp = FPS[ref]
    c = pad(ref, 2)
    fx, fy = fp["flat"]
    ang = math.degrees(math.atan2(fy, fx)) - 90
    name = fp["val"][-3:]
    o = solder(ref)
    o += (f'<g transform="translate({c[0]} {c[1]}) rotate({f(ang)})">'
          '<path d="M-1.75 1.6A2.4 2.4 0 1 1 1.75 1.6Z" fill="#1b1d21" stroke="#6b7480" stroke-width=".15"/>'
          '<line x1="-1.6" y1="1.6" x2="1.6" y2="1.6" stroke="#aab4bf" stroke-width=".22"/>'
          f'<text x="0" y="-.35" transform="rotate({f(-ang)} 0 -.35)" font-size="1.15" fill="#e6edf3" text-anchor="middle" dominant-baseline="central" font-weight="700">{name}</text>'
          "</g>")
    return o


def elec(ref):
    a, b = pad(ref, 1), pad(ref, 2)
    cx, cy = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    r = 3.15 if "6.3" in FPS[ref]["fpn"] else 2.5
    ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
    lab = "47µ" if r > 3 else "22µ"
    k = r * 0.45
    return (f'<g transform="translate({f(cx)} {f(cy)}) rotate({f(ang)})">'
            f'<circle r="{r}" fill="#1d2d52" stroke="#0e1830" stroke-width=".2"/>'
            f'<path d="M{f(k)} {f(-math.sqrt(r*r-k*k))}A{r} {r} 0 0 1 {f(k)} {f(math.sqrt(r*r-k*k))}Z" fill="#cfd6dc"/>'
            f'<circle r="{f(r*0.62)}" fill="#aeb7c2" stroke="#7d8792" stroke-width=".12"/>'
            f'<path d="M{f(-r*0.4)} 0H{f(r*0.4)}M0 {f(-r*0.4)}V{f(r*0.4)}" stroke="#7d8792" stroke-width=".14"/>'
            f'<text x="{f(k + (r-k)/2)}" y="0" transform="rotate({f(-ang)} {f(k + (r-k)/2)} 0)" font-size="1.5" fill="#111" text-anchor="middle" dominant-baseline="central" font-weight="700">−</text>'
            f'<text x="{f(-r*0.62)}" y="{f(-r*0.62)}" transform="rotate({f(-ang)} {f(-r*0.62)} {f(-r*0.62)})" font-size="1.3" fill="#fff" text-anchor="middle" dominant-baseline="central" font-weight="700">+</text>'
            f'</g>'
            f'<text x="{f(cx)}" y="{f(cy + r + 0.1)}" font-size="1.05" fill="#fff" text-anchor="middle" font-weight="700" stroke="#0e4a35" stroke-width=".35" paint-order="stroke">{lab}</text>')


def blob(ref, rx, ry, fill, st, label=""):
    a, b = pad(ref, 1), pad(ref, 2)
    cx, cy = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
    o = solder(ref) + f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{rx}" ry="{ry}" transform="rotate({f(ang)} {f(cx)} {f(cy)})" fill="{fill}" stroke="{st}" stroke-width=".15"/>'
    if label:
        o += f'<text x="{f(cx)}" y="{f(cy)}" font-size="1.05" fill="#111" text-anchor="middle" dominant-baseline="central" font-weight="700">{label}</text>'
    return o


def reg(ref):
    x, y, w, h = FPS[ref]["bb"]
    x, y, w, h = x + 0.3, y + 0.3, w - 0.6, h - 0.6
    return (f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx=".5" fill="#15181d" stroke="#6b7480" stroke-width=".18"/>'
            f'<text x="{f(x + w/2)}" y="{f(y + h*0.33)}" font-size="1.7" fill="#e6edf3" text-anchor="middle" dominant-baseline="central" font-weight="700">REG 5 V</text>'
            f'<text x="{f(x + w/2)}" y="{f(y + h*0.6)}" font-size="1.0" fill="#8b9bb0" text-anchor="middle" dominant-baseline="central">IN · G · OUT</text>'
            + solder(ref))


def led(ref):
    k, a = pad(ref, 1), pad(ref, 2)
    cx, cy = (a[0] + k[0]) / 2, (a[1] + k[1]) / 2
    return (solder(ref) + f'<circle id="ledBody" cx="{f(cx)}" cy="{f(cy)}" r="1.55" fill="#7a1d1d" stroke="#3b0d0d" stroke-width=".15"/>'
            f'<circle cx="{f(cx - .45)}" cy="{f(cy - .45)}" r=".45" fill="#fff" opacity=".35"/>'
            f'<line x1="{f(cx - 1.5)}" y1="{f(cy - .7)}" x2="{f(cx - 1.5)}" y2="{f(cy + .7)}" stroke="#e6edf3" stroke-width=".2"/>')


def header(ref):
    ps = [p["p"] for p in FPS[ref]["pads"]]
    x0, x1 = min(p[0] for p in ps) - 1.27, max(p[0] for p in ps) + 1.27
    y0, y1 = min(p[1] for p in ps) - 1.27, max(p[1] for p in ps) + 1.27
    o = f'<rect x="{f(x0)}" y="{f(y0)}" width="{f(x1-x0)}" height="{f(y1-y0)}" rx=".2" fill="#15181d" stroke="#555e69" stroke-width=".15"/>'
    for p in ps:
        o += f'<rect x="{f(p[0]-.34)}" y="{f(p[1]-.34)}" width=".68" height=".68" fill="#e8c768"/>'
    return o


def jumper(ref, n1, n2):
    a, b = pad(ref, n1), pad(ref, n2)
    x0, x1 = min(a[0], b[0]) - 1.15, max(a[0], b[0]) + 1.15
    y0, y1 = min(a[1], b[1]) - 1.15, max(a[1], b[1]) + 1.15
    return (f'<rect x="{f(x0)}" y="{f(y0)}" width="{f(x1-x0)}" height="{f(y1-y0)}" rx=".35" fill="#2f7fe0" stroke="#123f7a" stroke-width=".18"/>'
            f'<rect x="{f(x0+.5)}" y="{f(y0+.5)}" width="{f(x1-x0-1)}" height="{f(y1-y0-1)}" rx=".2" fill="none" stroke="#9cc6ff" stroke-width=".12"/>')


def dip(ref):
    """Integrado visto de arriba: cuerpo negro, muesca del lado de la pata 1 y el nombre."""
    fp = FPS[ref]
    ps = [p["p"] for p in fp["pads"]]
    x0, x1 = min(p[0] for p in ps), max(p[0] for p in ps)
    y0, y1 = min(p[1] for p in ps), max(p[1] for p in ps)
    p1 = pad(ref, 1)
    bx0, bx1, by0, by1 = x0 - 1.1, x1 + 1.1, y0 + 0.75, y1 - 0.75
    nx = bx1 if abs(p1[0] - x1) < abs(p1[0] - x0) else bx0          # la muesca, del lado de la pata 1
    sw = 1 if nx == bx1 else 0
    o = solder(ref)
    o += f'<rect x="{f(bx0)}" y="{f(by0)}" width="{f(bx1-bx0)}" height="{f(by1-by0)}" rx=".3" fill="#17191d" stroke="#6b7480" stroke-width=".18"/>'
    for p in ps:                      # patas
        yy = by0 - 0.55 if p[1] < (y0 + y1) / 2 else by1
        o += f'<rect x="{f(p[0]-.35)}" y="{f(yy)}" width=".7" height=".55" fill="#aab4bf"/>'
    o += f'<path d="M{f(nx)} {f((by0+by1)/2-1)}A1 1 0 0 {sw} {f(nx)} {f((by0+by1)/2+1)}" fill="#0e4a35" stroke="#6b7480" stroke-width=".18"/>'
    o += f'<circle cx="{f(p1[0])}" cy="{f(by0+0.9)}" r=".35" fill="#6b7480"/>'
    o += f'<text x="{f((bx0+bx1)/2)}" y="{f((by0+by1)/2)}" font-size="1.7" fill="#e6edf3" text-anchor="middle" dominant-baseline="central" font-weight="700">{fp["val"]}</text>'
    return o


def socket(ref):
    ps = [p["p"] for p in FPS[ref]["pads"]]
    x0, x1 = min(p[0] for p in ps) - 1.27, max(p[0] for p in ps) + 1.27
    y = ps[0][1]
    o = f'<rect x="{f(x0)}" y="{f(y-1.27)}" width="{f(x1-x0)}" height="2.54" rx=".2" fill="#15181d" stroke="#555e69" stroke-width=".15"/>'
    for p in ps:
        o += f'<rect x="{f(p[0]-.5)}" y="{f(p[1]-.5)}" width="1" height="1" rx=".1" fill="#05070a" stroke="#8a7332" stroke-width=".12"/>'
    return o


def esp32():
    xu, x1 = pad("U2", 22)[0], pad("U2", 1)[0]
    y1, y3 = pad("U2", 1)[1], pad("U3", 1)[1]
    X0, X1, Y0, Y1 = xu - 3.4, x1 + 5.0, y1 - 1.6, y3 + 1.6
    o = f'<rect x="{f(X0)}" y="{f(Y0)}" width="{f(X1-X0)}" height="{f(Y1-Y0)}" rx=".8" fill="#12161c" stroke="#3b5068" stroke-width=".2"/>'
    for yy in (y1, y3):                 # las dos filas de pines soldados
        for i in range(22):
            o += f'<circle cx="{f(xu + i*2.54)}" cy="{yy}" r=".55" fill="#d9b45b"/>'
    my0, my1 = (Y0 + Y1) / 2 - 9, (Y0 + Y1) / 2 + 9
    o += f'<rect x="{f(x1-19)}" y="{f(my0)}" width="{f(X1-(x1-19)-.4)}" height="18" rx=".3" fill="#1b232d" stroke="#3b5068" stroke-width=".15"/>'
    o += f'<rect x="{f(x1-18.2)}" y="{f(my0+.8)}" width="15.8" height="16.4" rx=".4" fill="#aab4bf" stroke="#6b7480" stroke-width=".15"/>'
    o += f'<text x="{f(x1-10.3)}" y="{f((my0+my1)/2-1)}" font-size="1.9" fill="#1b232d" text-anchor="middle" font-weight="700">ESP32-S3</text>'
    o += f'<text x="{f(x1-10.3)}" y="{f((my0+my1)/2+1.6)}" font-size="1.1" fill="#3b4652" text-anchor="middle">WROOM-1</text>'
    ax = x1 - 1.6                        # antena dibujada en la placa del modulo
    zz = "".join(f"V{f(my0 + 1.2 + (2.2 if i % 2 == 0 else 0))}h1.1" for i in range(5))
    o += f'<path d="M{f(ax)} {f(my0+1.2)}{zz}V{f(my1-1.5)}" fill="none" stroke="#d9b45b" stroke-width=".3"/>'
    o += f'<text x="{f(ax+2.6)}" y="{f(my1-4.5)}" font-size="1.1" fill="#8b9bb0" text-anchor="middle" transform="rotate(-90 {f(ax+2.6)} {f(my1-4.5)})">antena</text>'
    for yy in ((Y0 + Y1) / 2 - 6.2, (Y0 + Y1) / 2 + 6.2):   # dos USB-C
        o += f'<rect x="{f(X0-1.0)}" y="{f(yy-4.5)}" width="7.4" height="9" rx="1.3" fill="#c3cbd4" stroke="#6b7480" stroke-width=".18"/>'
        o += f'<rect x="{f(X0-1.0)}" y="{f(yy-3.2)}" width="1.2" height="6.4" rx=".5" fill="#12161c"/>'
    o += f'<text x="{f(X0+10.2)}" y="{f((Y0+Y1)/2)}" font-size="1.3" fill="#8b9bb0" text-anchor="middle" dominant-baseline="central" transform="rotate(-90 {f(X0+10.2)} {f((Y0+Y1)/2)})">USB · USB</text>'
    for i, t in enumerate(("BOOT", "RST")):
        bx = X0 + 17 + i * 9
        o += f'<rect x="{f(bx)}" y="{f((Y0+Y1)/2-1.6)}" width="4.4" height="3.2" rx=".4" fill="#aab4bf"/><circle cx="{f(bx+2.2)}" cy="{f((Y0+Y1)/2)}" r=".95" fill="#12161c"/>'
        o += f'<text x="{f(bx+2.2)}" y="{f((Y0+Y1)/2+3.3)}" font-size="1.0" fill="#8b9bb0" text-anchor="middle">{t}</text>'
    o += f'<circle id="espLed" cx="{f(X0+36)}" cy="{f((Y0+Y1)/2-5)}" r=".9" fill="#263443" stroke="#3b5068" stroke-width=".12"/>'
    for nm, n in (("5V", 21), ("G", 22), ("3V3", 1)):
        px = pad("U2", n)[0]
        o += f'<text x="{px}" y="{f(y1+2.1)}" font-size="1.05" fill="#e6edf3" text-anchor="middle" font-weight="700">{nm}</text>'
    return o


def component(ref):
    fp = FPS[ref]
    n = fp["fpn"]
    if "R_Axial" in n:
        return res(ref)
    if n.startswith("D_"):
        return diode(ref)
    if "TO-92" in n:
        return to92(ref)
    if "CP_Radial" in n:
        return elec(ref)
    if "C_Disc_D3.8" in n:
        return blob(ref, 1.95, 1.2, "#d9a441", "#8a5a14")
    if "C_Disc" in n:
        return blob(ref, 2.6, 1.25, "#c98a2b", "#8a5a14")
    if "DIP-" in n:
        return dip(ref)
    if "Fuse" in n:
        return blob(ref, 3.9, 1.6, "#e8b730", "#9a7410", "PTC")
    if "Converter" in n:
        return reg(ref)
    if "LED" in n:
        return led(ref)
    if "PinHeader" in n:
        return header(ref)
    if "PinSocket" in n:
        return socket(ref)
    return ""


# ------------------------------------------------------------------ la ficha
FX, FY, FP_ = 58, 276, 58            # primera columna, primera fila y paso entre pines (px)
PINXY = {}
for ri, row in enumerate([[1, 2, 0], [4, 5, 6], [7, 8, 9], [10, 11, 12]]):
    for ci, n in enumerate(row):
        PINXY[n if n else 3] = (FX + ci * FP_, FY + ri * FP_)
PINCOL = {1: "#ff8c42", 2: "#3ddc84", 4: "#f472b6", 5: "#a3e635", 6: "#ff4d4d", 7: "#e6edf3", 8: "#5ad1c8",
          9: "#ffd60a", 10: "#b98cff", 11: "#4da3ff", 12: "#c9a27a"}
JOF = {int(fp["val"].replace("pin ", "")): fp["ref"] for fp in G["fps"] if fp["val"].startswith("pin ")}
OPC = (1, 4, 5, 7, 8, 10, 11, 12)    # los cables que no hacen falta en el Williams


def ficha_svg():
    x0, y0 = FX - 40, FY - 46
    w, h = 2 * FP_ + 80, 3 * FP_ + 92
    return "\n".join([
        '<g id="ficha" class="comp" data-info="ficha">',
        f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" rx="16" fill="#2f3b48" stroke="#4a5b6e" stroke-width="3"/>',
        f'<rect x="{x0-8}" y="{y0+h/2-38}" width="10" height="76" rx="3" fill="#4a5b6e"/>',
        '<text x="14" y="52" class="lbl b">Ficha del auto · 12 vías</text>',
        '<text x="14" y="72" class="lbl">vista de frente</text></g>'])


def pins_svg():
    o = ['<g id="pins">']
    for n, (x, y) in sorted(PINXY.items()):
        if n == 3:
            o.append(f'<rect x="{x-9}" y="{y-6}" width="18" height="12" rx="2" fill="#4a5b6e"/>')
            continue
        o.append(f'<circle id="pin{n}" class="comp" data-info="pin{n}" cx="{x}" cy="{y}" r="16" fill="{PINCOL[n]}" stroke="#0b0f14" stroke-width="2"/>'
                 f'<text x="{x}" y="{y}" class="pinnum">{n}</text>')
    o.append("</g>")
    return "\n".join(o)


def wires_svg():
    """Cables de la placa a la ficha. Los de la columna del fondo entran derecho; los demas
    corren por el hueco de arriba de su fila y bajan a su pin, asi ninguno se cruza."""
    d = {}
    for n, ref in JOF.items():
        x, y = pad(ref, 1)
        x, y = BX + x * K - 10, BY + y * K
        px, py = PINXY[n]
        col = round((px - FX) / FP_)
        xr = FX + 2 * FP_ + 62                # borde derecho de la ficha
        if col == 2:
            d[n] = f"M{x} {y}C{x-46} {y} {xr+30} {py} {xr-10} {py}L{px} {py}"
        else:
            gy = py - FP_ / 2 + (5 if col == 1 else -5)
            d[n] = f"M{x} {y}C{x-46} {y} {xr+34} {gy} {xr-6} {gy}L{px+12} {gy}Q{px} {gy} {px} {gy+12}L{px} {py}"
    o = []
    for n in OPC:
        o.append(f'<path id="w{n}" class="wire opt hid comp" data-info="pin{n}" d="{d[n]}" stroke="{PINCOL[n]}"/>')
    o.append(f'<path id="w2b" class="wire hid" d="{d[2]}" stroke="#8b949e" style="stroke-width:7"/>')
    o.append(f'<path id="w2" class="wire hid comp" data-info="pin2" d="{d[2]}" stroke="#15181d"/>')
    o.append(f'<path id="w6" class="wire hid comp" data-info="pin6" d="{d[6]}" stroke="{PINCOL[6]}"/>')
    o.append(f'<path id="w9" class="wire hid comp" data-info="pin9" d="{d[9]}" stroke="{PINCOL[9]}"/>')
    return "\n".join(o)


def tester_svg():
    g5, gg = pad("U2", 21), pad("U2", 22)
    x5, y5 = BX + g5[0] * K, BY + g5[1] * K
    xg, yg = BX + gg[0] * K, BY + gg[1] * K
    mx, my = x5 + 250, 6          # el tester, arriba a la derecha del titulo
    return (f'<g id="tester" class="hid">'
            f'<path d="M{x5} {y5}C{x5+6} {y5-40} {mx-60} {my+34} {mx+4} {my+30}" fill="none" stroke="#ff4d4d" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M{xg} {yg}C{xg-4} {yg-62} {mx-70} {my+12} {mx+4} {my+16}" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M{xg} {yg}C{xg-4} {yg-62} {mx-70} {my+12} {mx+4} {my+16}" fill="none" stroke="#8b949e" stroke-width="1" stroke-linecap="round"/>'
            f'<circle cx="{x5}" cy="{y5}" r="5" fill="#ff4d4d"/><circle cx="{xg}" cy="{yg}" r="5" fill="#111" stroke="#8b949e"/>'
            f'<rect x="{mx}" y="{my}" width="118" height="46" rx="8" fill="#ffd60a" stroke="#8a7332" stroke-width="2"/>'
            f'<rect x="{mx+8}" y="{my+7}" width="102" height="32" rx="4" fill="#cfe3c2"/>'
            f'<text x="{mx+59}" y="{my+24}" font-size="20" font-weight="700" fill="#111" text-anchor="middle" dominant-baseline="central" font-family="ui-monospace,Menlo,Consolas,monospace">4.7 V</text></g>')


def stage_svg():
    o = [f'<svg id="svg" viewBox="0 0 {VW} {VH}" role="img" aria-label="Dibujo de la placa FENIXOBD v3 y la ficha del auto">']
    o.append(f'<text x="{BX}" y="{BY-26}" class="lbl b">Placa FENIXOBD v3 · vista de arriba, tamaño real 90 × 62 mm</text>')
    o.append(f'<text x="{BX}" y="{BY-8}" class="lbl">← adelante: cables a la ficha</text>')
    o.append(f'<text x="{BX + W*K}" y="{BY-8}" class="lbl" text-anchor="end">fondo: antena del ESP32 →</text>')
    o.append(ficha_svg())
    o.append(f'<g id="board" transform="translate({BX} {BY}) scale({K})">')
    o.append(board_svg())
    # zonas para tocar la placa pelada
    for fp in G["fps"]:
        if fp["g"] == "mec":
            continue
        x, y, w, h = fp["bb"]
        o.append(f'<rect class="comp hit" data-info="{fp["ref"]}" x="{x}" y="{y}" width="{w}" height="{h}" fill="transparent"/>')
    order = [r for r in FPS if r not in ("U2", "U3", "U4")] + ["U2", "U3"]
    for ref in order:
        fp = FPS[ref]
        if fp["g"] == "mec" or ref.startswith("J") or ref == "U4":
            continue
        o.append(f'<g id="c_{ref}" class="comp part hid" data-info="{ref}">{component(ref)}</g>')
    o.append(f'<g id="esp" class="comp part hid" data-info="esp" opacity=".96">{esp32()}</g>')
    ax = pad("U2", 1)[0] + 6.5
    o.append(f'<g id="wifi" class="hid" fill="none" stroke="#3ddc84" stroke-width=".35" stroke-linecap="round">'
             + "".join(f'<path class="wv" style="animation-delay:{i*0.25}s" d="M{f(ax + i*1.3)} {f(H/2 - 2 - i*1.4)}Q{f(ax + 1.6 + i*1.9)} {f(H/2)} {f(ax + i*1.3)} {f(H/2 + 2 + i*1.4)}"/>' for i in range(3))
             + "</g>")
    o.append("</g>")
    o.append(wires_svg())
    o.append(pins_svg())
    o.append(tester_svg())
    o.append("</svg>")
    return "\n".join(o)


# ------------------------------------------------------------------- pagina
def bom_html():
    rows = "".join(f'<tr><td class="n">{r["cant"]}</td><td><b>{html.escape(r["item"])}</b>'
                   + (f'<div class="mut">{html.escape(r["pista"])}</div>' if r["pista"] else "")
                   + (f'<div class="nt">{html.escape(r["nota"])}</div>' if r["nota"] else "") + "</td></tr>"
                   for r in BOM["rows"])
    regs = "".join(f'<div class="card"><h3>Opción {html.escape(r["k"])}</h3><p style="color:var(--txt)">{html.escape(r["que"])}</p><p>{html.escape(r["nota"])}</p></div>'
                   for r in BOM["regulador"])
    return rows, regs


def main():
    info = {}
    for fp in G["fps"]:
        if fp["g"] != "mec":
            info[fp["ref"]] = dict(val=fp["val"], desc=fp["desc"], g=fp["g"])
    rows, regs = bom_html()
    lista = "\n".join(f'{r["cant"]} × {r["item"]}' + (f' ({r["nota"]})' if r["nota"] else "") for r in BOM["rows"])
    lista += "\n\nRegulador, una de estas opciones:\n" + "\n".join(f'- {r["k"]}: {r["que"]}' for r in BOM["regulador"])
    t = open(os.path.join(HERE, "plantilla.html"), encoding="utf-8").read()
    t = t.replace("/*CSS*/", open(os.path.join(HERE, "guia.css"), encoding="utf-8").read())
    t = t.replace("/*JS*/", open(os.path.join(HERE, "guia.js"), encoding="utf-8").read())
    t = t.replace("<!--STAGE-->", stage_svg()).replace("<!--BOMROWS-->", rows).replace("<!--REGS-->", regs)
    t = t.replace("/*PARTS*/", json.dumps(info, ensure_ascii=False)).replace("/*LISTA*/", json.dumps(lista, ensure_ascii=False))
    out = os.path.join(HERE, "index.html")
    open(out, "w", encoding="utf-8").write(t)
    print("index.html", len(t.encode()), "bytes")


if __name__ == "__main__":
    main()
