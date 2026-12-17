"""Circuito de la placa FENIXOBD v2: una sola fuente de verdad.

Es una placa portadora ("portaplaca"): lleva resistencias, diodos, transistores
y el regulador, y arriba se enchufa una placa ESP32-S3 de 44 pines (tipo
ESP32-S3-DevKitC-1 / "NodeMCU ESP32-S3"). Todo de agujero pasante.

De aca salen la placa (gen_pcb.py), la lista de materiales (gen_bom.py) y los
datos de la guia de armado (export_geo.py).

Cada parte: ref, valor, footprint (libreria:nombre), descripcion para la
compra, conexiones {pad: red} y grupo.
"""

FP = "/usr/share/kicad/footprints"

R_H = "Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P7.62mm_Horizontal"      # 1/4 W acostada
R_HW = "Resistor_THT:R_Axial_DIN0309_L9.0mm_D3.2mm_P12.70mm_Horizontal"     # 1/2 W acostada
D_4148 = "Diode_THT:D_DO-35_SOD27_P7.62mm_Horizontal"
D_DO41 = "Diode_THT:D_DO-41_SOD81_P10.16mm_Horizontal"
D_DO15 = "Diode_THT:D_DO-15_P10.16mm_Horizontal"
TO92 = "Package_TO_SOT_THT:TO-92_Inline_Wide"
C_DISC = "Capacitor_THT:C_Disc_D5.0mm_W2.5mm_P2.50mm"
SOCK22 = "Connector_PinSocket_2.54mm:PinSocket_1x22_P2.54mm_Vertical"
WIRE = "Connector_Wire:SolderWire-0.5sqmm_1x01_D0.9mm_OD2.1mm"

# Pines de la ficha de diagnostico Renault de 12 vias (OBD1) que usa la placa,
# en el orden en que estan los puntos de soldar (de arriba hacia abajo).
FICHA = [
    ("1", "P1", "Línea K de caja automática (AD4)"),
    ("2", "GND", "Masa"),
    ("6", "P6", "+12 V de batería, permanente"),
    ("7", "P7", "Línea K de otros módulos"),
    ("8", "P8", "Línea L o testigo, según el modelo"),
    ("9", "P9", "Datos de la ECU: Renix / Siemens / Fenix 1 a 3B, 62500 baudios"),
    ("10", "P10", "Línea L (Fenix 5 y otras)"),
    ("11", "P11", "Línea K de inyección (Fenix 5 y otras), ABS, airbag"),
]

# ESP32-S3 de 44 pines. Numeracion oficial (guia de Espressif, DevKitC-1 v1.1):
# el pin 1 de cada tira esta del lado de la antena.
ESP_J1 = ["3V3", "3V3", "RST", "4", "5", "6", "7", "15", "16", "17", "18", "8", "3", "46",
          "9", "10", "11", "12", "13", "14", "5V", "GND"]
ESP_J3 = ["GND", "TX", "RX", "1", "2", "42", "41", "40", "39", "38", "37", "36", "35", "0",
          "45", "48", "47", "21", "20", "19", "GND", "GND"]
# que red de la placa va a cada pin del ESP32 (los demas quedan sin conectar)
ESP_NETS = {"3V3": "3V3", "5V": "V5X", "GND": "GND", "16": "RENIX_RX", "17": "K_TX", "18": "K_RX",
            "15": "L_TX", "14": "LED", "4": "IO4", "5": "IO5"}
GPIO = {"RENIX_RX": 16, "K_TX": 17, "K_RX": 18, "L_TX": 15, "LED": 14}


def P(ref, val, fp, desc, pads, grupo):
    return dict(ref=ref, val=val, fp=fp, desc=desc, pads=pads, grupo=grupo)


def _esp(names):
    return {str(i + 1): ESP_NETS[n] for i, n in enumerate(names) if n in ESP_NETS}


PARTS = [
    # ---------------- cables de la ficha ----------------
    *[P(f"J{i+1}", f"pin {k}", WIRE, f"Punto para soldar el cable del pin {k} de la ficha: {d}", {"1": net}, "ficha")
      for i, (k, net, d) in enumerate(FICHA)],

    # ---------------- alimentacion ----------------
    P("F1", "PTC 0,5 A", "Fuse:Fuse_Bourns_MF-RHT050", "Fusible rearmable PTC 0,5 A, 30 V o más (MF-R050 / RXEF050)", {"1": "P6", "2": "V12F"}, "fuente"),
    P("D1", "1N5819", D_DO41, "Diodo Schottky 1N5819: protege si se conecta al revés", {"1": "VBAT", "2": "V12F"}, "fuente"),
    P("D2", "P6KE24A", D_DO15, "Supresor de picos P6KE24A (unidireccional)", {"1": "VBAT", "2": "GND"}, "fuente"),
    P("C1", "47µF 50V", "Capacitor_THT:CP_Radial_D6.3mm_P2.50mm", "Electrolítico 47 µF 50 V, 6,3 mm de diámetro", {"1": "VBAT", "2": "GND"}, "fuente"),
    P("C2", "100nF", C_DISC, "Cerámico 100 nF 50 V (código 104)", {"1": "VBAT", "2": "GND"}, "fuente"),
    P("U1", "REG 5V", "Converter_DCDC:Converter_DCDC_RECOM_R-78E-0.5_THT",
      "Regulador de 12 V a 5 V con patas de 7805 (entrada, masa, salida): conmutado K7805-500R3 / R-78E5.0-0.5, o un mini módulo reductor cableado a los 3 agujeros",
      {"1": "VBAT", "2": "GND", "3": "V5"}, "fuente"),
    P("C3", "22µF 16V", "Capacitor_THT:CP_Radial_D5.0mm_P2.00mm", "Electrolítico 22 µF 16 V o 25 V, 5 mm de diámetro", {"1": "V5", "2": "GND"}, "fuente"),
    P("D3", "1N5819", D_DO41, "Diodo Schottky 1N5819: no deja que el USB alimente al regulador", {"1": "V5X", "2": "V5"}, "fuente"),

    # ---------------- ESP32-S3 de 44 pines, en zocalos ----------------
    P("U2", "ESP32 J1", SOCK22, "Tira hembra de 22 pines (zócalo del ESP32, lado 3V3 … 5V)", _esp(ESP_J1), "esp"),
    P("U3", "ESP32 J3 ancha", SOCK22, "Tira hembra de 22 pines: fila para placas ESP32 de 25,4 mm entre filas", _esp(ESP_J3), "esp"),
    P("U4", "ESP32 J3 angosta", SOCK22, "Misma tira, fila alternativa para placas de 22,9 mm entre filas (se usa una sola)", _esp(ESP_J3), "esp"),

    # ---------------- canal del pin 9 (Renix / Siemens / Fenix) ----------------
    P("R4", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W: levanta la línea del pin 9 a batería", {"1": "VBAT", "2": "P9"}, "renix"),
    P("R1", "10k", R_H, "Resistencia 10 kΩ 1/4 W: limita la corriente hacia el transistor", {"1": "P9", "2": "RX_B"}, "renix"),
    P("R2", "100k", R_H, "Resistencia 100 kΩ 1/4 W: mantiene apagado el transistor sin señal", {"1": "RX_B", "2": "GND"}, "renix"),
    P("C5", "220pF", C_DISC, "Cerámico 220 pF (código 221): filtra ruido", {"1": "RX_B", "2": "GND"}, "renix"),
    P("D4", "1N4148", D_4148, "Diodo 1N4148: recorta picos negativos", {"1": "RX_B", "2": "GND"}, "renix"),
    P("Q1", "BC547", TO92, "Transistor NPN BC547: baja la señal de 12 V a 3,3 V", {"1": "RENIX_RX", "2": "RX_B", "3": "GND"}, "renix"),
    P("R3", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W: pull-up a 3,3 V", {"1": "3V3", "2": "RENIX_RX"}, "renix"),

    # ---------------- linea K (pin 11, 1 o 7 segun el puente) ----------------
    P("JP1", "K: 11/1/7", "Connector_PinHeader_2.54mm:PinHeader_2x03_P2.54mm_Vertical",
      "Tira de pines macho 2×3 + 1 puente: elige a qué pin va la línea K",
      {"1": "KLINE", "2": "P11", "3": "KLINE", "4": "P1", "5": "KLINE", "6": "P7"}, "k"),
    P("R5", "510", R_HW, "Resistencia 510 Ω 1/2 W: pull-up de la línea K", {"1": "VBAT", "2": "KLINE"}, "k"),
    P("R8", "33k", R_H, "Resistencia 33 kΩ 1/4 W: baja los 12 V de la línea K hacia el transistor", {"1": "KLINE", "2": "KRX_B"}, "k"),
    P("R9", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W: con la de 33 kΩ fija el umbral de la línea K en unos 5 V", {"1": "KRX_B", "2": "GND"}, "k"),
    P("D5", "1N4148", D_4148, "Diodo 1N4148", {"1": "KRX_B", "2": "GND"}, "k"),
    P("Q3", "BC547", TO92, "Transistor NPN BC547: recibe por la línea K", {"1": "K_RX", "2": "KRX_B", "3": "GND"}, "k"),
    P("R10", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W: pull-up a 3,3 V", {"1": "3V3", "2": "K_RX"}, "k"),
    P("R6", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W", {"1": "K_TX", "2": "KTX_B"}, "k"),
    P("R7", "47k", R_H, "Resistencia 47 kΩ 1/4 W", {"1": "KTX_B", "2": "GND"}, "k"),
    P("Q2", "BC337", TO92, "Transistor NPN BC337: transmite por la línea K", {"1": "KLINE", "2": "KTX_B", "3": "GND"}, "k"),

    # ---------------- linea L (pin 10 u 8 segun el puente) ----------------
    P("JP2", "L: 10/8", "Connector_PinHeader_2.54mm:PinHeader_1x03_P2.54mm_Vertical",
      "Tira de pines macho 1×3 + 1 puente: elige a qué pin va la línea L",
      {"1": "P10", "2": "LLINE", "3": "P8"}, "l"),
    P("R13", "510", R_HW, "Resistencia 510 Ω 1/2 W: pull-up de la línea L", {"1": "VBAT", "2": "LLINE"}, "l"),
    P("R11", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W", {"1": "L_TX", "2": "LTX_B"}, "l"),
    P("R12", "47k", R_H, "Resistencia 47 kΩ 1/4 W", {"1": "LTX_B", "2": "GND"}, "l"),
    P("Q4", "BC337", TO92, "Transistor NPN BC337: transmite por la línea L", {"1": "LLINE", "2": "LTX_B", "3": "GND"}, "l"),

    # ---------------- luz de estado y puntos libres ----------------
    P("R22", "330", R_H, "Resistencia 330 Ω 1/4 W: limita la corriente del LED", {"1": "LED_K", "2": "GND"}, "luz"),
    P("LED1", "LED", "LED_THT:LED_D3.0mm", "LED de 3 mm, el color que quieras (luz de estado)", {"1": "LED_K", "2": "LED"}, "luz"),
    P("J9", "LIBRES", "Connector_PinHeader_2.54mm:PinHeader_1x04_P2.54mm_Vertical",
      "Cuatro puntos libres para el futuro: 3V3, masa, GPIO4 y GPIO5 (no se sueldan)",
      {"1": "3V3", "2": "GND", "3": "IO4", "4": "IO5"}, "luz"),
]

GRUPOS = {
    "ficha": "Cables de la ficha",
    "fuente": "Fuente: 12 V del auto a 5 V, con protecciones",
    "esp": "ESP32-S3 de 44 pines, enchufado en zócalos",
    "renix": "Canal del pin 9: Renix / Siemens / Fenix",
    "k": "Línea K (pin 11, 1 o 7)",
    "l": "Línea L (pin 10 u 8)",
    "luz": "Luz de estado y puntos libres",
}

POWER_NETS = ["P6", "V12F", "VBAT", "V5", "V5X"]
