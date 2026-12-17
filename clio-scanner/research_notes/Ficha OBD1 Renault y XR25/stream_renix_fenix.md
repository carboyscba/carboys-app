# One-way diagnostic stream of Renix / Bendix / Siemens Fenix engine computers (Renault, AMC/Jeep, about 1985-1998)

Reliability grades used below:
- **[A]** Renault factory workshop manual (MR) text read directly.
- **[B]** Open-source project whose code, schematic or capture file was read directly (working hardware reported by its author).
- **[C]** Hobbyist reverse-engineering write-up or vendor product page read directly.
- **[D]** Community pin-out database (single user report) read directly.
- **[E]** Forum post or web page that could NOT be opened from this environment (HTTP 403 / 503 / 404); only the search-engine excerpt was seen. Treat as a lead, not as a fact.

Pages that could not be opened and are therefore only quoted from search excerpts: forum-auto.caradisiac.com (Fenix 3B repair thread), forum.alpinerenault.com (several threads), pquillon.chez-alice.fr (FenixViewer page, server returned 503/404), digital-kaos.co.uk (XR25PC thread), docplayer.fr ("Réinitialisation calculateur FENIX et BOSCH").

---

## 1. Which ECU families output the continuous diagnostic stream, and with what format (baud, frame length, sync bytes, escaping, socket pin)?

### Takeaway
Every source found gives the same transport for the whole Renix / Bendix / Siemens "Fenix 1 to 3B" family and for the Jeep Renix: 62500 baud, 8 data bits, frames delimited by `FF 00`, a data byte of `FF` sent as `FF FF`, with a frame length that changes by ECU (about 29 to 52 bytes confirmed, 170 bytes reported for one Alpine ECU). On Renault cars it is on pin 9 of the 12-pin socket (ground pin 2); Fenix 5 is different (K/L lines, see question 5).

### Cited Findings

Frame delimiting and escaping (same on Renault and Jeep)
- [B] "XR25 frames start with 0xff 0x00; 0xff ocurrences in the frame sent on the wire as 0xff 0xff." The reader resynchronises on every `FF 00` and tolerates any frame length up to 128 bytes — [xr25_diag XR25streamreader.hh](https://github.com/jalopezg-git/xr25_diag/blob/master/XR25streamreader.hh), [XR25streamreader.cc](https://github.com/jalopezg-git/xr25_diag/blob/master/XR25streamreader.cc)
- [C] Jeep Renix: a `0xFF` marker immediately followed by a `0x00` start byte marks the start of a frame; a measurement of `0xFF` is sent twice — [RenixPi log "Renix ECU Serial Data Stream"](https://hackaday.io/project/178431-renixpi/log/190922-renix-ecu-serial-data-stream)
- [C] Jeep Renix described the other way round (start byte = 0, stop byte = 255, data bytes equal to 255 sent twice). This is the same wire format seen from the other side of the `FF 00` boundary — [NickInTimeDesign 4.0L](https://nickintimedesign.com/renix-4l-ecu-datastream/), [NickInTimeDesign 2.5L](https://nickintimedesign.com/renix-2-5l-ecu-datastream/)
- [B] ESP32 reader for Jeep opens the port as `Serial2.begin(62500, SERIAL_8N1, 18, 21)` (8 data bits, no parity, 1 stop, no software inversion) and starts a frame on `00` preceded by `FF` — [chem64/RECU Code/RecuBRD.ino](https://github.com/chem64/RECU/blob/master/Code/RecuBRD.ino)

Baud rate
- [C] Jeep 4.0L and 2.5L: "Protocol: UART, Inverted Logic; Baud: 62,500" — [NickInTimeDesign 4.0L](https://nickintimedesign.com/renix-4l-ecu-datastream/), [NickInTimeDesign 2.5L](https://nickintimedesign.com/renix-2-5l-ecu-datastream/)
- [B] Jeep: reference software started with `--baudrate 62500`; schematic labelled "UART baudrate 62500" — [RenixPi README](https://github.com/RenixPi/RenixPi)
- [C] Renault: WiFENIX commercial reader states serial data at 62,500 baud on the 12-pin Renault socket — [French Youngtimer Parts, WiFENIX](https://french-youngtimer-parts.de/en/products/wifenix-diagnosegerat)
- [C] Renault: the author of the Fenix eXplorer cable says the ECU transmits at "62500bits/seconde" and that "le signal XR25 sur la broche 9 est assez standard sur les calculos fenix" — [forum.fenixecu.com t=339](https://forum.fenixecu.com/viewtopic.php?t=339)
- [D] Pin 9 of the old Renault 12-pin socket: "K-Line or unidirectional TX-only line at 62500 bps with open collector on some old models; engine diagnostic on Siemens/Bendix/Renix SPI/MPI" — [PinoutGuide](https://pinoutguide.com/CarElectronics/renault_old_12pin_pinout.shtml), same table at [pinouts.ru](https://pinouts.ru/CarElectronics/renault_old_12pin.shtml)

Frame length per family (length is NOT constant across the family)
- [C] Jeep Renix 4.0L MPI: 33 bytes on the wire counting start and stop markers, i.e. 31 data bytes (bytes 0 to 30). ECU pin C12 goes to pin D2-1 of the 15-pin diagnostic connector — [NickInTimeDesign 4.0L](https://nickintimedesign.com/renix-4l-ecu-datastream/)
- [C] Jeep Renix 2.5L TBI: "Frame Length: 30 Bytes", data bytes 0 to 28. ECU pin 18 goes to D2-1; on manual-gearbox cars ECU pin 12 / D2-3 is also involved — [NickInTimeDesign 2.5L](https://nickintimedesign.com/renix-2-5l-ecu-datastream/)
- [B] Same numbers in code comments: "should be 29 bytes for 2.5L", "should be 31 bytes for 4.0L" — [chem64/RECU](https://github.com/chem64/RECU/blob/master/Code/RecuBRD.ino)
- [B] Renault "Fenix 3" layout (parser "valid for Renault 19, some Renault 21 and probably also R25"): needs more than 34 bytes counting the `FF 00` header; fields up to index 34 (speed) — [xr25_diag Parsers.cc](https://github.com/jalopezg-git/xr25_diag/blob/master/Parsers.cc), [README](https://github.com/jalopezg-git/xr25_diag)
- [B] Renault "Fenix 1" layout: reverse engineered and explicitly "not tested"; needs more than 29 bytes; different field order from Fenix 3 (for example MAP at index 5, RPM period at 10-11, throttle at 22) — [xr25_diag Parsers.cc](https://github.com/jalopezg-git/xr25_diag/blob/master/Parsers.cc), [Parsers.hh](https://github.com/jalopezg-git/xr25_diag/blob/master/Parsers.hh)
- [B] Renault 52-byte variant: "Siemens Fenix 52-byte frames sent, e.g. by the ECU mounted on the Renault R21 2.0TXI". The repository ships a real capture (`files/test_Fenix52B_32frames.data`, 1666 bytes); parsing it locally gives 32 frames, every one exactly 52 bytes including the `FF 00` header, first frame beginning `ff 00 01 82 40 80 ...` — [xr25_diag Parsers.hh](https://github.com/jalopezg-git/xr25_diag/blob/master/Parsers.hh), [capture file](https://github.com/jalopezg-git/xr25_diag/blob/master/files/test_Fenix52B_32frames.data)
- [E] Fenix 3B on the F7P engine: "trame standard ... 37 octets plus deux octets d'en-tête (FF 00)", i.e. 39 bytes on the wire, which matches the 39 bytes the requester measured on a Clio Williams — [forum-auto.caradisiac.com, Fenix 3B repair thread](https://forum-auto.caradisiac.com/topic/214807-r%C3%A9paration-dun-calculateur-fenix-3b-r19-clio-16s-et-william/page/5/)
- [E] Alpine GTA ECUs: "Certains calculateurs RENIX et FENIX (D501 et D502) émettent la trame très lentement (trames de 170 caractères pour D502)" — [FenixViewer page](http://pquillon.chez-alice.fr/Fenix/fenixviewer.htm)

Which families are reported as using this stream
- [E] "Les calculateurs RENIX, BENDIX, SIEMENS envoient la trame de données en mode 'free running'"; ECUs of types "Renix, Fenix, Fenix 1B, Fenix 3A et Fenix 3B" not in the author's list are stated to be compatible in principle — [FenixViewer page](http://pquillon.chez-alice.fr/Fenix/fenixviewer.htm)
- [C] Fenix eXplorer "sait traiter beaucoup de type de calculateurs, du Fenix 1 au Fenix 3": Fenix 1 (R21, R21 Turbo, R25), Fenix 3 (Clio 16S, Clio Williams, Safrane, Alpines) — [FenixEcu diagnostic page](https://www.fenixecu.com/diagnostique-de-linjection-multipoint-bendix-renix-siemens-fenix/)
- [C] ECU type by car as verified by FenixEcu: R21 2.0 Turbo = Fenix 1B; R25 V6 (Z7W700, 1986-88) = Fenix 3A; R19 16S and Clio 16S F7P720 = Fenix 3A; R19 16S F7P704 = Fenix 3B — [FenixEcu identification table](https://www.fenixecu.com/identification-des-calculateur-fenix/)
- [C] WiFENIX (62500 baud, read only, 12-pin socket, "SIEMENS, FENIX or RENIX control unit (1/3/3B)", model years about 1985 to 1999) lists 26 cars: Alpine A610 V6 Turbo (Z7X), GTA V6 Turbo (Z7U); Clio 16V (F7P), Clio RSi 1.8 (F3P), Clio Williams (F7R); Espace II 2.2i (J7T); Laguna 2.0 (F3R) 1994-98; Master 2.2i (J7T); R5 GTE 1.7 (F3N) and R5 GTX 1.7 Monopoint; R19 1.7i, 1.7 Monopoint, 1.8 Monopoint (F3P), 1.8i (F3P), 16V; R21 2.0i (J7R), 2.2i (J7T), Turbo; R25 V6 Turbo (Z7U); Safrane 2.0i (J7R), V6 3.0 (Z7X), V6 Biturbo; Skoda Favorit 135 GLi 1.3 — [WiFENIX product page](https://french-youngtimer-parts.de/en/products/wifenix-diagnosegerat), [WiFENIX info page](https://french-youngtimer-parts.de/en-eu/pages/wifenix)
- [C] Socket wiring for these cars: "2 => Masse", "6 => +12", "9 => Données Diagnostique" — [forum.fenixecu.com t=339](https://forum.fenixecu.com/viewtopic.php?t=339)
- [B] xr25_diag wiring: J1 (data) to pin 9 and J2 (ground) to pin 2 of the Renault 12-pin connector — [xr25_diag doc/hardware.tex](https://github.com/jalopezg-git/xr25_diag/blob/master/doc/hardware.tex)

Related ECUs that do NOT expose this stream to a Renault-style socket
- [C] Citroën XM V6 with Fenix 3B is read with PSA tools ("4097 T decoder" or station "26 A") on the green self-diagnosis socket; "the ECU stores faults and reads them back as codes" — [PRV-concept FAQ](https://www.prv-concept.com/en/faq.html)
- [C] Volvo 440/460/480 (Fenix-equipped 400 series) are read with Volvo's on-board diagnostic unit that blinks three-digit flash codes — [Volvo 480 Club Europe FAQ](http://www.volvo-480-europe.org/volvo480/faq/faqitem.php?article=faq%2F30%2Fflashcodes)

### Inferences
- A single decoder with "resync on `FF 00`, un-escape `FF FF`, accept any length" covers every variant found. Frame length must be a per-ECU table or auto-measured, never a constant: 29 and 31 data bytes (Jeep), more than 30 (Fenix 1), 37 + 2 (Fenix 3B F7P / Clio Williams), 52 (R21 2.0 TXI), 170 (Alpine D502, forum-level only). A firmware buffer of at least 256 bytes is safer than 128.
- The byte layout differs between Fenix 1, Fenix 3 and the 52-byte variant (xr25_diag has three different maps), so "universal" support is a software/definition problem, not a hardware one.
- The WiFENIX list includes single-point ("Monopoint") Renix/Bendix cars (R5 GTX, R19 1.7 and 1.8 Monopoint), which agrees with PinoutGuide's "SPI/MPI" wording: the stream is not limited to multipoint Fenix.

### Gaps
- No source found for the frame format of Renix electronic ignition (AEI) modules; nothing indicates they have a serial diagnostic output at all. Not found, not confirmed either way.
- No source found describing a 62500-baud one-way stream from Renix/Renault automatic gearbox computers or from diesel systems (Lucas EPIC, pre-heating units). The only data point is that PinoutGuide assigns automatic transmission diagnostics to pins 1 and 7 as "K-Line" — [PinoutGuide](https://pinoutguide.com/CarElectronics/renault_old_12pin_pinout.shtml). Their protocol and speed were not found in this research.
- "Fenix 4" was not mentioned by any source found. The 52-byte R21 2.0 TXI ECU is not named by type in xr25_diag.
- Exact frame lengths for Fenix 1 / 1B / 3A are not stated anywhere found (only "more than N bytes" guards in xr25_diag).
- The Fenix 3B length (37 + 2) and the D502 length (170) come from pages that could not be opened.

---

## 2. Electrical details: output type, pull-up value and voltage, polarity, levels, series resistance

### Takeaway
All sources that describe the output call it an open collector to ground with the pull-up supplied by the tester, and working readers exist with pull-ups to 3.3 V, 5 V and 12 V, so the pull-up voltage is not critical. The line is an inverted UART (it rests low while the ECU is powered and transmitting, and goes high for start bits), one Jeep source measured a low level of about 1.1 V instead of 0 V, and on some cars the same wire also drives a 12 V dashboard lamp.

### Cited Findings

Output type
- [D] Pin 9: "unidirectional TX-only line at 62500 bps with open collector" — [PinoutGuide](https://pinoutguide.com/CarElectronics/renault_old_12pin_pinout.shtml)
- [C] Jeep: "open collector output circuit to vehicle ground, so the Receiver pulls the line high and the ECU will pull the line low to transmit"; "this gives us an inverted signal that will need to be flipped to be read with standard UART" — [NickInTimeDesign 4.0L](https://nickintimedesign.com/renix-4l-ecu-datastream/)
- [B] Jeep: "fairly standard interface (open-collector to ground) which isn't dependent on the voltage of the connected electronics" — [RenixPi README](https://github.com/RenixPi/RenixPi)
- [C] Jeep: with only a pull-up resistor "the (inverted) UART signal can be seen", and with a transistor plus another pull-up it can be decoded — [RenixPi log "Connecting to the Renix ECU"](https://hackaday.io/project/178431-renixpi/log/190928-connecting-to-the-renix-ecu)

Pull-up values and voltages actually used by working readers
- [B] Jeep, RenixPi schematic (read from the image): D2-1 pulled up with 1 kΩ to VDD, 1 kΩ in series to the base of an NPN transistor, 1 kΩ collector pull-up to VDD, 1 kΩ in series to the UART input. VDD is the 3.3 V rail of the Raspberry Pi ("its input pins are limited to 3.3V so the UART connection needs this lower Vdd pull-up voltage") — [RenixPi schematic](https://github.com/RenixPi/RenixPi/blob/main/docs/schematic.png), [README](https://github.com/RenixPi/RenixPi)
- [B] Jeep, Renduinix: "Arduino 5V pin -> 3.3k resistor -> NPN Base <- Pin D2-1 TX" and "Arduino 5V pin -> 1k resistor -> NPN Collector <- Arduino RX"; emitter to D2-7 ground. So a 3.3 kΩ pull-up to 5 V, with the line tied directly to the transistor base (2N3904) — [Renduinix README](https://github.com/NickInTimeFilms/Renduinix)
- [B] Jeep, RECU (ESP32): bill of materials is one 2N3904, resistors of 150 Ω, 1 kΩ, 2.2 kΩ, 3.3 kΩ and 4.7 kΩ, a 1N5817 diode and a 6.5 V DC/DC converter; "modified version of a design by John Eberle of TractorEnvy.com". The schematic is only in a DipTrace file and board photos, so which resistor is the pull-up is not stated in text — [chem64/RECU](https://github.com/chem64/RECU)
- [B] Renault, xr25_diag: a BC557 PNP with emitter on VCC of the FT232RL adapter, a 390 Ω resistor from base to emitter, base through 390 Ω and a 1N4148 to the data pin (J1 = pin 9), collector through an LED to the RXD node, and 1.8 kΩ from RXD to ground. There is no separate 12 V pull-up: the line is pulled toward the adapter's VCC through about 780 Ω and a diode. The author reports it for R19 and R21 — [xr25_diag doc/hardware.tex](https://github.com/jalopezg-git/xr25_diag/blob/master/doc/hardware.tex)
- [C] Renault: pin 6 gives "un +12v que l'on peut utiliser pour alimenter l'interface de mise en forme" — [forum.fenixecu.com t=339](https://forum.fenixecu.com/viewtopic.php?t=339)

Low level and maximum level
- [C] Jeep 2.5L: a logic low sits near 1.1 V rather than 0 V, attributed by the author to a protection circuit; reading it needs "a buffer with high low-level tolerance" or a voltage divider — [NickInTimeDesign 2.5L](https://nickintimedesign.com/renix-2-5l-ecu-datastream/)
- [C] Jeep 2.5L manual gearbox: the line is pulled to battery voltage when the shift light is active — [NickInTimeDesign 2.5L](https://nickintimedesign.com/renix-2-5l-ecu-datastream/)

The same wire as dashboard lamp driver on some Renault / Alpine cars
- [C] "Dans certains calculos, il y a un shunt dans le couvercle qui ponte le 9 sur le 8 : voyant defaut injection au tableau. (ce shunt n'existe pas sur une A610 par exemple)" — [forum.fenixecu.com t=339](https://forum.fenixecu.com/viewtopic.php?t=339)
- [E] "A l'intérieur de ce cache se trouve un shunt entre les borne 8 (témoin injection) et 9 (calculateur broche 18)"; "Le voyant ne s'allume plus si on retire le cache de la prise" — [forum.alpinerenault.com t=18406](https://forum.alpinerenault.com/viewtopic.php?t=18406)
- [D] Pin 8: "L-Line or MIL (on some older models)", engine diagnostic Siemens/Bendix/Renix SPI/MPI — [PinoutGuide](https://pinoutguide.com/CarElectronics/renault_old_12pin_pinout.shtml)

Resistor inside the ECU
- [E] On some ECUs the transmit resistor is missing: "certains calculateurs S101100106 ne comportent pas la résistance d'émission (TX)"; for the S10080x10x case, "Seule une intervention sur le calculateur pour la rajouter peut résoudre ce problème, la valeur est de 4,7 KOhms" — [FenixViewer page](http://pquillon.chez-alice.fr/Fenix/fenixviewer.htm)

### Inferences
- Polarity: three independent working readers use ONE inverting transistor stage between the line and a normal UART (RenixPi and Renduinix NPN; xr25_diag PNP that drives RXD high when the ECU pulls the line low), and the requester's own NPN adapter works the same way on a Fenix 3B. A normal UART rests high, so the line itself rests LOW (ECU transistor conducting) between bytes and rises to the pull-up voltage for start bits and 0-bits. Consequence: while the ECU is on, pull-up current flows most of the time; with the ignition off the line floats to the pull-up voltage, which a UART sees as a permanent break.
- Pull-up voltage: readers work with 3.3 V (RenixPi), 5 V (Renduinix, xr25_diag) and 12 V (the requester's board; the lamp-shunt cars). No source describes a variant that needs a specific pull-up voltage or whose line idles at 5 V by itself. A 12 V pull-up of 1 kΩ to 4.7 kΩ is inside the range of all published circuits.
- Sink capability: on cars with the 8-9 shunt the ECU output switches an instrument-panel bulb directly, so at least those ECUs sink far more than any pull-up would ask. This is an inference from the shunt description; no source gives a current rating.
- Risk for a universal board, low-level tolerance: if a variant has a low level near 1.1 V (reported on the Jeep 2.5L), an input stage whose threshold is one base-emitter drop (about 0.6 V) through a series resistor will never see a low. With the values of the requester's current v2 board (R4 4.7 kΩ pull-up to battery, R1 10 kΩ series, R2 100 kΩ base-to-ground, BC547, R3 4.7 kΩ collector load to 3.3 V, from `hardware/pcb/circuito.py` in the project) a 1.1 V line still leaves roughly 40 µA of base current, against about 7 µA needed to hold the collector low, so the transistor would stay on and no data would be seen. A comparator or a divider that puts the threshold at roughly 3 to 6 V (with a 12 V pull-up) would cover both the "near 0 V" and the "about 1.1 V" cases. This is my calculation, not a sourced statement, and the 1.1 V figure is from one Jeep source only.
- Renduinix ties the line straight to an NPN base and RenixPi uses only 1 kΩ in series; both could not work with a 1.1 V low. So either the low level differs between Jeep 4.0L and 2.5L ECUs or it depends on pull-up current. Sources do not resolve this.
- The input must survive battery voltage applied directly to the line (Jeep shift-light case, lamp-shunt case), not just through the board's own pull-up.

### Gaps
- No oscilloscope measurement of the Renault Fenix 1/3/3B line (exact low level, rise time with a given pull-up) was found in any source that could be opened.
- No source states the pull-up value or voltage inside the XR25 tester itself.
- The position of the "4.7 kΩ TX resistor" inside the Renix S10080x / S101100106 ECUs is unknown (base resistor of the output transistor, or in series with the output). If it were in series with the output, the low level with a 4.7 kΩ pull-up would sit near half the pull-up voltage; this cannot be confirmed or excluded from what was found.
- No ECU-internal schematic of the diagnostic output stage (transistor type, protection diode, series resistance) was found for any family.

---

## 3. Is the stream always transmitted, or must a pin be grounded / pulled / pulsed to start it?

### Takeaway
On the Fenix 1/3/3B family and on automatic-gearbox Jeeps the stream is "free running" with ignition on and nothing has to be sent or grounded. Three exceptions were found: some early Renix ECUs (S10080x10x) reportedly stay silent unless a fault is present, manual-gearbox Jeep 2.5L needs D2-3 pulled low, and Fenix 5 needs a tester wake-up on K and L lines.

### Cited Findings
- [E] "Les calculateurs RENIX, BENDIX, SIEMENS envoient la trame de données en mode 'free running'" — [FenixViewer page](http://pquillon.chez-alice.fr/Fenix/fenixviewer.htm)
- [C] "Without ignition, the control units send no data"; the WiFENIX is described as read only with no write function — [WiFENIX info page](https://french-youngtimer-parts.de/en-eu/pages/wifenix)
- [B] xr25_diag has no transmit path at all: the hardware is a receiver only ("XR25 receiver schematic") and the program only reads the port — [xr25_diag doc/hardware.tex](https://github.com/jalopezg-git/xr25_diag/blob/master/doc/hardware.tex), [XR25streamreader.cc](https://github.com/jalopezg-git/xr25_diag/blob/master/XR25streamreader.cc)
- [E] Early Renix exception: "Les calculateurs d'injection S10080x10x RENIX ne communiquent que si une panne est détectée" (cars named in the excerpt: Alpine D501, R25, R21); result "une non émission de la trame diagnostique, donc FenixViewer ou la valise XR25, ou la CLIP se connectent mais n'affichent rien"; cure stated as adding a 4.7 kΩ resistor inside the ECU — [FenixViewer page](http://pquillon.chez-alice.fr/Fenix/fenixviewer.htm), [forum.alpinerenault.com t=18406](https://forum.alpinerenault.com/viewtopic.php?t=18406)
- [C] Jeep 2.5L: the 1990 factory manual gives, for automatic gearbox, D2 pin 1 = TX data and pin 3 = park/neutral switch; for manual gearbox, pin 1 = upshift light and pin 3 = TX data. The author's own test: on manual gearbox "the line must be pulled low through Pin 3 to complete the signal"; on automatic only pin 1 is needed — [NickInTimeDesign 2.5L](https://nickintimedesign.com/renix-2-5l-ecu-datastream/)
- [A] Fenix 5 (55-pin Siemens, Mégane F7R 710): pin 38 is "Ligne diagnostic L unidirectionnelle utilisée seulement pour l'entrée en mode diagnostic (recherche du calculateur)" and pin 11 is the bidirectional K line used for "l'entrée en mode diagnostic (recherche du calculateur), l'émission de la trame diagnostic provenant du calculateur" — [Renault workshop manual, Mégane 16S, chapter 17 (PDF)](https://www.technirevue.com/revue_technique/revue-technique-renault-megane-16s.pdf)
- [E] Alpine A610 / V6 Turbo documentation is reported to label socket pin 10 "sélection diagnostic" (with 2 = ground, 6 = +12 V, 8 = injection lamp, 9 = injection information from the ECU); forum members only guess at its purpose (addressing units other than the injection ECU) and one notes nothing is connected to pin 10 on the page he checked — [forum.alpinerenault.com t=40608](https://forum.alpinerenault.com/viewtopic.php?t=40608)

### Inferences
- For the lamp-shunt cars the "only transmits when a fault is detected" behaviour makes sense: if the cover bridges pin 9 to the lamp on pin 8 and the line rests low while transmitting, a continuously transmitting ECU would keep the lamp glowing, so an ECU designed for that wiring would hold the line high (lamp off) until it has a fault to report. This is my reading of the two forum statements together; no source says it explicitly.
- A receive-only board cannot wake a Fenix 5: that family needs a transmit driver on K (and L). See question 5.
- Nothing found suggests any Renault Fenix 1/3/3B needs a "diagnostic request" pin grounded. The only documented "ground a pin" case is the manual-gearbox Jeep 2.5L, which is outside the Renault 12-pin socket.

### Gaps
- Whether the silent S10080x10x ECUs can be made to transmit from outside (for example with a particular pull-up value on pin 9 or by the tester acting on pin 8) is not documented; the only cure quoted is an internal resistor.
- The real function of socket pin 10 on Alpine / V6 Turbo cars ("sélection diagnostic") is unresolved.
- "D501 et D502 émettent la trame très lentement": the excerpt does not say whether this means a lower frame repetition rate or a different bit rate.

---

## 4. Variants at other speeds or with other framing (9-bit, parity, inverted)?

### Takeaway
No source found documents any speed other than 62500 baud or any framing other than 8 data bits for the one-way stream; the only inversion is the electrical one (open-collector line = inverted UART). The 10400 baud figure that appears in forums belongs to K-line ECUs with a different protocol.

### Cited Findings
- [C][B] 62500 baud on Jeep 4.0L, Jeep 2.5L and Renault Fenix (see question 1) — [NickInTimeDesign 4.0L](https://nickintimedesign.com/renix-4l-ecu-datastream/), [RenixPi](https://github.com/RenixPi/RenixPi), [WiFENIX](https://french-youngtimer-parts.de/en/products/wifenix-diagnosegerat), [forum.fenixecu.com t=339](https://forum.fenixecu.com/viewtopic.php?t=339)
- [B] 8N1 with a hardware inverter and no software inversion — [chem64/RECU](https://github.com/chem64/RECU/blob/master/Code/RecuBRD.ino)
- [B] Renduinix defaults to 62500 but has a menu to set a custom baud rate ("added custom Baud and PROG# Option"); the source does not say that any ECU needs a different value — [Renduinix](https://github.com/NickInTimeFilms/Renduinix)
- [C] Jeep 4.0L: each byte is sampled just before it is sent and bytes are sent individually, so the spacing between bytes varies with engine speed — [NickInTimeDesign 4.0L](https://nickintimedesign.com/renix-4l-ecu-datastream/)
- [E] "Default renault old 12pin ecus work at 62500bps baudrate some work at 10400bps"; "Instead of the 62500 baud 10400 baud is used with a specific protocol for some functions"; Mégane 1 uses KWP2000 — [Digital Kaos XR25PC thread](https://www.digital-kaos.co.uk/forums/showthread.php/165344-Renault-XR25PC-XR25-based-interface-and-software)
- [E] A French installation note for the XR25PC software with a KKL cable gives a 62500 bd port setting — [Scribd, "Installation du câble KKL pour XR25PC"](https://www.scribd.com/document/621132775/installation-XR25PC)

### Inferences
- Because byte spacing varies with engine speed (Jeep) and an idle gap cannot be relied on, frame detection has to be by the `FF 00` marker, not by timing.
- 62500 baud is 1 MHz / 16, an exact divisor for the ESP32 UART, so no hardware change is needed for this speed. If a slower variant existed (the D501/D502 remark), it would still be a software setting on the same receive circuit.

### Gaps
- No source found for 1953, 7812, 31250 or 125000 baud, 9-bit or parity framing on any Renix/Fenix ECU. This is absence of evidence, not proof that none exists.
- The meaning of "très lentement" for Alpine D501/D502 is unverified (page not reachable).

---

## 5. Fenix 5 (and Siemens Sirius): stream on pin 9, K-line only, or both?

### Takeaway
Fenix 5 is not a one-way pin-9 ECU: the Renault workshop manual defines a bidirectional K line and a wake-up-only L line on the ECU, with a separate lamp output, and the 12-pin socket pin-out assigns Fenix 5 to pins 10 (L) and 11 (K). The speed and format of the Fenix 5 "trame diagnostic" on the K line were not found.

### Cited Findings
- [A] Mégane F7R 710, "Siemens 55 voies (Fenix 5)", supplier number S 103 717 102. ECU pin 11: "Ligne diagnostic K bidirectionnelle utilisée pour l'entrée en mode diagnostic (recherche du calculateur), l'émission de la trame diagnostic provenant du calculateur, l'application des modes commande (G..*), de l'effacement mémoire (G0**) et de la fin de diagnostic (G13*)". ECU pin 38: "Ligne diagnostic L unidirectionnelle utilisée seulement pour l'entrée en mode diagnostic (recherche du calculateur)". ECU pin 26: "Commande du témoin défaut injection au tableau de bord" — [Renault workshop manual, Mégane 16S (PDF)](https://www.technirevue.com/revue_technique/revue-technique-renault-megane-16s.pdf)
- [A] Tester dialogue for Fenix 5: "Sélecteur sur S8", "Frapper D13", display "9.INJ" — [same manual](https://www.technirevue.com/revue_technique/revue-technique-renault-megane-16s.pdf); identical procedure for the Espace F3R — [MR 315 Espace, Diagnostic (PDF)](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- [A] On those 16-pin-socket cars the checks are: +12 V on socket pin 16, ground on pin 4, ECU pin 38 to socket pin 15, ECU pin 11 to socket pin 7; and the tester lead is checked as "Prise diagnostic 15 / 7" against "Prise XR25 4 / 8" — [Mégane manual](https://www.technirevue.com/revue_technique/revue-technique-renault-megane-16s.pdf), [MR 315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- [C] Espace III F3R Fenix 5 pin-out agrees: pin 11 K line, pin 38 L line, pin 26 fault lamp — [renaultbook.ru](https://www.renaultbook.ru/en/Etc/Espace-III/power/f3r/sistema-mnogotochechnogo-vpryska-topliva-siemens-fenix-5-obschie)
- [D] 12-pin socket: pin 10 = L-Line and pin 11 = K-Line for "Fenix 5, Magneti Marelli 06R, Motronic M4.4.2" (pin 11 also ABS and airbag); pin 9 is listed only for Siemens/Bendix/Renix SPI/MPI — [PinoutGuide](https://pinoutguide.com/CarElectronics/renault_old_12pin_pinout.shtml)
- [C] Conflicting commercial claim: the 62500-baud read-only WiFENIX lists "Laguna 2.0 (F3R) 1994-1998" and R19 / Clio 1.8 (F3P) as compatible, while describing supported ECUs only as "(1/3/3B)" — [WiFENIX product page](https://french-youngtimer-parts.de/en/products/wifenix-diagnosegerat)
- [B] Siemens Sirius 32 (Clio II) is plain ISO 9141-2 / ISO 14230: 5-baud init, fast init, KWP2000 framing over a KKL cable — [natanaelfejes/kline](https://github.com/natanaelfejes/kline)
- [E] Forum claim that some old 12-pin ECUs use 10400 baud "with a specific protocol" and Mégane 1 uses KWP2000 — [Digital Kaos XR25PC thread](https://www.digital-kaos.co.uk/forums/showthread.php/165344-Renault-XR25PC-XR25-based-interface-and-software)

### Inferences
- A Fenix 5 car needs a bidirectional K-line transceiver plus an L-line driver; the pin-9 receive-only circuit is not enough. In the manual's wording the ECU still "emits a diagnostic frame" after the tester has selected it, so Fenix 5 looks like "XR25-style frame, but on K, and only after a wake-up", not like a request/response KWP ECU. Whether that frame is still `FF 00 ...` at 62500 baud is not stated in the manual; it is a plausible continuity but unverified.
- The WiFENIX Laguna / F3P entries suggest that some F3R / F3P cars of 1992-1998 carry a pin-9 ECU (Fenix 3-type) rather than Fenix 5, or that the vendor list is approximate. The ECU fitted has to be identified per car (label / connector: Fenix 3 family is 35-pin, Fenix 5 is 55-pin per the sources above).
- The "Prise XR25 4 / 8" column suggests the tester's own lead carries L on its pin 4 and K on its pin 8 for these cars, which does not match PinoutGuide's 10 / 11 for the car-side 12-pin socket. The two may simply be different connectors (tester-side versus car-side); this needs the socket researcher's sources to settle.

### Gaps
- Baud rate, wake-up sequence (5-baud address or pulse, on K and L) and byte format of the Fenix 5 dialogue: not found in any source that could be opened.
- Which 12-pin-socket cars (R19, Clio, Laguna, Safrane, by year and engine) have Fenix 5 versus Fenix 3B: no authoritative list found.
- Whether any Fenix 5 also drives pin 9: no source says so; the manual shows only K (11) and L (38) as diagnostic lines.
- No source found for a Fenix 3B variant that uses a K line instead of pin 9 on Renault cars. PinoutGuide's wording for pin 9 ("K-Line or unidirectional TX-only line ... on some old models") leaves room for one but gives no model.

---

## 6. How does the XR25 clear fault memory or run actuator tests? Does it transmit to these ECUs?

### Takeaway
A tester-to-ECU path is documented by Renault only for the K-line generation (Fenix 5): G0** (erase), G13* (end of diagnosis) and the G..* command modes are sent on the bidirectional K line. For the one-way Fenix 1/3/3B/Renix family no documented transmit protocol was found; the sources that address it say faults are cleared by cutting the ECU supply, and the only hint of a tester input (ECU pin 8 / socket pin 8) is an unverified forum remark.

### Cited Findings
- [A] Fenix 5: the K line is used for "l'application des modes commande (G..*), de l'effacement mémoire (G0**) et de la fin de diagnostic (G13*)" — [Mégane manual](https://www.technirevue.com/revue_technique/revue-technique-renault-megane-16s.pdf)
- [A] Fenix 5 commands seen in the same manual: G0** "Effacement des pannes mémorisées en mode diagnostic D13, sélecteur en position S8" (engine stopped, ignition on); G70* shows the ECU part number in three sequences; G60* / G50* teach the ECU manual / automatic gearbox; G10* is a command mode that makes the fuel pump relay click; G01* is "Passage en test état", and G02* is typed ("et tourner la fiche") when a bargraph blinks to go back to the fault side of the fiche — [Mégane manual](https://www.technirevue.com/revue_technique/revue-technique-renault-megane-16s.pdf), [MR 315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- [E] Fenix 3B, one forum member relaying a Renault mechanic: "Donc trame diag broche 18 et la 8 servirait pour effacer les défauts"; "La 18 est donc une sorte de ligne K (6 fois plus rapide) et la 8 une sorte de ligne L" (ECU pin numbers; presented by the poster himself as needing verification; another member says he does not know whether the reset is a fixed level, a ground or a frame) — [forum-auto.caradisiac.com, Fenix 3B thread](http://forum-auto.caradisiac.com/pole-technique/mecanique-electronique/sujet287402-175.htm)
- [E] Opposite statement in the same thread: "Les défauts ne s'effacent pas sur ce calculo (pas de flash), ils restent en ram"; "la seule manière de virer un défaut, c'est de le débrancher le calculo"; and maps cannot be changed through the diagnostic socket on these models — [same thread](http://forum-auto.caradisiac.com/pole-technique/mecanique-electronique/sujet287402-175.htm)
- [C] Safrane Biturbo (XR25 code D03, fiche 25; the selector was reported to me as "58", presumably S8; socket +12 V on pin 6 and ground on pin 2): the page's procedure clears the memory by disconnecting the battery, and it uses no G commands — [PRV-concept, Safrane Bi-Turbo XR25 diagnostics](https://www.prv-concept.com/en/vehicles/safrane-biturbo-xr25-diagnostics.html)
- [C] PRV V6 family (Renix / Fenix 3B): "any interruption of the ECU's supply erases the stored fault list" and resets the adaptive corrections — [PRV-concept FAQ](https://www.prv-concept.com/en/faq.html)
- [C] The commercial reader for this family is read only: it "reads values and the fault memory, but cannot write, program or change anything in the control unit" — [WiFENIX info page](https://french-youngtimer-parts.de/en-eu/pages/wifenix)
- [E] "On ne fait pas de programmation ... par la prise diagnostique, car les calculateurs de l'époque ne le permettent pas" — [FenixViewer page](http://pquillon.chez-alice.fr/Fenix/fenixviewer.htm)
- [D] Socket pin 8 is described as "L-Line or MIL (on some older models)" for Siemens/Bendix/Renix engine systems — [PinoutGuide](https://pinoutguide.com/CarElectronics/renault_old_12pin_pinout.shtml)

### Inferences
- For the one-way family the evidence points to volatile fault storage (RAM kept alive by the permanent supply), so "clear faults" equals removing ECU power; no tester command is needed and none is documented. An "erase" function on a universal board for these ECUs would be an instruction to the user, not a signal.
- The pin-8 idea cannot be dismissed: PinoutGuide independently calls socket pin 8 an "L-Line" for this family (the requester's v2 board already has a jumper option that routes its L-line driver to pin 8, per `hardware/README.md`), and the Fenix 3-era Safrane Biturbo fiche (D03) appears to use the same selector position S8 as the K/L generation (the selector value is uncertain, see above). If the XR25 does act on these ECUs, pin 8 is the only candidate wire. Keeping a protected driver that can reach pin 8 (and being able to read pin 8 as the lamp line) would cost little and keep that door open; this is a design suggestion based on weak evidence, not a documented requirement. Note the conflict of roles: on lamp-shunt cars pin 8 is the dashboard lamp wire, so anything driving it must tolerate a bulb load to 12 V.
- No source describes actuator tests ("mode commande") on Fenix 1/3/3B. The Safrane Biturbo page uses only readings (#01, #11, #17, #20) and no G commands.

### Gaps
- The electrical signal, timing and protocol the XR25 would use on pin 8 for Fenix 3/3B (if any) were not found. The docplayer document "Réinitialisation calculateur FENIX et BOSCH" might cover it but returned HTTP 403.
- No XR25 internal description (cartridge logic, what selector positions S4 and S8 switch electrically) was found.
- Whether Fenix 3B variants with EEPROM learning (fault flags "EEPROM checksum" exist in xr25_diag's map) keep faults across a battery disconnect is not stated in any source read.
- Original XR25 fiches for the R21 / R25 Renix and Fenix 1 systems (which would show whether G0** is listed for them) were not found online.

---

## 7. Existing decoders and the interface hardware each one documents

### Takeaway
Every published interface for this stream is the same idea: a pull-up on the ECU line and one transistor used as an inverter and level shifter into an ordinary UART at 62500 baud; none has a transmit path. Component values differ widely (pull-up 780 Ω to 3.3 kΩ, to 3.3 V or 5 V), which shows the line is tolerant.

### Cited Findings

| Project | Target | Interface circuit as documented | Transmit path | Source |
|---|---|---|---|---|
| xr25_diag (J. López-Gómez, 2016, GPL, unmaintained) [B] | Renault R19, R21 (Fenix 1 untested, Fenix 3, 52-byte R21 2.0 TXI) | FT232RL plus BC557 PNP: emitter to VCC, 390 Ω base-emitter, base via 390 Ω and 1N4148 to pin 9, collector via LED to RXD, 1.8 kΩ RXD to ground; ground on pin 2 | None | [hardware.tex](https://github.com/jalopezg-git/xr25_diag/blob/master/doc/hardware.tex), [README](https://github.com/jalopezg-git/xr25_diag) |
| Renduinix / Renix Engine Monitor (N. Risley; core code by Phil Andrews 2012) [B] | Jeep Renix 1986-1990 | Arduino 5 V: 3.3 kΩ pull-up from 5 V to the node "NPN base + D2-1", 1 kΩ from 5 V to collector = RX, emitter to D2-7 ground; power from D2-4. 62500 baud default | None | [Renduinix](https://github.com/NickInTimeFilms/Renduinix) |
| RenixPi [B] | Jeep Renix (Raspberry Pi) | 1 kΩ pull-up from D2-1 to VDD (3.3 V), 1 kΩ to NPN base, 1 kΩ collector pull-up to VDD, 1 kΩ series to UART; D2-4 = 12 V, D2-7 = ground | None | [schematic](https://github.com/RenixPi/RenixPi/blob/main/docs/schematic.png), [README](https://github.com/RenixPi/RenixPi) |
| RECU (chem64) [B] | Jeep 2.5L manual gearbox, ESP32 + Bluetooth | 2N3904, resistors 150 Ω / 1 kΩ / 2.2 kΩ / 3.3 kΩ / 4.7 kΩ, 1N5817, 6.5 V DC/DC, PPTC fuse; `Serial2.begin(62500, SERIAL_8N1, 18, 21)`; schematic only as DipTrace file | None | [RECU](https://github.com/chem64/RECU) |
| NickInTimeDesign datastream pages [C] | Jeep 4.0L and 2.5L | Describes open collector, inverted logic, low level about 1.1 V on 2.5L, "buffer with high low-level tolerance or a voltage divider" | None | [4.0L](https://nickintimedesign.com/renix-4l-ecu-datastream/), [2.5L](https://nickintimedesign.com/renix-2-5l-ecu-datastream/) |
| Fenix eXplorer / FenixEcu cable (cable designed by "Logi") [C] | Renault Fenix 1 to Fenix 3 | USB cable built around an FTDI FT232; schematic exists only as an image on the forum; uses socket pins 2, 6, 9. Also usable with TunerPro v5 through "une interface spécifique USB/XR25" | None described | [FenixEcu](https://www.fenixecu.com/diagnostique-de-linjection-multipoint-bendix-renix-siemens-fenix/), [forum.fenixecu.com t=339](https://forum.fenixecu.com/viewtopic.php?t=339) |
| FenixViewer (P. Quillon) [E] | Renix, Fenix, Fenix 1B, 3A, 3B incl. Alpine D501/D502 | Proprietary encoded cable ("ne peut fonctionner qu'avec le câble encodé"); no schematic seen | None (real-time reading only) | [FenixViewer page](http://pquillon.chez-alice.fr/Fenix/fenixviewer.htm), [forum.alpinerenault.com t=38526](https://forum.alpinerenault.com/viewtopic.php?t=38526) |
| WiFENIX (French Youngtimer Parts) [C] | Renault 12-pin, "Siemens, Fenix or Renix (1/3/3B)" | Closed product: 62500 baud, 9-16 V supply from the socket, 30 mA, Wi-Fi; expert mode has a "pulse-generator signal source for bench operation" | None ("read only, no write function") | [product](https://french-youngtimer-parts.de/en/products/wifenix-diagnosegerat), [info](https://french-youngtimer-parts.de/en-eu/pages/wifenix) |
| XR25PC [E] | Renault 12-pin via KKL cable | Forum excerpts only: 62500 bps for old ECUs, 10400 bps "specific protocol" for some, KWP2000 for Mégane 1 | K-line based | [Digital Kaos thread](https://www.digital-kaos.co.uk/forums/showthread.php/165344-Renault-XR25PC-XR25-based-interface-and-software) |

- [E] Jeep history (search excerpts of two project logs, not opened): the Renix protocol "was never published"; it was decoded publicly by Phil Andrews (RenixPower forum) in 2012; the RenixPi project used the REM II+ as reference implementation — [RenixPi log](https://hackaday.io/project/178431-renixpi/log/190832-diagnostic-protocols-and-a-thank-you), [RenixPi reference implementation log](https://hackaday.io/project/178431-renixpi/log/190929-reference-implementation)

### Inferences
- No published reader, open or commercial, sends anything to a Renix / Fenix 1-3B ECU. That is consistent with question 6 and is the strongest practical evidence that a receive-only circuit is what the one-way family needs.
- None of the published circuits uses a comparator; all rely on a transistor threshold. The only source that reports trouble with that approach is the Jeep 2.5L low-level note, so a comparator-based input would be more robust than any existing design rather than merely equal to them.
- xr25_diag shows the Renault line works with a pull-up to about 5 V through 780 Ω and a diode; the requester's board proves 4.7 kΩ to 12 V works on a Fenix 3B. Together these bracket a wide working range.

### Gaps
- No Volvo, Peugeot or Citroën project that decodes a Fenix serial stream was found; those makes are read through flash-code tools (see question 1).
- The FenixEcu and FenixViewer cable schematics could not be read (image only / proprietary). No attempt was made to obtain or decode protected files, in line with the constraint for this research.
- RECU's schematic (component placement) was not reconstructed from the DipTrace file.
