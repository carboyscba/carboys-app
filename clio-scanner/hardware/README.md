# FENIXOBD v1 — hardware

Equipo propio para leer ECUs con ficha de diagnóstico Renault de 12 vías (OBD1).

| Carpeta / archivo | Qué es |
|---|---|
| `pcb/circuito.py` | El circuito completo (fuente de verdad: componentes y conexiones) |
| `pcb/gen_pcb.py` | Genera la placa KiCad (`place`, ruteo con Freerouting, `finish`) |
| `pcb/fenixobd.kicad_pcb` | Placa terminada (KiCad 7) |
| `pcb/fabricacion/fenixobd_v1_gerbers.zip` | Lo que se manda al fabricante de placas |
| `pcb/gen_bom.py` → `BOM.md`, `pcb/fabricacion/bom.csv` | Lista de compras |
| `pcb/export_geo.py` → `placa.json` | Geometría para la guía de armado |
| `caja/fenixobd_caja.scad` | Caja paramétrica (OpenSCAD) |
| `caja/stl/` | Piezas para imprimir: base, tapa, enchufe, botón (y variante con cable) |

Firmware de esta placa: `firmware/bin/fenixobd_xiao_merged.bin` (se arma con `tools/build_fw.sh`).

Antes de imprimir la caja completa: imprimir solo `fenixobd_enchufe.stl` y probarlo
en la ficha del auto. Si no entra, medir y ajustar `paso_fila`, `paso_col` y `borde`
en `fenixobd_caja.scad`.
