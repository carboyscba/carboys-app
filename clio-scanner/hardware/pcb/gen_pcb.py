#!/usr/bin/env python3
"""Genera la placa FENIXOBD v1 en KiCad (fenixobd.kicad_pcb) a partir de circuito.py.

Uso (con KiCad 7 instalado):
    python3 gen_pcb.py place      # ubica componentes y redes, exporta fenixobd.dsn
    java -jar freerouting.jar -de fenixobd.dsn -do fenixobd.ses -mp 40
    python3 gen_pcb.py finish     # importa las pistas, rellena masa, textos
"""
import os
import sys

import pcbnew

from circuito import FP, PARTS, POWER_NETS, XIAO_BOT_GPIO, XIAO_TOP_GPIO

HERE = os.path.dirname(os.path.abspath(__file__))
PCB = os.path.join(HERE, "fenixobd.kicad_pcb")
DSN = os.path.join(HERE, "fenixobd.dsn")
SES = os.path.join(HERE, "fenixobd.ses")

W, H = 66.0, 46.0       # tamaño de la placa (mm)
OX, OY = 100.0, 100.0   # origen en la hoja de KiCad
XIAO_R = W - 0.6        # borde del XIAO del lado del USB
XYC = 22.0              # centro del XIAO en Y
mm = pcbnew.FromMM


def V(x, y):
    return pcbnew.VECTOR2I(mm(OX + x), mm(OY + y))


# ------------------------------------------------------------------ ubicaciones
# Filas que se arman solas, de izquierda a derecha, con el tamaño real de cada
# componente (su "courtyard"). Resistencias y 1N4148 van paradas (paso 2,54).
x1 = XIAO_R - 2.88      # pin 1 del XIAO
yt, yb = XYC - 7.62, XYC + 7.62
ROWS = [
    # (y de arriba, x de inicio, [(ref, rotacion), ...])
    (1.6, 5.6, [("R4", 270), ("R1", 270), ("R2", 270), ("C5", 270), ("D4", 270), ("Q1", 0), ("R3", 270)]),
    (8.4, 5.6, [("R5", 270), ("R8", 270), ("R9", 270), ("D5", 270), ("Q3", 0), ("R10", 270),
                ("R6", 270), ("R7", 270), ("Q2", 0)]),
    (15.2, 5.6, [("JP1", 0), ("_", 2.2), ("R13", 270), ("Q4", 0), ("R11", 270), ("R12", 270),
                 ("R14", 270), ("R15", 270), ("C6", 270)]),
    (24.9, 5.6, [("R18", 270), ("R19", 270), ("R20", 270), ("C8", 270), ("D6", 270), ("Q5", 0),
                 ("R21", 270), ("R16", 270), ("R17", 270), ("C7", 270)]),
    (1.6, 33.6, [("R22", 270), ("LED1", 0), ("_", 0.6), ("R23", 270), ("LED2", 0)]),
    (36.8, 5.6, [("F1", 0), ("D1", 90), ("D2", 90), ("C1", 0), ("C2", 270), ("U1", 0), ("C3", 0), ("D3", 90)]),
]
GAP = 0.25
PLACE = {
    # cables de la ficha: columna a la izquierda
    **{f"J{i+1}": (2.2, 4.6 + 4.9 * i, 0) for i in range(8)},
    "J9": (27.0, 33.6, 0), "J10": (36.0, 33.6, 0),
    # XIAO: dos zocalos, pin 1 del lado del USB
    "U2": (x1, yt, 270), "U3": (x1, yb, 270),
    # panel: luces y boton arriba a la derecha
    "SW1": (55.6, 2.4, 0),
}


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


def outline(board, r=3.0):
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
    nc.SetClearance(mm(0.25))
    nc.SetViaDiameter(mm(0.7))
    nc.SetViaDrill(mm(0.35))
    ds.m_TrackMinWidth = mm(0.2)
    ds.m_MinClearance = mm(0.2)
    ds.m_CopperEdgeClearance = mm(0.4)
    ds.m_ViasMinSize = mm(0.6)
    ds.m_MinThroughDrill = mm(0.3)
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
    for i, (hx, hy) in enumerate([(2.6, H - 2.6), (W - 2.6, H - 2.6), (W - 2.6, 36.0)]):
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
    # control: posiciones de los pines del XIAO
    for ref in ("U2", "U3"):
        fp = board.FindFootprintByReference(ref)
        print(ref, [(pd.GetNumber(), round(pcbnew.ToMM(pd.GetPosition().x) - OX, 2), round(pcbnew.ToMM(pd.GetPosition().y) - OY, 2)) for pd in fp.Pads()][:2])


PWR = ["P6", "V12F", "VBAT", "V5", "V5X"]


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
    # textos
    labels = {"J1": "9", "J2": "8", "J3": "10", "J4": "11", "J5": "1", "J6": "7", "J7": "2", "J8": "6"}
    for ref, lab in labels.items():
        fp = board.FindFootprintByReference(ref)
        fp.Reference().SetVisible(False)
        pos = fp.GetPosition()
        text(board, lab, pcbnew.ToMM(pos.x) - OX + 1.5, pcbnew.ToMM(pos.y) - OY, 0.8, just=-1)
    text(board, "FICHA", 4.6, H - 1.3, 0.8, just=-1)
    # valor de cada componente impreso arriba de su lugar
    short = {"4,7k": "4k7", "220pF": "220p", "100nF": "100n", "10nF": "10n", "1N4148": "4148", "1N5819": "5819",
             "P6KE24A": "P6KE24", "47µF 50V": "47u", "22µF 16V": "22u", "PTC 0,5 A": "PTC", "K7805-500R3": "K7805", "K: 11/1/7": "LINEA K"}
    for ytop, _x, items in ROWS:
        for ref, _rot in items:
            if ref == "_" or ref.startswith("LED"):
                continue
            fp = board.FindFootprintByReference(ref)
            fp.BuildCourtyardCaches()
            bb = fp.GetCourtyard(pcbnew.F_CrtYd).BBox()
            cx = pcbnew.ToMM(bb.GetCenter().x) - OX
            ty = pcbnew.ToMM(bb.GetTop()) - OY
            fp.Reference().SetLayer(pcbnew.F_Fab)
            v = fp.GetValue()
            text(board, short.get(v, v), cx, ty - (0.9 if v == "1N5819" else 0.5), 0.8)
    text(board, "FENIXOBD", 6.0, 33.4, 1.5, bold=True, just=-1)
    text(board, "v1", 20.6, 33.4, 0.9, just=-1)
    jp = board.FindFootprintByReference("JP1").GetPosition()
    jx, jy = pcbnew.ToMM(jp.x) - OX, pcbnew.ToMM(jp.y) - OY
    text(board, "11", jx + 4.0, jy, 0.8, just=-1)
    text(board, "1", jx + 4.0, jy + 2.54, 0.8, just=-1)
    text(board, "7", jx + 4.0, jy + 5.08, 0.8, just=-1)
    text(board, "XIAO ESP32-S3 · USB →", (x1 + x1 - 15.24) / 2, XYC, 0.9)
    text(board, "MARCAR", 58.85, 9.4, 0.8)
    board.FindFootprintByReference("SW1").Reference().SetVisible(False)
    for ref, lab in (("LED1", "ECU"), ("LED2", "REC")):
        c = board.FindFootprintByReference(ref).GetPosition()
        text(board, lab, pcbnew.ToMM(c.x) - OX + 1.27, 6.6, 0.8)
        board.FindFootprintByReference(ref).Reference().SetVisible(False)
    text(board, "TACO", PLACE["J9"][0] + 1.4, PLACE["J9"][1], 0.8, just=-1)
    text(board, "IO43", PLACE["J10"][0] + 1.4, PLACE["J10"][1], 0.8, just=-1)
    text(board, "FENIXOBD v1 · placa de agujero pasante", W / 2, H / 2, 1.0, layer=pcbnew.B_SilkS)
    text(board, "12 V del pin 6 · masa pin 2 · datos pin 9", W / 2, H / 2 + 2.0, 0.8, layer=pcbnew.B_SilkS)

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
    pcbnew.ZONE_FILLER(board).Fill(board.Zones())
    pcbnew.SaveBoard(PCB, board)
    print("ok")


if __name__ == "__main__":
    {"place": place, "finish": finish}[sys.argv[1]]()
