# FENIXOBD v3 — placa portadora sin puentes

Plaqueta de 90 × 62 mm para la ficha de diagnóstico Renault de 12 vías (OBD1, no OBD2).
Lleva soldados resistencias, diodos, cinco integrados comunes y el regulador, y arriba se
enchufa una placa **ESP32-S3 de 44 pines** (tipo ESP32-S3-DevKitC-1 / «NodeMCU ESP32-S3»).
Todo de agujero pasante: 70 piezas para soldar, más las dos tiras del zócalo.

La v2 elegía con puentes a qué pin iban las líneas K y L. La v3 no tiene puentes: cada
uno de los nueve pines de señal tiene su propio circuito y el programa elige cuál usar.
El porqué de cada decisión está en `../reports/Ficha OBD1 Renault y XR25.md`.

## Qué trae

- **Alimentación** desde el pin 6: fusible rearmable, diodo contra inversión, supresor de picos y regulador a 5 V. Mide la tensión de batería.
- **Escucha en los 9 pines de señal**: resistencia de 47 kΩ + 47 pF hacia un comparador (LM339 / LM393). Los 12 V del auto nunca llegan al ESP32.
- **Nivel de decisión común**, proporcional a la batería: 48 % si el programa no lo toca, y se baja por PWM (sirve también para «medir» a qué tensión está cada pin).
- **Transmisión en 7 pines** (1, 7, 8, 9, 10, 11 y 12) con llaves a masa de ULN2003A. La del pin 8 (testigo del tablero) va doble.
- **Pull-up**: 15 kΩ fijo en los 9 pines; 4,7 kΩ conectable por programa en 9, 1 y 7; 510 Ω conectable en 10 y 11 (ISO 9141).
- Un LED de estado y cuatro puntos libres (3V3, masa, GPIO4, GPIO5).

## Pines de la ficha y del ESP32

| Pin | En el auto | Escucha | Transmite | Pull-up |
|---:|---|---|---|---|
| 1 | Caja automática «A» (AD4 / AD8) | GPIO42 | GPIO8 | 15 kΩ fijo + 4,7 kΩ conectable |
| 2 | Masa | — | — | — |
| 4 | Regulador de velocidad (Renault 21, Alpine) | GPIO47 | — | 15 kΩ fijo |
| 5 | Dirección asistida variable (Renault 25) | GPIO21 | — | 15 kΩ fijo |
| 6 | +12 V de batería (permanente o de contacto, según el auto) | GPIO10 (medición, 100k/22k) | — | — |
| 7 | Caja automática «M» y testigo de la caja | GPIO41 | GPIO11 | 15 kΩ fijo + 4,7 kΩ conectable |
| 8 | Cable del testigo de inyección del tablero | GPIO40 | GPIO9 | 15 kΩ fijo |
| 9 | Datos de la inyección Renix / Siemens / Fenix 1 a 3B, 62500 baudios | GPIO16 | GPIO18 | 15 kΩ fijo + 4,7 kΩ conectable |
| 10 | Línea L (y «selección de diagnóstico» en los más viejos) | GPIO2 | GPIO15 | 15 kΩ fijo + 510 Ω conectable |
| 11 | Línea K: inyecciones más nuevas, ABS, airbag, inmovilizador | GPIO1 | GPIO17 | 15 kΩ fijo + 510 Ω conectable |
| 12 | Selección de diagnóstico de las butacas con memoria (Renault 25) | GPIO39 | GPIO6 | 15 kΩ fijo |

Otras patas: GPIO7 baja el nivel de decisión (PWM), GPIO12 conecta el pull-up de 4,7 kΩ,
GPIO13 el de 510 Ω, GPIO14 es el LED. No se usan las patas de arranque (0, 3, 45, 46), las del
USB (19, 20), las de la memoria (35 a 37) ni las del puerto serie (43, 44).

La escucha llega invertida al ESP32 (pin en alto = GPIO en bajo), igual que en el prototipo y en la v2.

## Archivos

| Carpeta / archivo | Qué es |
|---|---|
| `pcb/circuito.py` | El circuito completo (fuente de verdad: componentes y conexiones) |
| `pcb/gen_pcb.py` | Genera la placa KiCad (`place`, ruteo con Freerouting, `finish`) |
| `pcb/fenixobd.kicad_pcb` | Placa terminada (KiCad 7) |
| `pcb/fabricar.sh` → `pcb/fabricacion/fenixobd_v3_gerbers.zip` | Lo que se manda al fabricante de placas |
| `pcb/gen_bom.py` → `BOM.md`, `pcb/fabricacion/bom.csv`, `lista_de_compras.html` | Lista de compras |
| `pcb/lista_pdf.cjs` → `lista_de_compras.pdf` | La lista para imprimir o ver en el celular |
| `pcb/img/placa_fenixobd_v3.png` | Dibujo de la placa: serigrafía y pistas de las dos caras |
| `pcb/export_geo.py` → `guia/placa.json` | Geometría para la guía de armado |
| `guia/build_guia.py` → `guia/index.html` | Guía interactiva de armado paso a paso |

## Firmware

El firmware no se tocó en este cambio. El 0.7.0 usa GPIO16 para leer el pin 9 y GPIO14
para el LED, que en la v3 están en el mismo lugar, y deja en bajo o como entrada las
patas que acá manejan llaves, así que debería leer el pin 9 con esta placa tal cual
(sin probar). Todo lo demás necesita programa nuevo. Reglas para cuando se escriba:

- Al arrancar, todo apagado: ninguna llave cerrada, pull-up conectables desconectados.
- Antes de conectar un pull-up o transmitir, medir a qué tensión está el pin (barrido del nivel de decisión).
- Transmitir solo en 10 y 11 de forma automática; en 1, 7, 8, 9 y 12, solo si el usuario elige ese sistema.
- Probar la transmisión con un pulso corto y leer el propio eco; descartarlo al recibir.
- Con el scanner enchufado falta el puente 8-9 de la tapa: el testigo se maneja por el pin 8.
- Dormir cuando no hay actividad (en algunos autos el pin 6 es permanente).
- Velocidades: 62500 y 10400 baudios (más 9600, 4800 y 1200); arranque a 5 baudios en K y L a la vez.
- PWM del nivel de decisión: 20 a 40 kHz. Pull-up internos en las patas de escucha.

## Límites conocidos

- **No enchufar en Renault a carburador o anteriores a 1986** con ficha parecida (R18, Fuego, R9 / R11 viejos, Trafic a carburador): por esos pines van señales del encendido, no datos.
- Protocolos sin documentación pública (límite del programa, no de la placa): inyecciones de las fichas 13 y 28 del XR25, AC Delco, cajas AD4 / AD8, ABS Bendix.
- No se encontró el esquema del XR25 ni qué pin conecta cada posición de su selector.

## Estado

El diseño pasa el control de reglas de KiCad (sin conexiones sueltas ni separaciones
chicas) y el zip de fabricación abre bien en un visor de Gerber. **La placa todavía no
se fabricó ni se probó**, y el circuito de entrada con comparadores es nuevo: no es el
del prototipo que leyó el auto. La primera tanda es de prueba.

La caja (pod) queda para después: hacen falta las medidas reales de la ficha del auto.
