"""Lista de materiales (BOM) de FENIXOBD v1, generada desde circuito.py.

Salidas:
  ../BOM.md         lista para comprar, en castellano
  fabricacion/bom.csv
  ../bom.json       (la usa la guia de armado)

Los precios son aproximados (USD, fines de 2026) y solo orientativos.
"""
import csv
import json
import os
from collections import OrderedDict

import circuito as c

HERE = os.path.dirname(os.path.abspath(__file__))

# valor -> (nombre de compra, donde, precio unitario aprox USD, nota)
COMPRA = {
    "4,7k": ("Resistencia 4,7 kΩ 1/4 W", "electrónica local / ML", 0.02, ""),
    "10k": ("Resistencia 10 kΩ 1/4 W", "electrónica local / ML", 0.02, ""),
    "100k": ("Resistencia 100 kΩ 1/4 W", "electrónica local / ML", 0.02, ""),
    "47k": ("Resistencia 47 kΩ 1/4 W", "electrónica local / ML", 0.02, ""),
    "33k": ("Resistencia 33 kΩ 1/4 W", "electrónica local / ML", 0.02, ""),
    "22k": ("Resistencia 22 kΩ 1/4 W", "electrónica local / ML", 0.02, ""),
    "330": ("Resistencia 330 Ω 1/4 W", "electrónica local / ML", 0.02, ""),
    "510": ("Resistencia 510 Ω 1/2 W", "electrónica local / ML", 0.05, "1/2 W: con la línea en corto disipa ~0,3 W"),
    "220pF": ("Capacitor cerámico 220 pF 50 V (código 221)", "electrónica local", 0.05, ""),
    "10nF": ("Capacitor cerámico 10 nF 50 V (código 103)", "electrónica local", 0.05, ""),
    "100nF": ("Capacitor cerámico 100 nF 50 V (código 104)", "electrónica local", 0.05, ""),
    "47µF 50V": ("Electrolítico 47 µF 50 V, 6,3 mm de diámetro, paso 2,5 mm", "electrónica local", 0.15, "105 °C si se consigue"),
    "22µF 16V": ("Electrolítico 22 µF 16 V (o 25 V), 5 mm, paso 2 mm", "electrónica local", 0.10, ""),
    "1N4148": ("Diodo 1N4148", "electrónica local", 0.03, ""),
    "1N5819": ("Diodo Schottky 1N5819 (1 A 40 V)", "electrónica local", 0.10, ""),
    "P6KE24A": ("Supresor TVS P6KE24A (unidireccional, 600 W)", "electrónica local / ML / AliExpress", 0.30, "NO la versión CA (bidireccional)"),
    "BC547": ("Transistor NPN BC547 (o BC548 / 2N3904)", "electrónica local", 0.05, ""),
    "BC337": ("Transistor NPN BC337-40", "electrónica local", 0.06, ""),
    "PTC 0,5 A": ("Fusible rearmable PTC 0,5 A, 30 V o más (MF-R050 / RXEF050 / 60V050)", "electrónica local / ML", 0.20, "≥ 30 V"),
    "K7805-500R3": ("Regulador conmutado 7805: Mornsun K7805-500R3 o RECOM R-78HB5.0-0.5", "ML / AliExpress / Mouser", 3.50, "Entrada ≥ 36 V. NO usar un 7805 lineal común (calienta) ni módulos de 24 V máx."),
    "verde": ("LED verde 3 mm difuso", "electrónica local", 0.05, ""),
    "rojo": ("LED rojo 3 mm difuso", "electrónica local", 0.05, ""),
    "MARCAR": ("Pulsador táctil 6×6 mm, 4 patas, 13 mm de alto", "electrónica local / ML", 0.10, "La altura importa: 13 mm"),
    "K: 11/1/7": ("Tira de pines macho 2,54 mm (cortar 2×3) + 1 jumper", "electrónica local", 0.15, ""),
}

EXTRA = [
    ("XIAO", 1, "Seeed Studio XIAO ESP32-S3 (con antena U.FL y tiras de pines)", "Mouser / DigiKey / AliExpress (tienda Seeed) / ML", 7.50,
     "La versión común, NO la «Sense» (cámara) ni la «Plus». Viene con la antena: no perderla."),
    ("PCB", 1, "Placa FENIXOBD v1 (66 × 46 mm, 2 capas, 1,6 mm)", "JLCPCB / PCBWay / fabricante local", 1.00,
     "Se piden mínimo 5 (≈ USD 2–5 más envío)."),
    ("LAM", 8, "Terminales macho planos 2,8 mm (tipo faston/Junior Timer) para crimpar", "casa de repuestos eléctricos del auto / ML", 0.10,
     "Para el enchufe impreso. Llevar 2 o 3 de más."),
    ("CAB", 1, "Cable multifilar 0,35–0,5 mm² (≈ 1 m en total, varios colores)", "electrónica / casa de electricidad del automotor", 1.00,
     "Rojo pin 6, negro pin 2, amarillo pin 9: ver guía."),
    ("TERM", 1, "Termocontraíble 2–3 mm", "electrónica", 0.50, ""),
    ("TOR", 3, "Tornillo M2 × 6 mm cabeza cilíndrica (base → placa)", "bulonera / ML", 0.05, ""),
    ("TOR2", 3, "Tornillo autorroscante M2 × 16–20 mm (tapa → base)", "bulonera / ML", 0.05, "Pasa por la placa y se rosca en el poste de la tapa"),
    ("GOM", 4, "Gomitas autoadhesivas 8 mm", "ferretería", 0.05, "Opcional"),
    ("FIL", 1, "Filamento PETG o ASA (≈ 40 g)", "ML", 1.00, "PLA se deforma en un auto al sol"),
]


def grupos():
    g = OrderedDict()
    for p in c.PARTS:
        v = p["val"]
        if v not in COMPRA:
            continue
        g.setdefault(v, []).append(p["ref"])
    return g


def main():
    rows = []
    for v, refs in grupos().items():
        nombre, donde, precio, nota = COMPRA[v]
        rows.append(dict(cant=len(refs), item=nombre, refs=" ".join(refs), donde=donde, usd=precio, nota=nota, valor=v))
    for code, n, nombre, donde, precio, nota in EXTRA:
        rows.append(dict(cant=n, item=nombre, refs="", donde=donde, usd=precio, nota=nota, valor=code))
    total = sum(r["cant"] * r["usd"] for r in rows)

    out_csv = os.path.join(HERE, "fabricacion", "bom.csv")
    with open(out_csv, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["Cantidad", "Componente", "Referencias en la placa", "Dónde", "USD aprox c/u", "Nota"])
        for r in rows:
            w.writerow([r["cant"], r["item"], r["refs"], r["donde"], f'{r["usd"]:.2f}', r["nota"]])

    md = ["# FENIXOBD v1 — Lista de materiales", "",
          "Generada por `hardware/pcb/gen_bom.py` desde `circuito.py`. Precios aproximados en USD, solo orientativos.", "",
          "| Cant. | Componente | En la placa | Dónde | Nota |", "|---:|---|---|---|---|"]
    for r in rows:
        md.append(f'| {r["cant"]} | {r["item"]} | {r["refs"]} | {r["donde"]} | {r["nota"]} |')
    md += ["", f"**Total aproximado por equipo: USD {total:.0f}** (sin envíos; la mitad es el XIAO y el regulador).", ""]
    with open(os.path.join(HERE, "..", "BOM.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(md))
    with open(os.path.join(HERE, "..", "bom.json"), "w", encoding="utf-8") as f:
        json.dump(dict(rows=rows, total=round(total, 1)), f, ensure_ascii=False, indent=1)
    print(f"{len(rows)} líneas, total ≈ USD {total:.1f}")


if __name__ == "__main__":
    main()
