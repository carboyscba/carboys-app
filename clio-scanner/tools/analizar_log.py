#!/usr/bin/env python3
"""Analiza un log CSV grabado con el tablero del scanner y escribe un informe.

Uso:  python3 tools/analizar_log.py archivo.csv [--salida informe.md]

El CSV lo genera el boton "Descargar CSV" / "Compartir" del tablero. Como
incluye la trama cruda (columna `raw`), este script la re-decodifica con el
mismo mapa de bytes del firmware, asi un cambio de mapa se puede aplicar a
logs viejos.
"""
import argparse
import csv
import statistics as st
import sys
from collections import Counter

# ---------------------------------------------------------------- decodif ----
IN_FLAGS = [(0x02, "Pedido A/A"), (0x04, "Compresor A/A"), (0x08, "Mariposa cerrada"), (0x10, "Punto muerto"), (0x20, "Mariposa a fondo")]
OUT_FLAGS = [(0x01, "Bomba nafta"), (0x02, "Regulación ralentí"), (0x04, "Reg. wastegate"), (0x08, "Lazo lambda cerrado"), (0x20, "EGR"), (0x80, "Testigo motor")]
FAULTS = {
    "f0": [(0x01, "Sensor temp. agua: circuito abierto"), (0x02, "Sensor temp. agua: cortocircuito"), (0x04, "Sensor temp. aire: circuito abierto"), (0x08, "Sensor temp. aire: cortocircuito"), (0x40, "TPS: señal baja"), (0x80, "TPS: señal alta")],
    "f1": [(0x04, "Sensor MAP"), (0x10, "Sensor de velocidad"), (0x20, "Sonda lambda: calentamiento"), (0x80, "Sonda lambda: señal")],
    "f2": [(0x20, "Checksum EEPROM"), (0x80, "Checksum programa")],
    "f3": [(0x10, "Inyectores")],
    "f4": [(0x01, "Relé/bomba nafta"), (0x04, "Wastegate"), (0x08, "EGR"), (0x20, "Válvula de ralentí")],
}


def decode_raw(hexstr):
    """Mismo mapa que fenix3.h. Devuelve dict o None si la trama es corta."""
    try:
        b = bytes.fromhex(hexstr.strip())
    except ValueError:
        return None
    if len(b) < 35:
        return None
    period = b[7] | (b[8] << 8)
    return {
        "prog": b[2], "calib": b[3], "in": b[4], "out": b[5],
        "map": 4 * b[6], "rpm": (15000000 // period) if period else 0,
        "tps": b[9] / 2.55, "f1": b[10], "knock": b[11],
        "inj": 2 * (b[12] | (b[13] << 8)) / 1000.0, "adv": b[14],
        "f0": b[16], "fug": b[17], "f2": b[18], "f4": b[19], "f3": b[20],
        "agua": b[21] / 1.6 - 40, "aire": b[22] / 1.6 - 40, "batt": b[23] / 32 + 8,
        "lambda": 6 * b[24], "idle": b[25] / 2.55, "idle_per": b[26], "knock_delay": b[27],
        "atmos": 4 * ((~b[28]) & 0xFF), "afr": b[30], "spd": b[34],
    }


def load(path):
    rows = []
    with open(path, newline="", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            d = decode_raw(r.get("raw", "")) if r.get("raw") else None
            if d is None:
                # sin trama cruda valida: usar las columnas ya decodificadas
                try:
                    d = {k: float(r[k]) for k in ("rpm", "tps", "adv", "map", "inj", "lambda", "agua", "aire", "batt", "idle", "knock", "knock_delay", "atmos", "afr", "spd")}
                    d.update({k: int(float(r[k])) for k in ("in", "out", "f0", "f1", "f2", "f3", "f4", "fug", "prog", "calib")})
                except (KeyError, ValueError):
                    continue
            d["t"] = float(r.get("t_ms", 0)) / 1000.0
            rows.append(d)
    return rows


# ------------------------------------------------------------------ util ----
def pct(vals, p):
    if not vals:
        return float("nan")
    s = sorted(vals)
    k = max(0, min(len(s) - 1, int(round((len(s) - 1) * p))))
    return s[k]


def rng(vals, dec=0):
    if not vals:
        return "sin datos"
    return f"mín {min(vals):.{dec}f} · mediana {st.median(vals):.{dec}f} · máx {max(vals):.{dec}f}"


def faults_in(rows):
    seen = Counter()
    for d in rows:
        for grp, lst in FAULTS.items():
            for m, n in lst:
                if int(d[grp]) & m:
                    seen[n] += 1
    return seen


# ------------------------------------------------------------------ reglas ----
def analyze(rows):
    out = []  # (nivel, titulo, detalle)
    if not rows:
        return [("bad", "Log vacío", "No hay muestras decodificables.")]
    dur = rows[-1]["t"] - rows[0]["t"]
    running = [d for d in rows if d["rpm"] > 400]
    idle_warm = [d for d in running if 600 <= d["rpm"] <= 1200 and d["tps"] < 3 and d["agua"] >= 75]
    wot = [d for d in running if d["tps"] > 90]
    hz = len(rows) / dur if dur > 0 else 0

    out.append(("info", "Resumen de la sesión", f"{len(rows)} muestras en {dur:.0f} s ({hz:.1f} muestras/s). Motor en marcha el {100*len(running)/len(rows):.0f} % del tiempo. ECU programa 0x{int(rows[-1]['prog']):02X}, calibración 0x{int(rows[-1]['calib']):02X}."))

    # fallas
    f = faults_in(rows)
    if f:
        out.append(("bad", f"{len(f)} falla(s) memorizada(s)", " · ".join(f"{n} ({c} muestras)" for n, c in f.most_common())))
    else:
        out.append(("ok", "Sin fallas memorizadas", "La ECU no reportó fallas durante la sesión."))
    if any(d["fug"] for d in rows):
        out.append(("warn", "Fallas fugitivas", f"La ECU marcó fallas intermitentes (byte 0x{max(int(d['fug']) for d in rows):02X}) en {sum(1 for d in rows if d['fug'])} muestras."))

    if not running:
        out.append(("warn", "El motor no estuvo en marcha", "Solo hay datos con motor parado. Para analizar sensores hace falta un log con el motor andando, idealmente desde frío hasta temperatura y un tramo de manejo."))
        batt = [d["batt"] for d in rows]
        out.append(("info", "Batería (motor parado)", rng(batt, 2) + " V"))
        return out

    # temperatura y calentamiento
    agua = [d["agua"] for d in running]
    out.append(("info", "Temperatura de agua", rng(agua, 0) + " °C"))
    if max(agua) > 105:
        out.append(("bad", "Sobretemperatura", f"Llegó a {max(agua):.0f} °C. Revisar electroventilador, termostato, refrigerante."))
    elif max(agua) < 75 and dur > 600:
        out.append(("warn", "No llega a temperatura", f"En {dur/60:.0f} min el máximo fue {max(agua):.0f} °C: termostato trabado abierto o sensor."))
    if min(agua) < -30:
        out.append(("bad", "Sensor de agua desconectado en algún momento", "Lecturas de -40 °C: conector o cable del sensor."))
    aire = [d["aire"] for d in running]
    out.append(("info", "Temperatura de aire", rng(aire, 0) + " °C"))
    if max(aire) > 80 or min(aire) < -30:
        out.append(("warn", "Temperatura de aire fuera de rango", "Sensor de aire o conector sospechoso."))

    # bateria / carga
    batt = [d["batt"] for d in running]
    out.append(("info", "Tensión con motor en marcha", rng(batt, 2) + " V"))
    if st.median(batt) < 13.3:
        out.append(("warn", "Carga baja", f"Mediana {st.median(batt):.2f} V con motor en marcha; lo normal es 13,5 a 14,5 V. Alternador, correa o masas."))
    if max(batt) > 15.0:
        out.append(("bad", "Sobretensión", f"Pico de {max(batt):.2f} V: regulador del alternador."))

    # TPS
    tps = [d["tps"] for d in rows]
    out.append(("info", "Mariposa (TPS)", rng(tps, 1) + " %"))
    closed_flag = [d for d in rows if d["tps"] < 3]
    if closed_flag and sum(1 for d in closed_flag if not (int(d["in"]) & 0x08)) > 0.3 * len(closed_flag):
        out.append(("warn", "La ECU no reconoce 'mariposa cerrada'", "Con el pedal suelto el bit de mariposa cerrada no se activa en buena parte del tiempo. Ajuste del TPS o cable tenso; afecta el ralentí y el corte de inyección."))
    if wot and max(tps) < 92:
        out.append(("warn", "TPS no llega al 100 %", f"Máximo {max(tps):.0f} %. Cable de acelerador largo o potenciómetro corrido."))
    # saltos bruscos de TPS entre muestras consecutivas (pista de potenciometro gastado)
    jumps = sum(1 for a, b in zip(rows, rows[1:]) if abs(a["tps"] - b["tps"]) > 25 and (b["t"] - a["t"]) < 0.3)
    if jumps > 5:
        out.append(("warn", "Saltos bruscos en el TPS", f"{jumps} saltos de más de 25 % entre muestras consecutivas: pista del potenciómetro gastada o conector flojo."))

    # ralenti
    if idle_warm:
        rpm_i = [d["rpm"] for d in idle_warm]
        map_i = [d["map"] for d in idle_warm]
        adv_i = [d["adv"] for d in idle_warm]
        idle_v = [d["idle"] for d in idle_warm]
        out.append(("info", "Ralentí en caliente", f"RPM {rng(rpm_i)} · MAP {rng(map_i)} mbar · avance {rng(adv_i)}° · válvula ralentí {rng(idle_v, 0)} %"))
        spread = pct(rpm_i, 0.95) - pct(rpm_i, 0.05)
        if spread > 150:
            out.append(("warn", "Ralentí inestable", f"El 90 % central de las muestras abarca {spread:.0f} rpm. Válvula de ralentí, aire falso, bujías, cables."))
        else:
            out.append(("ok", "Ralentí estable", f"Dispersión de {spread:.0f} rpm."))
        if st.median(rpm_i) > 1050:
            out.append(("warn", "Ralentí alto", f"Mediana {st.median(rpm_i):.0f} rpm. Aire falso, TPS mal ajustado o válvula de ralentí trabada abierta."))
        if st.median(rpm_i) < 700:
            out.append(("warn", "Ralentí bajo", f"Mediana {st.median(rpm_i):.0f} rpm."))
        if st.median(map_i) > 500:
            out.append(("warn", "MAP alto en ralentí", f"Mediana {st.median(map_i):.0f} mbar (esperado ~300 a 450). Entrada de aire falsa, manguera del MAP a la ECU, válvula de ralentí."))
        if st.median(adv_i) < 4 or st.median(adv_i) > 22:
            out.append(("warn", "Avance de ralentí fuera de lo habitual", f"Mediana {st.median(adv_i):.0f}°; lo típico es 6° a 18°."))
        if st.median(idle_v) > 60:
            out.append(("warn", "Válvula de ralentí trabajando muy abierta", f"Mediana {st.median(idle_v):.0f} %: la ECU compensa algo (aire insuficiente, motor pesado, accesorios)."))
        # lambda
        lam = [d["lambda"] for d in idle_warm]
        loop = sum(1 for d in idle_warm if int(d["out"]) & 0x08) / len(idle_warm)
        if loop < 0.5:
            out.append(("warn", "Lazo lambda abierto en ralentí caliente", f"Solo el {100*loop:.0f} % del tiempo la ECU regula con la sonda. Sonda o su calentador."))
        else:
            hi = sum(1 for v in lam if v > 600) / len(lam)
            lo = sum(1 for v in lam if v < 300) / len(lam)
            cross = sum(1 for a, b in zip(lam, lam[1:]) if (a - 450) * (b - 450) < 0)
            if hi > 0.1 and lo > 0.1 and cross > 5:
                out.append(("ok", "Sonda lambda oscilando", f"{cross} cruces por 450 mV en ralentí caliente: regulación de mezcla OK."))
            elif hi > lo:
                out.append(("warn", "Mezcla rica sostenida en ralentí", f"Sonda alta el {100*hi:.0f} % del tiempo. Inyector goteando, presión de nafta alta, sensor de agua, sonda vencida."))
            else:
                out.append(("warn", "Mezcla pobre sostenida en ralentí", f"Sonda baja el {100*lo:.0f} % del tiempo. Aire falso, poca presión de nafta, inyectores sucios, sonda vencida."))
    else:
        out.append(("info", "Sin ralentí en caliente", "No hubo tramos de ralentí con agua ≥ 75 °C; varias comprobaciones quedaron pendientes."))

    # plena carga
    if wot:
        out.append(("info", "Plena carga (TPS > 90 %)", f"{len(wot)} muestras · RPM máx {max(d['rpm'] for d in wot)} · MAP {rng([d['map'] for d in wot])} mbar · inyección {rng([d['inj'] for d in wot], 2)} ms · avance {rng([d['adv'] for d in wot])}° · lambda {rng([d['lambda'] for d in wot])} mV"))
        lam_w = [d["lambda"] for d in wot if d["rpm"] > 3000]
        if lam_w and st.median(lam_w) < 600:
            out.append(("warn", "Mezcla pobre a plena carga", f"Lambda mediana {st.median(lam_w):.0f} mV con TPS > 90 % y más de 3000 rpm. Peligroso para el motor: presión de nafta, filtro, bomba, inyectores."))
        map_w = [d["map"] for d in wot]
        if st.median(map_w) < 850:
            out.append(("warn", "MAP bajo a plena carga", f"Mediana {st.median(map_w):.0f} mbar: filtro de aire tapado, mariposa que no abre del todo, o manguera del MAP."))

    # detonacion
    knock = [d["knock"] for d in running if d["rpm"] > 2500]
    if knock and max(knock) > 20:
        out.append(("bad", "Detonación registrada", f"Cliquetis máx {max(knock):.0f} con retardo máx {max(d['knock_delay'] for d in running):.0f}. Nafta, temperatura, carbonilla o sensor flojo."))
    elif knock:
        out.append(("ok", "Sin detonación significativa", f"Cliquetis máx {max(knock):.0f} por encima de 2500 rpm."))

    # rpm maximas
    rpm_all = [d["rpm"] for d in running]
    out.append(("info", "Régimen", f"RPM {rng(rpm_all)} · velocidad máx {max(d['spd'] for d in rows):.0f} km/h · presión atmosférica {st.median(d['atmos'] for d in rows):.0f} mbar"))
    inj_all = [d["inj"] for d in running]
    out.append(("info", "Tiempo de inyección", rng(inj_all, 2) + " ms"))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv")
    ap.add_argument("--salida", help="archivo .md de salida (por defecto imprime en pantalla)")
    a = ap.parse_args()
    rows = load(a.csv)
    res = analyze(rows)
    icon = {"ok": "✅", "warn": "⚠️", "bad": "❌", "info": "ℹ️"}
    lines = [f"# Informe del log `{a.csv}`", ""]
    for lvl, t, m in res:
        lines.append(f"- {icon[lvl]} **{t}**: {m}")
    txt = "\n".join(lines) + "\n"
    if a.salida:
        with open(a.salida, "w", encoding="utf-8") as fh:
            fh.write(txt)
        print(f"informe escrito en {a.salida}")
    else:
        sys.stdout.write(txt)


if __name__ == "__main__":
    main()
