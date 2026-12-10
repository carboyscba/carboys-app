# Informes automáticos · logs del 2026-12-10

# Informe del log `log_0001.csv`

- ℹ️ **Resumen de la sesión**: 380 muestras válidas en 110 s (3.5 muestras/s). Motor en marcha el 77 % del tiempo. ECU programa 0x78, calibración 0x73.
- ⚠️ **Ruido en la línea de diagnóstico**: Se descartaron 123 de 503 tramas (24 %) por estar corruptas. Con motor parado suele ser 0 %: es ruido de encendido. Acortar y trenzar los cables de pin 9 y pin 2, buena masa, y un capacitor de 220 a 470 pF entre base y emisor del transistor.
- ❌ **TPS en valor de reemplazo (falla del potenciómetro de mariposa)**: La ECU reporta el TPS clavado en 50,2 % (byte 0x80, valor sustituto) el 79 % del tiempo con motor en marcha y tiene memorizada la falla de TPS. En ese modo la ECU no sabe cuánto pisás: ralentí alto, mezcla y avance de emergencia. Revisar conector y cableado del potenciómetro de mariposa, y el potenciómetro mismo (pista gastada).
- ❌ **1 falla(s) memorizada(s)**: TPS: señal baja (297 muestras)
- ⚠️ **Fallas fugitivas**: La ECU marcó fallas intermitentes (byte 0x40) en 378 muestras.
- ℹ️ **Temperatura de agua**: mín 65 · mediana 66 · máx 67 °C
- ℹ️ **Temperatura de aire**: mín 51 · mediana 52 · máx 52 °C
- ℹ️ **Tensión con motor en marcha**: mín 11.91 · mediana 14.09 · máx 14.22 V
- ℹ️ **Mariposa (TPS)**: mín 0.0 · mediana 50.2 · máx 89.4 %
- ℹ️ **Bits de falla fijos (probablemente mal mapeados)**: Encendidos en el 100 % de las muestras, incluso con motor parado: Checksum programa. No se consideran fallas reales hasta confirmar el mapa.
- ⚠️ **Saltos bruscos en el TPS**: 27 saltos de más de 25 % entre muestras consecutivas: pista del potenciómetro gastada o conector flojo.
- ℹ️ **Sin ralentí en caliente**: No hubo tramos de ralentí con agua ≥ 75 °C; varias comprobaciones quedaron pendientes.
- ℹ️ **Sensor de picado**: Nivel de señal 0 a 58 (sube con las rpm, es normal). Byte 27 fijo en 5: no se ve retardo por detonación.
- ℹ️ **Régimen**: RPM mín 1148 · mediana 1466 · máx 4656 · velocidad máx 0 km/h · presión atmosférica 960 mbar
- ℹ️ **Tiempo de inyección**: mín 0.00 · mediana 1.68 · máx 8.53 ms

# Informe del log `log_0004.csv`

- ℹ️ **Resumen de la sesión**: 173 muestras válidas en 58 s (3.0 muestras/s). Motor en marcha el 63 % del tiempo. ECU programa 0x78, calibración 0x73.
- ❌ **Ruido en la línea de diagnóstico**: Se descartaron 98 de 271 tramas (36 %) por estar corruptas. Con motor parado suele ser 0 %: es ruido de encendido. Acortar y trenzar los cables de pin 9 y pin 2, buena masa, y un capacitor de 220 a 470 pF entre base y emisor del transistor.
- ❌ **TPS en valor de reemplazo (falla del potenciómetro de mariposa)**: La ECU reporta el TPS clavado en 50,2 % (byte 0x80, valor sustituto) el 75 % del tiempo con motor en marcha y tiene memorizada la falla de TPS. En ese modo la ECU no sabe cuánto pisás: ralentí alto, mezcla y avance de emergencia. Revisar conector y cableado del potenciómetro de mariposa, y el potenciómetro mismo (pista gastada).
- ❌ **1 falla(s) memorizada(s)**: TPS: señal baja (148 muestras)
- ⚠️ **Fallas fugitivas**: La ECU marcó fallas intermitentes (byte 0x40) en 169 muestras.
- ℹ️ **Temperatura de agua**: mín 69 · mediana 69 · máx 70 °C
- ℹ️ **Temperatura de aire**: mín 52 · mediana 53 · máx 54 °C
- ℹ️ **Tensión con motor en marcha**: mín 10.09 · mediana 14.09 · máx 14.22 V
- ℹ️ **Mariposa (TPS)**: mín 0.0 · mediana 50.2 · máx 50.2 %
- ℹ️ **Bits de falla fijos (probablemente mal mapeados)**: Encendidos en el 100 % de las muestras, incluso con motor parado: Checksum programa. No se consideran fallas reales hasta confirmar el mapa.
- ⚠️ **La ECU no reconoce 'mariposa cerrada'**: Con el pedal suelto el bit de mariposa cerrada no se activa en buena parte del tiempo. Ajuste del TPS o cable tenso; afecta el ralentí y el corte de inyección.
- ℹ️ **Sin ralentí en caliente**: No hubo tramos de ralentí con agua ≥ 75 °C; varias comprobaciones quedaron pendientes.
- ℹ️ **Sensor de picado**: Nivel de señal 0 a 38 (sube con las rpm, es normal). Byte 27 fijo en 5: no se ve retardo por detonación.
- ℹ️ **Régimen**: RPM mín 1338 · mediana 1764 · máx 4511 · velocidad máx 0 km/h · presión atmosférica 952 mbar
- ℹ️ **Tiempo de inyección**: mín 0.00 · mediana 1.67 · máx 4.00 ms

# Informe del log `log_2026-12-10_1353.csv`

- ℹ️ **Resumen de la sesión**: 218 muestras válidas en 50 s (4.3 muestras/s). Motor en marcha el 0 % del tiempo. ECU programa 0x78, calibración 0x73.
- ✅ **Señal limpia**: 0 de 218 tramas descartadas.
- ❌ **1 falla(s) memorizada(s)**: TPS: señal baja (218 muestras)
- ⚠️ **Fallas fugitivas**: La ECU marcó fallas intermitentes (byte 0x40) en 218 muestras.
- ⚠️ **El motor no estuvo en marcha**: Solo hay datos con motor parado. Para analizar sensores hace falta un log con el motor andando, idealmente desde frío hasta temperatura y un tramo de manejo.
- ℹ️ **Batería (motor parado)**: mín 12.66 · mediana 12.72 · máx 12.84 V

# Informe del log `log_2026-12-10_1356.csv`

- ℹ️ **Resumen de la sesión**: 262 muestras válidas en 59 s (4.4 muestras/s). Motor en marcha el 0 % del tiempo. ECU programa 0x78, calibración 0x73.
- ✅ **Señal limpia**: 0 de 262 tramas descartadas.
- ❌ **1 falla(s) memorizada(s)**: TPS: señal baja (262 muestras)
- ⚠️ **Fallas fugitivas**: La ECU marcó fallas intermitentes (byte 0x40) en 262 muestras.
- ⚠️ **El motor no estuvo en marcha**: Solo hay datos con motor parado. Para analizar sensores hace falta un log con el motor andando, idealmente desde frío hasta temperatura y un tramo de manejo.
- ℹ️ **Batería (motor parado)**: mín 12.50 · mediana 12.59 · máx 12.72 V

