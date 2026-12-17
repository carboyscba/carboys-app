// FENIXOBD v1 - caja imprimible en 3D (diseño propio, parametrico)
//
// Partes (elegir con -D 'parte="..."' o cambiando la variable):
//   "base"     bandeja de abajo: sostiene la placa con 3 tornillos M2
//   "tapa"     tapa con ventanas para las luces, el boton y el USB-C
//   "enchufe"  enchufe que entra en la ficha de diagnostico de 12 vias
//   "boton"    capuchon del boton MARCAR (queda atrapado por la tapa)
//   "armado"   vista de todo armado (no se imprime)
//
// Variante de conexion al auto:
//   "directo"  el enchufe sale de la caja y la caja queda colgada de la ficha
//   "cable"    sale un cable redondo de 6 mm hacia una ficha comprada
//
// Medidas de la ficha: MEDIR la del auto y ajustar la seccion "ENCHUFE".
// Imprimir primero solo el enchufe (10 minutos) y probarlo.

parte = "armado";
variante = "directo";

$fn = 48;
e = 0.01;

// ---------------------------------------------------------------- PLACA ----
pcb_w = 66;      // largo de la placa (X)
pcb_h = 46;      // ancho de la placa (Y)
pcb_t = 1.6;
pcb_r = 3;       // radio de las esquinas
// agujeros de la placa (x, y medidos desde arriba a la izquierda de la placa)
agujeros = [[2.6, 43.4], [63.4, 43.4], [63.4, 36.0]];
// luces y boton (centros, mismas coordenadas)
led_ecu = [39.27, 3.85];
led_rec = [48.22, 3.85];
boton_c = [58.85, 4.65];
usb_y = 22.0;          // centro del XIAO
cables_y = 21.75;      // centro de la columna de puntos de los cables (J1..J8)

// ----------------------------------------------------------------- CAJA ----
pared = 2.4;
piso = 2.0;
techo = 2.0;
holgura = 0.4;         // entre placa y pared
margen_izq = 12.0;     // lugar para el enchufe y los terminales (lado izquierdo)
torre = 3.5;           // altura de los soportes debajo de la placa
alto_util = 14.0;      // lugar libre arriba de la placa (pulsador de 13 mm)
corte = 9.4;           // altura donde se juntan base y tapa
pestana = 1.2;         // mitad de la pared: encastre escalonado base/tapa
tol = 0.2;             // tolerancia de impresion

z_pcb0 = piso + torre;
z_pcb1 = z_pcb0 + pcb_t;
z_techo_in = z_pcb1 + alto_util;
alto = z_techo_in + techo;

// interior (coordenadas de la caja: X=0 en el borde izquierdo de la placa)
in_x0 = -holgura - margen_izq;
in_x1 = pcb_w + holgura;
in_y0 = -holgura;
in_y1 = pcb_h + holgura;
r_in = pcb_r + holgura;
r_out = r_in + pared;

// la placa se dibuja con Y hacia arriba: y_caja = pcb_h - y_placa
function P(p) = [p[0], pcb_h - p[1]];

// -------------------------------------------------------------- ENCHUFE ----
// Ficha Renault de 12 vias anterior a 1998: 4 filas x 3 columnas.
// Vista de FRENTE de la ficha del auto (lado de los contactos):
//    1   2   (3=guia)
//    4   5   6
//    7   8   9
//   10  11  12
paso_fila = 5.0;       // distancia entre filas (MEDIR)
paso_col = 5.0;        // distancia entre columnas (MEDIR)
borde_enchufe = 2.5;   // pared alrededor de los contactos
largo_enchufe = 12;    // cuanto sobresale de la caja
lamina = [3.0, 1.0];   // ranura para terminal macho de 2,8 x 0,8 mm (faston / Junior Power Timer)
lamina_girada = false; // true: la lamina queda parada (90 grados)
guia_d = 3.4;          // agujero para la guia (pin 3) de la ficha
usados = [1, 2, 6, 7, 8, 9, 10, 11];
ala = 1.8;             // ala interna que queda atrapada

enc_y = 3 * paso_fila + 2 * borde_enchufe;     // las 4 filas van a lo largo de Y
enc_z = 2 * paso_col + 2 * borde_enchufe;      // las 3 columnas, a lo alto
enc_cy = pcb_h - cables_y;
enc_cz = (piso + z_techo_in) / 2;

// posicion de cada pin en la cara del enchufe (mirando el enchufe de frente;
// queda en espejo respecto de la ficha del auto)
function pin_yz(n) = let(f = floor((n - 1) / 3), c = (n - 1) % 3)
    [(f - 1.5) * paso_fila, (1 - c) * paso_col];

module rbox(x0, y0, x1, y1, z0, z1, r) {
    translate([0, 0, z0]) linear_extrude(z1 - z0)
        hull() for (x = [x0 + r, x1 - r], y = [y0 + r, y1 - r]) translate([x, y]) circle(r);
}

module carcasa(z0, z1) {
    rbox(in_x0 - pared, in_y0 - pared, in_x1 + pared, in_y1 + pared, z0, z1, r_out);
}

module hueco(z0, z1, extra = 0) {
    rbox(in_x0 - extra, in_y0 - extra, in_x1 + extra, in_y1 + extra, z0, z1, r_in + extra);
}

module ventana_enchufe() {
    translate([in_x0 - pared - 1, enc_cy - enc_y / 2 - tol, enc_cz - enc_z / 2 - tol])
        cube([pared + 2, enc_y + 2 * tol, enc_z + 2 * tol]);
}

module agujero_cable() {
    translate([in_x0 - pared - 1, enc_cy, corte]) rotate([0, 90, 0]) cylinder(d = 6.0, h = pared + 2);
}

// USB-C del XIAO: el XIAO va soldado con sus pines (2,5 mm de separador)
usb_z = z_pcb1 + 2.5 + 1.0 + 1.6;
module usb() {
    translate([in_x1 - 1, pcb_h - usb_y, usb_z]) rotate([0, 90, 0])
        linear_extrude(pared + 3) hull() for (s = [-1, 1]) translate([0, s * 3.0]) circle(d = 7.0);
}

module texto(t, s, p, prof = 0.6) {
    translate([p[0], p[1], alto - prof]) linear_extrude(prof + e)
        text(t, size = s, font = "DejaVu Sans:style=Bold", halign = "center", valign = "center");
}

// ------------------------------------------------------------------ BASE ----
module base() {
    difference() {
        union() {
            difference() {
                carcasa(0, corte);
                hueco(piso, corte + e);
            }
            // media pared que encastra en la tapa (no invade el interior)
            difference() {
                hueco(corte - e, corte + 2, pestana);
                hueco(corte - 1, corte + 3, 0);
            }
            // soportes de la placa
            for (a = agujeros) translate([P(a)[0], P(a)[1], piso - e]) cylinder(d = 5.2, h = torre + e);
            // tope para el ala del enchufe
            if (variante == "directo")
                translate([in_x0 + ala + tol, enc_cy - enc_y / 2 - 3, piso - e]) cube([1.6, enc_y + 6, 3]);
        }
        // tornillos M2 desde abajo, cabeza embutida
        for (a = agujeros) translate([P(a)[0], P(a)[1], -e]) {
            cylinder(d = 2.3, h = 20);
            cylinder(d = 4.2, h = 1.8);
        }
        if (variante == "directo") ventana_enchufe(); else agujero_cable();
        usb();
        // patas: cuatro rebajes para pegar gomitas
        for (x = [in_x0 + 6, in_x1 - 6], y = [in_y0 + 6, in_y1 - 6]) translate([x, y, -e]) cylinder(d = 8.2, h = 0.6);
    }
}

// ------------------------------------------------------------------ TAPA ----
module tapa() {
    difference() {
        union() {
            difference() {
                carcasa(corte, alto);
                hueco(corte - e, z_techo_in);
                // lugar para la media pared de la base
                hueco(corte - e, corte + 2 + tol, pestana + tol);
            }
            if (variante == "directo")   // tope del enchufe, del lado de arriba
                translate([in_x0 + ala + tol, enc_cy - enc_y / 2 - 3, z_techo_in - 3]) cube([1.6, enc_y + 6, 3 + e]);
            // columnas que aprietan la placa contra los soportes
            for (a = agujeros) translate([P(a)[0], P(a)[1], z_pcb1 + tol]) cylinder(d = 5.0, h = z_techo_in - z_pcb1);
            // guia del boton
            translate([boton_c[0], pcb_h - boton_c[1], z_techo_in - 1.2]) cylinder(d = 10.5, h = 1.2 + e);
        }
        for (a = agujeros) translate([P(a)[0], P(a)[1], z_pcb1]) cylinder(d = 1.7, h = 10);
        usb();
        // luces y boton
        for (l = [led_ecu, led_rec]) translate([l[0], pcb_h - l[1], z_techo_in - 1]) cylinder(d = 3.2, h = 5);
        translate([boton_c[0], pcb_h - boton_c[1], z_techo_in - 2]) cylinder(d = 7.0, h = 5);
        translate([boton_c[0], pcb_h - boton_c[1], z_techo_in - 1.3]) cylinder(d = 9.6, h = 1.3 + e);
        if (variante == "directo") ventana_enchufe(); else agujero_cable();
        // grabados
        texto("FENIXOBD", 6.5, [20, pcb_h / 2 - 2]);
        texto("ECU", 2.6, [led_ecu[0], pcb_h - led_ecu[1] - 4.6], 0.5);
        texto("REC", 2.6, [led_rec[0], pcb_h - led_rec[1] - 4.6], 0.5);
        texto("MARCAR", 2.1, [boton_c[0] + 0.8, pcb_h - boton_c[1] - 7.0], 0.5);
        texto("XR25 · Fenix · Renix", 2.8, [20, pcb_h / 2 - 9], 0.5);
    }
}

// --------------------------------------------------------------- ENCHUFE ----
module enchufe() {
    difference() {
        union() {
            // cuerpo que sale de la caja
            translate([-largo_enchufe - pared, -enc_y / 2, -enc_z / 2]) cube([largo_enchufe + pared, enc_y, enc_z]);
            // ala interna
            translate([0, -enc_y / 2 - 3, -enc_z / 2 - ala]) cube([ala, enc_y + 6, enc_z + 2 * ala]);
        }
        for (n = usados) {
            p = pin_yz(n);
            translate([-largo_enchufe - pared - 1, p[0], p[1]])
                rotate([lamina_girada ? 90 : 0, 0, 0])
                    translate([0, -lamina[0] / 2, -lamina[1] / 2]) cube([largo_enchufe + pared + ala + 2, lamina[0], lamina[1]]);
            // encastre del terminal (lado de adentro)
            translate([-6, p[0], p[1]]) rotate([lamina_girada ? 90 : 0, 0, 0])
                translate([0, -2.1, -1.1]) cube([6 + ala + 1, 4.2, 2.2]);
        }
        // guia: pin 3
        p3 = pin_yz(3);
        translate([-largo_enchufe - pared - 1, p3[0], p3[1]]) rotate([0, 90, 0]) cylinder(d = guia_d, h = largo_enchufe + 1);
        // numeros grabados del lado de adentro
        for (n = usados) {
            p = pin_yz(n);
            translate([ala - 0.4, p[0] + 2.4, p[1] + 2.2]) rotate([90, 0, 90]) linear_extrude(0.5)
                text(str(n), size = 1.6, font = "DejaVu Sans:style=Bold", halign = "center", valign = "center");
        }
    }
}

// ----------------------------------------------------------------- BOTON ----
module boton() {
    // ala de 9 mm (adentro) + eje de 6,4 mm que asoma 1 mm por la tapa
    cylinder(d = 9.0, h = 1.0);
    cylinder(d = 6.4, h = 1.0 + techo + 1.0);
}

// ---------------------------------------------------------------- ARMADO ----
module placa() {
    color("#1f6b3a") translate([0, 0, z_pcb0]) linear_extrude(pcb_t)
        hull() for (x = [pcb_r, pcb_w - pcb_r], y = [pcb_r, pcb_h - pcb_r]) translate([x, y]) circle(pcb_r);
    // XIAO
    color("#2b2b2b") translate([pcb_w - 21.6, pcb_h - usb_y - 8.9, z_pcb1 + 2.5]) cube([21, 17.8, 1]);
    color("silver") translate([pcb_w - 7.6, pcb_h - usb_y - 4.5, z_pcb1 + 3.5]) cube([8.0, 9, 3.2]);
    color("#2b2b2b") translate([boton_c[0] - 3, pcb_h - boton_c[1] - 3, z_pcb1]) cube([6, 6, 3.5]);
    color("#444") translate([boton_c[0], pcb_h - boton_c[1], z_pcb1]) cylinder(d = 3.5, h = 13);
    color("#3a6cf4") translate([28, 1, z_pcb1]) cube([11.6, 4, 10.2]);
}

module armado(abierto = 12) {
    color("#262a33") base();
    placa();
    color("#30353f", abierto > 0 ? 0.92 : 1) translate([0, 0, abierto]) tapa();
    color("#e3b64c") translate([boton_c[0], pcb_h - boton_c[1], z_techo_in - 1 + abierto]) boton();
    if (variante == "directo")
        color("#d8d8d8") translate([in_x0, enc_cy, enc_cz]) enchufe();
}

if (parte == "base") base();
else if (parte == "tapa") translate([0, 0, alto]) rotate([180, 0, 0]) tapa();   // techo abajo para imprimir
else if (parte == "enchufe") rotate([0, -90, 0]) enchufe();                    // cara de los contactos abajo
else if (parte == "boton") boton();
else if (parte == "cerrada") armado(0);
else armado();
