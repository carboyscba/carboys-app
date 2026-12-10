# Scanner casero para el Clio Williams (ECU Siemens Fenix 3B) con ESP32

Lee en vivo todo lo que la ECU manda por su ficha de diagnóstico de 12 pines
(la misma que usaba la valija XR25 de Renault) y lo muestra en el celular:
RPM, mariposa (TPS), avance de encendido, presión de colector (MAP), sonda
lambda, tiempo de inyección, temperaturas de agua y aire, tensión de batería,
válvula de ralentí, cliquetis, velocidad, estados de entradas/salidas y
fallas memorizadas. Graba logs en CSV para que Claude los analice.

Es **solo lectura**: no puede cambiar nada en la ECU, así que no hay riesgo
de arruinarla.

```
Ficha 12 pines ──pin 9 (datos)──► adaptador de nivel (1 transistor) ──► ESP32 ──WiFi──► celular
      │                                                                   (http://192.168.4.1)
      └──pin 2 (masa)────────────────────────────────────────────────────┘
```

## Contenido de la carpeta

| Carpeta / archivo | Qué es |
|---|---|
| `firmware/clio_scanner/` | Código del ESP32 (Arduino). `fenix3.h` decodifica las tramas, `clio_scanner.ino` hace WiFi + web. |
| `firmware/bin/` | Binarios ya compilados, listos para grabar sin instalar nada: `clio_scanner_esp32s3_merged.bin` para **ESP32-S3** y `clio_scanner_esp32_merged.bin` para el ESP32 clásico. |
| `dashboard/index.html` | El tablero web (se incrusta en el firmware con `tools/build_web.py`). Se puede abrir en la PC con `?demo=1` para verlo con datos simulados. |
| `tools/analizar_log.py` | Analiza un CSV grabado y escribe un informe con lo que está bien y lo que está mal. |
| `tests/test_parser.cpp` | Tests del decodificador (pasan, incluso con una grabación real de una ECU Fenix). |
| `docs/CIRCUITO.md` | Esquema del adaptador, pines de la ficha, alimentación. |
| `docs/circuito.html` | Guía **interactiva y animada** del armado, paso a paso, para abrir en el celular. |
| `docs/PROTOCOLO.md` | Lo que sabemos del protocolo XR25 / Fenix 3 y de dónde salió. |
| `logs/` | Acá van los CSV grabados en el auto para que Claude los lea. |

## Lista de compras

Ya tenés el ESP32. Falta muy poco:

| Cant. | Componente | Nota |
|---|---|---|
| 1 | Transistor NPN **BC547** (o 2N2222, BC337) | Cualquiera sirve. |
| 1 | Resistencia **10 kΩ** | Base del transistor. |
| 2 | Resistencia **4,7 kΩ** | Una de pull-up al ESP32 (R2) y otra de pull-up de la línea de datos a +12 V (R4). |
| 1 | Resistencia **100 kΩ** | Base a masa (antirruido, opcional). |
| 1 | Diodo **1N4148** | Protección de la base (opcional pero recomendado). |
| 1 | Placa perforada chica o protoboard + cables dupont | |
| 2 | Terminales para la ficha de 12 pines | Pines dupont macho o terminales faston de 2,8 mm entran bien. Ver foto de tu ficha. |
| 1 | Cargador USB de auto (12 V a USB) + cable USB del ESP32 | Alimenta el ESP32 desde el encendedor (opción A). |
| 1 | *(opcional)* Módulo reductor MP1584 o LM2596 a 5 V + fusible 1 A | Para alimentar desde el pin 6 de la ficha (opción B), sin cable al encendedor. |

Total: unos pocos miles de pesos de componentes. Nada raro, todo se consigue en cualquier casa de electrónica.

### ¿Qué era el cable KKL?

Un cable USB a "línea K" que usan los programas de diagnóstico de autos viejos
(VW, Renault, etc.). Lo nombré como opción para probar con una notebook, pero
**no hace falta**: el ESP32 cumple esa función y además muestra las tramas
crudas por USB, así que hacemos la primera prueba directamente con él.

## Paso a paso

### 1. Armar el adaptador (15 minutos)

Seguí `docs/CIRCUITO.md` o la guía interactiva `docs/circuito.html`. Es un transistor, cuatro resistencias y un diodo.
Comprobá con el multímetro, antes de conectar la ECU, que entre el GPIO16 y
masa del ESP32 haya 3,3 V con la entrada al aire (pull-up funcionando).

### 2. Grabar el firmware (10 minutos)

**Opción fácil (sin instalar nada):**

1. Conectá el ESP32 por USB a la PC y abrí Chrome o Edge en
   <https://espressif.github.io/esptool-js/>.
2. Baudrate 460800, botón **Connect**, elegí el puerto del ESP32.
3. Fijate qué chip detectó la página (dice "Chip is ESP32-S3" o "Chip is
   ESP32"). En "Flash Address" poné `0x0` y elegí el archivo que corresponde:
   `firmware/bin/clio_scanner_esp32s3_merged.bin` para el S3, o
   `firmware/bin/clio_scanner_esp32_merged.bin` para el clásico.
4. **Program**. Cuando termine, desconectá y volvé a conectar el ESP32.

Si la placa no entra en modo de grabación, mantené apretado el botón
**BOOT** de la placa mientras hacés clic en Connect.

**Opción para modificar el código:** Arduino IDE 2.x, instalar el paquete de
placas "esp32" de Espressif (Boards Manager), abrir
`firmware/clio_scanner/clio_scanner.ino`, placa "ESP32S3 Dev Module" (o "ESP32
Dev Module" para el clásico), Upload.
Si tocás `dashboard/index.html`, correr antes `python3 tools/build_web.py`.

### 3. Prueba de mesa (5 minutos)

Con el ESP32 enchufado por USB:

1. En el celular, buscá la red WiFi **CLIO-WILLIAMS**, clave `williams2000`.
2. Abrí el navegador en `http://192.168.4.1`. Tiene que aparecer el tablero
   con el punto rojo y "ESP32 conectado, sin señal de la ECU".
3. Tocá **Demo** para ver el tablero con datos simulados y recorrer las
   pestañas. Volvé a tocarlo para salir.

### 4. Conectar al auto

1. Motor apagado. Conectá **pin 2** de la ficha a masa del circuito,
   **pin 9** a la entrada del adaptador y **pin 6** (+12 V) a la resistencia R4 (ver numeración en `docs/CIRCUITO.md`;
   mandame foto de tu ficha si tiene otra forma).
2. Alimentá el ESP32 con el cargador USB del encendedor.
3. Llave en contacto (sin arrancar). El LED de la placa tiene que pasar de
   titilar a quedar **fijo** (en el S3 es el LED RGB: titila rojo/azul sin
   señal y queda verde fijo con sincronismo). Eso es sincronismo con la ECU.
4. En el celular, el punto pasa a verde y aparecen tensión de batería,
   temperaturas y presión atmosférica. Todavía sin RPM, obvio.
5. Arrancá. RPM, MAP, lambda, avance, etc. tienen que moverse.

**Si el LED sigue titilando:** andá a **Config**, marcá "Invertir polaridad",
**Guardar**. Si en la pestaña **Crudo** dice que llegan bytes pero no
sincroniza, es casi seguro la polaridad. Si llegan 0 bytes/s, revisá el pin 9,
la masa y el transistor.

### 5. Los logs y cómo mandármelos

Los logs se graban **en la memoria del ESP32**, no en el celular, y quedan
guardados aunque se apague todo. Por defecto graba solo: arranca cuando la
ECU empieza a transmitir (llave en contacto) y se corta a los 60 segundos
sin señal. Cada viaje es un archivo. También podés grabar a mano con el
botón **● Grabar** del tablero. Con 5 muestras por segundo entran unos 40
minutos de grabación; cuando se llena, deja de grabar y hay que borrar.

Lo ideal para un primer análisis: arrancar en frío, dejarlo en ralentí hasta
que llegue a temperatura, un par de acelerones en vacío y 10 minutos de
manejo normal con algún tramo a fondo en 2ª o 3ª.

Para bajarlos: pestaña **Logs** del tablero, botón **Descargar** en cada
archivo. Si el navegador abre una pestaña en blanco, es porque entraste por
la ventanita que abre sola el WiFi: cerrala y entrá a `192.168.4.1` desde
Chrome. También se pueden bajar desde una notebook conectada al WiFi del
ESP32. El botón **Copiar** deja el contenido en el portapapeles para pegarlo
en un mensaje.

Después subí el CSV a la carpeta `clio-scanner/logs/` de este repositorio
(desde GitHub: "Add file" → "Upload files") o pegalo en el chat, y avisale a
Claude. Claude lo pasa por `tools/analizar_log.py` y lo revisa a mano.

También podés correr el analizador vos: `python3 tools/analizar_log.py logs/archivo.csv`.

## Qué hace el diagnóstico automático

La pestaña **Diagnóstico** del tablero y el script de análisis aplican las
mismas reglas, por ejemplo:

- fallas memorizadas por la ECU (sensores de agua/aire, TPS, MAP, lambda, inyectores, válvula de ralentí, checksum de la ECU);
- sobretemperatura, sensor de agua desconectado, aire fuera de rango;
- tensión de carga baja o alta (alternador/regulador);
- TPS que no marca "mariposa cerrada", que no llega al 100 % o que salta (pista gastada);
- ralentí inestable, alto o bajo; MAP alto en ralentí (aire falso); avance de ralentí raro;
- sonda lambda que no oscila (mezcla rica o pobre sostenida) o lazo abierto en caliente;
- mezcla pobre o MAP bajo a plena carga;
- detonación (cliquetis) por encima de 2500 rpm.

Los umbrales son genéricos y razonables para un F7R; se van a afinar con los
primeros logs reales del auto.

## Estado y lo que falta confirmar

- El mapa de bytes es el de la Fenix 3 de la R19 16S / Clio 16S, que es la
  misma familia de ECU que la Williams (ROM 7881). Si algún valor no cierra
  (por ejemplo MAP que no se mueve al acelerar), la pestaña **Crudo** muestra
  cada byte con su índice y el CSV guarda la trama cruda: con eso se corrige
  el mapa en `fenix3.h` sin perder los logs ya grabados.
- La polaridad eléctrica de la línea se resuelve con la opción "Invertir" del
  tablero, así que no hace falta rehacer el circuito.
- Etapa 2 (opcional): entradas analógicas directas al ESP32 para leer la
  sonda lambda y el TPS "a pelo" y compararlos con lo que dice la ECU, y
  medir el avance de encendido por hardware. Solo si hace falta.
