"""Circuito de la placa FENIXOBD v1: una sola fuente de verdad.

De aca salen la placa (gen_pcb.py), la lista de materiales (BOM) y los datos
de la guia de armado. Todos los componentes son de agujero pasante (THT) para
soldarlos a mano.

Cada parte: ref, valor, footprint (libreria:nombre), descripcion para la
compra, y conexiones {pad: red}.
"""

FP = "/usr/share/kicad/footprints"

R_H = "Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P2.54mm_Vertical"
D_4148 = "Diode_THT:D_DO-35_SOD27_P2.54mm_Vertical_KathodeUp"
D_DO41V = "Diode_THT:D_DO-41_SOD81_P5.08mm_Vertical_KathodeUp"
D_DO15V = "Diode_THT:D_DO-15_P5.08mm_Vertical_KathodeUp"
TO92 = "Package_TO_SOT_THT:TO-92_Inline_Wide"
C_DISC = "Capacitor_THT:C_Disc_D5.0mm_W2.5mm_P2.50mm"
SOCK7 = "Connector_PinSocket_2.54mm:PinSocket_1x07_P2.54mm_Vertical"
WIRE = "Connector_Wire:SolderWire-0.5sqmm_1x01_D0.9mm_OD2.1mm"
WIRE_S = "Connector_Wire:SolderWire-0.25sqmm_1x01_D0.65mm_OD1.7mm"

# Pines de la ficha de diagnostico Renault de 12 vias que usa la placa
FICHA = {
    "9": ("P9", "Datos Renix / Siemens / Fenix 1-3B (62500 bps, solo salida)"),
    "8": ("P8", "Linea L o testigo de falla (segun modelo): se mide"),
    "10": ("P10", "Linea L (despertar ECUs mas nuevas)"),
    "11": ("P11", "Linea K de inyeccion (ECUs mas nuevas)"),
    "1": ("P1", "Linea K (caja automatica AD4)"),
    "7": ("P7", "Linea K (caja automatica / otros)"),
    "2": ("GND", "Masa"),
    "6": ("P6", "+12 V de bateria permanente"),
}

# XIAO ESP32-S3 vista de arriba con el USB a la derecha.
#   fila de arriba (U2), de derecha a izquierda: D0..D6
#   fila de abajo  (U3), de derecha a izquierda: 5V, GND, 3V3, D10, D9, D8, D7
XIAO_TOP = ["ADC_VBAT", "ADC_P8", "RENIX_RX", "TACH", "K_RX", "K_TX", "EXP43"]
XIAO_TOP_GPIO = ["D0 · GPIO1", "D1 · GPIO2", "D2 · GPIO3", "D3 · GPIO4", "D4 · GPIO5", "D5 · GPIO6", "D6 · GPIO43"]
XIAO_BOT = ["V5X", "GND", "3V3", "LED_R", "LED_G", "L_TX", "BTN"]
XIAO_BOT_GPIO = ["5V", "GND", "3V3", "D10 · GPIO9", "D9 · GPIO8", "D8 · GPIO7", "D7 · GPIO44"]


def P(ref, val, fp, desc, pads, grupo):
    return dict(ref=ref, val=val, fp=fp, desc=desc, pads=pads, grupo=grupo)


PARTS = [
    # ---------------- cables de la ficha ----------------
    *[P(f"J{i+1}", f"pin {k}", WIRE, f"Punto para soldar el cable del pin {k} de la ficha", {"1": FICHA[k][0]}, "ficha")
      for i, k in enumerate(["9", "8", "10", "11", "1", "7", "2", "6"])],
    P("J9", "TACO", WIRE_S, "Punto para la sonda del cuentavueltas (opcional)", {"1": "TACH_IN"}, "taco"),
    P("J10", "IO43", WIRE_S, "Punto libre para expansion (GPIO43)", {"1": "EXP43"}, "mcu"),

    # ---------------- alimentacion ----------------
    P("F1", "PTC 0,5 A", "Fuse:Fuse_Bourns_MF-RHT050", "Fusible rearmable PTC 0,5 A, 30 V o mas (MF-R050 / RXEF050)", {"1": "P6", "2": "V12F"}, "fuente"),
    P("D1", "1N5819", D_DO41V, "Diodo Schottky 1N5819 (contra polaridad invertida)", {"1": "VBAT", "2": "V12F"}, "fuente"),
    P("D2", "P6KE24A", D_DO15V, "Supresor TVS P6KE24A unidireccional (picos del auto)", {"1": "VBAT", "2": "GND"}, "fuente"),
    P("C1", "47µF 50V", "Capacitor_THT:CP_Radial_D6.3mm_P2.50mm", "Electrolitico 47 µF 50 V, 6,3 mm", {"1": "VBAT", "2": "GND"}, "fuente"),
    P("C2", "100nF", C_DISC, "Ceramico 100 nF 50 V", {"1": "VBAT", "2": "GND"}, "fuente"),
    P("U1", "K7805-500R3", "Converter_DCDC:Converter_DCDC_RECOM_R-78E-0.5_THT",
      "Regulador conmutado 12 V a 5 V, 0,5 A, formato 7805 (Mornsun K7805-500R3 o RECOM R-78HB5.0-0.5). Entrada de 36 V o mas",
      {"1": "VBAT", "2": "GND", "3": "V5"}, "fuente"),
    P("C3", "22µF 16V", "Capacitor_THT:CP_Radial_D5.0mm_P2.00mm", "Electrolitico 22 µF 16 V, 5 mm", {"1": "V5", "2": "GND"}, "fuente"),
    P("D3", "1N5819", D_DO41V, "Diodo Schottky 1N5819 (no deja volver el USB al regulador)", {"1": "V5X", "2": "V5"}, "fuente"),

    # ---------------- XIAO ESP32-S3 ----------------
    P("U2", "XIAO D0-D6", SOCK7, "Fila de 7 agujeros: el XIAO va soldado directo con sus tiras de pines macho (vienen con el XIAO)", {str(i + 1): n for i, n in enumerate(XIAO_TOP)}, "mcu"),
    P("U3", "XIAO 5V-D7", SOCK7, "Fila de 7 agujeros: el XIAO va soldado directo con sus tiras de pines macho (vienen con el XIAO)", {str(i + 1): n for i, n in enumerate(XIAO_BOT)}, "mcu"),

    # ---------------- canal Renix (pin 9) ----------------
    P("R4", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W", {"1": "VBAT", "2": "P9"}, "renix"),
    P("R1", "10k", R_H, "Resistencia 10 kΩ 1/4 W", {"1": "P9", "2": "RX_B"}, "renix"),
    P("R2", "100k", R_H, "Resistencia 100 kΩ 1/4 W", {"1": "RX_B", "2": "GND"}, "renix"),
    P("C5", "220pF", C_DISC, "Ceramico 220 pF (antirruido)", {"1": "RX_B", "2": "GND"}, "renix"),
    P("D4", "1N4148", D_4148, "Diodo 1N4148", {"1": "RX_B", "2": "GND"}, "renix"),
    P("Q1", "BC547", TO92, "Transistor NPN BC547", {"1": "RENIX_RX", "2": "RX_B", "3": "GND"}, "renix"),
    P("R3", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W", {"1": "3V3", "2": "RENIX_RX"}, "renix"),

    # ---------------- canal K (pin 11, o 1 / 7 con el puente) ----------------
    P("JP1", "K: 11/1/7", "Connector_PinHeader_2.54mm:PinHeader_2x03_P2.54mm_Vertical",
      "Tira de pines macho 2x3 + 1 jumper (elige el pin de la linea K)",
      {"1": "KLINE", "2": "P11", "3": "KLINE", "4": "P1", "5": "KLINE", "6": "P7"}, "k"),
    P("R5", "510", R_H, "Resistencia 510 Ω 1/2 W (pull-up de la linea K)", {"1": "VBAT", "2": "KLINE"}, "k"),
    P("Q2", "BC337", TO92, "Transistor NPN BC337 (transmite por K)", {"1": "KLINE", "2": "KTX_B", "3": "GND"}, "k"),
    P("R6", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W", {"1": "K_TX", "2": "KTX_B"}, "k"),
    P("R7", "47k", R_H, "Resistencia 47 kΩ 1/4 W", {"1": "KTX_B", "2": "GND"}, "k"),
    P("R8", "33k", R_H, "Resistencia 33 kΩ 1/4 W", {"1": "KLINE", "2": "KRX_B"}, "k"),
    P("R9", "10k", R_H, "Resistencia 10 kΩ 1/4 W", {"1": "KRX_B", "2": "GND"}, "k"),
    P("D5", "1N4148", D_4148, "Diodo 1N4148", {"1": "KRX_B", "2": "GND"}, "k"),
    P("Q3", "BC547", TO92, "Transistor NPN BC547 (recibe por K)", {"1": "K_RX", "2": "KRX_B", "3": "GND"}, "k"),
    P("R10", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W", {"1": "3V3", "2": "K_RX"}, "k"),

    # ---------------- canal L (pin 10) ----------------
    P("R13", "510", R_H, "Resistencia 510 Ω 1/2 W (pull-up de la linea L)", {"1": "VBAT", "2": "P10"}, "l"),
    P("Q4", "BC337", TO92, "Transistor NPN BC337 (transmite por L)", {"1": "P10", "2": "LTX_B", "3": "GND"}, "l"),
    P("R11", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W", {"1": "L_TX", "2": "LTX_B"}, "l"),
    P("R12", "47k", R_H, "Resistencia 47 kΩ 1/4 W", {"1": "LTX_B", "2": "GND"}, "l"),

    # ---------------- mediciones ----------------
    P("R16", "100k", R_H, "Resistencia 100 kΩ 1/4 W", {"1": "VBAT", "2": "ADC_VBAT"}, "medir"),
    P("R17", "22k", R_H, "Resistencia 22 kΩ 1/4 W", {"1": "ADC_VBAT", "2": "GND"}, "medir"),
    P("C7", "100nF", C_DISC, "Ceramico 100 nF", {"1": "ADC_VBAT", "2": "GND"}, "medir"),
    P("R14", "100k", R_H, "Resistencia 100 kΩ 1/4 W", {"1": "P8", "2": "ADC_P8"}, "medir"),
    P("R15", "22k", R_H, "Resistencia 22 kΩ 1/4 W", {"1": "ADC_P8", "2": "GND"}, "medir"),
    P("C6", "100nF", C_DISC, "Ceramico 100 nF", {"1": "ADC_P8", "2": "GND"}, "medir"),

    # ---------------- cuentavueltas (opcional) ----------------
    P("R18", "100k", R_H, "Resistencia 100 kΩ 1/4 W", {"1": "TACH_IN", "2": "T_MID"}, "taco"),
    P("R19", "100k", R_H, "Resistencia 100 kΩ 1/4 W", {"1": "T_MID", "2": "TACH_B"}, "taco"),
    P("R20", "47k", R_H, "Resistencia 47 kΩ 1/4 W", {"1": "TACH_B", "2": "GND"}, "taco"),
    P("C8", "10nF", C_DISC, "Ceramico 10 nF", {"1": "TACH_B", "2": "GND"}, "taco"),
    P("D6", "1N4148", D_4148, "Diodo 1N4148", {"1": "TACH_B", "2": "GND"}, "taco"),
    P("Q5", "BC547", TO92, "Transistor NPN BC547", {"1": "TACH", "2": "TACH_B", "3": "GND"}, "taco"),
    P("R21", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W", {"1": "3V3", "2": "TACH"}, "taco"),

    # ---------------- luces y boton ----------------
    P("R22", "330", R_H, "Resistencia 330 Ω 1/4 W", {"1": "LED_G", "2": "LG_A"}, "panel"),
    P("LED1", "verde", "LED_THT:LED_D3.0mm", "LED verde 3 mm (ECU sincronizada)", {"1": "GND", "2": "LG_A"}, "panel"),
    P("R23", "330", R_H, "Resistencia 330 Ω 1/4 W", {"1": "LED_R", "2": "LR_A"}, "panel"),
    P("LED2", "rojo", "LED_THT:LED_D3.0mm", "LED rojo 3 mm (grabando / marca)", {"1": "GND", "2": "LR_A"}, "panel"),
    P("SW1", "MARCAR", "Button_Switch_THT:SW_PUSH_6mm_H13mm", "Pulsador 6x6 mm, 13 mm de alto (boton Marcar)", {"1": "BTN", "2": "GND"}, "panel"),
]

GRUPOS = {
    "ficha": "Cables de la ficha",
    "fuente": "Fuente 12 V → 5 V con protecciones",
    "mcu": "Cerebro: XIAO ESP32-S3",
    "renix": "Canal pin 9: Renix / Siemens / Fenix",
    "k": "Canal línea K (pin 11, 1 o 7)",
    "l": "Canal línea L (pin 10)",
    "medir": "Mediciones: batería y pin 8",
    "taco": "Sonda del cuentavueltas (opcional)",
    "panel": "Luces y botón Marcar",
}

POWER_NETS = {"P6", "V12F", "VBAT", "V5", "V5X", "GND", "3V3"}
