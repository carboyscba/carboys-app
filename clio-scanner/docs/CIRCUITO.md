# Circuito: adaptador de nivel entre la ECU y el ESP32

La ECU manda la señal de diagnóstico con niveles de 0 a 12 V. El ESP32 solo
aguanta 3,3 V en sus pines, así que hace falta un transistor en el medio.
Es el mismo principio que usa el proyecto xr25_diag (que lo hizo con un
PNP y un FT232); acá va la versión NPN, más común y directa para el ESP32.

## Esquema

```
 Ficha 12 pines                                              ESP32 (DevKit)
 pin 6 (+12 V) ──┐                               3,3 V ──┬──────────── 3V3
                [R4] 4,7 kΩ  (pull-up de la línea)       │
                 │                                      [R2] 4,7 kΩ
                 │                                       │
 pin 9 (datos) ──┴─[R1 10 kΩ]──┬────────────┤ B      C ├─┴──────────── GPIO16 (RX2)
                               │            │   Q1 BC547  │
                              [R3] 100 kΩ   │             │ E
                               │            │             │
                               ├──|<|── 1N4148 (cátodo a la base, ánodo a masa)
                               │                          │
 pin 2 (masa) ─────────────────┴──────────────────────────┴──────────── GND
```

**R4 es importante.** Según el pinout de referencia de Renault, en estos
modelos el pin 9 es una salida de "colector abierto": la ECU solo sabe
tirar la línea a masa, y alguien de afuera (antes, la valija XR25) tiene
que "levantarla" a +12 V con una resistencia. Sin R4 la línea queda muerta
y no se lee nada. R4 va del pin 9 al pin 6 (+12 V de la misma ficha). Si la
ECU resultara tener salida completa (0 a 12 V por sí misma), R4 no molesta.

Leyenda del BC547 (visto de frente, lado plano hacia vos): patas **C B E**
de izquierda a derecha.

- **R4 4,7 kΩ**: pull-up de la línea de datos a +12 V (pin 6). Ver arriba.
- **R1 10 kΩ**: limita la corriente de base cuando la línea está a 12 V (~1 mA).
- **R2 4,7 kΩ**: pull-up. Con el transistor cortado el GPIO16 ve 3,3 V.
- **R3 100 kΩ**: mantiene la base a masa cuando la línea está al aire (evita ruido). Opcional.
- **D1 1N4148**: entre base y masa, con el **cátodo en la base** (la banda del diodo hacia la base). Si la línea tuviera picos negativos, el diodo los recorta. Opcional.

Funcionamiento: línea a 12 V → transistor conduce → GPIO16 a 0 V. Línea a 0 V →
transistor cortado → GPIO16 a 3,3 V. O sea, el ESP32 ve la señal invertida.
Según la evidencia del proyecto xr25_diag, eso es justo lo que espera un UART
común para este flujo. Si no sincroniza, el firmware puede invertir la
lectura por software (**Config → Invertir polaridad**), así que el circuito
sirve en los dos casos.

**Nota sobre el pin:** GPIO16 vale para el ESP32 DevKit común (módulo WROOM). Si tu placa es un WROVER (con PSRAM), GPIO16/17 están ocupados: cambiá `PIN_KLINE_RX` a 26 en el firmware y conectá ahí.

## Numeración de la ficha de 12 pines (vista de frente, lado de los contactos)

```
   ┌───────────────┐
   │  1    2    -  │      pin 2  = masa
   │  4    5    6  │      pin 9  = datos de diagnóstico (la ECU "habla" por acá)
   │  7    8    9  │
   │ 10   11   12  │      los demás no se usan (algunos son +12 V, L-line, etc.)
   └───────────────┘
```

Qué hay en cada pin (ficha Renault de 12 vías anterior a 1998, según
pinoutguide.com; coincide con la guía XR25 de Safrane y con xr25_diag):

| Pin | Qué es | Para qué sirve |
|---|---|---|
| 1 | Línea K | Diagnóstico de caja automática AD4 (la Williams no tiene) |
| 2 | **Masa** | La usamos |
| 3 | Guía de la ficha | No es un contacto |
| 4, 5, 12 | Sin uso documentado | |
| 6 | **+12 V de batería** (permanente, no corta con la llave) | Alimentaba la valija XR25. La usamos para R4 y, si querés, para alimentar el ESP32 |
| 7 | Línea K | Caja automática (otro modelo) |
| 8 | Línea L o testigo de falla | Inyección Siemens/Bendix/Renix (según modelo) |
| 9 | **Salida de datos a 62500 bps, colector abierto** | Inyección Siemens/Bendix/Renix/Fenix: la usamos |
| 10 | Línea L | Inyección más nueva (Fenix 5, Marelli, Motronic) |
| 11 | Línea K | Inyección más nueva, ABS, airbag |

Sacado de la documentación de xr25_diag para el mismo tipo de ficha (R19,
R21, Clio). Si tu ficha tiene la numeración moldeada en el plástico, usala.
Si tenés dudas, **mandá una foto de la ficha** antes de conectar nada: lo
único que podría pasar es no leer nada, pero mejor confirmar.

Cómo confirmar con el multímetro, llave en contacto:

- pin 2 a chasis: ~0 Ω (es masa);
- pin 9 a masa, en escala de volts DC: tiene que mostrar una tensión que
  "baila" (unos pocos volts promedio) porque la ECU está transmitiendo
  continuamente. Si marca 0,0 V muerto o 12 V fijos, no es el pin de datos.

## Alimentación

### Opción recomendada: todo desde la ficha (pin 6)

El pin 6 trae **+12 V de batería**. Para que el equipo se alimente solo del
conector, sin cable al encendedor, hace falta bajar esos 12 V a 5 V.

**La pieza que baja de 12 V a 5 V es un módulo reductor DC-DC ("buck").** El
más común y barato es el **LM2596** (módulo con un tornillo de ajuste);
alternativa más chica, el **MP1584**. Los dos son regulables.

Cableado:

```
pin 6 (+12 V) ──[fusible 1 A]──► IN+  ┌─────────────┐  OUT+ ──► pin 5V/VIN del ESP32
                                      │  LM2596 buck │
pin 2 (masa) ─────────────────────► IN- │  ajustar 5,0V │  OUT- ──► GND del ESP32 (misma masa)
                                      └─────────────┘
```

Pasos:

1. **Primero ajustá el módulo**: alimentalo con los 12 V (sin el ESP32
   conectado todavía), poné el multímetro en la salida y girá el tornillo
   hasta que marque **5,0 V**. Recién ahí conectás el ESP32.
2. **Fusible de 1 A** en el cable del pin 6, lo más pegado posible a la ficha.
   Todo el conjunto consume menos de 250 mA, así que 1 A corta de sobra si
   algo se pone en corto, y protege el cableado del auto.
3. Salida de 5 V del módulo al pin **5V** (o **VIN**) del ESP32, y la masa del
   módulo al pin 2 y al GND del ESP32 (todo a la misma masa).

**Nunca conectar 12 V directo a la placa**: solo a través del módulo reductor.
No usar un **7805** para dejarlo fijo: a 12→5 V disipa demasiado calor.

Cuidado: el pin 6 es permanente, no corta con la llave. El ESP32 consume unos
80 a 150 mA, lo que en una semana sin usar el auto puede bajar la batería.
Soluciones: un **interruptor** en el cable del pin 6, **desenchufar** la ficha
al dejar el auto, o pedir la versión del firmware con "sueño automático".

### Opción alternativa: cargador USB

Más simple si no querés armar lo del pin 6: un cargador USB de auto en el
encendedor y el cable USB normal del ESP32. La masa del cargador es la del
chasis, igual que el pin 2, así que no hay problema de masas. Se apaga cuando
sacás la llave (en la mayoría de los Clio el encendedor corta con el contacto).

## Conexión física a la ficha

Pines dupont macho entran en los contactos hembra de la ficha; también
sirven terminales faston de 2,8 mm. Para algo fijo, lo mejor es conseguir
la ficha contraparte (se vende como "conector diagnóstico Renault 12 pines"
en casas de repuestos o MercadoLibre) y armar un cable prolijo.

## Opcional: aislación con optoacoplador

Si preferís aislar galvánicamente el ESP32 del auto, usá un optoacoplador
**rápido** (6N137 o HCPL-2631). Los PC817 / 4N25 comunes son demasiado
lentos para 62500 baudios (cada bit dura 16 µs) y deforman la señal. Con el
transistor de arriba no hay problemas de velocidad.

## Etapa 2 (opcional): entradas analógicas directas

El ESP32 tiene conversores analógicos. Con un divisor resistivo 2:1 (por
ejemplo 10 kΩ + 10 kΩ) se puede leer el TPS (0 a 5 V) en GPIO34 y la sonda
lambda (0 a 1 V, sin divisor) en GPIO35, para comparar con lo que informa la
ECU. No está en el firmware todavía: se agrega si los datos de la ECU no
alcanzan.
