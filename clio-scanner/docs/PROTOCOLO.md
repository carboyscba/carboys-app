# Protocolo XR25 de la Siemens Fenix 3 / 3B: lo que sabemos

## Resumen

- La ECU **emite sola**, de forma continua, con la llave en contacto. No hay
  que pedirle nada (la valija XR25 solo escuchaba en el modo "flujo").
- Serie asíncrona a **62500 baudios, 8 bits, sin paridad, 1 stop**. Es un
  valor raro ("formato no estándar RS232" según los foros): 62500 = 1 MHz / 16.
  El UART del ESP32 lo genera exacto.
- Cada trama arranca con **FF 00**. Dentro de la trama, un byte de datos que
  vale FF se transmite como **FF FF** (escape). Un FF 00 marca la siguiente
  trama. El largo no es fijo: depende de la versión de ECU (unos 35 a 52 bytes).
- Niveles eléctricos: 0 a 12 V en el pin 9 de la ficha de 12 pines, masa en el
  pin 2. El circuito de xr25_diag invierte la señal antes de un UART común, lo
  que indica que la línea descansa en 0 V. El firmware permite invertir por
  software por si en la Williams es al revés.

## Mapa de bytes (Fenix 3, tomado de xr25_diag)

Índice contando el primer FF como 0.

| Byte | Contenido | Fórmula |
|---|---|---|
| 2 | Versión de programa | |
| 3 | Versión de calibración | |
| 4 | Entradas | bits: 0x02 pedido A/A, 0x04 compresor A/A, 0x08 mariposa cerrada, 0x10 punto muerto, 0x20 mariposa a fondo |
| 5 | Salidas | bits: 0x01 bomba, 0x02 regulación ralentí, 0x04 wastegate, 0x08 lazo lambda, 0x20 EGR, 0x80 testigo |
| 6 | MAP | 4·b mbar |
| 7, 8 | Periodo de giro (lo, hi) | rpm = 15.000.000 / (hi·256 + lo) |
| 9 | TPS | b / 2,55 % |
| 10 | Fallas grupo 1 | 0x04 MAP, 0x10 velocidad, 0x20 lambda temp., 0x80 lambda |
| 11 | Cliquetis | cuentas |
| 12, 13 | Tiempo de inyección (lo, hi) | 2·(hi·256 + lo) µs |
| 14 | Avance de encendido | grados |
| 16 | Fallas grupo 0 | 0x01/0x02 agua abierto/corto, 0x04/0x08 aire abierto/corto, 0x40/0x80 TPS bajo/alto |
| 17 | Fallas fugitivas | |
| 18 | Fallas grupo 2 | 0x20 checksum EEPROM, 0x80 checksum programa |
| 19 | Fallas grupo 4 | 0x01 bomba, 0x04 wastegate, 0x08 EGR, 0x20 válvula ralentí |
| 20 | Fallas grupo 3 | 0x10 inyectores |
| 21 | Temp. agua | b/1,6 − 40 °C |
| 22 | Temp. aire | b/1,6 − 40 °C |
| 23 | Batería | b/32 + 8 V |
| 24 | Sonda lambda | 6·b mV |
| 25 | Válvula de ralentí | b/2,55 % |
| 26 | Periodo válvula ralentí | |
| 27 | Retardo por cliquetis | |
| 28 | Presión atmosférica | 4·(255 − b) mbar |
| 30 | Corrección de mezcla | raw |
| 34 | Velocidad | km/h |

La fórmula de temperatura coincide con la que cita un foro búlgaro para la
XR25PC (valor × 0,625 − 40), lo que da confianza en que el mapa es el
correcto para esta familia.

## Qué puede ser distinto en la Williams

La ECU de la Williams es la Fenix 3B con ROM 7881 (la Clio 16S catalizada es
ROM 7852 y la no catalizada 7494). FenixEcu vende un archivo de definición
distinto para cada una, así que **puede** haber bytes corridos o agregados.
Por eso:

1. el tablero muestra la trama cruda byte a byte,
2. el CSV guarda la trama cruda en cada muestra,
3. el decodificador está en un solo archivo (`fenix3.h`) y el analizador de
   logs repite el mismo mapa en Python.

Con un primer log real se verifica cada campo contra lo que hace el motor
(TPS al pisar, MAP al acelerar, agua al calentar) y se corrige lo que haga
falta.

## Fuentes

- xr25_diag, Javier López-Gómez (GPL): parser `Fenix3Parser`, circuito
  BC557 y numeración de la ficha. <https://github.com/jalopezg-git/xr25_diag>
- FenixEcu: lista de parámetros de la trama (incluye avance en vivo, tiempo
  de inyección, válvula de ralentí, cliquetis) y archivos ADX por ECU.
  <https://www.fenixecu.com/diagnostique-de-linjection-multipoint-bendix-renix-siemens-fenix/>
  y <https://www.fenixecu.com/download/xr25-pour-clio-williams/>
- FenixViewer: "62500 bauds, format non standard RS232".
  <http://pquillon.chez-alice.fr/Fenix/fenixviewer.htm>
- WiFENIX (producto comercial, solo lectura, 62500 baudios).
  <https://french-youngtimer-parts.de/en/products/wifenix-diagnosegerat>
- Foro Clio Williams / 16S sobre Fenix Explorer.
  <https://www.clio-williams.net/forum/viewtopic.php?t=35697>
