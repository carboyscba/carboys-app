# FENIXOBD v2 — placa portadora

Plaqueta de 82,5 × 32 mm para la ficha de diagnóstico Renault de 12 vías (OBD1, no OBD2).
Lleva soldados las resistencias, diodos, transistores y el regulador, y arriba se
enchufa una placa **ESP32-S3 de 44 pines** (tipo ESP32-S3-DevKitC-1 / «NodeMCU ESP32-S3»).

Qué trae:

- Alimentación desde el pin 6 (12 V): fusible rearmable, diodo contra inversión, supresor de picos y regulador a 5 V.
- Canal del pin 9 (Renix / Siemens / Fenix 1 a 3B): es lo que el firmware lee hoy.
- Línea K (pin 11, 1 o 7, con puente) y línea L (pin 10 u 8, con puente): la electrónica está; el firmware todavía no habla esos protocolos.
- Un LED de estado y cuatro puntos libres (3V3, masa, GPIO4, GPIO5).

| Carpeta / archivo | Qué es |
|---|---|
| `pcb/circuito.py` | El circuito completo (fuente de verdad: componentes y conexiones) |
| `pcb/gen_pcb.py` | Genera la placa KiCad (`place`, ruteo con Freerouting, `finish`) |
| `pcb/fenixobd.kicad_pcb` | Placa terminada (KiCad 7) |
| `pcb/fabricar.sh` → `pcb/fabricacion/fenixobd_v2_gerbers.zip` | Lo que se manda al fabricante de placas |
| `pcb/gen_bom.py` → `BOM.md`, `pcb/fabricacion/bom.csv`, `lista_de_compras.html` | Lista de compras |
| `pcb/lista_pdf.cjs` → `lista_de_compras.pdf` | La lista para imprimir o ver en el celular |
| `pcb/img/placa_fenixobd_v2.png` | Dibujo de la placa: serigrafía y pistas de las dos caras |
| `pcb/export_geo.py` → `guia/placa.json` | Geometría para la guía de armado |
| `guia/build_guia.py` → `guia/index.html` | Guía interactiva de armado paso a paso |

Pines del ESP32 que usa la placa: 5V, G, 3V3, GPIO16 (datos del pin 9), GPIO17 / GPIO18
(línea K, transmisión y recepción), GPIO15 (línea L), GPIO14 (LED), GPIO4 y GPIO5 (libres).

Firmware: `firmware/bin/fenixobd_esp32s3_merged.bin` (se arma con `tools/build_fw.sh`).
Se graba con el ESP32 suelto, por USB; después se actualiza por WiFi.

Estado: el diseño pasa el control de reglas de KiCad (sin conexiones sueltas ni
separaciones chicas), pero la placa todavía no se fabricó ni se probó.

La caja (pod) queda para después: hacen falta las medidas reales de la ficha del auto.
