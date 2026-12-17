"""Exporta la geometria de la placa a ../guia/placa.json para la guia de armado."""
import json
import math
import os

import pcbnew

import circuito as c
from gen_pcb import H, W, OX, OY

HERE = os.path.dirname(os.path.abspath(__file__))
b = pcbnew.LoadBoard(os.path.join(HERE, "fenixobd.kicad_pcb"))
mm = pcbnew.ToMM


def P(v):
    return [round(mm(v.x) - OX, 3), round(mm(v.y) - OY, 3)]


def shape(it):
    """Un dibujo de serigrafia como comando de path SVG (en mm)."""
    t = it.GetShape()
    if t == pcbnew.SHAPE_T_SEGMENT:
        a, z = P(it.GetStart()), P(it.GetEnd())
        return f"M{a[0]} {a[1]}L{z[0]} {z[1]}"
    if t == pcbnew.SHAPE_T_RECT:
        a, z = P(it.GetStart()), P(it.GetEnd())
        return f"M{a[0]} {a[1]}H{z[0]}V{z[1]}H{a[0]}Z"
    if t == pcbnew.SHAPE_T_CIRCLE:
        ce = P(it.GetCenter())
        r = round(mm(it.GetRadius()), 3)
        return f"M{ce[0]-r} {ce[1]}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0"
    if t == pcbnew.SHAPE_T_ARC:
        a, m, z = P(it.GetStart()), P(it.GetArcMid()), P(it.GetEnd())
        r = round(mm(it.GetRadius()), 3)
        # sentido: producto cruz de (m-a) x (z-m)
        cr = (m[0] - a[0]) * (z[1] - m[1]) - (m[1] - a[1]) * (z[0] - m[0])
        big = 1 if abs(it.GetArcAngle().AsDegrees()) > 180 else 0
        return f"M{a[0]} {a[1]}A{r} {r} 0 {big} {1 if cr > 0 else 0} {z[0]} {z[1]}"
    if t == pcbnew.SHAPE_T_POLY:
        ps = it.GetPolyShape()
        if ps.OutlineCount():
            o = ps.Outline(0)
            pts = [P(o.CPoint(i)) for i in range(o.PointCount())]
            return "M" + "L".join(f"{p[0]} {p[1]}" for p in pts) + "Z"
    return ""


parts = {p["ref"]: p for p in c.PARTS}
out = dict(w=W, h=H, tracks=[], vias=[], fps=[], silk=[], silkpaths=[], silkfill=[])
for t in b.GetTracks():
    if t.GetClass() == "PCB_VIA":
        out["vias"].append(dict(p=P(t.GetPosition()), d=round(mm(t.GetWidth()), 2)))
    else:
        out["tracks"].append(dict(a=P(t.GetStart()), b=P(t.GetEnd()), w=round(mm(t.GetWidth()), 2),
                                  l="F" if t.GetLayer() == pcbnew.F_Cu else "B", net=t.GetNetname()))
for fp in b.GetFootprints():
    ref = fp.GetReference()
    cy = fp.GetCourtyard(pcbnew.F_CrtYd)
    bb = cy.BBox() if cy.OutlineCount() else fp.GetBoundingBox(False, False)
    pads = []
    for pd in fp.Pads():
        sz = pd.GetSize()
        pads.append(dict(n=pd.GetNumber(), p=P(pd.GetPosition()), sx=round(mm(sz.x), 2), sy=round(mm(sz.y), 2),
                         sh="c" if pd.GetShape() in (pcbnew.PAD_SHAPE_CIRCLE, pcbnew.PAD_SHAPE_OVAL) else "r",
                         drill=round(mm(pd.GetDrillSize().x), 2), net=pd.GetNetname(),
                         rot=round(pd.GetOrientation().AsDegrees(), 1)))
    pp = parts.get(ref, {})
    d = dict(ref=ref, val=pp.get("val", fp.GetValue()), desc=pp.get("desc", ""), g=pp.get("grupo", "mec"),
             c=P(fp.GetPosition()), rot=round(fp.GetOrientation().AsDegrees(), 1), fpn=str(fp.GetFPID().GetLibItemName()),
             bb=[round(mm(bb.GetX()) - OX, 2), round(mm(bb.GetY()) - OY, 2), round(mm(bb.GetWidth()), 2), round(mm(bb.GetHeight()), 2)],
             pads=pads)
    # transistores: para que lado mira la cara plana (la recta mas larga del dibujo de fabricacion)
    if "TO-92" in d["fpn"]:
        best = None
        for it in fp.GraphicalItems():
            if isinstance(it, pcbnew.FP_SHAPE) and it.GetLayer() == pcbnew.F_Fab and it.GetShape() == pcbnew.SHAPE_T_SEGMENT:
                a, z = P(it.GetStart()), P(it.GetEnd())
                ln = math.hypot(a[0] - z[0], a[1] - z[1])
                if not best or ln > best[0]:
                    best = (ln, [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2])
        mid = pads[1]["p"]
        d["flat"] = [round(best[1][0] - mid[0], 2), round(best[1][1] - mid[1], 2)]
    out["fps"].append(d)
    for it in fp.GraphicalItems():
        if it.GetLayer() != pcbnew.F_SilkS:
            continue
        if isinstance(it, pcbnew.FP_SHAPE):
            s = shape(it)
            if s:
                (out["silkfill"] if it.IsFilled() else out["silkpaths"]).append(s)
        elif isinstance(it, pcbnew.FP_TEXT) and it.IsVisible():
            out["silk"].append(dict(t=it.GetText(), p=P(it.GetPosition()), s=round(mm(it.GetTextHeight()), 2), l="F",
                                    rot=round(it.GetTextAngle().AsDegrees(), 1), j=0))
for d in b.GetDrawings():
    if d.GetClass() == "PCB_TEXT" and d.GetLayer() in (pcbnew.F_SilkS, pcbnew.B_SilkS):
        j = {pcbnew.GR_TEXT_H_ALIGN_LEFT: -1, pcbnew.GR_TEXT_H_ALIGN_RIGHT: 1}.get(d.GetHorizJustify(), 0)
        out["silk"].append(dict(t=d.GetText(), p=P(d.GetPosition()), s=round(mm(d.GetTextHeight()), 2),
                                l="F" if d.GetLayer() == pcbnew.F_SilkS else "B", rot=round(d.GetTextAngle().AsDegrees(), 1), j=j,
                                b=1 if d.IsBold() or mm(d.GetTextThickness()) > 0.17 else 0))
os.makedirs(os.path.join(HERE, "..", "guia"), exist_ok=True)
json.dump(out, open(os.path.join(HERE, "..", "guia", "placa.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print(len(out["tracks"]), "pistas,", len(out["fps"]), "componentes,", len(out["silk"]), "textos,", len(out["silkpaths"]), "trazos")
for f in out["fps"]:
    if "flat" in f:
        print(f["ref"], "cara plana hacia", f["flat"])
