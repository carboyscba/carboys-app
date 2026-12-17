"""Lista de compras de FENIXOBD v3 (placa portadora), generada desde circuito.py.

Salidas:
  ../BOM.md               lista para llevar al local, en castellano
  fabricacion/bom.csv     lo mismo para abrir en una planilla
  ../guia/bom.json        (la usa la guia de armado)

No lleva precios: cambian todas las semanas. La columna "como pedirlo" es lo
que hay que decir en el mostrador.
"""
import csv
import json
import os
from collections import OrderedDict

import circuito as c

HERE = os.path.dirname(os.path.abspath(__file__))

# valor en circuito.py -> (como pedirlo, nota, colores/marca para reconocerlo)
COMPRA = OrderedDict([
    ("330", ("Resistencia 330 Ω 1/4 W", "", "naranja · naranja · marrón · dorado")),
    ("2,2k", ("Resistencia 2,2 kΩ (2K2) 1/4 W", "", "rojo · rojo · rojo · dorado")),
    ("4,7k", ("Resistencia 4,7 kΩ (4K7) 1/4 W", "", "amarillo · violeta · rojo · dorado")),
    ("15k", ("Resistencia 15 kΩ 1/4 W", "", "marrón · verde · naranja · dorado")),
    ("22k", ("Resistencia 22 kΩ 1/4 W", "", "rojo · rojo · naranja · dorado")),
    ("47k", ("Resistencia 47 kΩ 1/4 W", "", "amarillo · violeta · naranja · dorado")),
    ("100k", ("Resistencia 100 kΩ 1/4 W", "", "marrón · negro · amarillo · dorado")),
    ("510", ("Resistencia 510 Ω de 1/2 W", "Tiene que ser de 1/2 W (más gorda). Si no hay 510, sirve 560 Ω.",
             "verde · marrón · marrón · dorado")),
    ("47pF", ("Capacitor cerámico 47 pF 50 V", "Si no hay 47, sirve cualquiera entre 33 y 68 pF.",
              "lenteja chica con el número 47 o 470")),
    ("100nF", ("Capacitor cerámico 100 nF 50 V", "", "lenteja con el número 104")),
    ("47µF 50V", ("Capacitor electrolítico 47 µF × 50 V", "No más de 6,3 mm de diámetro. Si hay de 105 °C, mejor.",
                  "cilindro, la raya marca el negativo")),
    ("22µF 16V", ("Capacitor electrolítico 22 µF × 16 V o 25 V", "No más de 5 mm de diámetro.",
                  "cilindro, la raya marca el negativo")),
    ("1N4148", ("Diodo 1N4148", "", "vidrio naranja chiquito, banda negra")),
    ("1N5819", ("Diodo Schottky 1N5819", "Si no hay, sirve 1N5817, 1N5818 o SB140.", "negro, banda plateada")),
    ("P6KE24A", ("Supresor de picos (TVS) P6KE24A", "Que sea «A» sola (unidireccional), no «CA». Si no hay, sirve 1.5KE24A.",
                 "negro, más gordo que un diodo común, banda plateada")),
    ("BC327", ("Transistor BC327 (PNP)", "BC327-25 o BC327-40. Sirve BC328. No el 2N3906: tiene las patas al revés.",
               "media caña negra, 3 patas")),
    ("ULN2003A", ("Integrado ULN2003A (DIP de 16 patas)", "Se pide ULN2003A, ULN2003AN o ULN2003APG. No sirve el ULN2004 ni el ULN2803 (18 patas).",
                  "integrado negro de 16 patas, 8 por lado")),
    ("LM339", ("Integrado LM339 (DIP de 14 patas)", "LM339N. Sirve LM2901N.", "integrado negro de 14 patas, 7 por lado")),
    ("LM393", ("Integrado LM393 (DIP de 8 patas)", "LM393N o LM393P. Sirve LM2903.", "integrado negro de 8 patas, 4 por lado")),
    ("PTC 0,5 A", ("Fusible rearmable (PTC, «polyswitch») de 0,5 A, 30 V o más",
                   "Se piden como RXEF050, MF-R050 o «polyswitch 500 mA». Si no hay: 0,75 A.", "disco amarillo o naranja, 2 patas")),
    ("REG 5V", ("Regulador de 12 V a 5 V — ver las tres opciones abajo", "", "")),
    ("LED", ("LED de 3 mm, el color que quieras", "", "la pata larga es el positivo")),
])

EXTRA = [
    ("ESP32", 1, "Placa ESP32-S3 de 44 pines con USB-C, tipo «ESP32-S3-DevKitC-1» / «NodeMCU ESP32-S3», con los pines ya soldados",
     "La que elegimos en MercadoLibre. Si se puede elegir memoria: N16R8 (16 MB) o N8R2. Dos puertos USB-C es lo normal.", ""),
    ("ZOCALO", 2, "Tira de pines hembra de 2,54 mm, 1 × 40 (de las comunes, no torneadas)",
     "Se cortan dos tramos de 22 pines (al cortar se pierde un pin). Son el zócalo donde se enchufa el ESP32.", ""),
    ("ZOC16", 2, "Zócalo para integrado DIP de 16 patas (opcional, recomendado)",
     "Con zócalo no se calienta el integrado al soldar y se puede cambiar si se quema. Comunes, de doble contacto.", ""),
    ("ZOC14", 2, "Zócalo para integrado DIP de 14 patas (opcional, recomendado)", "", ""),
    ("ZOC8", 1, "Zócalo para integrado DIP de 8 patas (opcional, recomendado)", "", ""),
    ("PCB", 1, "Placa FENIXOBD v3 (90 × 62 mm, 2 capas, 1,6 mm)",
     "Se manda a fabricar con el archivo fenixobd_v3_gerbers.zip. El mínimo suele ser 5 placas.", ""),
    ("CABLE", 1, "Cable multifilar de 0,35 a 0,5 mm², unos 4 m en total (mejor en varios colores)",
     "Del tipo que se usa en instalaciones de autos. Va de la placa a los pines de la ficha: 11 cables de unos 30 cm. Para el Clio Williams alcanzan 3 (pines 2, 6 y 9).", ""),
    ("TERMO", 1, "Termocontraíble de 2 a 3 mm, 50 cm", "", ""),
    ("ESTAÑO", 1, "Estaño de 0,7 a 1 mm con resina", "Si ya tenés, no hace falta.", ""),
]

REGULADOR = [
    ("A — la mejor", "Regulador conmutado con patas de 7805: K7805-500R3 (Mornsun), R-78E5.0-0.5 (Recom) o cualquier «reemplazo de 7805 conmutado / DC-DC 7805» de 0,5 A o más",
     "Entra directo en los tres agujeros, no calienta y aguanta los picos del auto. Es lo que conviene si se consigue."),
    ("B — si no hay A", "Mini módulo reductor (step-down) MP1584EN, de los de 22 × 17 mm con tornillito de ajuste",
     "Se regula a 5,0 V con el tester ANTES de conectarlo a la placa, y se une con tres cablecitos a los agujeros IN, G y OUT. No usar el «Mini360»: aguanta poca tensión."),
    ("C — solo para probar", "Regulador lineal 7805 común (L7805CV, encapsulado TO-220)",
     "Entra en los mismos agujeros y funciona, pero calienta mucho: sirve para probar en la mesa; para dejarlo en el auto necesita un disipador chico."),
]


def grupos():
    g = OrderedDict((k, []) for k in COMPRA)
    for p in c.PARTS:
        if p["val"] in g:
            g[p["val"]].append(p["ref"])
    return g


def main():
    rows = []
    for v, refs in grupos().items():
        nombre, nota, pista = COMPRA[v]
        rows.append(dict(cant=len(refs), item=nombre, refs=" ".join(refs), nota=nota, pista=pista, valor=v))
    for code, n, nombre, nota, pista in EXTRA:
        rows.append(dict(cant=n, item=nombre, refs="", nota=nota, pista=pista, valor=code))

    os.makedirs(os.path.join(HERE, "fabricacion"), exist_ok=True)
    # utf-8-sig y punto y coma: asi Excel en castellano lo abre bien, en columnas y con acentos
    with open(os.path.join(HERE, "fabricacion", "bom.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["Cantidad", "Cómo pedirlo", "Cómo reconocerlo", "Nota"])
        for r in rows:
            w.writerow([r["cant"], r["item"], r["pista"], r["nota"]])
        w.writerow([])
        w.writerow(["", "Regulador: una de estas tres opciones", "", ""])
        for k, que, nota in REGULADOR:
            w.writerow([1, f"Opción {k}: {que}", "", nota])

    md = ["# FENIXOBD v3 — Lista de compras", "",
          "Placa portadora para ficha de diagnóstico Renault de 12 vías (OBD1) con un ESP32-S3 de 44 pines enchufado arriba.",
          "Generada por `hardware/pcb/gen_bom.py` desde `circuito.py`.", "",
          "| Cant. | Cómo pedirlo | Cómo reconocerlo | Nota |", "|---:|---|---|---|"]
    for r in rows:
        md.append(f'| {r["cant"]} | {r["item"]} | {r["pista"]} | {r["nota"]} |')
    md += ["", "## El regulador: una de estas tres opciones", "", "| Opción | Qué pedir | Nota |", "|---|---|---|"]
    for k, que, nota in REGULADOR:
        md.append(f"| {k} | {que} | {nota} |")
    n = sum(r["cant"] for r in rows if r["refs"])
    md += ["", f"En la placa se sueldan {n} componentes, más las dos tiras del zócalo del ESP32. No lleva puentes: el programa elige qué pin usar.", ""]
    with open(os.path.join(HERE, "..", "BOM.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(md))
    # version para imprimir o ver en el celular (se pasa a PDF con lista_pdf.cjs)
    import html as H
    tr = "".join(f'<tr><td class="n">{r["cant"]}</td><td class="c"></td><td><b>{H.escape(r["item"])}</b>'
                 + (f'<div class="p">{H.escape(r["pista"])}</div>' if r["pista"] else "")
                 + (f'<div class="t">{H.escape(r["nota"])}</div>' if r["nota"] else "") + "</td></tr>" for r in rows)
    rg = "".join(f'<tr><td class="n">{H.escape(k.split(" — ")[0])}</td><td class="c"></td><td><b>{H.escape(que)}</b><div class="t">{H.escape(nota)}</div></td></tr>'
                 for k, que, nota in REGULADOR)
    page = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>FENIXOBD v3 - Lista de compras</title><style>
@page{{size:A4;margin:14mm 13mm}}
body{{font:10.5pt/1.35 "DejaVu Sans","Liberation Sans",Arial,sans-serif;color:#111;margin:0}}
h1{{font-size:17pt;margin:0 0 2pt}} h2{{font-size:12pt;margin:14pt 0 4pt}} .s{{color:#444;margin:0 0 8pt}}
table{{border-collapse:collapse;width:100%}} tr{{break-inside:avoid}}
td,th{{border-bottom:.6pt solid #bbb;padding:4pt 6pt;vertical-align:top;text-align:left}}
th{{font-size:9pt;color:#444;border-bottom:1pt solid #111}}
td.n{{font-weight:700;font-size:12pt;white-space:nowrap;width:1%}}
td.c{{width:1%}} td.c:before{{content:"";display:block;width:9pt;height:9pt;border:1pt solid #111;margin-top:2pt}}
.p{{color:#444;font-size:9pt}} .t{{font-size:9pt;font-style:italic}}
</style></head><body>
<h1>FENIXOBD v3 · Lista de compras</h1>
<p class="s">Placa para ficha de diagnóstico Renault de 12 vías (OBD1) con un ESP32-S3 de 44 pines. Todo es de agujero pasante (no de montaje superficial).</p>
<table><thead><tr><th>Cant.</th><th></th><th>Cómo pedirlo · cómo reconocerlo · nota</th></tr></thead><tbody>{tr}</tbody></table>
<h2>El regulador de 12 V a 5 V: una sola de estas tres opciones</h2>
<table><thead><tr><th>Opción</th><th></th><th>Qué pedir</th></tr></thead><tbody>{rg}</tbody></table>
</body></html>"""
    with open(os.path.join(HERE, "..", "lista_de_compras.html"), "w", encoding="utf-8") as f:
        f.write(page)
    os.makedirs(os.path.join(HERE, "..", "guia"), exist_ok=True)
    with open(os.path.join(HERE, "..", "guia", "bom.json"), "w", encoding="utf-8") as f:
        json.dump(dict(rows=rows, regulador=[dict(k=k, que=q, nota=nt) for k, q, nt in REGULADOR]), f, ensure_ascii=False, indent=1)
    print(f"{len(rows)} renglones, {n} componentes soldados")


if __name__ == "__main__":
    main()
