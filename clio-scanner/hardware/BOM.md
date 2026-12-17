# FENIXOBD v3 — Lista de compras

Placa portadora para ficha de diagnóstico Renault de 12 vías (OBD1) con un ESP32-S3 de 44 pines enchufado arriba.
Generada por `hardware/pcb/gen_bom.py` desde `circuito.py`.

| Cant. | Cómo pedirlo | Cómo reconocerlo | Nota |
|---:|---|---|---|
| 1 | Resistencia 330 Ω 1/4 W | naranja · naranja · marrón · dorado |  |
| 1 | Resistencia 2,2 kΩ (2K2) 1/4 W | rojo · rojo · rojo · dorado |  |
| 6 | Resistencia 4,7 kΩ (4K7) 1/4 W | amarillo · violeta · rojo · dorado |  |
| 11 | Resistencia 15 kΩ 1/4 W | marrón · verde · naranja · dorado |  |
| 3 | Resistencia 22 kΩ 1/4 W | rojo · rojo · naranja · dorado |  |
| 9 | Resistencia 47 kΩ 1/4 W | amarillo · violeta · naranja · dorado |  |
| 1 | Resistencia 100 kΩ 1/4 W | marrón · negro · amarillo · dorado |  |
| 2 | Resistencia 510 Ω de 1/2 W | verde · marrón · marrón · dorado | Tiene que ser de 1/2 W (más gorda). Si no hay 510, sirve 560 Ω. |
| 9 | Capacitor cerámico 47 pF 50 V | lenteja chica con el número 47 o 470 | Si no hay 47, sirve cualquiera entre 33 y 68 pF. |
| 6 | Capacitor cerámico 100 nF 50 V | lenteja con el número 104 |  |
| 1 | Capacitor electrolítico 47 µF × 50 V | cilindro, la raya marca el negativo | No más de 6,3 mm de diámetro. Si hay de 105 °C, mejor. |
| 1 | Capacitor electrolítico 22 µF × 16 V o 25 V | cilindro, la raya marca el negativo | No más de 5 mm de diámetro. |
| 5 | Diodo 1N4148 | vidrio naranja chiquito, banda negra |  |
| 2 | Diodo Schottky 1N5819 | negro, banda plateada | Si no hay, sirve 1N5817, 1N5818 o SB140. |
| 2 | Supresor de picos (TVS) P6KE24A | negro, más gordo que un diodo común, banda plateada | Que sea «A» sola (unidireccional), no «CA». Si no hay, sirve 1.5KE24A. |
| 2 | Transistor BC327 (PNP) | media caña negra, 3 patas | BC327-25 o BC327-40. Sirve BC328. No el 2N3906: tiene las patas al revés. |
| 2 | Integrado ULN2003A (DIP de 16 patas) | integrado negro de 16 patas, 8 por lado | Se pide ULN2003A, ULN2003AN o ULN2003APG. No sirve el ULN2004 ni el ULN2803 (18 patas). |
| 2 | Integrado LM339 (DIP de 14 patas) | integrado negro de 14 patas, 7 por lado | LM339N. Sirve LM2901N. |
| 1 | Integrado LM393 (DIP de 8 patas) | integrado negro de 8 patas, 4 por lado | LM393N o LM393P. Sirve LM2903. |
| 1 | Fusible rearmable (PTC, «polyswitch») de 0,5 A, 30 V o más | disco amarillo o naranja, 2 patas | Se piden como RXEF050, MF-R050 o «polyswitch 500 mA». Si no hay: 0,75 A. |
| 1 | Regulador de 12 V a 5 V — ver las tres opciones abajo |  |  |
| 1 | LED de 3 mm, el color que quieras | la pata larga es el positivo |  |
| 1 | Placa ESP32-S3 de 44 pines con USB-C, tipo «ESP32-S3-DevKitC-1» / «NodeMCU ESP32-S3», con los pines ya soldados |  | La que elegimos en MercadoLibre. Si se puede elegir memoria: N16R8 (16 MB) o N8R2. Dos puertos USB-C es lo normal. |
| 2 | Tira de pines hembra de 2,54 mm, 1 × 40 (de las comunes, no torneadas) |  | Se cortan dos tramos de 22 pines (al cortar se pierde un pin). Son el zócalo donde se enchufa el ESP32. |
| 2 | Zócalo para integrado DIP de 16 patas (opcional, recomendado) |  | Con zócalo no se calienta el integrado al soldar y se puede cambiar si se quema. Comunes, de doble contacto. |
| 2 | Zócalo para integrado DIP de 14 patas (opcional, recomendado) |  |  |
| 1 | Zócalo para integrado DIP de 8 patas (opcional, recomendado) |  |  |
| 1 | Placa FENIXOBD v3 (90 × 62 mm, 2 capas, 1,6 mm) |  | Se manda a fabricar con el archivo fenixobd_v3_gerbers.zip. El mínimo suele ser 5 placas. |
| 1 | Cable multifilar de 0,35 a 0,5 mm², unos 4 m en total (mejor en varios colores) |  | Del tipo que se usa en instalaciones de autos. Va de la placa a los pines de la ficha: 11 cables de unos 30 cm. Para el Clio Williams alcanzan 3 (pines 2, 6 y 9). |
| 1 | Termocontraíble de 2 a 3 mm, 50 cm |  |  |
| 1 | Estaño de 0,7 a 1 mm con resina |  | Si ya tenés, no hace falta. |

## El regulador: una de estas tres opciones

| Opción | Qué pedir | Nota |
|---|---|---|
| A — la mejor | Regulador conmutado con patas de 7805: K7805-500R3 (Mornsun), R-78E5.0-0.5 (Recom) o cualquier «reemplazo de 7805 conmutado / DC-DC 7805» de 0,5 A o más | Entra directo en los tres agujeros, no calienta y aguanta los picos del auto. Es lo que conviene si se consigue. |
| B — si no hay A | Mini módulo reductor (step-down) MP1584EN, de los de 22 × 17 mm con tornillito de ajuste | Se regula a 5,0 V con el tester ANTES de conectarlo a la placa, y se une con tres cablecitos a los agujeros IN, G y OUT. No usar el «Mini360»: aguanta poca tensión. |
| C — solo para probar | Regulador lineal 7805 común (L7805CV, encapsulado TO-220) | Entra en los mismos agujeros y funciona, pero calienta mucho: sirve para probar en la mesa; para dejarlo en el auto necesita un disipador chico. |

En la placa se sueldan 70 componentes, más las dos tiras del zócalo del ESP32. No lleva puentes: el programa elige qué pin usar.
