# Circuito: adaptador de nivel entre la ECU y el ESP32

La ECU manda la señal de diagnóstico con niveles de 0 a 12 V. El ESP32 solo
aguanta 3,3 V en sus pines, así que hace falta un transistor en el medio.
Es el mismo principio que usa el proyecto xr25_diag (que lo hizo con un
PNP y un FT232); acá va la versión NPN, más común y directa para el ESP32.

## Esquema

```
 Ficha 12 pines                                              ESP32 (DevKit)
                                                 3,3 V ──┬──────────── 3V3
                                                         │
                                                        [R2] 4,7 kΩ
                                                         │
 pin 9 (datos) ──[R1 10 kΩ]──┬──────────────┤ B      C ├─┴──────────── GPIO16 (RX2)
                             │              │   Q1 BC547  │
                            [R3] 100 kΩ     │             │ E
                             │              │             │
                             ├──|<|── 1N4148 (cátodo a la base, ánodo a masa: recorta negativos)
                             │                            │
 pin 2 (masa) ───────────────┴────────────────────────────┴──────────── GND
```

Leyenda del BC547 (visto de frente, lado plano hacia vos): patas **C B E**
de izquierda a derecha.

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

Lo más simple y seguro: un cargador USB de auto en el encendedor y el cable
USB normal del ESP32. La masa del cargador es la del chasis, igual que el
pin 2, así que no hay problema de masas.

Alternativa: módulo buck LM2596 de 12 V a 5 V al pin **VIN** del ESP32. No
conectar nunca 12 V directo a la placa.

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
