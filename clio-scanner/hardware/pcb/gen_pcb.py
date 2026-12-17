#!/usr/bin/env python3
"""Genera la placa FENIXOBD v2 en KiCad (fenixobd.kicad_pcb) a partir de circuito.py.

Uso (con KiCad 7 instalado):
    python3 gen_pcb.py place      # ubica componentes y redes, exporta fenixobd.dsn
    java -jar freerouting.jar -de fenixobd.dsn -do fenixobd.ses -mp 100
    python3 gen_pcb.py finish     # importa las pistas, rellena masa, textos
"""
import os
import sys

import pcbnew

from circuito import ESP_J1, FICHA, FP, PARTS, POWER_NETS

HERE = os.path.dirname(os.path.abspath(__file__))
PCB = os.path.join(HERE, "fenixobd.kicad_pcb")
DSN = os.path.join(HERE, "fenixobd.dsn")
SES = os.path.join(HERE, "fenixobd.ses")

W, H = 82.5, 32.0       # tamaño de la placa (mm)
OX, OY = 100.0, 100.0   # origen en la hoja de KiCad
XU = 27.5               # pin 22 del ESP32 (lado del USB, hacia la ficha)
X1 = XU + 21 * 2.54     # pin 1 del ESP32 (lado de la antena, al fondo)
YJ1 = 3.3               # fila J1 del ESP32
YJ3A = YJ1 + 25.4       # fila J3 para placas anchas
YJ3B = YJ1 + 22.86      # fila J3 para placas angostas
mm = pcbnew.FromMM


def V(x, y):
    return pcbnew.VECTOR2I(mm(OX + x), mm(OY + y))


# ------------------------------------------------------------------ ubicaciones
# Filas que se arman solas, de izquierda a derecha, con el tamaño real de cada
# componente (su "courtyard"). Adelante (x chico, lado de la ficha) va lo alto:
# regulador, electroliticos, fusible y puentes. Debajo del ESP32 va todo lo
# bajo, acostado: resistencias, diodos y transistores.
RA, RB = 4.8, 14.92     # y de arriba de las dos filas de abajo del ESP32
ROWS = [
    # (y de arriba, x de inicio, [(ref, rotacion), ...])
    (1.0, 6.0, [("U1", 0)]),
    (10.25, 6.0, [("C1", 0), ("C3", 0)]),
    (17.3, 6.0, [("F1", 0), ("C2", 0)]),
    (22.3, 6.0, [("JP1", 0), ("_", 2.5), ("JP2", 0)]),
    (1.0, 18.5, [("LED1", 0)]),
    (8.0, 20.8, [("D2", 270), ("D1", 270), ("D3", 270), ("R22", 270)]),
    (7.3, 35.3, [("R5", 270), ("R13", 270)]),
    (RA, 43.2, [("R4", 270), ("R1", 90), ("R2", 90), ("C5", 90), ("D4", 90), ("Q1", 90), ("R3", 270),
                ("_", 0.6), ("R11", 90), ("R12", 90), ("Q4", 90)]),
    (RB, 43.2, [("R8", 90), ("R9", 90), ("D5", 90), ("Q3", 90), ("R10", 270), ("_", 0.6),
                ("R6", 90), ("R7", 90), ("Q2", 90)]),
    (13.6, 74.3, [("J9", 0)]),
]
GAP = 0.25
PLACE = {
    # cables de la ficha: columna en el borde de adelante (tan cerca del borde
    # que no entra una pista entre el punto de soldar y el canto)
    **{f"J{i+1}": (1.7, 3.75 + 3.5 * i, 0) for i in range(8)},
    # ESP32: tiras hembra, pin 1 al fondo (antena), pin 22 adelante (USB)
    "U2": (X1, YJ1, 270), "U3": (X1, YJ3A, 270), "U4": (X1, YJ3B, 270),
}
MOUNT = [(80.7, 20.6), (22.8, 29.2)]   # en diagonal; el del fondo, con tornillo de plastico (antena)


def pack_rows(fps):
    for ytop, x, items in ROWS:
        for ref, rot in items:
            if ref == "_":
                x += rot
                continue
            fp = fps[ref]
            fp.SetOrientationDegrees(rot)
            fp.SetPosition(V(0, 0))
            fp.BuildCourtyardCaches()
            bb = fp.GetCourtyard(pcbnew.F_CrtYd).BBox()
            l, t = pcbnew.ToMM(bb.GetLeft()) - OX, pcbnew.ToMM(bb.GetTop()) - OY
            w = pcbnew.ToMM(bb.GetWidth())
            fp.SetPosition(V(x - l, ytop - t))
            PLACE[ref] = (x - l, ytop - t, rot)
            x += w + GAP
        print(f"fila y={ytop}: termina en x={x:.1f}")


HOLES = [(3.0, 0.0), (W - 3.0, 0.0), (3.0, H), (W - 3.0, H)]  # se ajustan abajo


def load_fp(libref):
    lib, name = libref.split(":")
    fp = pcbnew.FootprintLoad(os.path.join(FP, lib + ".pretty"), name)
    if fp is None:
        sys.exit("no encuentro " + libref)
    return fp


def add_line(board, layer, a, b, w=0.12):
    s = pcbnew.PCB_SHAPE(board)
    s.SetShape(pcbnew.SHAPE_T_SEGMENT)
    s.SetStart(V(*a))
    s.SetEnd(V(*b))
    s.SetLayer(layer)
    s.SetWidth(mm(w))
    board.Add(s)


def add_arc(board, layer, c, start, mid, end, w=0.12):
    s = pcbnew.PCB_SHAPE(board)
    s.SetShape(pcbnew.SHAPE_T_ARC)
    s.SetArcGeometry(V(*start), V(*mid), V(*end))
    s.SetLayer(layer)
    s.SetWidth(mm(w))
    board.Add(s)


def outline(board, r=2.0):
    L = pcbnew.Edge_Cuts
    add_line(board, L, (r, 0), (W - r, 0))
    add_line(board, L, (W, r), (W, H - r))
    add_line(board, L, (W - r, H), (r, H))
    add_line(board, L, (0, H - r), (0, r))
    k = r * (1 - 0.7071)
    add_arc(board, L, None, (W - r, 0), (W - k, k), (W, r))
    add_arc(board, L, None, (W, H - r), (W - k, H - k), (W - r, H))
    add_arc(board, L, None, (r, H), (k, H - k), (0, H - r))
    add_arc(board, L, None, (0, r), (k, k), (r, 0))


def text(board, s, x, y, size=1.0, layer=pcbnew.F_SilkS, bold=False, rot=0, just=0):
    t = pcbnew.PCB_TEXT(board)
    t.SetText(s)
    t.SetPosition(V(x, y))
    t.SetLayer(layer)
    t.SetTextSize(pcbnew.VECTOR2I(mm(size), mm(size)))
    t.SetTextThickness(mm(size * (0.2 if bold else 0.15)))
    if rot:
        t.SetTextAngleDegrees(rot)
    if just < 0:
        t.SetHorizJustify(pcbnew.GR_TEXT_H_ALIGN_LEFT)
    elif just > 0:
        t.SetHorizJustify(pcbnew.GR_TEXT_H_ALIGN_RIGHT)
    if layer == pcbnew.B_SilkS:
        t.SetMirrored(True)
    board.Add(t)


def place():
    board = pcbnew.BOARD()
    ds = board.GetDesignSettings()
    board.SetCopperLayerCount(2)
    nc = ds.m_NetSettings.m_DefaultNetClass
    nc.SetTrackWidth(mm(0.35))
    nc.SetClearance(mm(0.2))
    nc.SetViaDiameter(mm(0.7))
    nc.SetViaDrill(mm(0.35))
    ds.m_TrackMinWidth = mm(0.2)
    ds.m_MinClearance = mm(0.2)
    ds.m_CopperEdgeClearance = mm(0.4)
    ds.m_ViasMinSize = mm(0.6)
    ds.m_MinThroughDrill = mm(0.3)
    ds.m_MinResolvedSpokes = 1      # todas las masas van ademas con pista
    # pistas mas anchas para alimentacion
    pw = pcbnew.NETCLASS("Power")
    pw.SetTrackWidth(mm(0.6))
    pw.SetClearance(mm(0.3))
    pw.SetViaDiameter(mm(0.9))
    pw.SetViaDrill(mm(0.45))
    ds.m_NetSettings.m_NetClasses["Power"] = pw

    nets = {}

    def net(n):
        if n not in nets:
            ni = pcbnew.NETINFO_ITEM(board, n)
            board.Add(ni)
            nets[n] = ni
        return nets[n]

    fps = {}
    for p in PARTS:
        fp = load_fp(p["fp"])
        fp.SetReference(p["ref"])
        fp.SetValue(p["val"])
        fps[p["ref"]] = fp
        if p["ref"] in ("U2", "U3", "U4"):
            # el contorno de cortesia de la libreria es mas ancho que la tira real
            # (2,54 mm): lo ajusto al cuerpo para poder poner dos filas pegadas
            def cl(v):
                x = max(-1.25, min(1.25, pcbnew.ToMM(v.x)))
                y = max(-1.25, min(21 * 2.54 + 1.25, pcbnew.ToMM(v.y)))
                return pcbnew.VECTOR2I(mm(x), mm(y))
            for it in fp.GraphicalItems():
                if it.GetLayer() == pcbnew.F_CrtYd:
                    it.SetStart0(cl(it.GetStart0()))
                    it.SetEnd0(cl(it.GetEnd0()))
                    it.SetDrawCoord()
        if p["ref"] in PLACE:
            x, y, rot = PLACE[p["ref"]]
            fp.SetOrientationDegrees(rot)
            fp.SetPosition(V(x, y))
    for p in PARTS:
        fp = fps[p["ref"]]
        board.Add(fp)
        for pad in fp.Pads():
            n = p["pads"].get(pad.GetNumber())
            if n:
                pad.SetNet(net(n))
        if p["ref"].startswith("D"):
            for it in list(fp.GraphicalItems()):
                if isinstance(it, pcbnew.FP_TEXT) and it.GetText() == "K":
                    fp.Remove(it)
        # el valor en serigrafia molesta en placas chicas: va en Fab
        fp.Value().SetLayer(pcbnew.F_Fab)
        fp.Reference().SetTextSize(pcbnew.VECTOR2I(mm(0.8), mm(0.8)))
        fp.Reference().SetTextThickness(mm(0.12))
    pack_rows(fps)

    for n in nets:
        if n in POWER_NETS:
            nets[n].SetNetClass(pw)

    # agujeros de montaje M2
    for i, (hx, hy) in enumerate(MOUNT):
        fp = load_fp("MountingHole:MountingHole_2.2mm_M2")
        fp.SetReference(f"H{i+1}")
        fp.SetPosition(V(hx, hy))
        fp.Reference().SetVisible(False)
        board.Add(fp)

    outline(board)
    pcbnew.SaveBoard(PCB, board)
    ok = pcbnew.ExportSpecctraDSN(board, DSN)
    print("dsn", ok)
    fix_dsn_classes()
    # control: posiciones de los pines del ESP32
    for ref in ("U2", "U3", "U4"):
        fp = board.FindFootprintByReference(ref)
        pp = {pd.GetNumber(): (round(pcbnew.ToMM(pd.GetPosition().x) - OX, 2), round(pcbnew.ToMM(pd.GetPosition().y) - OY, 2)) for pd in fp.Pads()}
        print(ref, "pin1", pp["1"], "pin22", pp["22"])


PWR = list(POWER_NETS)


def fix_dsn_classes():
    """KiCad 7 no exporta la asignacion de clases desde python: la escribo en el .dsn."""
    import re
    t = open(DSN).read()
    m = re.search(r'\(class kicad_default ""([^(]*)', t)
    names = m.group(1).split()
    rest = [n for n in names if n not in PWR]
    t = t[:m.start(1)] + " " + " ".join(rest) + "\n      " + t[m.end(1):]
    t = t.replace("(class Power\n", "(class Power " + " ".join(PWR) + "\n", 1)
    open(DSN, "w").write(t)


def import_ses(board, path):
    """Lee las pistas y vias del .ses de Freerouting (KiCad 7 no lo importa desde python)."""
    import re
    toks = re.findall(r'\(|\)|"[^"]*"|[^\s()]+', open(path).read())
    pos = 0

    def parse():
        nonlocal pos
        out = []
        while pos < len(toks):
            t = toks[pos]
            pos += 1
            if t == "(":
                out.append(parse())
            elif t == ")":
                return out
            else:
                out.append(t.strip('"'))
        return out

    tree = parse()[0]

    def find(node, name):
        for x in node:
            if isinstance(x, list) and x and x[0] == name:
                yield x

    routes = next(find(tree, "routes"))
    res = next(find(routes, "resolution"))
    div = float(res[2]) * 1000.0  # unidades por mm
    vias_def = {}
    lib = next(find(routes, "library_out"), [])
    for ps in find(lib, "padstack"):
        nm = ps[1]
        m = re.search(r"_(\d+):(\d+)_um", nm)
        if m:
            vias_def[nm] = (int(m.group(1)) / 1000.0, int(m.group(2)) / 1000.0)
    nt = 0
    nv = 0
    for net in find(next(find(routes, "network_out")), "net"):
        ni = board.FindNet(net[1])
        for w in find(net, "wire"):
            path = next(find(w, "path"))
            layer = pcbnew.F_Cu if path[1] == "F.Cu" else pcbnew.B_Cu
            width = float(path[2]) / div
            pts = [(float(path[i]) / div, -float(path[i + 1]) / div) for i in range(3, len(path) - 1, 2)]
            for a, b in zip(pts, pts[1:]):
                t = pcbnew.PCB_TRACK(board)
                t.SetStart(pcbnew.VECTOR2I(mm(a[0]), mm(a[1])))
                t.SetEnd(pcbnew.VECTOR2I(mm(b[0]), mm(b[1])))
                t.SetWidth(mm(width))
                t.SetLayer(layer)
                t.SetNet(ni)
                board.Add(t)
                nt += 1
        for v in find(net, "via"):
            d, dr = vias_def.get(v[1], (0.7, 0.35))
            via = pcbnew.PCB_VIA(board)
            via.SetPosition(pcbnew.VECTOR2I(mm(float(v[2]) / div), mm(-float(v[3]) / div)))
            via.SetWidth(mm(d))
            via.SetDrill(mm(dr))
            via.SetNet(ni)
            board.Add(via)
            nv += 1
    print(f"ses: {nt} tramos de pista, {nv} vias")


def finish():
    board = pcbnew.LoadBoard(PCB)
    if os.path.exists(SES):
        import_ses(board, SES)
    # ---- textos de serigrafia ----
    def bb_of(ref):
        fp = board.FindFootprintByReference(ref)
        fp.BuildCourtyardCaches()
        bb = fp.GetCourtyard(pcbnew.F_CrtYd).BBox()
        T = pcbnew.ToMM
        return fp, T(bb.GetLeft()) - OX, T(bb.GetTop()) - OY, T(bb.GetWidth()), T(bb.GetHeight())

    def pad_xy(ref, n):
        for pd in board.FindFootprintByReference(ref).Pads():
            if pd.GetNumber() == str(n):
                return pcbnew.ToMM(pd.GetPosition().x) - OX, pcbnew.ToMM(pd.GetPosition().y) - OY

    # El ruteador automatico deja sin hacer la pista de 5 V del diodo D3 al pin
    # "5V" del ESP32 (6 mm en linea recta): la trazo aca, por la cara de arriba.
    a, b = pad_xy("U2", 21), pad_xy("D3", 1)
    pts = [a, (a[0], b[1] - 2.0), b]
    for p, q in zip(pts, pts[1:]):
        t = pcbnew.PCB_TRACK(board)
        t.SetStart(V(*p))
        t.SetEnd(V(*q))
        t.SetWidth(mm(0.6))
        t.SetLayer(pcbnew.F_Cu)
        t.SetNet(board.FindNet("V5X"))
        board.Add(t)

    for fp in board.GetFootprints():
        fp.Reference().SetLayer(pcbnew.F_Fab)       # las referencias no se imprimen: va el valor
    # cables de la ficha
    for i, (k, _net, _d) in enumerate(FICHA):
        x, y = pad_xy(f"J{i+1}", 1)
        text(board, k, x + 1.5, y, 0.9, just=-1)
    short = {"4,7k": "4k7", "220pF": "220p", "100nF": "100n", "1N4148": "4148", "1N5819": "5819",
             "P6KE24A": "P6KE", "47µF 50V": "47u", "22µF 16V": "22u", "PTC 0,5 A": "PTC"}
    for p in PARTS:
        ref, v = p["ref"], p["val"]
        lab = short.get(v, v)
        fp, x, y, w, h = bb_of(ref)
        cx, cy = x + w / 2, y + h / 2
        kind = p["fp"]
        if "R_Axial" in kind or "D_DO" in kind:      # acostados: el valor adentro del cuerpo
            if "DO-35" in kind:                      # corrido para no pisar la banda del catodo
                text(board, lab, cx, cy - 0.75, 0.7, rot=90)
            else:
                text(board, lab, cx, cy, 0.8, rot=90 if h > w else 0)
        elif "TO-92" in kind:                        # transistor: el nombre al pie
            text(board, lab, cx, y + h + 1.25, 0.8)
        elif ref == "C5":
            text(board, lab, cx, y + h + 1.9, 0.8, rot=90)
        elif ref in ("C1", "C3"):
            text(board, lab, cx - (1.3 if ref == "C1" else 1.0), cy - (1.95 if ref == "C1" else 1.55), 0.65)
        elif ref in ("F1", "C2"):
            text(board, lab, cx, y + h + 0.75, 0.8)
        elif ref == "U1":
            text(board, "REG 5V", cx, cy - 2.2, 1.0, bold=True)
            for n, t in ((1, "IN"), (2, "G"), (3, "OUT")):
                px, py = pad_xy("U1", n)
                text(board, t, px, py - 1.7, 0.7)
    # puentes
    for n, t in ((2, "K11"), (4, "K1"), (6, "K7")):
        px, py = pad_xy("JP1", n)
        text(board, t, px + 1.4, py, 0.8, just=-1)
    for n, t in ((1, "L10"), (3, "L8")):
        px, py = pad_xy("JP2", n)
        text(board, t, px + 1.4, py, 0.8, just=-1)
    # ESP32: pines usados de la fila J1 y carteles
    for i, nm in enumerate(ESP_J1):
        if nm in ("3V3", "5V", "GND", "16", "17", "18", "15", "14", "4", "5") and i != 1:
            px, py = pad_xy("U2", i + 1)
            text(board, {"GND": "G"}.get(nm, nm), px, py - 1.75, 0.75)
    text(board, "FENIXOBD v2 · ESP32-S3 44 pines: USB de este lado, antena al fondo", (XU + X1) / 2, H - 1.05, 0.8)
    px, py = pad_xy("J9", 1)
    for n, t in ((1, "3V3"), (2, "G"), (3, "4"), (4, "5")):
        px, py = pad_xy("J9", n)
        text(board, t, px + 1.4, py, 0.75, just=-1)
    fp, x, y, w, h = bb_of("LED1")
    text(board, "LED", x + w / 2, y + h + 0.55, 0.75)
    text(board, "FENIXOBD v2 · placa portadora OBD1", W / 2, H / 2 - 2.2, 1.6, layer=pcbnew.B_SilkS, bold=True)
    text(board, "Ficha Renault 12 vías · 12 V pin 6 · masa pin 2 · datos pin 9", W / 2, H / 2 + 0.4, 1.0, layer=pcbnew.B_SilkS)
    text(board, "Líneas K (11/1/7) y L (10/8) con puentes", W / 2, H / 2 + 2.4, 1.0, layer=pcbnew.B_SilkS)

    # planos de masa en las dos caras
    gnd = board.FindNet("GND")
    for layer in (pcbnew.F_Cu, pcbnew.B_Cu):
        z = pcbnew.ZONE(board)
        z.SetLayer(layer)
        z.SetNet(gnd)
        z.SetLocalClearance(mm(0.3))
        z.SetMinThickness(mm(0.25))
        z.SetPadConnection(pcbnew.ZONE_CONNECTION_THERMAL)
        z.SetThermalReliefGap(mm(0.4))
        z.SetThermalReliefSpokeWidth(mm(0.45))
        ol = z.Outline()
        ol.NewOutline()
        for (x, y) in [(0.3, 0.3), (W - 0.3, 0.3), (W - 0.3, H - 0.3), (0.3, H - 0.3)]:
            ol.Append(mm(OX + x), mm(OY + y))
        board.Add(z)
    # al fondo, donde queda la antena del ESP32, no relleno con cobre
    for layer in (pcbnew.F_Cu, pcbnew.B_Cu):
        k = pcbnew.ZONE(board)
        k.SetIsRuleArea(True)
        k.SetLayer(layer)
        k.SetDoNotAllowCopperPour(True)
        k.SetDoNotAllowTracks(False)
        k.SetDoNotAllowVias(False)
        k.SetDoNotAllowPads(False)
        k.SetDoNotAllowFootprints(False)
        ol = k.Outline()
        ol.NewOutline()
        for (x, y) in [(X1 - 1.0, 0.0), (W, 0.0), (W, H), (X1 - 1.0, H)]:
            ol.Append(mm(OX + x), mm(OY + y))
        board.Add(k)
    pcbnew.ZONE_FILLER(board).Fill(board.Zones())
    pcbnew.SaveBoard(PCB, board)
    print("ok")


if __name__ == "__main__":
    {"place": place, "finish": finish}[sys.argv[1]]()
