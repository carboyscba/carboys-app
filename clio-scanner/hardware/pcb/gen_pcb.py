#!/usr/bin/env python3
"""Genera la placa FENIXOBD v3 en KiCad (fenixobd.kicad_pcb) a partir de circuito.py.

Uso (con KiCad 7 instalado):
    python3 gen_pcb.py place      # ubica componentes y redes, exporta fenixobd.dsn
    java -jar freerouting.jar -de fenixobd.dsn -do fenixobd.ses -mp 100
    python3 gen_pcb.py finish     # importa las pistas, rellena masa, textos
"""
import os
import sys

import pcbnew

from circuito import ESP_J1, ESP_J3, FICHA, FP, GPIO, PARTS, POWER_NETS

HERE = os.path.dirname(os.path.abspath(__file__))
PCB = os.path.join(HERE, "fenixobd.kicad_pcb")
DSN = os.path.join(HERE, "fenixobd.dsn")
SES = os.path.join(HERE, "fenixobd.ses")

W, H = 90.0, 62.0       # tamaño de la placa (mm)
OX, OY = 100.0, 100.0   # origen en la hoja de KiCad
X1 = W - 1.7            # pin 1 del ESP32 (lado de la antena, al fondo)
XU = X1 - 21 * 2.54     # pin 22 del ESP32 (lado del USB, hacia la ficha)
YJ1 = 3.3               # fila J1 del ESP32
YJ3A = YJ1 + 25.4       # fila J3 para placas anchas
YJ3B = YJ1 + 22.86      # fila J3 para placas angostas
mm = pcbnew.FromMM


def V(x, y):
    return pcbnew.VECTOR2I(mm(OX + x), mm(OY + y))


def xj(j):
    """x del pin j (1..22) de las tiras del ESP32."""
    return X1 - (j - 1) * 2.54


# ------------------------------------------------------------------ ubicaciones
# Zonas de la placa:
#   adelante-arriba  (x < 33, y < 30)   pull-up medio y fuerte, LED: todo bajo,
#                                        porque ahi encima quedan los USB del ESP32
#   adelante-abajo   (x < 33, y > 30)   fuente: lo alto (regulador, electroliticos)
#   debajo del ESP32 (y 5 a 25)         los dos ULN2003A justo debajo de sus GPIO,
#                                        y los pull-up suaves debajo de cada salida
#   abajo            (y > 30)           comparadores debajo de la fila J3 y, mas
#                                        abajo, la entrada de escucha de cada pin
YU = 6.2                # fila de entradas de los ULN2003A
YR = 16.0               # pata de arriba de las piezas paradas debajo de los ULN
YC = 35.6               # fila de la pata 1 de los comparadores
YCI = 47.05             # fila de los capacitores de entrada
YRI = 49.95              # pata de arriba de las resistencias de entrada
COLS = ["5", "12", "7", "4", "8", "1", "11", "10", "9"]     # orden de los canales de escucha, de adelante al fondo
XCOL = {k: 42.2 + 4.85 * i for i, k in enumerate(COLS)}
ROWS = [
    # (y de arriba, x de inicio, [(ref, rotacion), ...])
    (0.9, 7.4, [("LED1", 0), ("RL", 0), ("RQ2", 0)]),
    (5.9, 6.6, [("RM9", 0), ("DM9", 0)]),
    (9.6, 6.6, [("RM1", 0), ("DM1", 0)]),
    (13.3, 6.6, [("RM7", 0), ("DM7", 0)]),
    (17.0, 6.6, [("RS10", 0), ("DS10", 0)]),
    (21.4, 6.6, [("RS11", 0), ("DS11", 0)]),
    (25.8, 6.6, [("RP4", 0), ("RP5", 0)]),
    # fuente
    (29.5, 6.4, [("D1", 0), ("RB1", 0)]),
    (33.4, 6.4, [("D2", 0), ("RB2", 0)]),
    (38.2, 6.4, [("D4", 0), ("F1", 0)]),
    (43.0, 6.4, [("D3", 0), ("C2", 0), ("CB", 0)]),
    (46.9, 7.3, [("U1", 0), ("C1", 0), ("C3", 0)]),
]
GAP = 0.25
PLACE = {
    # cables de la ficha: columna en el borde de adelante
    **{f"J{i+1}": (1.7, 8.8 + 4.2 * i, 0) for i in range(11)},
    # ESP32: tiras hembra, pin 1 al fondo (antena), pin 22 adelante (USB)
    "U2": (X1, YJ1, 270), "U3": (X1, YJ3A, 270), "U4": (X1, YJ3B, 270),
    # ULN2003A: cada entrada queda justo debajo de su GPIO de la fila J1
    "U9": (xj(6), YU, 270), "U8": (xj(15), YU, 270),
    # piezas paradas debajo de los ULN, cada una cerca de su salida
    "Q1": (35.7, 16.1, 270), "Q2": (40.7, 16.1, 270),
    "RQ1": (45.0, YR, 270), "RQ3": (48.1, YR, 270), "RP7": (51.2, YR, 270), "RP8": (54.3, YR, 270),
    "RP1": (59.5, YR, 270), "RP9": (62.6, YR, 270), "RP11": (65.7, YR, 270),
    "RP10": (70.1, YR, 270), "RV1": (73.2, YR, 270), "RP12": (76.3, YR, 270), "RU9": (79.5, YR, 270),
    "RQ4": (28.6, 6.9, 270),
    # comparadores, debajo de la fila J3
    "U5": (86.0, YC, 270), "U6": (67.2, YC, 270), "U7": (48.5, YC, 270),
    "C5": (79.7, 31.75, 0), "C6": (60.9, 31.75, 0), "C7": (42.6, 31.75, 0),
    # nivel de decision
    "RV2": (34.7, 35.7, 270), "RV3": (37.8, 35.7, 270), "CV": (35.1, YCI, 0),
    # entrada de escucha de cada pin: capacitor arriba, resistencia abajo
    **{f"CI{k}": (x - 1.25, YCI, 0) for k, x in XCOL.items()},
    **{f"RI{k}": (x, YRI + 7.62, 90) for k, x in XCOL.items()},
    "J12": (83.5, 7.2, 0),
}
MOUNT = [(3.7, 3.7), (3.7, H - 3.7), (W - 3.7, H - 3.7), (85.9, 20.8)]   # M3; el de debajo del ESP32, con tornillo de plastico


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
    nc.SetTrackWidth(mm(0.3))
    nc.SetClearance(mm(0.2))
    nc.SetViaDiameter(mm(0.7))
    nc.SetViaDrill(mm(0.35))
    ds.m_TrackMinWidth = mm(0.2)
    ds.m_MinClearance = mm(0.2)
    ds.m_CopperEdgeClearance = mm(0.25)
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

    # agujeros de montaje M3
    for i, (hx, hy) in enumerate(MOUNT):
        fp = load_fp("MountingHole:MountingHole_3.2mm_M3")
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

    for fp in board.GetFootprints():
        fp.Reference().SetLayer(pcbnew.F_Fab)       # las referencias no se imprimen: va el valor
    # cables de la ficha
    for i, (k, _net, _d) in enumerate(FICHA):
        x, y = pad_xy(f"J{i+1}", 1)
        text(board, k, x + 1.5, y, 0.9, just=-1)
    short = {"4,7k": "4k7", "2,2k": "2k2", "1N4148": "4148", "1N5819": "5819", "P6KE24A": "P6KE",
             "47µF 50V": "47u", "22µF 16V": "22u", "PTC 0,5 A": "PTC", "ULN2003A": "ULN2003A"}
    for p in PARTS:
        ref, v = p["ref"], p["val"]
        lab = short.get(v, v)
        fp, x, y, w, h = bb_of(ref)
        cx, cy = x + w / 2, y + h / 2
        kind = p["fp"]
        if "R_Axial" in kind or "D_DO" in kind:      # el valor adentro del cuerpo
            if "DO-35" in kind:                      # corrido para no pisar la banda del catodo
                text(board, lab, cx, cy - 0.75, 0.7, rot=90)
            else:
                text(board, lab, cx, cy, 0.8, rot=90 if h > w else 0)
        elif "DIP" in kind:
            text(board, lab, cx, cy, 1.0, bold=True)
        elif "TO-92" in kind:                        # transistor: el nombre al costado, de canto
            text(board, lab, x + w - 0.3, cy + 0.6, 0.8, rot=90)
        elif ref in ("C1", "C3"):
            text(board, lab, cx - (1.3 if ref == "C1" else 1.0), cy - (1.95 if ref == "C1" else 1.55), 0.65)
        elif ref == "F1":
            text(board, lab, cx, y + h + 0.6, 0.8)
        elif ref in ("C5", "C6", "C7"):                # 100 nF de cada comparador
            text(board, "100n", x + w + 0.4, cy, 0.8, just=-1)
        elif ref == "CV":
            text(board, "100n", cx, y + h + 0.9, 0.8)
        elif ref == "CB":
            text(board, "100n x2", x + w + 1.0, cy, 0.8, rot=90)
        elif ref == "CI9":
            text(board, "47p", x + w + 0.5, cy - 0.6, 0.8, just=-1)
            text(board, "x9", x + w + 0.5, cy + 0.7, 0.8, just=-1)
        elif ref == "U1":
            text(board, "REG 5V", cx, cy - 2.2, 1.0, bold=True)
            for n, t in ((1, "IN"), (2, "G"), (3, "OUT")):
                px, py = pad_xy("U1", n)
                text(board, t, px, py - 1.7, 0.7)
    # ESP32: nombre de cada pin usado de la fila J1 (los de la fila J3 no entran)
    usados = {str(g) for g in GPIO.values()} | {"3V3", "5V", "GND", "4", "5"}
    for i, nm in enumerate(ESP_J1):
        if nm in usados and i != 1:
            px, py = pad_xy("U2", i + 1)
            text(board, {"GND": "G"}.get(nm, nm), px, py - 2.05, 0.8)
    for n, t in ((1, "3V3"), (2, "G"), (3, "4"), (4, "5")):
        px, py = pad_xy("J12", n)
        text(board, t, px + 1.4, py, 0.75, just=-1)
    text(board, "FENIXOBD v3", 20.0, H - 4.0, 1.6, bold=True)
    text(board, "ESP32-S3 44 pines: USB adelante", 20.0, H - 1.9, 0.8)
    text(board, "FENIXOBD v3 · placa portadora Renault OBD1 · sin puentes", W / 2, H - 1.7, 1.1, layer=pcbnew.B_SilkS)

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
