# Cuentavueltas que no pasa de 3500 rpm

Versión interactiva y dibujada: `docs/cuentavueltas.html`.

**Síntoma:** el scanner muestra las rpm correctas hasta 5500 o más, pero la
aguja del tablero no sube de unos 3500. Ya se probaron otros tableros, otra
bobina y un cable directo, sin cambios.

## Cómo llega la señal

```
Computadora Fenix 3B ──pin 27──► Módulo de potencia (AEI) ──► Bobina ──► Distribuidor
   (orden de chispa, 0-5 V)            │
                                       └─ borna C ── cable rosa ──► R67 (vía B1) ──► R107 (vía B1)
                                                                                         │
                     Caja de fusibles ── amarillo (+12 con llave) ──┐                    │
                                                                    ▼                    ▼
                                                   Tablero, conector de 13 vías: pin 8 (rosa)
                                                                    │
                                     masa de carrocería ◄── negro ──┘
```

- 2 chispas por vuelta de motor: frecuencia en Hz = rpm ÷ 30
  (3500 rpm = 117 Hz, 5000 rpm = 167 Hz).
- La placa del tablero convierte frecuencia en tensión (unos 0,5 V cada
  1000 rpm) y esa tensión mueve la aguja.
- Atrás del tablero hay tres conectores: 9 vías a la izquierda, 11 en el
  medio, 13 a la derecha. El cuentavueltas usa el de 13.

Fuentes: foros de Clio 1 que citan el esquema Renault (borna C del AEI, R67,
R107, pin 8 del conector de 13 vías); foro Clio Williams & 16S (cables rosa,
amarillo y negro; casos con techo en 3000-3500 rpm; pin 27 de la computadora
al módulo). **Los números de pin del amarillo y el negro no están
confirmados:** identificalos por color y midiendo.

## Por qué tus pruebas apuntan a alimentación, masa o placa

Lo que cambiaste (tablero, bobina, cable de señal) quedó descartado. Lo que
es común a todas tus pruebas:

1. el **+12 amarillo** y la **masa negra** del tablero: cualquier tablero
   que enchufes usa los mismos;
2. la **salida C del módulo de potencia**: el cable directo seguía saliendo
   de ahí;
3. la **placa del cuentavueltas**: los tableros usados de la época tienen la
   misma placa con los mismos capacitores viejos.

## Pruebas, en orden

Todas con el motor a **4000 rpm**, **luces bajas y ventilador prendidos**,
pinchando desde atrás del conector de 13 vías con un alfiler, sin
desenchufarlo. Multímetro en volts DC.

| Prueba | Punta roja | Punta negra | Bien | Mal |
|---|---|---|---|---|
| 1. Tensión en el tablero | amarillo | negro | 13 V o más | menos de 12,5 V |
| 2. Caída en la masa | negro | borne − batería | menos de 0,10 V | más de 0,30 V |
| 3. Caída en el +12 | borne + batería | amarillo | menos de 0,30 V | más de 0,50 V |

**Arreglo si la 2 o la 3 dan mal:** masa nueva de 1 mm² desde el negro del
conector a un tornillo de carrocería lijado a metal brillante, con arandela
dentada; limpiar fusible y portafusible del tablero; cerrar terminales flojos
del conector.

### Prueba 4: ¿la señal llega completa?

Con la sonda en el ESP32 (firmware 0.4.0 o más nuevo):

```
cable rosa (pin 8) ──[100 kΩ]──[100 kΩ]──┬──────────────── Base  BC547
                                         │                 Emisor ── GND
                     47 kΩ ── 10 nF ── 1N4148 (banda al punto B)
                        └──────┴──────────┴── GND          Colector ──┬── GPIO4
                                                                      └─[4,7 kΩ]── 3V3
GND del ESP32 = masa del auto (pin 2 de la ficha de diagnóstico)
```

Pinchá el cable rosa desde atrás del pin 8. En el celular: **Diagnóstico →
Prueba del cuentavueltas**. Acelerá en vacío por escalones (2000, 3000,
4000, 5000 rpm). La tabla compara "cable / computadora" por rango.

Sin ESP32: multímetro en escala Hz entre el cable rosa y masa, rpm ÷ 30.

- **Coincide arriba de 3500 (≈100 %):** la señal llega bien. Si las pruebas
  1 a 3 dieron bien, es la placa del tablero.
- **Arriba de 3500 el cable marca menos:** la señal se pierde antes del
  tablero (ver abajo).

### Si la señal no llega completa

Llave sacada, conector de 13 vías desenchufado, multímetro en ohms: borna C
del módulo → pin 8 del conector, casi 0 Ω. Si no, medir por tramos: C → R67
vía B1 → R107 vía B1 → pin 8. Si el cable está bien y en la misma borna C
también faltan pulsos arriba de 3500, cambiar el módulo de potencia.

### Si todo da bien: la placa del cuentavueltas

1. Resoldar las soldaduras del integrado, del conector y del circuito
   flexible que viene del conector de 13 vías (lo que más funcionó en los
   foros).
2. Cambiar los capacitores electrolíticos (mismo valor y tensión), sobre todo
   si la falla empeora en caliente.
3. Trasplantar la placa de un Clio 16S o Williams que funcione.

Después, calibrar con el preset: aguja igual a lo que marca el scanner en
ralentí (por ejemplo 950 rpm).

## Seguridad

Nunca tocar ni medir el cable grueso de la bobina al distribuidor (20.000 V o
más). El cable rosa puede tener picos de cientos de volts: la sonda los
aguanta por las dos resistencias de 100 kΩ en serie. Con el motor en marcha,
cuidado con el ventilador y las correas.
