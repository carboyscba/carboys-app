# Renault XR25 tester hardware and its electrical connection to the 12-pin diagnostic socket

Reliability key used below: **[F]** = Renault factory document (Manuel de Réparation / Note Technique / XR25 fiche scan); **[S]** = secondary site reproducing factory material (teacher's site, club site, enthusiast compilation); **[H]** = hobby project / source code; **[P]** = pinout aggregator or forum post; **[snippet]** = only seen as a search-engine extract because the page itself refused the fetch (403/503) - treat as unverified.

Pages that could NOT be opened from this environment (blocked or down): digital-kaos XR25PC thread, forum-super5 "valise de diagnostic XR25", vehiculeselectriques.fr XR25 threads, forum.alpinerenault.com "Application pour émuler la valise XR25", pquillon.chez-alice.fr (FenixViewer, also via web.archive.org), mhhauto, tlemcen-electronic, autoshite, turborenault. Anything attributed to them is [snippet].

## 1. What are the XR25 selector positions (S1...S8) and what does each connect / which system uses it?

### Takeaway
The "selector" is not on the XR25 itself: it is an 8-position rotary switch on a separate "adaptateur ISO / interface ISO" box that sits between the XR25 and the car cable, and every XR25 fiche prints the required position next to the D-code. A complete fiche-by-fiche table of positions was found (S8 for almost everything, S6 for Fenix-3-type injection with G0** erase, Bosch diesel EDC and Twingo electric steering, S4 for the "A" automatic gearbox AD4/AD8, S5 for Bendix ABS, S2 for AC Delco injection, S6-S7 for memory seats), but **no source was found that states which socket pin or line each position routes** - that mapping remains unverified.

### Cited Findings
- Each XR25 fiche header carries three fields: "position de l'adaptateur ISO" (e.g. S6), "code d'accès au diagnostic" (e.g. D03) and "identification du produit" (the text the display must show, e.g. 4.InJ). Annotated scan of fiche n°13. [S, scan of F] - [Boursin, image xr25005.gif](http://boursinp.free.fr/gifpdg/xr25005.gif), page [pdgdiag5.htm](http://boursinp.free.fr/pdgdiag5.htm)
- Fiche index ("FICHES PRODUITS", columns n° / TEST / S.. / code / réponse; fiches shown are cassette "15 FRA" era) [S, transcription of the Renault fiche répertoire] - [Boursin pdgdiag5.htm](http://boursinp.free.fr/pdgdiag5.htm):

| Fiche | System | Selector | Code | Display |
|---|---|---|---|---|
| 1 | Transmission automatique MB / MJ | S8 | D01 | 3tA.I |
| 2 | Régulateur de vitesse (cruise control) | S8 | D02 | UIt |
| 3 | "Test injection" (old Renix/Bendix stream ECUs) | S8 | D03 | xxx.3 |
| 5 | ABS Bendix | **S5** | D05 | 1xx5 |
| 6 | Siège mémorisé (memory seat) | **S6-S7** | D04 (as printed on the page; possibly a typo) | 5 IE.6 |
| 7 | Climatisation régulée | S8 | D07 | 1.CLI |
| 8 | AMV VDO (variable damping) | S8 | D08 | 4xx.8 |
| 9 | Direction assistée adaptative | S8 | D09 | 2xx.9 |
| 11 | ABS Bosch 4x2 | S8 | D11 | 2xx.5 |
| 12 | ABS Bosch 4x4 | S8 | D12 | 25x.5 |
| 13 | Injection (Safrane-type, reads 4.Inj, erase by G0**) | **S6** | D03 | 4.Inj |
| 14 | Transmission automatique type A (calculateur A 4.1) | **S4** | D04 | 4tA.A |
| 16.1 / 16.2 | Poste de conduite (tests 1 / 2) | S8 | D16 | 1.Pc-3.Pc / 2.Pc-4.Pc |
| 17 | Climatisation | S8 | D17 | 2.CLI |
| 18 | SUSPIL (suspension pilotée) | S8 | D18 | 2.SUS |
| 19 | Direction assistée variable | S8 | D19 | 2.dRu-3.dRu |
| 20 | Synthèse de la parole | S8 | D20 | 2.SYP |
| 21 | Radio téléphone | S8 | D21 | 1.t |
| 22 | Injection AC Delco | **S2** | D03 | 1.Inj |
| 23 | Injection Magneti Marelli | S8 | D13 | 5.InJ |
| 24 | Transmission automatique M. | S8 | D14 | 3.tR2 |
| 25 | Injection (Safrane Biturbo) | S8 | D03 | 6.Inj |
| 26 | Transmission automatique M. | S8 | D14 | 3.tR3 |
| 27.1 / 27.2 | Injection (défauts / états) | S8 | D13 | 9.nJ / 10.nJ |
| 28 | Injection | **S6** | D03 | 7.nJ-8.nJ |
| 29 | Embrayage piloté | S8 | D26 | 1.EP |
| 30 | Climatisation | S8 | D17 | 3.CLI |
| 31 | ABS Teves | S8 | D11 | 3xx.5 |
| 32 | Tableau de bord / synthèse de bord | S8 | D20 | 1.tdb-2.tdb |
| 33 | ABS Teves X06 | S8 | D11 | 31x.5 |
| 34 | Injection diesel Sagem | S8 | D34 | 1.dIE |
| 35 | Transmission automatique A4.2 | S8 | D14 | 4.tR2 |
| 36 | Injection diesel électronique Bosch (Master, S9U) | **S6** | D36 | 2.dIE |
| 37 | Direction assistée électrique X06 (Twingo) | **S6** | D37 | 1.dRE |
| 38 | Antidémarrage (clé) | S8 | D38 | 1.cLE |
| 39 | Antidémarrage (TIR) | S8 | D39 | 1.tIr |
| 40.1 / 40.2 | Véhicules électriques | S8 | D40 | 1.ELE / 2.ELE |
| 41 | Chargeur | S8 | D41 | 1.chR |
| 42 | Transmission automatique Aisin Warner | S8 | D14 | 4.tR3 |
| 43 | Injection diesel Lucas | S8 | D34 | 3.dIE |
| 45 | Boîtier interconnexion habitacle | S8 | D45 | 1.bIc / 2.bIc |
| 46 | Embrayage piloté | S8 | D26 | 2.EP / 3.EP |
| 47.1 / 47.2 | Injection Bosch (défauts / états) | S8 | D13 | 11.nJ / 12.nJ |

- Scans of individual fiches confirm three of those rows: fiche n°3 header "S8 code D03 lire XXX.3" ("TEST INJECTION"); fiche n°13 header "S6 code D03 lire 4.InJ"; fiche n°22 header "S2 code D03 lire 1.InJ" ("INJECTION AC DELCO"). [S, scans of F] - [fiche 3](http://boursinp.free.fr/gifpdg/xr2503.gif), [fiche 13 annotated](http://boursinp.free.fr/gifpdg/xr25005.gif), [fiche 22](http://boursinp.free.fr/gifpdg/xr2522.gif)
- Factory note for the AD8 automatic gearbox (Safrane Z7X): "Brancher la valise XR25 sur la prise diagnostic... Mettre le sélecteur sur la position S4... Frapper le code de la transmission 'A' D04". [F] - [Renault N.T. 2102 (B56R), norauto31.free.fr](http://norauto31.free.fr/boite%20auto/2102A.pdf)
- Safrane petrol injection: "Enter D03 (selector on S6): the display reads 4.INJ", cassette n°10, fiche n°13; erase with "G0**, selector on S6". Safrane Biturbo: "code D03, selector on 58 [= S8 mis-scanned], fiche 25", display 6 INJ. [S, enthusiast summary citing M.R.302 / N.T.2060] - [prv-concept FAQ](https://www.prv-concept.com/en/faq.html), [prv-concept Safrane Biturbo](https://www.prv-concept.com/en/vehicles/safrane-biturbo-xr25-diagnostics.html)
- Later (1996-98) factory manuals use S8 for every system, on both the 12-pin and the 16-pin socket: injection F3R "Sélecteur sur S8, Frapper D13 -> 9.INJ"; diesel Sagem "interface ISO ... en position S8 ... code d'accès (D34)"; ABS, immobiliser ("sélecteur sur S8. Entrer D56"), airbag, air conditioning ("Sélecteur ISO sur S8, composer D17"). [F] - [MR 315 Espace diagnostic, Oct 1996](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf); [Renault diagnostic manual 77 11 194 772, Dec 1997](http://www.abcelectronique.fr/forum/attachment.php?attachmentid=27012); [kangooinfo clim](https://www.kangooinfo.com/diagnostic_pr_eacute_liminaire-320.html); [kangooinfo immobiliser](https://www.kangooinfo.com/interpr_eacute_tation_des_barregraphes_xr25-577.html)
- English Clio workshop manual, automatic transmission: "Turn the selector to S8. Enter the code of the automatic transmission on the keypad." [F, via manualslib] - [Clio manual p.179](https://www.manualslib.com/manual/459793/Renault-Clio.html?page=179)
- The ISO adapter is a separate accessory: "adaptateur ISO à 8 positions"; it plugs into the valise, has a male 25-pin SUB-D "au dessus du sélecteur rond", and the vehicle cable plugs into that DB25. [P, owners' forum] - [Passion Espace Club t=5934](https://www.passion-espace-club.com/viewtopic.php?t=5934&start=25)
- An "ADAPTATEUR ISO" is required to use cassettes with a number above n°7 (poster quoting p.6 of the XR25 brochure). [P] - [r25safrane forum](https://r25safrane.forumactif.com/t33856-documentation-de-la-valise-diagnostic-xr25-actuellement-en-vente-sur-le-lbc)
- The original XR25 described in Renault's Renix manual (cassette n°5, fiche 87A) has no selector at all: one captive cable ending in the "prise diagnostic", the user just keys D03. [F] - [MR-INJ-R scan, "Diagnostic avec XR 25" pages](http://boursinp.free.fr/renault/inj_r.pdf)

### Inferences
- S8 is the "normal" position and covers both the old one-way systems (fiches 1, 2, 3: gearbox MB/MJ on its own pin, cruise control, Renix injection on pin 9) and all later ISO K/L systems (pins 11/10). Because S8 serves systems that sit on different socket pins, and because the pre-adapter XR25 (cassettes <= 7) already handled them with no selector, the choice of *input* pin for one-way systems is evidently made inside the XR25 by the D-code, not by the selector.
- The non-S8 positions are all attached to early *bidirectional* products (those whose fiche offers G0** erase or programming: fiche 13/28 injection, fiche 22 AC Delco, AD4/AD8 gearbox pedal-travel validation, Bosch EDC, electric power steering) or to oddities (Bendix ABS, memory seat). The most plausible reading is that each such position re-routes the adapter's transmit/receive pair to the socket pins used by that product before Renault standardised on K = pin 11 / L = pin 10 (e.g. S4 -> gearbox pin 1, S6 -> injection pin 9 with pin 10 or 8 as the second line, S6/S7 -> seat pins 11/12). **This is a hypothesis; no document confirming it was found.**
- S1 and S3 do not appear in the cassette-15 table; they may be unused or belong to products not listed (the page's table stops at fiche 48).

### Gaps
- No table, schematic or teardown giving "position Sx = socket pin y / line z" was found in French, English, Spanish, Russian or Polish sources. The XR25 "notice d'utilisation" / ISO adapter leaflet would settle it; noticemanuel.com advertises an "ACTIA VALISE XR25" manual but it was not retrievable.
- The fiche table found ends at n°47; airbag (fiche 49, D49), later immobiliser (D56) and ABS fiche 53 are only known from later manuals, all on S8.

## 2. What does the XR25 do on the K and L lines? Is a line pulled to ground to wake a computer, and on which pin?

### Takeaway
Two generations coexist on the same socket. Pre-ISO computers each have their own one-way "info diag" output pin (injection = pin 9, gearbox A = pin 1, gearbox M = pin 7, cruise control = pin 4, power steering = pin 5, memory seat = pin 11) and some cars add "sélection diagnostic" input pins (pin 10 for injection, pin 12 for the seat). ISO-generation computers share K on pin 11 (bidirectional: wake-up, frames, G-commands, erase, exit) and L on pin 10 (one-way, tester to car, used only for the wake-up/"recherche du calculateur").

### Cited Findings
- Factory definition of the two ISO lines (Mégane F7R, 55-way ECU): track 11 = "Ligne diagnostic K bidirectionnelle utilisée pour l'entrée en mode diagnostic (recherche du calculateur), l'émission de la trame diagnostic provenant du calculateur, l'application des modes commande (G..*), de l'effacement mémoire (G0**) et de la fin de diagnostic (G13*)"; track 38 = "Ligne diagnostic L unidirectionnelle utilisée seulement pour l'entrée en mode diagnostic (recherche du calculateur)". [F] - [N.T. 2465A Mégane F7R, technirevue.com](https://www.technirevue.com/revue_technique/revue-technique-renault-megane-16s.pdf)
- 12-pin socket on an ISO-generation car (Espace G8T diesel Sagem): "prise diagnostic correctement alimentée: Masse en voie 2, +AVC en voie 6"; ECU lines go to "voie 11" and "voie 10" of the socket. [F] - [MR 315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- Pin list from a Renault club page (wording matches a Russian-language Renault manual): 1 = fault finding automatic gearbox "A"; 2 = ground; 3 = keying; 4, 5 = not used; 6 = +12 V before ignition; 7 = fault finding automatic gearbox "M" / warning lamp "A"; 8 = to the electronic-fault warning lamp; 9 = injection fault finding; 10 = "L ISO" diagnostic line; 11 = "K ISO" diagnostic line; 12 = not used. [S] - [renault-club.by](https://renault-club.by/!/x25.php)
- Renault 21 J7R 750 (Renix S 100 805 101) "embase diagnostic": 1 = info diag BVA "A4"; 2 = masse; 3 = détrompeur; 4 = info diag régulateur de vitesse; 5 = non affecté; 6 = +12 V; 7 = info diag BVA "M"; 8 = vers voyant défaut; 9 = info diag injection (ECU pin 18); 10, 11, 12 = non affecté. "Éventuellement, shunt (capot fermé) entre les bornes 7 (info diag TA), 8 (voyant défaut) et 9 (info diag injection)". [S, teacher's site reproducing the Renault diagram] - [Boursin pdgdiag5.htm](http://boursinp.free.fr/pdgdiag5.htm), [wiring diagram image](http://boursinp.free.fr/gifpdg/pdginj61.gif)
- Renault 25 V6 Turbo (Z7U, Renix): "1 free, 2 earth, 3 centring, 4 not connected, 5 variable power steering information, 6 +12 V permanent, 7 free, 8 injection warning lamp, 9 'injection' information from the computer, 10 'diagnostic' selection, 11 memory seats information, 12 memory seats diagnostic selection"; "the injection warning lamp is not connected: there is no bridge in the socket's cap". Alpine A610: "2 earth, 3 centring, 6 +12 V before ignition, 8 injection warning lamp, 9 injection information from the computer, 10 diagnostic selection - the other six pins are not connected, and the cap carries no bridge". [S, citing N.T. 1558 and Alpine M.R.297] - [prv-concept FAQ](https://www.prv-concept.com/en/faq.html)
- Pinout aggregator version: 1 K-line gearbox (AD4); 7 K-line gearbox (M); 8 "L-Line or MIL" for Siemens/Bendix/Renix SPI/MPI; 9 "K-Line or unidirectional TX line, 62500 bps, open collector, on some older models"; 10 L-line and 11 K-line for Fenix 5, Magneti Marelli 06R, Motronic M4.4.2, plus ABS and airbag on 11. One user confirmation only. [P] - [pinoutguide](https://pinoutguide.com/CarElectronics/renault_old_12pin_pinout.shtml), [pinouts.ru](https://pinouts.ru/CarElectronics/renault_old_12pin.shtml)
- If no computer answers, "il se peut qu'un calculateur défectueux perturbe les lignes de diagnostic K et L. Procéder par déconnexions successives" - i.e. K and L are a shared bus across all ISO computers of the car. [F, via kangooinfo] - [kangooinfo](https://www.kangooinfo.com/interpr_eacute_tation_des_barregraphes_xr25-577.html)
- Same-family Jeep Renix stream: the data pin is an open-collector output shared with the shift lamp; on manual-gearbox cars a second pin "must be pulled low to complete the signal", automatics need only the data pin. [H] - [NickInTime Renix datastream](https://nickintimedesign.com/renix-2-5l-ecu-datastream/)
- XR25 cable check in factory manuals (16-pin cars): "Prise diagnostic 15 <-> 4 Prise XR25; Prise diagnostic 7 <-> 8 Prise XR25", i.e. on the connector the manual calls "prise XR25" the L line is contact 4 and the K line is contact 8. [F] - [MR 315 Espace](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf), [N.T. 2465A Mégane](https://www.technirevue.com/revue_technique/revue-technique-renault-megane-16s.pdf). A Twingo D7F manual gives the 12-pin equivalent "prise diagnostic 10, 11 <-> 4, 8 prise XR25" [snippet] - [Scribd MR D7F](https://fr.scribd.com/doc/115114378/MR-D7F)

### Inferences
- Renault's naming "sélection diagnostic" for pin 10 (and pin 12 for the seat) on Renix-era cars, together with the Jeep "pull low to get the stream" behaviour, strongly suggests that the XR25 grounds that pin to tell the computer to emit diagnostic frames instead of driving its lamp. Pin 10 later became the ISO L line, which the tester also only ever pulls low. A single open-drain pull-down on pin 10 therefore covers both generations. Whether the XR25 holds it low continuously or pulses it on Renix cars is not documented.
- On the Renault 21 J7R the same Renix ECU family has pin 10 unassigned and all hobby readers work with pins 2 and 9 only, so "sélection" is not needed on every car; it appears on the V6 Turbo / A610 loom.
- The 12-pin <-> 16-pin correspondence implied by parallel factory texts is 11 <-> 7 (K), 10 <-> 15 (L), 6 <-> 16 (+batt), 2 <-> 4/5 (ground). No adapter-cable wiring sheet was found to confirm it directly.
- The pinoutguide claim that pin 8 is an "L-line" for Siemens/Bendix/Renix is not supported by any factory text found; every factory-derived source calls pin 8 the warning-lamp wire. It may be a mislabel, or it may describe the line the selector uses in S6 - unresolved.

### Gaps
- No factory or reverse-engineered description of what the XR25 electrically does on pin 10 / pin 12 for Renix computers.
- Which of pins 1 / 7 are bidirectional (pinoutguide calls them "K-line") versus one-way "info diag" (Boursin, renault-club.by) is not settled: AD4 clearly accepts commands (S4, D04, pedal validation), MB/MJ gearboxes look one-way (S8, D01).
- Init method and baud rate of the XR25 on K/L (5-baud address vs fast init) not found in XR25-specific sources.

## 3. Old one-way stream computers (Renix, Bendix/Siemens Fenix 1/3/3B): how are faults cleared and G-codes run? Is anything transmitted?

### Takeaway
For the classic one-way injection stream (fiche n°3, S8, D03, display xxx.3) the XR25 is a pure listener: the fiche itself says "Effacement mémoire : débrancher la batterie". Erase/identify commands (G0**, G70*) only exist on the later fiches (13, 22, 27, 28...) whose computers are bidirectional; every hobby replacement of the XR25 for Renix/Fenix is read-only on pin 9.

### Cited Findings
- Fiche n°3 "TEST INJECTION" (S8, D03, XXX.3): "Effacement mémoire : débrancher la batterie". Same fiche: "Particularité de certains calculateurs: si moteur tournant apparaît [no-frame symbol], il est nécessaire pour lire les contrôles annexes de générer un défaut (ex: débrancher le capteur d'air ou le capteur d'eau)". [S, scan of F] - [fiche 3 scan](http://boursinp.free.fr/gifpdg/xr2503.gif)
- Fiche n°13 "INJECTION" (S6, D03, 4.InJ): "Effacement mémoire G0** (si sélecteur sur P ou N)"; footer "Réf. MPR : G70*". Fiche n°22 "INJECTION AC DELCO" (S2): "Effacement mémoire : G0**", "Réf. MPR : G70*". [S, scans of F] - [fiche 13](http://boursinp.free.fr/gifpdg/xr25005.gif), [fiche 22](http://boursinp.free.fr/gifpdg/xr2522.gif)
- "The Renault 25 V6 Turbo still works the old way: after D03 its display shows 107.3 - 107 for the system, 3 for injection diagnosis"; on the Safrane (fiche 13) identification is by G70* (part number in three sequences) and erase by G0**; elsewhere the same manual erases adaptives by disconnecting the battery. [S] - [prv-concept FAQ](https://www.prv-concept.com/en/faq.html)
- Renault's Renix manual: "Le boîtier de contrôle XR 25 est destiné à analyser les codes diagnostic émis par les modules électroniques munis de microprocesseurs tels que ceux équipant l'injection électronique Rénix monopoint et multipoints"; procedure is only "Brancher la prise diagnostic, mettre le contact, entrer D 03"; possible displays include "ABSENCE DE TRAME DIAGNOSTIC" and "ABSENCE D'INFORMATION"; "Prise diagnostic avec alimentation du XR 25 en + AVC: D 03 peut être fait indépendamment de la mise du contact. Avec alimentation en + APC: mettre le contact AVANT de faire D 03; après chaque coupure du contact il sera nécessaire de refaire D 03". [F] - [MR-INJ-R](http://boursinp.free.fr/renault/inj_r.pdf)
- XR25 keypad commands: "D.. entrée sous mode diagnostic, initialisation du dialogue"; "#.. contrôles annexes"; "*.. précision sur un barregraphe"; "G..* commandes d'effacement, d'apprentissage, de programmation, d'actuateurs, de tests spécifiques"; "G70* n° MPR"; "G13* sortie du mode diagnostic"; "0 mémorisation d'un échange calculateur". Display messages include "DEMANDE TEST ACTUATEUR", "COMMANDE ACTUATEUR", "EFFACEMENT MEMOIRE CALCULATEUR DEMANDEE". [S] - [Boursin pdgdiag5.htm](http://boursinp.free.fr/pdgdiag5.htm)
- On ISO computers all of this travels on the K line: "l'application des modes commande (G..*), de l'effacement mémoire (G0**) et de la fin de diagnostic (G13*)". [F] - [N.T. 2465A Mégane](https://www.technirevue.com/revue_technique/revue-technique-renault-megane-16s.pdf)
- Renix ECU pin 18 = "liaison avec la prise diagnostic (émission de la trame diagnostic)", pin 10 = link to the injection warning lamp (Clio monopoint). [snippet of F] - [Scribd inj monopoint Clio](https://fr.scribd.com/document/397779049/inj-monopunct-clio)
- "Les calculateurs d'injection S10080x10x RENIX ne communiquent moteur en marche que si une panne est présente"; "le fil qui alimente le voyant du tableau de bord est commun avec la prise diagnostique... à l'intérieur de ce cache se trouve un shunt entre les bornes 8 (témoin injection) et 9 (calculateur broche 18)". [snippet] - [FenixViewer page](http://pquillon.chez-alice.fr/Fenix/fenixviewer.htm), [Alpine Renault forum](https://forum.alpinerenault.com/viewtopic.php?t=18406)
- Hobby/commercial replacements are explicitly read-only: WiFENIX "Modern successor to the Renault XR25 / XR25S ... read only, no write function", "Serial, 62,500 baud (read only)", SIEMENS/FENIX/RENIX 1/3/3B; XR25PC "reads error codes and live data only" [snippet]; xr25_diag only opens the port for reading. [H] - [WiFENIX product page](https://french-youngtimer-parts.de/en-eu/products/wifenix-diagnosegerat), [digital-kaos XR25PC](https://www.digital-kaos.co.uk/forums/showthread.php/165344-Renault-XR25PC-XR25-based-interface-and-software), [xr25_diag](https://github.com/jalopezg-git/xr25_diag)

### Inferences
- For fiche-3 computers (Renix / Fenix 1 / early Fenix 3 with "xxx.3" identification) nothing needs to be transmitted; a receiver on pin 9 is sufficient and no G-command exists. The "#nn" keys only select which byte of the already-received frame the XR25 shows.
- Computers on fiche 13/28 (Safrane-type, displays 4.Inj / 7.nJ / 8.nJ) do accept G0** and G70*, and need the ISO adapter in S6. So they require a transmit path on a pin other than the K = 11 used in S8 - most likely pin 9 itself used bidirectionally (pinoutguide's "pin 9 K-line") with pin 10 as the wake-up line. This is unverified but it is the main "surprise" risk for a jumper-free board: pin 9 should have an open-drain transmitter as well as the 62.5 kbaud receiver.
- Because the ECU output on pin 9 doubles as the lamp driver on some looms (cap shunt 8-9 or 7-8-9), with engine running and no fault those ECUs hold the line static and send no frames; this is normal behaviour, not an interface fault.

### Gaps
- Protocol used on S6 (fiche 13/28) - baud rate, wake-up, whether the 62.5 kbaud stream still runs - not found.
- Actuator tests on one-way computers: none documented; not found for fiche 3.

## 4. Are any XR25 lines at 5 V logic? Any analog or pulse-measurement inputs on the diagnostic socket?

### Takeaway
No 5 V-only diagnostic line was found: socket lines are open-collector/12 V-referenced (the injection line is literally shared with a 12 V dashboard bulb). The XR25's analog functions (voltmeter, continuity, pulse detector, pulse generator) use separate front-panel jacks and extension leads, not the diagnostic socket - but on pre-Renix cars the same 12-pin housing did carry analog signals.

### Cited Findings
- XR25 front panel: "(8) Entrée voltmètre/détecteur d'impulsions [jack V.in], (9) Contrôle de continuité/d'isolement, (10) Générateur d'impulsions [jack G], (11) Prise diagnostic"; supplied leads: "câblage principal: prise diagnostic; prolongateur pour essai routier; prolongateur voltmètre - détecteur de continuité; câblage pour le contrôle/réglage du potentiomètre de charge sur T.A.; câblage 2 voies". [F] - [MR-INJ-R](http://boursinp.free.fr/renault/inj_r.pdf)
- Functions outside diagnostic mode: "V voltmètre (0 à 25 volts continu); C détecteur de continuité; G. générateur (G0 = 2 Hz, G1 = 50 Hz, ... G8 = 400 Hz); G détecteur d'impulsion (1 à 1999 ms); V1 contrôle et réglage d'un potentiomètre T.A." [S] - [Boursin pdgdiag5.htm](http://boursinp.free.fr/pdgdiag5.htm)
- Pin 8 is wired to the dashboard fault lamp ("vers voyant défaut"), and the socket cap may bridge 7-8-9 so the computers' info outputs drive that 12 V lamp when the cap is on. [S] - [Boursin pdgdiag5.htm](http://boursinp.free.fr/pdgdiag5.htm)
- Jeep Renix measurement: logic low on the stream line sits near 1.1 V, and the line "goes to battery voltage when the shift light is active". [H] - [NickInTime](https://nickintimedesign.com/renix-2-5l-ecu-datastream/)
- Hobby receivers pull the stream line up to 5 V, not 12 V, and work: xr25_diag feeds the line from the FT232's VCC through a BC557 base network with a series 1N4148; Renduinix uses 3.3 kΩ to 5 V. [H] - [xr25_diag hardware.tex](https://github.com/jalopezg-git/xr25_diag/blob/master/doc/hardware.tex), [Renduinix](https://github.com/NickInTimeFilms/Renduinix/blob/master/Renduinix_v0.71.ino)
- Pre-Renix Renault 25 V6 injection (M.R.249 era): "voltmeter on the integrator output (terminal 8 of the diagnostic socket, terminal 2 to earth)" and "measure between terminal 7 of the diagnostic socket and terminal 7 of the computer connector" for the 60 °C thermo-contact - i.e. analog/sensor signals on pins 7 and 8 of that older loom. [S] - [prv-concept FAQ](https://www.prv-concept.com/en/faq.html)
- Older carburettor Renaults (Trafic 1.4, R18 type) have a different 6-contact "prise diagnostic" carrying alternator, coil and ignition signals. [P] - [trafic-amenage forum](https://www.trafic-amenage.com/forum/viewtopic.php?t=29121)

### Inferences
- Every signal pin of an interface should be treated as 12 V domain (up to charging voltage, plus bulb/relay transients) and may be either open-collector-to-ground (computer outputs) or sitting at battery voltage through a bulb. A 5 V pull-up with a series diode, as in xr25_diag, is enough to read the stream; a 12 V pull-up is the ISO norm for K/L.
- No TDC / tachometer / ignition pulse input exists on the 12-pin socket of XR25-era injection cars in any pinout found; engine speed comes from the serial frame (#06).

### Gaps
- No source states the XR25's own input thresholds or whether it presents 5 V or 12 V on its lines.
- The "câblage 2 voies" lead and the T.A. potentiometer lead pinouts were not found.

## 5. Does the XR25 use socket pins 3, 4, 5 or 12 on any vehicle?

### Takeaway
Yes for 4, 5 and 12 on specific pre-ISO cars; pin 3 is never electrical. Pin 4 = cruise-control diagnostic output (Renault 21), pin 5 = variable power-steering diagnostic output (Renault 25), pin 12 = memory-seat "sélection diagnostic" (Renault 25, with pin 11 as the seat's info line).

### Cited Findings
- Pin 3 = "détrompeur" / "centring" / blocked keying position in every list. [S] - [Boursin](http://boursinp.free.fr/pdgdiag5.htm), [prv-concept](https://www.prv-concept.com/en/faq.html), [renault-club.by](https://renault-club.by/!/x25.php); the xr25_diag drawing also shows the top-right position as "Connector key" [H] - [hardware.tex](https://github.com/jalopezg-git/xr25_diag/blob/master/doc/hardware.tex)
- Pin 4 = "info diag régul. vitesse" on Renault 21. (Researcher's correlation: lines up with fiche n°2 "Régulateur de vitesse", S8, D02.) [S] - [Boursin](http://boursinp.free.fr/pdgdiag5.htm)
- Pin 5 = "variable power steering information", pin 11 = "memory seats information", pin 12 = "memory seats diagnostic selection" on Renault 25 V6 Turbo. (Researcher's correlation, not stated by the source: these line up with fiches 9/19 direction assistée and fiche 6 siège mémorisé S6-S7.) [S] - [prv-concept](https://www.prv-concept.com/en/faq.html)
- Other lists give 4, 5 and 12 as unused ("not used" / "non affecté" / omitted). [S/P] - [renault-club.by](https://renault-club.by/!/x25.php), [pinoutguide](https://pinoutguide.com/CarElectronics/renault_old_12pin_pinout.shtml)

### Inferences
- The socket was a star of private lines before ISO: each body/chassis computer got its own pin, so pin functions are per-model. For "every Renault of the era" an interface should at least be able to *listen* on 4 and 5 and *pull low* 12, in addition to 1, 7, 8, 9, 10, 11. On mainstream Clio/R19/R21/Mégane these three are empty.
- Since pin 11 was "memory seat info" on the R25 and later "K ISO", and pin 10 was "sélection diagnostic" and later "L ISO", Renault evidently re-used the (info, selection) pair concept when it adopted ISO lines.

### Gaps
- Which pins fiche 7/17 (air conditioning), 8 (AMV), 16 (poste de conduite), 18 (SUSPIL), 20 (speech synthesiser), 21 (radiotelephone) use on R25/Safrane/Espace was not found - they may share pins already listed or sit on other housings.
- Truck-style use of the same 12-pin housing (CAN/J1939 on pins 1/7, power on 2, [AutoPi docs](https://docs.autopi.io/hardware/accessories/renault-12pin-j1939-obd2/)) is a different pinout altogether and out of scope, but shows the housing alone does not identify the wiring.

## 6. Pull-ups, thresholds, baud rates, published schematics or teardowns of the XR25, its cable, cassettes, bornier

### Takeaway
No schematic or teardown of the XR25 or its ISO adapter was found; the only hard electrical numbers come from clones (62,500 baud, 8N1, inverted, open collector, frames delimited by FF 00). The tester is an ACTIA product (Renault tool M.S. 1019-10), program on plug-in "cassettes" (n°5 to n°18 seen), DB25 on the ISO adapter, and the "bornier" is an ECU-connector breakout unrelated to the diagnostic socket.

### Cited Findings
- Manufacturer and reference: "Valise de contrôle XR25" = "M.S. 1019-10" [F] - [N.T. 2102](http://norauto31.free.fr/boite%20auto/2102A.pdf); "XR25 / XR25S diagnostic case (manufacturer: ACTIA)" [H] - [WiFENIX page](https://french-youngtimer-parts.de/en-eu/products/wifenix-diagnosegerat); "cette fameuse valise XR 25 est de marque ACTIA" [P] - [Passion Espace Club](https://www.passion-espace-club.com/viewtopic.php?t=5934&start=25)
- Cassettes: Renix injection needs "cassette N° 5 ou suivante et fiche de contrôle N° 87A" [F] - [MR-INJ-R](http://boursinp.free.fr/renault/inj_r.pdf); Safrane fiche 13 needs cassette n°10 [S] - [prv-concept](https://www.prv-concept.com/en/faq.html); fiche scans are marked "15 FRA" [S] - [Boursin](http://boursinp.free.fr/gifpdg/xr2503.gif); owners look for cassette n°18 for Espace III [P] - [Passion Espace Club](https://www.passion-espace-club.com/viewtopic.php?t=5934&start=25); factory troubleshooting always says "vérifier... que vous utilisez la dernière version de cassette XR25" [F] - [MR 315](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- Power: the XR25 is fed from the socket (+AVC or +APC depending on the car) [F] - [MR-INJ-R](http://boursinp.free.fr/renault/inj_r.pdf); later manuals require "U batterie > 10,5 volts" for dialogue [F] - [MR 315](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- Bornier: "M.S. 1048 - bornier permettant le contrôle du câblage avec XR 25 ou multimètre... embase 35 contacts identique à celle du calculateur d'injection... contact coupé, déconnecter le calculateur et brancher le bornier à sa place"; used with the XR25's buzzer and voltmeter [F] - [MR-INJ-R](http://boursinp.free.fr/renault/inj_r.pdf); 55-way equivalent "Sus. 1228" [F] - [MR 315](https://documents.epfl.ch/users/f/fr/froulet/www/Renault/MR-315-ESPACE-D.pdf)
- Stream baud rate 62,500: "Data protocol: Serial, 62,500 baud (read only)" [H] - [WiFENIX](https://french-youngtimer-parts.de/en-eu/products/wifenix-diagnosegerat); termios set to 62500, 8 data bits, no parity [H] - [xr25_diag main.cc](https://github.com/jalopezg-git/xr25_diag); "62500 Bauds... ce qui n'est pas courant" [P] - [Passion Espace Club t=31072](https://www.passion-espace-club.com/viewtopic.php?t=31072); "renault old 12pin ecus work at 62500bps baudrate some work at 10400bps" [snippet] - [digital-kaos](http://www.digital-kaos.co.uk/forums/archive/index.php/t-165344.html)
- Framing: start of frame = bytes 0xFF 0x00; a data byte 0xFF is sent doubled (FF FF) and must be collapsed [H] - [xr25_diag XR25streamreader.cc](https://github.com/jalopezg-git/xr25_diag); Jeep variant: inverted-logic UART, 62,500 baud, 30-byte frames, 255 doubled [H] - [NickInTime](https://nickintimedesign.com/renix-2-5l-ecu-datastream/); Renault frame families: Fenix 1, Fenix 3 (R19, some R21, probably R25), "Fenix 52-byte" (R21 2.0 TXI) [H] - [xr25_diag README](https://github.com/jalopezg-git/xr25_diag)
- Output stage: "some sort of open collector output circuit to vehicle ground"; receiver must pull the line high; no pull-up value given [H] - [NickInTime](https://nickintimedesign.com/renix-2-5l-ecu-datastream/)

### Inferences
- 62,500 baud = 1 MHz / 16, typical of a 68xx/80xx UART clocked from the ECU crystal; any UART that can do arbitrary divisors (ESP32 can) reads it. Signal polarity at the pin is "idle high, ECU pulls low", which after a single inverting transistor becomes inverted UART - hence clones either use a non-inverting PNP stage (xr25_diag) or invert in software/FTDI settings.
- On looms with the cap shunt the ECU output has to sink a dashboard bulb, so it is a robust open-collector stage and the exact pull-up value should be uncritical; clones use roughly 390 Ω to 3.3 kΩ to 5 V.

### Gaps
- XR25 internal pull-up values, comparator thresholds, CPU type, cassette memory format, DB25 pinout of the ISO adapter, and the cable wiring between DB25 and the 12-pin plug: nothing published was found.
- XR25 baud rates on ISO K/L (1200/4800/9600/10400, 5-baud) are not stated in any XR25-specific source found; only the "some work at 10400" forum remark.

## 7. Open-source / hobby projects that emulate or replace the XR25 and what their schematics show

### Takeaway
All known replacements for the Renix/Fenix stream use just two (or three) socket pins - ground 2, data 9, optionally +12 V on 6 - with a one-transistor level shifter into a 5 V UART at 62,500 baud, and none of them transmits. Nothing open-source was found for the non-S8 positions, the gearbox pins or the pre-ISO body computers.

### Cited Findings
- **xr25_diag** (GPL, 2016, C++/GTK): FT232RL plus receiver: BC557 PNP, emitter to VCC, 390 Ω base-emitter, 390 Ω + 1N4148 in series from base to the DATA pin, collector through an LED to RXD with 1.8 kΩ to ground; connector drawing labels pin 9 "DATA" and pin 2 "GND" (the accompanying sentence swaps J1/J2, the figure is the consistent one). Used on a 1992 R21 TXI. [H] - [hardware.tex](https://github.com/jalopezg-git/xr25_diag/blob/master/doc/hardware.tex), [repo](https://github.com/jalopezg-git/xr25_diag)
- **Renduinix** (Arduino, Jeep Renix): "just about any NPN transistor (2N3904), a 1k and 3.3k resistor"; 5 V -> 3.3 kΩ -> base, base also to ECU TX; 5 V -> 1 kΩ -> collector -> Arduino RX; "Pin D2-1 is the ECU TX output, it is open collector to ground". [H] - [Renduinix_v0.71.ino](https://github.com/NickInTimeFilms/Renduinix/blob/master/Renduinix_v0.71.ino)
- **XR25PC** (Windows, Visual Basic): "FTDI232 USB-to-TTL converter with some resistors and a transistor"; "only got two wires to car 12pin DLC connector: ground (pin2) and k-line (pin9)"; Rx line divided from 12 to 5 V; Fenix/Renix only, Magneti Marelli not supported; a "12-pin to 16-pin K-L adapter with K-line on pin 11" is needed for some extra functions. [snippet] - [digital-kaos thread](https://www.digital-kaos.co.uk/forums/showthread.php/165344-Renault-XR25PC-XR25-based-interface-and-software). Users build it from a VAG KKL 409.1 cable with three wires: "Pin 6 = +12V, Pin 2 = GND, Pin 9 = DATA"; versions 1.68/1.89, 32-bit only. [P] - [Passion Espace Club t=31072](https://www.passion-espace-club.com/viewtopic.php?t=31072)
- **Forum Super 5 DIY tester**: BC557, resistors, LED, 1N4001, FTDI adapter; uses "9 (Info calculateur) et 2 (masse voiture)"; car signal 0-12 V vs PC 0-5 V. [snippet] - [forum-super5](https://www.forum-super5.fr/index.php?%2Ftopic%2F18990-valise-de-diagnostic-xr25%2F=)
- **FenixViewer** (P. Quillon): cable "prise 11 voies: 2 (GND), 6 (+12 V), 9 (data)"; table of compatible Renix/Fenix ECUs. [snippet] - [FenixViewer](http://pquillon.chez-alice.fr/Fenix/fenixviewer.htm)
- **WiFENIX** (commercial Wi-Fi dongle, electronics/firmware by V. Preatoni, sold by French Youngtimer Parts): plugs into the 12-pin socket, SIEMENS/FENIX/RENIX 1/3/3B, 62,500 baud read-only, 9-16 V supply, stays in the car and sleeps with ignition off; profiles for Alpine GTA/A610 among others. [H, commercial] - [product page](https://french-youngtimer-parts.de/en-eu/products/wifenix-diagnosegerat)
- **FenixECU USB cable** is what Alpine owners buy as XR25 substitute; a Renault technician is quoted that on the A610 "although the connector has something like 9+ pins, there's only about 3 that are wired up". [P] - [renaultalpine.co.uk](https://www.renaultalpine.co.uk/viewtopic.php?f=2&t=7811)
- For ISO-generation computers on the 12-pin socket, hobbyists use ordinary KKL (K-line) cables with DDT2000 rather than XR25 emulators; ELM327 reported not to work on a 1998 Espace III. [P] - [Passion Espace Club t=16049](https://www.passion-espace-club.com/viewtopic.php?t=16049)

### Inferences
- The clone designs confirm the electrical minimum for the stream: one receiver on pin 9 referenced to pin 2, tolerant of 12 V, with its own pull-up. They say nothing about pins 1, 4, 5, 7, 8, 10, 11, 12 because their authors only targeted fiche-3 injection.
- A jumper-free board covering what the XR25 covered therefore needs, at minimum: receivers on 1, 4, 5, 7, 9, 11; open-drain transmit on 11 (K ISO), 10 (L ISO / "sélection diagnostic"), and - to be safe for the S4/S6/S7 products - on 1, 9 and 12; pin 8 left high-impedance or monitored (it is the lamp wire; shorting it to ground lights the lamp, and on capped looms it is common with 9/7). All of this is design inference from the pin lists above, not a documented XR25 behaviour.

### Gaps
- No project or document was found that decodes the gearbox (D01/D04/D14), cruise control (D02), ABS Bendix (D05) or memory-seat lines, nor any capture of what the XR25 sends in S2/S4/S5/S6/S7.
- Schematics of XR25PC and the Super 5 forum interface exist only as forum images that could not be opened; component values for them are unconfirmed.
