"""Exporta la geometria de la placa a ../placa.json para la guia de armado."""
import json, os, pcbnew
import circuito as c
HERE = os.path.dirname(os.path.abspath(__file__))
b = pcbnew.LoadBoard(os.path.join(HERE, "fenixobd.kicad_pcb"))
OX = OY = 100.0
mm = pcbnew.ToMM
def P(v): return [round(mm(v.x) - OX, 3), round(mm(v.y) - OY, 3)]
parts = {p["ref"]: p for p in c.PARTS}
out = dict(w=66, h=46, tracks=[], vias=[], fps=[], holes=[])
for t in b.GetTracks():
    if t.GetClass() == "PCB_VIA":
        out["vias"].append(dict(p=P(t.GetPosition()), d=round(mm(t.GetWidth()), 2), net=t.GetNetname()))
    else:
        out["tracks"].append(dict(a=P(t.GetStart()), b=P(t.GetEnd()), w=round(mm(t.GetWidth()), 2),
                                  l="F" if t.GetLayer() == pcbnew.F_Cu else "B", net=t.GetNetname()))
for fp in b.GetFootprints():
    ref = fp.GetReference()
    bb = fp.GetCourtyard(pcbnew.F_CrtYd).BBox() if fp.GetCourtyard(pcbnew.F_CrtYd).OutlineCount() else fp.GetBoundingBox(False, False)
    pads = []
    for pd in fp.Pads():
        sz = pd.GetSize()
        pads.append(dict(n=pd.GetNumber(), p=P(pd.GetPosition()), sx=round(mm(sz.x), 2), sy=round(mm(sz.y), 2),
                         sh={pcbnew.PAD_SHAPE_RECT: "r", pcbnew.PAD_SHAPE_CIRCLE: "c", pcbnew.PAD_SHAPE_OVAL: "o",
                             pcbnew.PAD_SHAPE_ROUNDRECT: "r"}.get(pd.GetShape(), "c"),
                         drill=round(mm(pd.GetDrillSize().x), 2), net=pd.GetNetname(),
                         rot=round(pd.GetOrientation().AsDegrees(), 1)))
    pp = parts.get(ref, {})
    out["fps"].append(dict(ref=ref, val=pp.get("val", fp.GetValue()), desc=pp.get("desc", ""), g=pp.get("grupo", "mec"),
                           c=P(fp.GetPosition()), rot=round(fp.GetOrientation().AsDegrees(), 1),
                           bb=[round(mm(bb.GetX()) - OX, 2), round(mm(bb.GetY()) - OY, 2), round(mm(bb.GetWidth()), 2), round(mm(bb.GetHeight()), 2)],
                           pads=pads))
# textos de serigrafia
out["silk"] = []
for d in b.GetDrawings():
    if d.GetClass() == "PCB_TEXT" and d.GetLayer() in (pcbnew.F_SilkS, pcbnew.B_SilkS):
        out["silk"].append(dict(t=d.GetText(), p=P(d.GetPosition()), s=round(mm(d.GetTextHeight()), 2),
                                l="F" if d.GetLayer() == pcbnew.F_SilkS else "B", rot=round(d.GetTextAngle().AsDegrees(), 1)))
for fp in b.GetFootprints():
    for it in fp.GraphicalItems():
        if it.GetClass() == "PCB_TEXT" and it.GetLayer() == pcbnew.F_SilkS and it.IsVisible():
            out["silk"].append(dict(t=it.GetText(), p=P(it.GetPosition()), s=round(mm(it.GetTextHeight()), 2), l="F",
                                    rot=round(it.GetTextAngle().AsDegrees(), 1)))
json.dump(out, open(os.path.join(HERE, "..", "placa.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print(len(out["tracks"]), "pistas", len(out["fps"]), "componentes", len(out["silk"]), "textos")
