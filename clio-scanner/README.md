# FENIXOBD: scanner para el Clio Williams (ECU Siemens Fenix 3B) con ESP32

Lee en vivo todo lo que la ECU manda por su ficha de diagnóstico de 12 pines
(la misma que usaba la valija XR25 de Renault) y lo muestra en el celular:
RPM, mariposa (TPS), avance de encendido, presión de colector (MAP), sonda
lambda, tiempo de inyección, temperaturas de agua y aire, tensión de batería,
válvula de ralentí, cliquetis, velocidad, estados de entradas/salidas y
fallas memorizadas. Graba sola cada viaje como una caja negra (CSV) para que
Claude los analice. Desde el firmware 0.5.0 trae la app **FENIXOBD** completa
(tablero, sensores, fallas, gráficos, mapas 3D, histogramas, ajustes, pruebas,
grabaciones con reproducción, modo experto) y se actualiza por WiFi.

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
| `firmware/clio_scanner/` | Código del ESP32 (Arduino). `fenix3.h` decodifica las tramas, `tacho.h` mide la señal del cuentavueltas, `clio_scanner.ino` hace WiFi + web. |
| `firmware/bin/` | Binarios ya compilados. Por cable USB: `fenixobd_esp32s3_merged.bin` para **ESP32-S3** y `fenixobd_esp32_merged.bin` para el ESP32 clásico. Por WiFi (desde la app): `fenixobd_esp32s3_app.bin` / `fenixobd_esp32_app.bin`. |
| `dashboard/v2/` | La app FENIXOBD, en partes (`head.html`, `core.js`, `data.js`, `ui.js`, `ui2.js`). `python3 tools/build_v2.py` arma `index.html` (se abre en la PC con un recorrido simulado) y `python3 tools/build_web.py` la comprime y la mete en el firmware. |
| `dashboard/index.html` | El tablero viejo (hasta el firmware 0.4.0). |
| `tools/analizar_log.py` | Analiza un CSV grabado y escribe un informe con lo que está bien y lo que está mal. |
| `tests/test_parser.cpp` | Tests del decodificador (pasan, incluso con una grabación real de una ECU Fenix). |
| `docs/CIRCUITO.md` | Esquema del adaptador, pines de la ficha, alimentación. |
| `docs/circuito.html` | Guía **interactiva y animada** del armado, paso a paso, para abrir en el celular. |
| `docs/cuentavueltas.html` | Guía **interactiva** para el cuentavueltas que no pasa de 3500 rpm: de la computadora a la aguja, con pruebas y arreglos. Texto: `docs/CUENTAVUELTAS.md`. |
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
| 1 | **Módulo reductor (buck) LM2596** o MP1584 + **fusible 1 A** | Baja los 12 V del pin 6 a 5 V para alimentar desde la ficha (recomendado, sin cable al encendedor). Se ajusta a 5,0 V con su tornillo. |
| 1 | *(alternativa)* Cargador USB de auto (12 V a USB) + cable USB del ESP32 | Si no querés armar lo del pin 6: alimenta el ESP32 desde el encendedor. |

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
   `firmware/bin/fenixobd_esp32s3_merged.bin` para el S3, o
   `firmware/bin/fenixobd_esp32_merged.bin` para el clásico.
   Ojo: grabar por cable **borra las grabaciones** que haya en el equipo.
4. **Program**. Cuando termine, desconectá y volvé a conectar el ESP32.

Si la placa no entra en modo de grabación, mantené apretado el botón
**BOOT** de la placa mientras hacés clic en Connect.

**Opción para modificar el código:** Arduino IDE 2.x, instalar el paquete de
placas "esp32" de Espressif (Boards Manager), abrir
`firmware/clio_scanner/clio_scanner.ino`, placa "ESP32S3 Dev Module" (o "ESP32
Dev Module" para el clásico), Upload.
Si tocás la app (`dashboard/v2/`), correr antes `python3 tools/build_v2.py` y
`python3 tools/build_web.py`.

**Actualizar sin cable (desde 0.5.0):** conectado al WiFi del equipo, en la
app: **Configuración → Equipo → Actualizar firmware por WiFi** y elegir el
`fenixobd_..._app.bin` (el que NO dice merged). Las grabaciones no se borran.

### 3. Prueba de mesa (5 minutos)

Con el ESP32 enchufado por USB:

1. En el celular, buscá la red WiFi **FENIXOBD**, clave `williams2000`
   (hasta el firmware 0.4.0 se llamaba CLIO-WILLIAMS).
2. Abrí el navegador en `http://192.168.4.1`. Tiene que aparecer la app con
   el punto rojo y "Equipo conectado · sin señal de la ECU".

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

**Si el LED sigue titilando:** andá a **Configuración → Equipo** y marcá
"Invertir la polaridad de la señal". Si en **Experto** dice que llegan bytes
por segundo pero no sincroniza, es casi seguro la polaridad. Si llegan 0 bytes/s, revisá el pin 9,
la masa y el transistor.

### 5. Los logs y cómo mandármelos

Los logs se graban **en la memoria del ESP32**, no en el celular, y quedan
guardados aunque se apague todo. Por defecto graba solo: arranca cuando la
ECU empieza a transmitir (llave en contacto) y se corta a los 60 segundos
sin señal. Cada viaje es un archivo. También podés grabar a mano desde
**Grabaciones → ● Grabar ahora**. Con 5 muestras por segundo, en una placa de
4 MB entran unos 20 a 30 minutos; desde 0.5.0, cuando se llena **borra sola la
grabación más vieja que no esté protegida** (botón **Proteger** en cada
grabación). El botón **Marcar** escribe una marca con la hora exacta adentro
de la grabación (columna `evento` del CSV).

Lo ideal para un primer análisis: arrancar en frío, dejarlo en ralentí hasta
que llegue a temperatura, un par de acelerones en vacío y 10 minutos de
manejo normal con algún tramo a fondo en 2ª o 3ª.

Para bajarlos: **Grabaciones**, botón **CSV** en cada una (o **Al celular**
para guardarla en el teléfono). Si el navegador abre una pestaña en blanco, es porque entraste por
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
- TPS en valor de reemplazo (la ECU manda 0x80 = 50,2 % y marca "TPS señal baja");
- ruido en la línea de diagnóstico (porcentaje de tramas descartadas);
- señal del sensor de picado muy alta.

Desde la versión 0.3.0 el firmware **descarta las tramas corruptas** antes de
mostrarlas o grabarlas: aprende el largo y los bytes de identificación de la
ECU (39 bytes, `78 73` en la Williams) y rechaza tramas de otro largo o con
saltos físicamente imposibles (agua, aire, batería, presión atmosférica, MAP
< 80 mbar, rpm > 7500). El encabezado del tablero muestra "N tramas/s · M
descartadas/s". El analizador aplica el mismo filtro a los CSV viejos.

Los umbrales se afinaron con los primeros logs reales (`logs/2026-12-10/`).

## Estado y lo que falta confirmar

- **Mapa verificado en el auto (10/12/2026)**: trama de 39 bytes, programa
  0x78, calibración 0x73. MAP, RPM, TPS, avance, inyección, temperaturas,
  batería, lambda, válvula de ralentí, bomba y lazo lambda dan valores
  coherentes. Pendiente: byte 18 (0x85 fijo, no parece ser de fallas), byte
  27 (5 fijo, dudoso como "retardo por cliquetis"), bytes 30/31/32 (0x80,
  0x64 fijos) y el bit 0x80 de entradas (aparece con motor parado). La
  pestaña **Crudo** y la columna `raw` del CSV permiten seguir afinando el
  mapa en `fenix3.h` sin perder los logs ya grabados.
- Con motor en marcha hay ruido de encendido en la línea: 20 a 35 % de tramas
  corruptas con el cableado provisorio. El firmware las filtra, pero conviene
  cables cortos y trenzados (pin 9 + pin 2), buena masa y un capacitor de 220
  a 470 pF entre base y emisor del transistor.
- La polaridad eléctrica de la línea se resuelve con la opción "Invertir" del
  tablero, así que no hace falta rehacer el circuito.
- Etapa 2 (opcional): entradas analógicas directas al ESP32 para leer la
  sonda lambda y el TPS "a pelo" y compararlos con lo que dice la ECU, y
  medir el avance de encendido por hardware. Solo si hace falta.

## Placa propia

En `hardware/` está la placa portadora FENIXOBD v2 (un ESP32-S3 de 44 pines enchufado sobre una plaqueta con todo el circuito), su lista de compras y la guía de armado. Ver `hardware/README.md`.
