"""Circuito de la placa FENIXOBD v3: una sola fuente de verdad.

Es una placa portadora: lleva resistencias, diodos, cinco integrados comunes y
el regulador, y arriba se enchufa una placa ESP32-S3 de 44 pines (tipo
ESP32-S3-DevKitC-1 / "NodeMCU ESP32-S3"). Todo de agujero pasante.

A diferencia de la v2 no tiene puentes: cada uno de los nueve pines de señal
de la ficha Renault de 12 vias (1, 4, 5, 7, 8, 9, 10, 11 y 12) tiene su propio
circuito y el ESP32 elige por programa cual usa.

  Escucha (los 9 pines)   resistencia de 47 k + capacitor de 47 pF hacia un
                          comparador (LM339 / LM393). El nivel de decision es
                          comun a todos, proporcional a la bateria (48 % si el
                          programa no lo toca) y se baja por PWM.
  Transmision (7 pines)   llave a masa de un ULN2003A en 1, 7, 8, 9, 10, 11 y
                          12. La del pin 8 (testigo del tablero) va doble.
  Pull-up suave           15 k a bateria, siempre conectado, en los 9 pines.
  Pull-up medio           4,7 k en 9, 1 y 7, que el programa conecta o no.
  Pull-up fuerte          510 ohm en 10 y 11 (lineas L y K, norma ISO 9141),
                          que el programa conecta o no.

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
C_CHICO = "Capacitor_THT:C_Disc_D3.8mm_W2.6mm_P2.50mm"
DIP16 = "Package_DIP:DIP-16_W7.62mm"
DIP14 = "Package_DIP:DIP-14_W7.62mm"
DIP8 = "Package_DIP:DIP-8_W7.62mm"
SOCK22 = "Connector_PinSocket_2.54mm:PinSocket_1x22_P2.54mm_Vertical"
WIRE = "Connector_Wire:SolderWire-0.5sqmm_1x01_D0.9mm_OD2.1mm"

# Los 11 contactos de la ficha de diagnostico Renault de 12 vias (el 3 es la
# traba y no tiene contacto), en el orden de los puntos de soldar.
FICHA = [
    ("1", "P1", "Caja automática «A» (AD4 / AD8)"),
    ("2", "GND", "Masa"),
    ("4", "P4", "Regulador de velocidad (Renault 21, Alpine)"),
    ("5", "P5", "Dirección asistida variable (Renault 25)"),
    ("6", "P6", "+12 V de batería (permanente o de contacto, según el auto)"),
    ("7", "P7", "Caja automática «M» y testigo de la caja"),
    ("8", "P8", "Cable del testigo de inyección del tablero"),
    ("9", "P9", "Datos de la inyección Renix / Siemens / Fenix 1 a 3B, 62500 baudios"),
    ("10", "P10", "Línea L (y «selección de diagnóstico» en los más viejos)"),
    ("11", "P11", "Línea K: inyecciones más nuevas, ABS, airbag, inmovilizador"),
    ("12", "P12", "Selección de diagnóstico de las butacas con memoria (Renault 25)"),
]
SENAL = ["1", "4", "5", "7", "8", "9", "10", "11", "12"]     # pines de señal
MEDIO = ["9", "1", "7"]                                       # con pull-up medio de 4,7 k
FUERTE = ["10", "11"]                                         # con pull-up fuerte de 510 ohm

# ---- que GPIO del ESP32 atiende cada cosa -------------------------------
# Escucha: salida de cada comparador (colector abierto, pull-up interno del
# ESP32; el del pin 9 tiene ademas uno en la placa). Señal invertida: linea
# en alto = GPIO en bajo, igual que con el transistor de la v2.
RX = {"9": 16, "11": 1, "10": 2, "1": 42, "7": 41, "8": 40, "12": 39, "4": 47, "5": 21}
# Transmision: GPIO en alto = la llave del ULN2003A tira el pin a masa.
TX = {"11": 17, "10": 15, "9": 18, "1": 8, "12": 6, "8": 9, "7": 11}
GPIO = {
    **{f"RX{k}": v for k, v in RX.items()},
    **{f"TX{k}": v for k, v in TX.items()},
    "REF": 7,       # PWM: baja el nivel de decision de los comparadores
    "PUM": 12,      # en alto conecta los pull-up medios (4,7 k en 9, 1 y 7)
    "PUS": 13,      # en alto conecta los pull-up fuertes (510 ohm en 10 y 11)
    "VSENSE": 10,   # entrada analogica: tension de bateria x 0,18
    "LED": 14,
}
LIBRES = [4, 5]     # quedan en puntos de soldar (el 4 es el del cuentavueltas)

# ESP32-S3 de 44 pines. Numeracion oficial (guia de Espressif, DevKitC-1 v1.1):
# el pin 1 de cada tira esta del lado de la antena.
ESP_J1 = ["3V3", "3V3", "RST", "4", "5", "6", "7", "15", "16", "17", "18", "8", "3", "46",
          "9", "10", "11", "12", "13", "14", "5V", "GND"]
ESP_J3 = ["GND", "TX", "RX", "1", "2", "42", "41", "40", "39", "38", "37", "36", "35", "0",
          "45", "48", "47", "21", "20", "19", "GND", "GND"]
# que red de la placa va a cada pin del ESP32 (los demas quedan sin conectar)
ESP_NETS = {"3V3": "3V3", "5V": "V5X", "GND": "GND", "4": "IO4", "5": "IO5",
            **{str(g): n for n, g in GPIO.items()}}


def P(ref, val, fp, desc, pads, grupo):
    return dict(ref=ref, val=val, fp=fp, desc=desc, pads=pads, grupo=grupo)


def _esp(names):
    return {str(i + 1): ESP_NETS[n] for i, n in enumerate(names) if n in ESP_NETS}


# ---- comparadores: que entrada atiende cada pin --------------------------
# LM339: 1 OUT2, 2 OUT1, 3 VCC, 4 IN1-, 5 IN1+, 6 IN2-, 7 IN2+, 8 IN3-, 9 IN3+,
#        10 IN4-, 11 IN4+, 12 GND, 13 OUT4, 14 OUT3
# LM393: 1 OUT1, 2 IN1-, 3 IN1+, 4 GND, 5 IN2+, 6 IN2-, 7 OUT2, 8 VCC
LM339 = {1: ("2", "4", "5"), 2: ("1", "6", "7"), 3: ("14", "8", "9"), 4: ("13", "10", "11")}   # n: (salida, -, +)
CMP = {"9": ("U5", 1), "11": ("U5", 2), "10": ("U5", 4), "1": ("U5", 3),
       "7": ("U6", 2), "8": ("U6", 1), "12": ("U6", 3), "4": ("U6", 4),
       "5": ("U7", 1)}


def _lm339(ref):
    pads = {"3": "VBAT", "12": "GND"}
    for k, (u, n) in CMP.items():
        if u == ref:
            o, neg, pos = LM339[n]
            pads[o], pads[neg], pads[pos] = f"RX{k}", f"CM{k}", "VREF"
    return pads


# ---- ULN2003A: entradas 1-7, 8 masa, 9 comun de diodos, salidas 16-10 ----
# U9 queda debajo de los GPIO 6, 7, 15, 16, 17, 18 y 8; U8 debajo de 9 a 14.
ULN9 = {1: ("TX12", "P12"), 2: ("REF", "REFSW"), 3: ("TX10", "P10"), 5: ("TX11", "P11"),
        6: ("TX9", "P9"), 7: ("TX1", "P1")}
ULN8 = {1: ("TX8", "P8"), 2: ("TX8", "P8"), 3: ("TX7", "P7"), 4: ("PUM", "PUMSW"), 5: ("PUS", "PUSSW")}


def _uln(ch):
    pads = {"8": "GND", "9": "VCLAMP"}
    for n in range(1, 8):
        if n in ch:
            pads[str(n)], pads[str(17 - n)] = ch[n]
        else:
            pads[str(n)] = "GND"          # canal sin usar: entrada a masa
    return pads


def _canal(k):
    """Las tres piezas que se repiten en cada pin de señal."""
    return [
        P(f"RP{k}", "15k", R_H, f"Resistencia 15 kΩ 1/4 W: pull-up suave del pin {k}", {"1": f"P{k}", "2": "VBAT"}, "canal"),
        P(f"RI{k}", "47k", R_H, f"Resistencia 47 kΩ 1/4 W: entrada de escucha del pin {k}", {"1": f"P{k}", "2": f"CM{k}"}, "canal"),
        P(f"CI{k}", "47pF", C_CHICO, f"Cerámico 47 pF (código 47 o 470): filtro de ruido del pin {k}", {"1": f"CM{k}", "2": "GND"}, "canal"),
    ]


PARTS = [
    # ---------------- cables de la ficha ----------------
    *[P(f"J{i+1}", f"pin {k}", WIRE, f"Punto para soldar el cable del pin {k} de la ficha: {d}", {"1": net}, "ficha")
      for i, (k, net, d) in enumerate(FICHA)],

    # ---------------- alimentacion ----------------
    P("F1", "PTC 0,5 A", "Fuse:Fuse_Bourns_MF-RHT050", "Fusible rearmable PTC 0,5 A, 30 V o más (MF-R050 / RXEF050)", {"1": "P6", "2": "V12F"}, "fuente"),
    P("D1", "1N5819", D_DO41, "Diodo Schottky 1N5819: protege si se conecta al revés", {"1": "VBAT", "2": "V12F"}, "fuente"),
    P("D2", "P6KE24A", D_DO15, "Supresor de picos P6KE24A (unidireccional): protege la alimentación", {"1": "VBAT", "2": "GND"}, "fuente"),
    P("C1", "47µF 50V", "Capacitor_THT:CP_Radial_D6.3mm_P2.50mm", "Electrolítico 47 µF 50 V, 6,3 mm de diámetro", {"1": "VBAT", "2": "GND"}, "fuente"),
    P("C2", "100nF", C_DISC, "Cerámico 100 nF 50 V (código 104)", {"1": "VBAT", "2": "GND"}, "fuente"),
    P("U1", "REG 5V", "Converter_DCDC:Converter_DCDC_RECOM_R-78E-0.5_THT",
      "Regulador de 12 V a 5 V con patas de 7805 (entrada, masa, salida): conmutado K7805-500R3 / R-78E5.0-0.5, o un mini módulo reductor cableado a los 3 agujeros",
      {"1": "VBAT", "2": "GND", "3": "V5"}, "fuente"),
    P("C3", "22µF 16V", "Capacitor_THT:CP_Radial_D5.0mm_P2.00mm", "Electrolítico 22 µF 16 V o 25 V, 5 mm de diámetro", {"1": "V5", "2": "GND"}, "fuente"),
    P("D3", "1N5819", D_DO41, "Diodo Schottky 1N5819: no deja que el USB alimente al regulador", {"1": "V5X", "2": "V5"}, "fuente"),
    P("RB1", "100k", R_H, "Resistencia 100 kΩ 1/4 W: con la de 22 kΩ le deja medir la batería al ESP32", {"1": "VBAT", "2": "VSENSE"}, "fuente"),
    P("RB2", "22k", R_H, "Resistencia 22 kΩ 1/4 W: medición de batería", {"1": "VSENSE", "2": "GND"}, "fuente"),
    P("CB", "100nF", C_DISC, "Cerámico 100 nF (código 104): medición de batería", {"1": "VSENSE", "2": "GND"}, "fuente"),

    # ---------------- ESP32-S3 de 44 pines, en zocalos ----------------
    P("U2", "ESP32 J1", SOCK22, "Tira hembra de 22 pines (zócalo del ESP32, lado 3V3 … 5V)", _esp(ESP_J1), "esp"),
    P("U3", "ESP32 J3 ancha", SOCK22, "Tira hembra de 22 pines: fila para placas ESP32 de 25,4 mm entre filas", _esp(ESP_J3), "esp"),
    P("U4", "ESP32 J3 angosta", SOCK22, "Misma tira, fila alternativa para placas de 22,9 mm entre filas (se usa una sola)", _esp(ESP_J3), "esp"),

    # ---------------- los nueve canales: pull-up suave y escucha ----------------
    *[x for k in SENAL for x in _canal(k)],
    P("RU9", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W: pull-up a 3,3 V de la escucha del pin 9", {"1": "3V3", "2": "RX9"}, "canal"),

    # ---------------- comparadores (escucha) ----------------
    P("U5", "LM339", DIP14, "Integrado LM339 (cuatro comparadores, 14 patas): escucha los pines 9, 11, 10 y 1", _lm339("U5"), "cmp"),
    P("U6", "LM339", DIP14, "Integrado LM339 (cuatro comparadores, 14 patas): escucha los pines 7, 8, 12 y 4", _lm339("U6"), "cmp"),
    P("U7", "LM393", DIP8, "Integrado LM393 (dos comparadores, 8 patas): escucha el pin 5",
      {"1": "RX5", "2": "CM5", "3": "VREF", "4": "GND", "5": "GND", "6": "VREF", "8": "VBAT"}, "cmp"),
    P("C5", "100nF", C_DISC, "Cerámico 100 nF (código 104): desacople del LM339", {"1": "VBAT", "2": "GND"}, "cmp"),
    P("C6", "100nF", C_DISC, "Cerámico 100 nF (código 104): desacople del LM339", {"1": "VBAT", "2": "GND"}, "cmp"),
    P("C7", "100nF", C_DISC, "Cerámico 100 nF (código 104): desacople del LM393", {"1": "VBAT", "2": "GND"}, "cmp"),
    # nivel de decision: 48 % de la bateria con la llave abierta; el PWM lo baja
    P("RV1", "2,2k", R_H, "Resistencia 2,2 kΩ 1/4 W: nivel de decisión", {"1": "REFSW", "2": "VBAT"}, "cmp"),
    P("RV2", "22k", R_H, "Resistencia 22 kΩ 1/4 W: nivel de decisión", {"1": "REFSW", "2": "VREF"}, "cmp"),
    P("RV3", "22k", R_H, "Resistencia 22 kΩ 1/4 W: nivel de decisión", {"1": "VREF", "2": "GND"}, "cmp"),
    P("CV", "100nF", C_DISC, "Cerámico 100 nF (código 104): alisa el nivel de decisión", {"1": "VREF", "2": "GND"}, "cmp"),

    # ---------------- llaves a masa (transmision) ----------------
    P("U8", "ULN2003A", DIP16, "Integrado ULN2003A (siete llaves a masa, 16 patas): pines 8 y 7 y las llaves de los pull-up", _uln(ULN8), "tx"),
    P("U9", "ULN2003A", DIP16, "Integrado ULN2003A (siete llaves a masa, 16 patas): pines 12, 10, 11, 9 y 1 y el nivel de decisión", _uln(ULN9), "tx"),
    P("D4", "P6KE24A", D_DO15, "Supresor de picos P6KE24A (unidireccional): protege las salidas hacia la ficha", {"1": "VCLAMP", "2": "GND"}, "tx"),

    # ---------------- pull-up medio: 4,7 k en 9, 1 y 7 ----------------
    P("Q1", "BC327", TO92, "Transistor PNP BC327: conecta los pull-up medios", {"1": "VPM", "2": "BM", "3": "VBAT"}, "pum"),
    P("RQ1", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W: base del transistor", {"1": "PUMSW", "2": "BM"}, "pum"),
    P("RQ2", "15k", R_H, "Resistencia 15 kΩ 1/4 W: mantiene apagado el transistor", {"1": "BM", "2": "VBAT"}, "pum"),
    *[x for k in MEDIO for x in (
        P(f"RM{k}", "4,7k", R_H, f"Resistencia 4,7 kΩ 1/4 W: pull-up medio del pin {k}", {"1": "VPM", "2": f"M{k}"}, "pum"),
        P(f"DM{k}", "1N4148", D_4148, f"Diodo 1N4148: aísla el pull-up medio del pin {k}", {"1": f"P{k}", "2": f"M{k}"}, "pum"))],

    # ---------------- pull-up fuerte: 510 ohm en 10 y 11 (ISO 9141) ----------------
    P("Q2", "BC327", TO92, "Transistor PNP BC327: conecta los pull-up fuertes de las líneas K y L", {"1": "VPS", "2": "BS", "3": "VBAT"}, "pus"),
    P("RQ3", "4,7k", R_H, "Resistencia 4,7 kΩ 1/4 W: base del transistor", {"1": "PUSSW", "2": "BS"}, "pus"),
    P("RQ4", "15k", R_H, "Resistencia 15 kΩ 1/4 W: mantiene apagado el transistor", {"1": "BS", "2": "VBAT"}, "pus"),
    *[x for k in FUERTE for x in (
        P(f"RS{k}", "510", R_HW, f"Resistencia 510 Ω 1/2 W: pull-up fuerte del pin {k}", {"1": "VPS", "2": f"S{k}"}, "pus"),
        P(f"DS{k}", "1N4148", D_4148, f"Diodo 1N4148: aísla el pull-up fuerte del pin {k}", {"1": f"P{k}", "2": f"S{k}"}, "pus"))],

    # ---------------- luz de estado y puntos libres ----------------
    P("RL", "330", R_H, "Resistencia 330 Ω 1/4 W: limita la corriente del LED", {"1": "LED_K", "2": "GND"}, "luz"),
    P("LED1", "LED", "LED_THT:LED_D3.0mm", "LED de 3 mm, el color que quieras (luz de estado)", {"1": "LED_K", "2": "LED"}, "luz"),
    P("J12", "LIBRES", "Connector_PinHeader_2.54mm:PinHeader_1x04_P2.54mm_Vertical",
      "Cuatro puntos libres para el futuro: 3V3, masa, GPIO4 y GPIO5 (no se sueldan)",
      {"1": "3V3", "2": "GND", "3": "IO4", "4": "IO5"}, "luz"),
]

GRUPOS = {
    "ficha": "Cables de la ficha",
    "fuente": "Fuente: 12 V del auto a 5 V, con protecciones y medición de batería",
    "esp": "ESP32-S3 de 44 pines, enchufado en zócalos",
    "canal": "Los nueve canales: pull-up suave y entrada de escucha",
    "cmp": "Comparadores: deciden si cada pin está en alto o en bajo",
    "tx": "Llaves a masa: transmisión y testigo",
    "pum": "Pull-up medio (4,7 kΩ en 9, 1 y 7), conectable por programa",
    "pus": "Pull-up fuerte (510 Ω en 10 y 11), conectable por programa",
    "luz": "Luz de estado y puntos libres",
}

POWER_NETS = ["P6", "V12F", "V5", "V5X"]      # pistas anchas; VBAT reparte pocos mA a muchos puntos y va con pista comun
