# FENIXOBD v1 — Lista de materiales

Generada por `hardware/pcb/gen_bom.py` desde `circuito.py`. Precios aproximados en USD, solo orientativos.

| Cant. | Componente | En la placa | Dónde | Nota |
|---:|---|---|---|---|
| 1 | Fusible rearmable PTC 0,5 A, 30 V o más (MF-R050 / RXEF050 / 60V050) | F1 | electrónica local / ML | ≥ 30 V |
| 2 | Diodo Schottky 1N5819 (1 A 40 V) | D1 D3 | electrónica local |  |
| 1 | Supresor TVS P6KE24A (unidireccional, 600 W) | D2 | electrónica local / ML / AliExpress | NO la versión CA (bidireccional) |
| 1 | Electrolítico 47 µF 50 V, 6,3 mm de diámetro, paso 2,5 mm | C1 | electrónica local | 105 °C si se consigue |
| 3 | Capacitor cerámico 100 nF 50 V (código 104) | C2 C7 C6 | electrónica local |  |
| 1 | Regulador conmutado 7805: Mornsun K7805-500R3 o RECOM R-78HB5.0-0.5 | U1 | ML / AliExpress / Mouser | Entrada ≥ 36 V. NO usar un 7805 lineal común (calienta) ni módulos de 24 V máx. |
| 1 | Electrolítico 22 µF 16 V (o 25 V), 5 mm, paso 2 mm | C3 | electrónica local |  |
| 6 | Resistencia 4,7 kΩ 1/4 W | R4 R3 R6 R10 R11 R21 | electrónica local / ML |  |
| 2 | Resistencia 10 kΩ 1/4 W | R1 R9 | electrónica local / ML |  |
| 5 | Resistencia 100 kΩ 1/4 W | R2 R16 R14 R18 R19 | electrónica local / ML |  |
| 1 | Capacitor cerámico 220 pF 50 V (código 221) | C5 | electrónica local |  |
| 3 | Diodo 1N4148 | D4 D5 D6 | electrónica local |  |
| 3 | Transistor NPN BC547 (o BC548 / 2N3904) | Q1 Q3 Q5 | electrónica local |  |
| 1 | Tira de pines macho 2,54 mm (cortar 2×3) + 1 jumper | JP1 | electrónica local |  |
| 2 | Resistencia 510 Ω 1/2 W | R5 R13 | electrónica local / ML | 1/2 W: con la línea en corto disipa ~0,3 W |
| 2 | Transistor NPN BC337-40 | Q2 Q4 | electrónica local |  |
| 3 | Resistencia 47 kΩ 1/4 W | R7 R12 R20 | electrónica local / ML |  |
| 1 | Resistencia 33 kΩ 1/4 W | R8 | electrónica local / ML |  |
| 2 | Resistencia 22 kΩ 1/4 W | R17 R15 | electrónica local / ML |  |
| 1 | Capacitor cerámico 10 nF 50 V (código 103) | C8 | electrónica local |  |
| 2 | Resistencia 330 Ω 1/4 W | R22 R23 | electrónica local / ML |  |
| 1 | LED verde 3 mm difuso | LED1 | electrónica local |  |
| 1 | LED rojo 3 mm difuso | LED2 | electrónica local |  |
| 1 | Pulsador táctil 6×6 mm, 4 patas, 13 mm de alto | SW1 | electrónica local / ML | La altura importa: 13 mm |
| 1 | Seeed Studio XIAO ESP32-S3 (con antena U.FL y tiras de pines) |  | Mouser / DigiKey / AliExpress (tienda Seeed) / ML | La versión común, NO la «Sense» (cámara) ni la «Plus». Viene con la antena: no perderla. |
| 1 | Placa FENIXOBD v1 (66 × 46 mm, 2 capas, 1,6 mm) |  | JLCPCB / PCBWay / fabricante local | Se piden mínimo 5 (≈ USD 2–5 más envío). |
| 8 | Terminales macho planos 2,8 mm (tipo faston/Junior Timer) para crimpar |  | casa de repuestos eléctricos del auto / ML | Para el enchufe impreso. Llevar 2 o 3 de más. |
| 1 | Cable multifilar 0,35–0,5 mm² (≈ 1 m en total, varios colores) |  | electrónica / casa de electricidad del automotor | Rojo pin 6, negro pin 2, amarillo pin 9: ver guía. |
| 1 | Termocontraíble 2–3 mm |  | electrónica |  |
| 3 | Tornillo M2 × 6 mm cabeza cilíndrica (base → placa) |  | bulonera / ML |  |
| 3 | Tornillo autorroscante M2 × 16–20 mm (tapa → base) |  | bulonera / ML | Pasa por la placa y se rosca en el poste de la tapa |
| 4 | Gomitas autoadhesivas 8 mm |  | ferretería | Opcional |
| 1 | Filamento PETG o ASA (≈ 40 g) |  | ML | PLA se deforma en un auto al sol |

**Total aproximado por equipo: USD 18** (sin envíos; la mitad es el XIAO y el regulador).
