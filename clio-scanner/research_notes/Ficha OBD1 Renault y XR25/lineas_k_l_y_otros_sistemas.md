# Bidirectional (K/L line) and other diagnostic interfaces on the Renault 12-pin pre-OBD2 socket (c. 1988-2000)

Reliability tags used on every finding:
**[F]** Renault factory document (MR / NT workshop manual) - **[S]** international standard - **[O]** open-source project with on-car testing - **[P]** aftermarket publisher (Haynes) - **[V]** tool/cable vendor - **[C]** community pinout aggregator - **[Fo]** forum post.
**(snippet)** = the page itself could not be opened from this session (bot wall / 403 / host not allowed); only the search-engine excerpt was seen, so wording and context are unverified.

Hosts that could not be read and may still hold useful detail: digital-kaos.co.uk (XR25PC thread), volvoforums.org.uk (Fenix 5.1 + DDT2000 thread), carhelp.info (XR25PC thread, host not in the session's allowed network domains), scribd.com, forum-super5.fr, pdfcoffee.com, testerpresent.com.au, renaultforums.co.uk.

---

## 1. Engine management with K-line on the 12-pin socket: which ECUs, which pins, which protocol, which baud rates

### Takeaway
Factory documents confirm two different engine-diagnostic worlds on the same socket: the "ISO" pair (pin 11 = K bidirectional, pin 10 = L unidirectional, used only to enter diagnostic mode) for Siemens 55-way (Fenix 5 generation), Sagem/Lucas diesel units and later 35/55-way petrol ECUs, and the older one-way stream on pin 9 (Renix / Fenix 1-3). The exact on-wire protocol of the 12-pin-era ISO ECUs (address, key bytes, 10400 vs 62500 baud) is NOT documented in anything I could open; the only hard protocol data is for the same ECU families in 1997-1999 16-pin cars (5-baud address, 10400 baud, "ISO8" or KWP2000 framing).

### Cited Findings

**Socket pin assignment (all sources)**
- Pin 2 = ground, pin 6 = permanent battery +, pin 11 = K line, pin 10 = L line: a Renault manual tells the mechanic to check "Masse en voie 2, +AVC en voie 6" and continuity "entre voie A1 du calculateur et voie 11 de la prise diagnostic / entre voie C2 et voie 10", where the ECU pinout labels A1 "ENTREE / SORTIE DIAGNOSTIC : LIGNE K" and C2 "ENTREE DIAGNOSTIC : LIGNE L" (Sagem TPP/EGR diesel unit, XR25 code D34, selector S8) **[F]** - [MR-315 Espace Diagnostic, Oct 1996](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- Full 12-pin legend as given by a Renault club page (reads like a transcription of the factory wiring-diagram legend, no model/year stated): 1 = automatic gearbox fault diagnosis "A"; 2 = ground; 3 = keying pin; 4, 5 = not used; 6 = +12 V before ignition; 7 = automatic gearbox fault diagnosis "M" + fault warning lamp "A"; 8 = connection to the lamp signalling an electronic-system fault; 9 = injection fault diagnosis; 10 = L ISO diagnostic line; 11 = K ISO diagnostic line; 12 = not used **[C]** - [renault-club.by XR25 connector](https://renault-club.by/!/x25.php)
- Aggregator pinout "for all Renault models prior 1998": 1 = K-Line automatic transmission (AD4); 2 = GND; 6 = +12 V; 7 = K-Line automatic transmission "(M)"; 8 = "L-Line or MIL" for Siemens/Bendix/Renix SPI/MPI (some old models); 9 = "K-Line or unidirectional (only TX) line at 62500 bps with open collector (some old models)" for Siemens/Bendix/Renix SPI/MPI; 10 = L-Line for Fenix 5, Magneti Marelli 06R, Motronic M4.4.2; 11 = K-Line for Fenix 5, Magneti Marelli 06R, Motronic M4.4.2, ABS, airbag. Pins 3, 4, 5, 12 not listed. Based on one user confirmation **[C]** - [pinouts.ru](https://pinouts.ru/CarElectronics/renault_old_12pin.shtml), [pinoutguide.com](https://pinoutguide.com/CarElectronics/renault_old_12pin_pinout.shtml)
- A reseller copy of the same table moves the "K-Line or MIL, older Siemens/Bendix/Renix" entry to pin 7 instead of pin 8 (likely a transcription error, but it is a recorded disagreement) **[V]** - [renault-can-clip-interface blog](http://renault-can-clip-interface.blogspot.com/2015/08/renault-12pin-pinouts.html)
- A tool vendor documents only four pins for the "Renault 12-pin connector ... used on older vehicles up to 1998": 2 = ground, 6 = battery +, 10 = L-Line, 11 = K-Line **[V]** - [RenCOM user manual (SECONS)](https://tuning-shop.com/media/uploads/en/fileuploads/blocks/7/rencom_manual_en.pdf)

**Siemens 55-way multipoint ECU (Fenix 5 generation) - Laguna B56R V6 Z7X, 1994**
- ECU pin 11 = "Ligne diagnostic K bidirectionnelle utilisee pour l'entree en mode diagnostic (recherche du calculateur), l'emission de la trame diagnostic provenant du calculateur, l'application des modes commande (G..*), de l'effacement memoire (G0**) et de la fin de diagnostic (G13*)" **[F]** - [NT 2102A Laguna B56R, Renault 1994](http://norauto31.free.fr/boite%20auto/2102A.pdf)
- ECU pin 38 = "Ligne diagnostic L unidirectionnelle utilisee seulement pour l'entree en mode diagnostic (recherche du calculateur)" **[F]** - [NT 2102A](http://norauto31.free.fr/boite%20auto/2102A.pdf)
- Same document: ECU is "SIEMENS 55 voies"; diagnosis with XR25 cassette no. 13, fiche no. 27; Renault part reference read with "D13 puis G70*" **[F]** - [NT 2102A](http://norauto31.free.fr/boite%20auto/2102A.pdf)
- The same ECU pin numbers (11 = K, 38 = L) are used on later 55-way petrol ECUs wired to a 16-pin socket (pin 7 = K, pin 15 = L): Espace III F3R (Oct 1996) and Clio II D7F 720 55-way (Dec 1997), both XR25 selector S8, code D13 **[F]** - [MR-315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf), [Clio II diagnostic manual 77 11 194 772, Dec 1997](http://www.abcelectronique.fr/forum/attachment.php?attachmentid=27012)
- A Volvo S40/V40 owner reports reading a Fenix 5.1 ECU with DDT2000 only with an interface that supports "baud rates like: 5, 10400, 62500" (ECU selected manually under Megane/Scenic); a CH340 KKL cable did not work, attributed to baud rate **[Fo] (snippet)** - [volvoforums.org.uk](https://www.volvoforums.org.uk/showthread.php?p=1810336)
- "Old renault 12pin ECUs work at 62500bps baudrate, some work at 10400bps"; "Megane 1 uses KWP2000"; extra functions need "a 12pin to 16 pin K-L adapter cable with K-line = pin 11" **[Fo] (snippet)** - [digital-kaos XR25PC thread](https://www.digital-kaos.co.uk/forums/showthread.php/165344-Renault-XR25PC-XR25-based-interface-and-software)

**35-way petrol ECU (Clio II D7F 720 35-way, Dec 1997; 16-pin car, same ECU generation as late 12-pin Twingo/Clio)**
- XR25 selector S8, code D13; ECU pin 9 -> socket K (pin 7), ECU pin 10 -> socket L (pin 15) **[F]** - [Clio II diagnostic manual, Dec 1997](http://www.abcelectronique.fr/forum/attachment.php?attachmentid=27012)
- A Twingo D7F workshop manual contains a table "Prise diagnostic 10 11 / 4 8 Prise XR25" (i.e. the Twingo's 12-pin socket pins 10 and 11 are the ones linked to the XR25 for injection) **[F] (snippet)** - [MR D7F on Scribd](https://fr.scribd.com/doc/115114378/MR-D7F)

**Sagem Safir / Safir 2, Siemens Sirius 32 (protocol data from OBD2-era cars with the same ECU families)**
- Sagem Safir 1 / 2: 5-baud address 0x7A, "ISO8" framing (Renault's ISO 9141 framing), key bytes 1C 86 / C2 85, no key-byte handshake; DDT XML lists 10417 baud, the project uses 10400 8N1. Marked "simulator only", not verified on a car **[O]** - [natanaelfejes/kline README](https://github.com/natanaelfejes/kline), [protocol.md](https://github.com/natanaelfejes/kline/blob/main/docs/protocol.md)
- Siemens Sirius 32 (1999 Clio II D7F): 5-baud address 0x7A, reply 55 D0 8F, KWP2000 framing at 10400 baud, tester sends inverted KW2 after W4 = 25 ms and ECU answers inverted address 0x85; fast init was NOT answered. Verified on the car, about 20,000 requests without error **[O]** - [kline protocol.md](https://github.com/natanaelfejes/kline/blob/main/docs/protocol.md)
- ISO8 frame = [N][data...][checksum], N = len(data)+1, 8-bit sum checksum, no addresses in the frame; first request 200 ms after init, inter-byte gap 2 ms, reply timeout about 100 ms; KWP frame = [fmt][target][F1][data][cs] **[O]** - [kline protocol.md](https://github.com/natanaelfejes/kline/blob/main/docs/protocol.md)
- 5-baud address is sent as 8 bits LSB first, no parity, 200 ms per bit, after 300 ms idle; tolerance about 10 ms is enough **[O]** - [kline protocol.md](https://github.com/natanaelfejes/kline/blob/main/docs/protocol.md)
- DDT4All (open-source DDT2000 clone) knows only two K-line protocol families in Renault ECU definitions: "KWP2000" (fast init or 5-baud) and "ISO8". For ISO8 it programs the adapter with ISO 9141-2 mode, 10400 baud ("AT IB10"), slow-init address ("AT IIA addr", "AT SI"), key-byte check disabled ("AT KW0") **[O]** - [ddt4all elm.py](https://github.com/cedricp/ddt4all/blob/master/src/ddt4all/core/elm/elm.py), [ecu_file.py](https://github.com/cedricp/ddt4all/blob/master/src/ddt4all/core/ecu/ecu_file.py)

**Diesel**
- Sagem "TPP EGR" diesel control unit (pre/post-heating, KSB, ALFB advance, EGR; Espace III diesel): XR25 code D34, ISO interface on S8; K = unit pin A1, L = unit pin C2; the manual quotes the 12-pin socket numbering (2, 6, 11, 10); battery must be above 10.5 V **[F]** - [MR-315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- Lucas diesel injection (Clio II F8Q 630, Dec 1997): code D34, S8; unit pin 13 -> K, pin 10 -> L **[F]** - [Clio II diagnostic manual, Dec 1997](http://www.abcelectronique.fr/forum/attachment.php?attachmentid=27012)

**Older one-way engine stream (context only; belongs to the pin-9 research)**
- An open-source XR25 emulator has frame parsers for "Fenix1", "Fenix3" (R19, some R21, probably R25) and a "Fenix 52-byte" frame (R21 2.0 TXI); its receive-only hardware connects only socket pin 9 (data) and pin 2 (ground) **[O]** - [jalopezg-git/xr25_diag](https://github.com/jalopezg-git/xr25_diag), [hardware.pdf](https://github.com/jalopezg-git/xr25_diag/blob/master/doc/hardware.pdf)
- A commercial read-only tool for the 12-pin socket lists its coverage as "SIEMENS, FENIX or RENIX control unit (1/3/3B)", about 1985-1999 (R5, R19, R21, R25, Clio 16V/Williams/RSi, Espace II J7T, Laguna 2.0 F3R 1994-98, Safrane J7R/Z7X, Alpine) - engine ECUs only **[V]** - [WiFENIX info page](https://french-youngtimer-parts.de/en-eu/pages/wifenix)
- Safrane Bi-Turbo injection: XR25 code D03, selector S8, fiche 25, display "6.INJ"; +12 V on pin 6, ground on pin 2 (enthusiast site quoting the workshop manual) **[C]** - [prv-concept.com](https://www.prv-concept.com/en/vehicles/safrane-biturbo-xr25-diagnostics.html)

**Engine systems by make, per Haynes (all diagnosed through the 12-pin "SD connector" with a fault-code reader)**
- Renix SPi/MPi: R5, R9/R11, R19 (C3J, F3N, F7P, F3P 700), R21, R25, Savanna, Trafic, 1984-1997; Bosch SPi: R19 1.4 E7J 700 (1991-96) and R19 1.8 F3P 704-707 (1992-96); Magneti-Marelli SPi: Twingo 1.3 C3G (1994-97). Haynes says Bosch, Bendix, Fenix, Renix, Siemens and Magneti-Marelli parts are used "almost on a mix-and-match basis" **[P]** - [Haynes Automotive Diagnostic Fault Codes, ch. 27](https://2fiftycc.com/cruiser/Haynes%20Automotive%20Diagnostic%20Fault%20Codes.pdf)

**Generic supplier protocols (not shown to be used by Renault)**
- Bosch KW-71: 5-baud address (8N), key bytes 55 00 81, typically 1200 or 9600 baud, addressing via L line; FIAT-9141: 4800 baud, 7O1 slow init, 6 key bytes; Marelli 1AF: 4800 baud; Marelli P8: ECU sends keyword unsolicited at power-on. The page does not mention Renault **[O]** - [colinbourassa diagnostic protocols](https://colinbourassa.github.io/car_stuff/diagnostic_protocols)

### Inferences
- The XR25 "ISO" mode (selector S8 + D code) on pins 10/11 is an ISO 9141-style addressed bus: the tester wakes one ECU with an address sent on K and L, then talks on K. The factory wording for the 1994 Siemens 55-way ECU ("L ... only for entering diagnostic mode (ECU search)") matches ISO 9141's definition of the L line exactly, so the electrical layer is very likely plain ISO 9141 (12 V, open collector, 510 ohm tester pull-up).
- The 1994 factory text says the ECU "emits the diagnostic frame" on K and accepts G-commands on K. That, plus two forum snippets mentioning 62500 baud for 12-pin ECUs and for Fenix 5.1, suggests that at least the early ISO ECUs (Fenix 5) may answer the 5-baud address and then stream an XR25-style frame at 62500 baud rather than use the 10400-baud ISO8/KWP request-response of 1997+ ECUs. This is a hypothesis, not a confirmed fact; the interface must therefore support both 10400 and 62500 baud on pin 11, with 5-baud bit-banged init.
- Because Renault diagnosed every engine ECU with one tester and one cable, Bosch- and Marelli-built Renault ECUs most likely implement Renault's own diagnostic specification (pin-9 stream or K/L ISO), not KW-71 / FIAT-9141 / Marelli-native protocols. No source confirms or refutes this for any specific unit.
- XR25 code numbers are per system type, not per protocol: D03 (older injection) and D13 (later injection) are both used with selector S8.

### Gaps
- No document opened gives the 5-baud address, key bytes, baud rate or frame format for Fenix 5, Magneti Marelli 06R / 8P / monopoint, Bosch Monopoint / Motronic (M4.4.2 etc.) or Lucas/Sagem diesel units on 12-pin cars. The DDT2000 ECU database (which would list address, protocol name and baud per ECU) is not public in the ddt4all repository.
- Which Bosch SPi and Magneti-Marelli SPi cars (R19 E7J/F3P, Twingo C3G, Clio 1.2/1.4) use pin 9 versus pins 10/11 was not found in a factory source.
- Siemens Sirius (pre-Sirius 32), Sagem Safir on 12-pin Twingo/Clio, GM/Delco, Bosch ML4.1/MP3.2/M1.7 on Renault: nothing found; cannot confirm they were ever fitted with a 12-pin socket.
- Whether any Renault ECU strictly requires the address on the L line (and ignores it on K) is not stated anywhere; the factory text only says L is used for entering diagnostic mode.

---

## 2. Other systems: ABS, airbag, automatic gearbox, immobiliser, air conditioning, steering, instrument panel

### Takeaway
From about 1994 every non-engine computer (ABS, airbag, immobiliser/BMT, air conditioning, cruise control, instrument panel) is on the same shared K/L ISO bus as the engine ECU and is reached with XR25 selector S8 plus a D code; they are told apart by address, not by pin. The exception is the automatic gearbox (AD4/AD8 generation), which the factory documents diagnose with selector S4, code D04 - i.e. NOT on the ISO bus - and which community pinouts place on pins 1 and 7 with no protocol or electrical data available.

### Cited Findings

**Shared K/L bus**
- "Les lignes K et L sont partagees entre plusieurs calculateurs, ce qui peut les perturber"; when there is no dialogue the manual tells the mechanic to check that "un calculateur defectueux" is not disturbing "le bus diag K et L" and to disconnect computers one by one **[F]** - [Clio II diagnostic manual, Dec 1997](http://www.abcelectronique.fr/forum/attachment.php?attachmentid=27012)
- Community pinout: pin 11 K-Line also serves ABS and airbag on 12-pin cars **[C]** - [pinouts.ru](https://pinouts.ru/CarElectronics/renault_old_12pin.shtml)

**ABS**
- ABS Bosch (Espace III, Oct 1996): selector S8, code D11 (XR25 display "n 53"); battery above 9 V **[F]** - [MR-315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- ABS Bosch 5.3 (Clio II, Dec 1997): ISO interface S8; computer pin 11 -> socket K, pin 12 -> socket L **[F]** - [Clio II diagnostic manual](http://www.abcelectronique.fr/forum/attachment.php?attachmentid=27012)
- Bosch 5.3 ABS on a 1999 Clio II: 5-baud address 0x01, reply 55 DC 83, ISO8 framing at 10400 baud, no key-byte handshake, keep-alive every 7000 ms, reply timeout 9300 ms; identification and fault memory read on the car **[O]** - [kline protocol.md](https://github.com/natanaelfejes/kline/blob/main/docs/protocol.md)

**Airbag / pretensioners**
- Airbag (Espace III 1996): ISO interface S8, code D49; lines "K" and "L" of the airbag computer go to socket K and L; dialogue requires 10.5 V < battery < 16 V **[F]** - [MR-315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- Airbag on 1999 Clio II: 5-baud address 0x2C, KWP2000 framing, read on the car (nothing written) **[O]** - [kline README](https://github.com/natanaelfejes/kline)

**Immobiliser / body unit**
- Key immobiliser (Espace III 1996): selector S8, code D38 **[F]** - [MR-315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- Immobiliser / "boitier multitemporisation" (Clio II 1997): ISO selector S8, code D56 (fiche 56; D56 then G02* for fiche 57); instruction "Verifier que les lignes K et L ne sont pas perturbees par un autre calculateur" **[F]** - [Clio II diagnostic manual](http://www.abcelectronique.fr/forum/attachment.php?attachmentid=27012)
- Sagem BMT N2 / UCH on 1999 Clio II: 5-baud address 0x26, key bytes D0 8F, KWP2000, verified on the car **[O]** - [kline protocol.md](https://github.com/natanaelfejes/kline/blob/main/docs/protocol.md)

**Air conditioning, cruise control, instrument panel, power steering**
- Air conditioning (Clio II 1997): ISO selector S8, fiche 61, code D17 **[F]** - [Clio II diagnostic manual](http://www.abcelectronique.fr/forum/attachment.php?attachmentid=27012)
- Cruise control (Espace III): S8, code D58; computer pin 14 -> K, pin 8 -> L **[F]** - [MR-315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- Instrument panel (Espace III): code D20; cluster pin C1-8 -> K ("HK"), C1-6 -> L ("HL") **[F]** - [MR-315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- The Clio II manual has a diagnostic chapter "Systeme hydraulique a pilotage electronique" (electro-hydraulic power steering) in the same XR25/S8 format **[F]** - [Clio II diagnostic manual](http://www.abcelectronique.fr/forum/attachment.php?attachmentid=27012)

**Automatic gearbox**
- AD8 (Laguna V6, 1994): "Mettre le selecteur sur la position S4 ... Frapper le code de la transmission 'A' D04 et faire #22"; identification "D04 #94"; a permanently lit "service" lamp signals a fault; full diagnosis is in the separate "M.R. T.A. A diag II" manual **[F]** - [NT 2102A](http://norauto31.free.fr/boite%20auto/2102A.pdf)
- Socket pin 1 = automatic gearbox diagnosis "A"; pin 7 = automatic gearbox diagnosis "M" plus fault warning lamp "A" **[C]** - [renault-club.by](https://renault-club.by/!/x25.php)
- Aggregator wording: pin 1 = "K-Line, automatic transmission diagnostic (AD4)", pin 7 = "K-Line, automatic transmission diagnostic (M)" **[C]** - [pinoutguide.com](https://pinoutguide.com/CarElectronics/renault_old_12pin_pinout.shtml)
- The gearbox computer and the injection ECU exchange park/neutral and torque-reduction information on a dedicated wire (injection ECU pin 7 to gearbox computer pin A1), not on the diagnostic bus **[F]** - [NT 2102A](http://norauto31.free.fr/boite%20auto/2102A.pdf)

### Inferences
- Summary table for the report writer (pin numbers are for the 12-pin socket; 16-pin equivalents are K = 7, L = 15):

| System | Era seen | Socket pins | XR25 | Protocol evidence |
|---|---|---|---|---|
| Injection, Siemens 55-way / later 35- and 55-way | 1994-1997 | 11 (K) + 10 (L) | S8, D13 | 5-baud address; ISO8 or KWP at 10400 in 1997+; 62500 possible on early units (unconfirmed) |
| Diesel Sagem TPP / Lucas | 1996-1997 | 11 + 10 | S8, D34 | not found |
| ABS Bosch (5.3) | 1996-1999 | 11 + 10 | S8, D11 | address 0x01, ISO8, 10400 (1999 car) |
| Airbag | 1996-1999 | 11 + 10 | S8, D49 | address 0x2C, KWP 5-baud (1999 car) |
| Immobiliser / BMT | 1996-1999 | 11 + 10 | S8, D38 or D56 | address 0x26, KWP 5-baud (1999 car) |
| Air conditioning | 1997 | 11 + 10 | S8, D17 | not found |
| Cruise control, instrument panel | 1996 | 11 + 10 | S8, D58 / D20 | not found |
| Automatic gearbox AD4 / AD8 | 1994 | 1 and 7 (community only) | S4, D04 | not found; not the ISO bus |
| Injection Renix / Fenix 1-3 | 1985-1996 | 9 (+ 8 lamp) | S8, D03 etc. | one-way stream, 62500 (community) |

- "A" in the legend for pin 1 matches the factory phrase "code de la transmission 'A'" (D04), so pin 1 is very probably the line the XR25 reads in position S4. What "M" on pin 7 means (memory/erase command line, a second gearbox family, or a lamp line) is unknown.
- Because all ISO-bus computers share pins 10/11, one K driver + one L driver + one receiver covers every one of them; selecting the computer is purely a software matter (5-baud address).

### Gaps
- Automatic gearboxes: no source gives the protocol, direction, baud rate or electrical level of pins 1 and 7, for MB1/MB3/MJ3, AD4, AD8, LM0 or early DP0. The factory "M.R. T.A. A diag" manual was not found. It is unknown whether later AD4 units moved to the ISO bus (the code "D14 / S8" often quoted for AD4 was not confirmed by any source).
- ABS Bendix (Addonix/ABR), Bosch 2S/2E, Teves Mk II/IV/20: no pin, protocol or init data found for 12-pin cars. Addresses for ABS and airbag come from one 1999 car only.
- Electronic suspension, variable power steering, trip computer, "boitier interconnexion", pre-1996 immobiliser decoder boxes: nothing found specific to the 12-pin socket.
- 5-baud addresses for air conditioning, cruise control, instrument panel and diesel units were not found.

---

## 3. Blink-code (flash-code) diagnostics

### Takeaway
No source shows any Renault system of this era giving flash codes when a socket pin is grounded; the aftermarket reference is explicit that Renault engine management does not generate flash codes. Pins 7 and 8 are tied to warning-lamp circuits, but as lamp lines, not as a flash-code trigger.

### Cited Findings
- "Renault engine management systems do not generate flash codes"; "Flash codes are not generated in SD systems fitted to Renault vehicles, and an FCR is essential for code retrieval"; the 12-pin SD connector "is for FCR use alone" **[P]** - [Haynes Automotive Diagnostic Fault Codes, ch. 27](https://2fiftycc.com/cruiser/Haynes%20Automotive%20Diagnostic%20Fault%20Codes.pdf)
- Renault software "does not generate fault code numbers"; the reader shows faults as text without a code number **[P]** - [Haynes, ch. 27](https://2fiftycc.com/cruiser/Haynes%20Automotive%20Diagnostic%20Fault%20Codes.pdf)
- Many Renault models have a self-diagnosis warning lamp that lights with ignition on and stays on with the engine running when a fault is present (steady lamp, no code) **[P]** - [Haynes, ch. 27](https://2fiftycc.com/cruiser/Haynes%20Automotive%20Diagnostic%20Fault%20Codes.pdf)
- Socket pin 8 = "connection to the lamp signalling an electronic-system fault"; pin 7 also carries the gearbox fault warning lamp "A" **[C]** - [renault-club.by](https://renault-club.by/!/x25.php)
- AD8 gearbox: fault is signalled by the "service" lamp staying on permanently; the manual then sends the mechanic to XR25 diagnosis **[F]** - [NT 2102A](http://norauto31.free.fr/boite%20auto/2102A.pdf)

### Inferences
- The tester never has to hold a line low for seconds to obtain blink codes. The only long low periods the driver must produce are the 5-baud address bits (200 ms per bit; e.g. address 0x01 gives about 1.4 s of continuous low, and no address can exceed 1.8 s) and possibly a deliberate lamp test on pin 8.
- Pins 7 and 8 are probably wired in parallel with a dashboard bulb driven by the computer. Pulling such a pin low would light the lamp and force the driver to sink bulb current (see section 4).

### Gaps
- Not checked system by system for ABS (e.g. Teves/Bendix lamp codes), air conditioning or alarm units; absence of evidence here is from one aftermarket book covering engine management only.
- What the XR25 actually does with pin 8 (read lamp state, drive it, or use it as a wake-up line on old Renix systems - the aggregator calls it "L-Line or MIL") was not found in a primary source.

---

## 4. Electrical specifics and consolidated hardware requirements

### Takeaway
For the ISO pair (pins 10 and 11) the planned circuit - 510 ohm pull-up to battery, open-collector low, 12 V levels - is exactly what ISO 9141 prescribes for a tester and is sufficient. For pins 1, 7, 8 and 9 it is unverified and possibly wrong: these are older, non-ISO lines, one forum source says the pin-9 output can sink under 1 mA and must not have voltage applied, hobby interfaces use a 5 V-referenced receiver there, and pins 7/8 are lamp circuits. Fixed 510 ohm pull-ups to battery on those four pins are the main risk in the plan.

### Cited Findings

**ISO 9141 requirements (apply to pins 10/11)**
- Tester: "each line [K and L] shall be internally pulled up to Vs via a nominal 510 ohm resistor"; at logic 1 the tester is a source above 90 % Vs with 510 ohm +/- 5 %; at logic 0 the tester must present less than 10 % of Vs; receiving-state resistance of the tester K line 510 ohm +/- 5 % **[S]** - [ISO 9141-2:1994, clause 8.3](https://law.resource.org/pub/us/cfr/ibr/inc/iso/iso.9142-2.1994.pdf)
- Logic levels: 0 = below 20 % Vs for a transmitter / 30 % Vs for a receiver; 1 = above 80 % Vs for a transmitter / 70 % Vs for a receiver; between 30 % and 70 % is undefined **[S]** - [ISO 9141-2:1994, clause 5](https://law.resource.org/pub/us/cfr/ibr/inc/iso/iso.9142-2.1994.pdf)
- ECU side: K line looks like at least 50 kohm to ground when idle (internal pull-up, if any, at least 100 kohm); at logic 0 the ECU sinks through at most 110 ohm; L line input resistance at least 50 kohm; ECU K/L pins must withstand 20 V permanently, 24 V for 30 min, 30 V for 1 min **[S]** - [ISO 9141-2:1994, clause 9.2](https://law.resource.org/pub/us/cfr/ibr/inc/iso/iso.9142-2.1994.pdf)
- "Line L is a unidirectional line and is only used during initialization to convey address information from the diagnostic tester to vehicle ECUs, simultaneously with the K line. At all other times it should idle in the logic 1 state"; address at 5 bit/s +/- 0.5 % **[S]** - [ISO 9141-2:1994, clauses 4 and 8](https://law.resource.org/pub/us/cfr/ibr/inc/iso/iso.9142-2.1994.pdf)
- Renault's own wording for the 1994 Siemens 55-way ECU matches: K bidirectional, L unidirectional and only for entering diagnostic mode **[F]** - [NT 2102A](http://norauto31.free.fr/boite%20auto/2102A.pdf)
- K-line family in general: 0 V / 12 V levels, half duplex; by contrast some non-Renault systems (Lucas 14CUX, Rover MEMS) use separate 5 V TTL Rx/Tx lines **[O]** - [colinbourassa diagnostic protocols](https://colinbourassa.github.io/car_stuff/diagnostic_protocols)
- A KKL-type interface echoes every transmitted byte on its receiver (half-duplex single wire); software must discard the echo **[O]** - [kline protocol.md](https://github.com/natanaelfejes/kline/blob/main/docs/protocol.md)

**Supply and operating voltage**
- Socket pin 6 is permanent battery ("+AVC", "+12 V before ignition switch"), pin 2 ground **[F]** - [MR-315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf); **[C]** - [renault-club.by](https://renault-club.by/!/x25.php)
- Renault requires battery above 10.5 V (diesel unit), above 9 V (ABS), and 10.5-16 V (airbag) for XR25 dialogue **[F]** - [MR-315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)

**Non-ISO pins**
- Pin 9: "It uses an open collector output with a limited sinking current (-0,8 mA max). Do not put voltage on the pin 9 of the diag connector. You can apply 12 V on it with a voltage division resistive network that limits it to 5 Volt and max 12V/15kohm" **[Fo] (snippet)** - [digital-kaos XR25PC thread](https://www.digital-kaos.co.uk/forums/showthread.php/165344-Renault-XR25PC-XR25-based-interface-and-software)
- Pin 9 described as a unidirectional, transmit-only, open-collector line at 62500 bps **[C]** - [pinouts.ru](https://pinouts.ru/CarElectronics/renault_old_12pin.shtml)
- Open-source receiver for pin 9: BC557 PNP transistor, two 390 ohm resistors, 1N4148 diode and a 1.8 kohm resistor between the FT232's VCC (USB 5 V) and ground, output to the FT232 RXD pin; only pins 9 and 2 are connected, nothing is taken from battery **[O]** - [xr25_diag hardware.pdf](https://github.com/jalopezg-git/xr25_diag/blob/master/doc/hardware.pdf)
- Pin 8 is the fault-lamp connection; pin 7 carries a gearbox fault-lamp function **[C]** - [renault-club.by](https://renault-club.by/!/x25.php)
- XR25 cable mapping given by Renault for 16-pin cars: socket L (15) -> XR25 plug pin 4; socket K (7) -> XR25 plug pin 8 (injection section); the instrument-panel section of the same manual prints 7 -> XR25 pin 6 instead **[F]** - [MR-315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)

### Inferences

**Assessment of the planned circuit**
- Pins 10 and 11 (and therefore every S8/ISO computer): sufficient. Notes: (a) the driver's low level of about 1 V is at or slightly above the tester limit of 10 % Vs when the battery is 9-10.5 V, but ECU receivers must accept anything below 30 % Vs, so it will work in practice; a MOSFET or plain NPN stage would meet the letter of the standard. (b) A fixed 7 V receive threshold sits inside the 30-70 % window from about 10 V to 23 V battery, so it is acceptable; a threshold derived from battery voltage (about half) would be more robust during cranking or with a weak battery. (c) With a 510 ohm pull-up and an ECU sink of up to 110 ohm, an ECU "low" can be as high as about 18 % of Vs (2.5 V at 14 V), well below 7 V.
- L line: must be driven with the same 5-baud pattern at the same time as K. The board needs two transmit drivers that can be driven together (or one GPIO fanned out to both), not a single UART that is moved from pin to pin. After init L just idles high through its pull-up.
- Pin 9: the planned 510 ohm to battery is NOT supported by any source and is contradicted by one. 12 V through 510 ohm asks the ECU output to sink about 24-28 mA; the forum claim is a 0.8 mA limit and "do not put voltage on pin 9"; the open-source receiver works from 5 V. Even if the 0.8 mA figure is pessimistic, a fixed strong pull-up to battery here is a risk to the ECU output stage and, at minimum, may prevent the line from reaching a valid low. A weak pull-up (order of 10-15 kohm, preferably to 5 V) and a low receive threshold (about 2-2.5 V) are what the available evidence supports.
- Pins 1 and 7 (gearbox, selector S4): same generation and same tester mode family as the old engine stream, so treat them like pin 9 until measured: no strong pull-up, low threshold available.
- Pins 7 and 8 (lamp circuits): a bulb fed from the ignition-switched supply already acts as a pull-up of a few tens of ohms. Consequences: (1) a 510 ohm pull-up adds nothing useful; (2) with ignition off, a pull-up fed from permanent pin 6 would back-feed the ignition-switched rail through the bulb (about 20 mA, a slow battery drain and a possible false "ignition on" level on other modules); (3) transmitting a "low" on that pin lights the lamp and makes the driver sink bulb current (roughly 0.1-0.2 A steady, several times more at cold-filament inrush), which is near the limit of a single darlington channel.
- Nothing found requires 5 V push-pull levels, inverted polarity, a line held low permanently, or a pull-up other than 510 ohm on the ISO pins.

**Consolidated hardware requirements for a jumper-free universal board**
1. Pins 10 and 11: ISO 9141 tester stage as planned - 510 ohm to battery on each, open-collector/open-drain driver on each, receiver on 11 (a receiver on 10 is harmless and useful for self-test).
2. K and L transmit drivers must be able to send the identical 5-baud pattern simultaneously.
3. Pull-ups on pins 1, 7, 8 and 9 must be individually switchable in software (off / weak about 10-15 kohm / 510 ohm), default off or weak. Do not fit fixed 510 ohm to battery on these pins.
4. Receive path on pins 1, 7, 8, 9 must work with a 0-5 V signal: selectable or dual threshold (about 2.5 V as well as the battery-referenced one), high input impedance (100 kohm or more) so the board itself does not load a weak open-collector output.
5. All pull-ups should be fed through a switch from pin 6 (or from the ignition-switched side) so that nothing is back-fed into the car when the tool is idle or the ignition is off.
6. Inputs and drivers must tolerate at least 20 V continuously and 30 V for a minute (ISO figures), plus normal automotive transients.
7. UART must support at least 10400 and 62500 baud, plus 9600/4800/1200 as a precaution; 5-baud addressing done by GPIO bit-banging (200 ms per bit, a few ms accuracy is enough); 25 ms low / 25 ms high pulse for KWP fast init (1 ms accuracy).
8. Driver on a lamp pin (7, 8), if it is ever driven low, must handle bulb current (about 0.2 A steady, more at inrush); otherwise make those pins receive-only.
9. Software must discard its own echo on the half-duplex line and respect per-protocol timing (ISO8: 200 ms after init, about 2 ms between bytes; keep-alive every few seconds).
10. Operate from 9 V to 16 V battery.

### Gaps
- No primary measurement or schematic of the XR25's own input stage for pins 1, 7, 8, 9 (pull-up value, voltage) was found; the 0.8 mA limit is a single forum statement seen only as a search excerpt and conflicts in spirit with hobby circuits that draw a few mA.
- No source states the actual pull-up fitted in the XR25 ISO interface on pins 10/11 (510 ohm is the standard value, not a Renault-documented one).
- Whether any pre-ISO computer needs a line held low to enter diagnostic mode (e.g. pin 7 "M" or pin 8) is unknown.
- Bulb wattage and wiring of the lamp lines on pins 7/8 were not confirmed from a wiring diagram.

---

## 5. Anything other than a UART-style line (PWM, pulse codes, analog, VAN/CAN, tach/TDC)

### Takeaway
Nothing found on the 12-pin passenger-car socket is other than an asynchronous serial line or a warning-lamp wire: no PWM, pulse-width code, analog output, CAN, VAN or TDC/tachometer signal appears in any pinout or factory text consulted.

### Cited Findings
- Every documented signal pin is described as K line, L line, one-way serial line, or lamp connection; pins 4, 5 and 12 are "not used", pin 3 is a keying pin **[C]** - [renault-club.by](https://renault-club.by/!/x25.php), [pinoutguide.com](https://pinoutguide.com/CarElectronics/renault_old_12pin_pinout.shtml)
- Factory diagnostic chapters for injection, diesel, ABS, airbag, immobiliser, air conditioning, cruise control and instrument panel all use XR25 serial dialogue (S8 + D code); none describes a pulse or analog diagnostic output **[F]** - [MR-315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf), [Clio II diagnostic manual](http://www.abcelectronique.fr/forum/attachment.php?attachmentid=27012)
- Engine management gives no flash/pulse codes **[P]** - [Haynes, ch. 27](https://2fiftycc.com/cruiser/Haynes%20Automotive%20Diagnostic%20Fault%20Codes.pdf)
- Caution on a name clash: "Renault 12-pin" adapters sold with J1939/CAN wiring are for Renault Trucks, a different connector and bus **[V]** - [AutoPi Renault 12-pin J1939 adapter](https://docs.autopi.io/hardware/accessories/renault-12pin-j1939-obd2/), [Wurth adapter cable for Renault truck](https://eshop.wurth.fi/Adapter-cable-12-PIN-for-Renault-truck-DIAGNCBL-CARGO-OBD-12PIN-RENAULT/WW01000130.sku/en/US/EUR)
- A tool manual notes that Nissan DDL needs three wires (TX, RX, CLK) at 12 V levels - relevant to Nissan, not to the Renault 12-pin socket **[V]** - [RenCOM user manual](https://tuning-shop.com/media/uploads/en/fileuploads/blocks/7/rencom_manual_en.pdf)

### Inferences
- The lamp pins (7, 8) are slow on/off DC signals; reading them needs only a digital input, not a UART.
- The one-way streams are plain asynchronous serial at a non-standard rate (62500), which an ESP32 UART can generate/receive directly.

### Gaps
- Not verified against a full factory wiring diagram for each model; a TDC or tach signal on an unused pin of some model cannot be excluded, but no source suggests it.

---

## 6. What later universal tools do (CLIP, DDT2000, aftermarket tools and adapter cables)

### Takeaway
Later PC-based and aftermarket tools essentially support only the ISO pair of the 12-pin socket: their adapters wire 12-pin 11 -> OBD 7 (K), 10 -> OBD 15 (L), 2 -> ground, 6 -> +12 V, and they talk ISO8/KWP at 10400 baud (with 62500 mentioned for the oldest ISO ECUs). The pre-ISO pins (1, 7, 8, 9) are served only by XR25-style hobby tools, engine ECUs only.

### Cited Findings
- SECONS RenCOM documents only ground (2), battery (6), L-Line (10) and K-Line (11) for the Renault 12-pin connector, "used on older vehicles up to 1998" **[V]** - [RenCOM user manual](https://tuning-shop.com/media/uploads/en/fileuploads/blocks/7/rencom_manual_en.pdf)
- A Russian parts shop's OBD2-to-Renault-12-pin adapter wiring: OBD 4 -> 12-pin 2 (ground), OBD 7 -> 12-pin 11 (K), L line -> 12-pin 10, OBD 16 -> 12-pin 6 (+12 V) **[V] (snippet)** - [EXACOM adapter listing](http://zhbir.valuehost.ru/Asers_Shop/s_op/viewproductdetails/lid/1261/cid/38/)
- A German cable (Renault 12-pin male to J1962 female) wires more pins straight through and repeats the aggregator notes ("K-Line or unidirectional TX line at 62500 bps", "L-Line or MIL"); its pin table could not be read reliably **[V]** - [KDS OnlineShop cable](https://kds-online.de/en/obd-adapter-cable-renault-to-obd-2-renault12m-j1962f.html)
- DDT4All drives K-line Renault ECUs through an ELM327-type adapter using ISO 9141-2 slow init at 10400 baud ("ISO8") or KWP2000 slow/fast init **[O]** - [ddt4all elm.py](https://github.com/cedricp/ddt4all/blob/master/src/ddt4all/core/elm/elm.py)
- Forum advice: pyren/PyClip with stock databases "definitely doesn't support" Laguna 1, Scenic 1, Megane 1, Kangoo 1; suggested alternative is DDT2000 with a home-made K+L adapter **[Fo] (snippet)** - [club-renault.ru](https://www.club-renault.ru/forum/topic/5528-diagnostika-svoimi-rukami/page/215/)
- Fenix 5.1 read with DDT2000 needed an interface supporting 5, 10400 and 62500 baud; a CH340-based KKL cable failed **[Fo] (snippet)** - [volvoforums.org.uk](https://www.volvoforums.org.uk/showthread.php?p=1810336)
- XR25PC (hobby software): interface has only two wires to the car, ground (pin 2) and pin 9; old 12-pin ECUs at 62500 bps, some at 10400 **[Fo] (snippet)** - [digital-kaos XR25PC thread](https://www.digital-kaos.co.uk/forums/showthread.php/165344-Renault-XR25PC-XR25-based-interface-and-software)
- WiFENIX (commercial, 2026 listing): read-only, Siemens/Fenix/Renix 1/3/3B engine ECUs on the 12-pin socket, about 1985-1999 **[V]** - [WiFENIX info page](https://french-youngtimer-parts.de/en-eu/pages/wifenix)
- Haynes: the 12-pin SD connector is "for FCR use alone"; a dedicated fault-code reader is the only retrieval method it describes **[P]** - [Haynes, ch. 27](https://2fiftycc.com/cruiser/Haynes%20Automotive%20Diagnostic%20Fault%20Codes.pdf)
- A CLIP clone reseller states the CAN Clip interface "can't support K-LINE protocol" (weak, unsupported claim) **[V] (snippet)** - [renault-can-clip-interface blog](http://renault-can-clip-interface.blogspot.com/2015_08_01_archive.html)

### Inferences
- A board that does pins 10/11 correctly already equals what commercial universal tools offer on these cars; covering pins 9, 1, 7, 8 as well goes beyond them and is where original verification on a car is needed.
- A plain KKL cable (K only, no L driver, standard PC baud rates) is known to be insufficient for at least some 12-pin-era ECUs; the two likely reasons are the missing L line and the 62500 baud rate.

### Gaps
- Wiring of Renault's own CLIP 12-pin adapter / "bornier", of the NXR and of the Sagem Optima 5800 was not found, nor any list of which pre-1998 computers CLIP's XR25-emulation mode supports.
- Launch / Autel / Bosch KTS 12-pin Renault adapter pinouts and supported-ECU lists were not found (the Bosch KTS banana-plug cable page shows no pin table).
- No source says whether any commercial tool reads the gearbox on pins 1/7.

---

## 7. Open-source implementations documenting init sequences and timing

### Takeaway
Three useful projects exist: one complete, car-tested implementation of Renault's ISO8 and KWP2000 K-line protocols (1999 Clio II), DDT4All's adapter-driven version of the same, and one receive-only decoder for the old pin-9 XR25 stream. Nothing open-source was found for the gearbox lines or for the 12-pin-era ISO dialect of Fenix 5.

### Cited Findings
- natanaelfejes/kline (Rust): ISO 9141 5-baud init, KWP2000 5-baud init with inverted-KW2 handshake, KWP fast init; address table (0x7A injection, 0x26 BMT, 0x2C airbag, 0x01 ABS); full timing table (W4 25 ms; first request 20 ms KWP / 200 ms ISO8; P3 5 ms / 100 ms; tester-present 3 s; ABS keep-alive 7 s); frame formats and checksums; "multipoint" variant = address XOR 0x80 with 7 ms inter-byte gap. Lists L-line use under "not verified on the car"; the tool works through a plain K-only KKL cable **[O]** - [kline](https://github.com/natanaelfejes/kline), [protocol.md](https://github.com/natanaelfejes/kline/blob/main/docs/protocol.md)
- cedricp/ddt4all (Python): reads DDT2000 ECU XML, distinguishes "ISO8" from "KWP2000" (FastInit or 5-baud with KW1/KW2), sets 10400 baud and slow-init address through ELM327 commands **[O]** - [elm.py](https://github.com/cedricp/ddt4all/blob/master/src/ddt4all/core/elm/elm.py), [ecu_file.py](https://github.com/cedricp/ddt4all/blob/master/src/ddt4all/core/ecu/ecu_file.py)
- jalopezg-git/xr25_diag (C++/GTK, unmaintained): decodes Fenix 1 / Fenix 3 / 52-byte frames from socket pin 9 via an FT232RL and a one-transistor level adapter; used on a 1992 Renault 21 TXI **[O]** - [xr25_diag](https://github.com/jalopezg-git/xr25_diag), [hardware.pdf](https://github.com/jalopezg-git/xr25_diag/blob/master/doc/hardware.pdf)
- colinbourassa: reference comparison of KW-71, FIAT-9141 and Marelli 1AF block-exchange protocols (baud, slow-init format, key bytes, timings) - useful if a Bosch/Marelli-native dialect ever turns up **[O]** - [diagnostic protocols](https://colinbourassa.github.io/car_stuff/diagnostic_protocols)

### Inferences
- The kline project's timing table and frame formats can be reused directly for firmware on pins 10/11; its on-car success with K only (1999 Clio II, 16-pin) shows that late-1990s ECUs do not need the L line, but says nothing about 1994-1997 12-pin ECUs, for which Renault explicitly documents the L line as used for diagnostic entry.

### Gaps
- No open-source code or capture was found for: the 12-pin-era ISO dialogue of Fenix 5 / Marelli 06R / Bosch units (possibly 62500 baud), the AD4/AD8 gearbox lines, pre-1996 ABS or airbag units, or the XR25 command direction (G-codes) on any line.
