// Tests de PC para fenix3.h: sincronismo, escape FF FF y formulas.
// Compilar y correr:  g++ -std=c++17 -Wall -o /tmp/test_parser tests/test_parser.cpp && /tmp/test_parser
#include "../firmware/clio_scanner/fenix3.h"
#include "../firmware/clio_scanner/tacho.h"

#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>

static int fails = 0;
#define CHECK(cond, msg)                                                   \
  do {                                                                     \
    if (!(cond)) {                                                         \
      printf("FALLO: %s (linea %d)\n", msg, __LINE__);                   \
      fails++;                                                             \
    }                                                                      \
  } while (0)

// Construye una trama Fenix 3 "logica" (sin escapes) con valores conocidos.
static std::vector<uint8_t> build_frame() {
  std::vector<uint8_t> f(40, 0);
  f[0] = 0xFF; f[1] = 0x00;
  f[2] = 0x72; f[3] = 0x04;                 // versiones
  f[4] = F3_IN_THROTTLE_0;                  // mariposa cerrada
  f[5] = F3_OUT_LAMBDA_LOOP | F3_OUT_PUMP_ENABLE;
  f[6] = 100;                               // MAP 400 mbar
  int period = 15000000 / 850;              // 850 rpm -> periodo 17647 = 0x44EF
  f[7] = period & 0xFF; f[8] = (period >> 8) & 0xFF;
  f[9] = 0xFF;                              // TPS 100 % (byte FF, se escapa en el cable)
  f[10] = 0;                                // sin fallas grupo 1
  f[11] = 3;                                // cliquetis
  int inj = 3500 / 2;                       // 3.5 ms -> 1750
  f[12] = inj & 0xFF; f[13] = (inj >> 8) & 0xFF;
  f[14] = 12;                               // avance 12 grados
  f[16] = F3_FAULT0_TPS_HIGH;               // una falla
  f[21] = 208;                              // agua: 208/1.6-40 = 90 C
  f[22] = 96;                               // aire: 96/1.6-40 = 20 C
  f[23] = 192;                              // bateria: 192/32+8 = 14.0 V
  f[24] = 150;                              // lambda 900 mV
  f[25] = 51;                               // ralenti 20 %
  f[28] = (uint8_t)~(1000 / 4);             // atmosferica 1000 mbar
  f[34] = 60;                               // 60 km/h
  return f;
}

// Codifica para el cable: cada FF de datos pasa a FF FF (menos el FF del encabezado).
static std::vector<uint8_t> wire_encode(const std::vector<uint8_t> &f) {
  std::vector<uint8_t> w;
  w.push_back(0xFF); w.push_back(0x00);
  for (size_t i = 2; i < f.size(); i++) {
    w.push_back(f[i]);
    if (f[i] == 0xFF) w.push_back(0xFF);
  }
  return w;
}

int main() {
  // --- Test 1: dos tramas seguidas, con un FF escapado en el medio ---
  auto frame = build_frame();
  auto wire = wire_encode(frame);
  CHECK(wire.size() == frame.size() + 1, "el FF del TPS debe escaparse como FF FF");

  fenix_sync_t s; fenix_sync_init(&s);
  uint8_t out[FENIX_MAX_FRAME];
  int got = 0, got_len = 0;
  // basura inicial para probar que se sincroniza igual
  const uint8_t junk[] = {0x12, 0xFF, 0x34, 0x00, 0x56};
  for (uint8_t c : junk) got += fenix_sync_feed(&s, c, out) ? 1 : 0;
  for (int rep = 0; rep < 3; rep++)
    for (uint8_t c : wire) { int n = fenix_sync_feed(&s, c, out); if (n) { got++; got_len = n; } }
  CHECK(got == 2, "3 tramas en el cable -> 2 entregadas (la ultima espera el proximo FF 00)");
  CHECK(got_len == (int)frame.size(), "largo des-escapado igual al logico");
  CHECK(s.sync_errors == 0, "sin errores de sincronismo");

  fenix3_data_t d;
  int complete = fenix3_decode(out, got_len, &d);
  CHECK(complete == 1, "trama completa");
  CHECK(d.rpm >= 849 && d.rpm <= 851, "rpm ~850");
  CHECK(d.map_mbar == 400, "MAP 400 mbar");
  CHECK(std::fabs(d.throttle_pct - 100.0f) < 0.1f, "TPS 100 %");
  CHECK(d.injection_us == 3500, "inyeccion 3500 us");
  CHECK(d.advance_deg == 12, "avance 12");
  CHECK(std::fabs(d.temp_water_c - 90.0f) < 0.01f, "agua 90 C");
  CHECK(std::fabs(d.temp_air_c - 20.0f) < 0.01f, "aire 20 C");
  CHECK(std::fabs(d.batt_v - 14.0f) < 0.01f, "bateria 14 V");
  CHECK(d.lambda_mv == 900, "lambda 900 mV");
  CHECK(std::fabs(d.idle_pct - 20.0f) < 0.1f, "ralenti 20 %");
  CHECK(d.atmos_mbar == 1000, "atmosferica 1000 mbar");
  CHECK(d.speed_kmh == 60, "60 km/h");
  CHECK(d.knock == 3, "cliquetis 3");
  CHECK((d.in_flags & F3_IN_THROTTLE_0) != 0, "flag mariposa cerrada");
  CHECK((d.out_flags & F3_OUT_LAMBDA_LOOP) != 0, "flag lazo lambda");
  CHECK(fenix3_fault_count(&d) == 1, "una falla activa");
  CHECK(d.fault0 == F3_FAULT0_TPS_HIGH, "falla TPS alto");

  // --- Test 2: trama corta (ECU con mapa distinto) no debe romper nada ---
  uint8_t shortf[10] = {0xFF, 0x00, 1, 2, 3, 4, 5, 6, 7, 8};
  complete = fenix3_decode(shortf, 10, &d);
  CHECK(complete == 0, "trama corta -> incompleta");
  CHECK(d.map_mbar == 4 * 5, "campos presentes se decodifican igual");

  // --- Test 3: archivo real grabado de una Fenix 52 bytes (R21 TXI) ---
  // Sirve para validar sincronismo y escape con datos de un auto real.
  const char *path = getenv("FENIX_SAMPLE");
  if (path) {
    FILE *fp = fopen(path, "rb");
    if (fp) {
      fenix_sync_t s2; fenix_sync_init(&s2);
      int c, n = 0, last_len = 0, bad_len = 0;
      while ((c = fgetc(fp)) != EOF) {
        int l = fenix_sync_feed(&s2, (uint8_t)c, out);
        if (l) { n++; last_len = l; if (l != 52) bad_len++; }
      }
      fclose(fp);
      printf("archivo real: %d tramas, ultima de %d bytes, %d con largo != 52, %u err sync\n",
             n, last_len, bad_len, s2.sync_errors);
      CHECK(n >= 31, "al menos 31 tramas completas del archivo de 32");
      CHECK(bad_len == 0, "todas las tramas de 52 bytes");
    }
  }

  // --- Test 4: validador rechaza tramas de otro largo, otro encabezado y saltos imposibles ---
  {
    fenix_validator_t v; fenix_validator_init(&v);
    auto fr = build_frame(); fenix3_data_t dd; fenix3_decode(fr.data(), fr.size(), &dd);
    int acc = 0;
    for (int i = 0; i < 8; i++) acc += fenix_validate(&v, fr.data(), fr.size(), &dd, 100 * i);
    CHECK(acc == 4, "las primeras 4 se usan para aprender, las otras 4 se aceptan");
    CHECK(v.ref_len == (int)fr.size() && v.ref_b2 == 0x72 && v.ref_b3 == 0x04, "aprendio largo y encabezado");
    auto merged = fr; merged.insert(merged.end(), fr.begin() + 2, fr.end()); fenix3_decode(merged.data(), merged.size(), &dd);
    CHECK(fenix_validate(&v, merged.data(), merged.size(), &dd, 900) == 0, "trama doble (largo distinto) rechazada");
    auto badhdr = fr; badhdr[2] = 0x10; fenix3_decode(badhdr.data(), badhdr.size(), &dd);
    CHECK(fenix_validate(&v, badhdr.data(), badhdr.size(), &dd, 1000) == 0, "encabezado distinto rechazado");
    auto jump = fr; jump[23] = 0; fenix3_decode(jump.data(), jump.size(), &dd); // bateria 8 V de golpe
    CHECK(fenix_validate(&v, jump.data(), jump.size(), &dd, 1100) == 0, "salto de bateria imposible rechazado");
    fenix3_decode(fr.data(), fr.size(), &dd);
    CHECK(fenix_validate(&v, fr.data(), fr.size(), &dd, 1200) == 1, "trama normal aceptada despues");
    CHECK(v.rejected == 7 && v.accepted == 5, "contadores: 4 aprendizaje + 3 rechazos, 5 aceptadas");
  }

  // --- Test 5: cuentavueltas con rebotes de bobina despues de cada chispa ---
  {
    // sim(): 3 s de chispas (2 por vuelta). Despues de cada chispa, flancos de
    // rebote a los tiempos de ring[] que caigan antes de max_frac del periodo.
    // keep_every = 2 simula un cable que pierde una de cada dos chispas.
    auto sim = [](int rpm, int ecu_rpm, double max_frac, int keep_every, unsigned *ign) {
      tacho_t t; tacho_init(&t);
      if (ecu_rpm) tacho_set_ref(&t, ecu_rpm, 2);
      double period_us = 60e6 / (rpm * 2.0), ts = 1000;
      int n = (int)(3e6 / period_us);
      uint32_t base = 0;
      for (int i = 0; i < n; i++) {
        base = (uint32_t)ts;
        ts += period_us;
        if (i % keep_every) continue;
        tacho_edge(&t, base);
        const double ring[] = {1600, 1900, 2300, 2600};
        for (double r : ring) if (r < period_us * max_frac) tacho_edge(&t, base + (uint32_t)r);
        if (i == n / 2) tacho_take_rpm(&t, base, 2); // descarta el arranque
      }
      if (ign) *ign = t.ignored;
      return tacho_take_rpm(&t, base, 2);
    };
    const int rpms[] = {800, 1500, 3000, 3500, 4500, 6000, 7000};
    for (int rpm : rpms) {
      unsigned ign = 0;
      int m = sim(rpm, rpm, 0.5, 1, &ign);  // con referencia de la ECU, rebote largo
      double err = std::fabs(m - rpm) / rpm;
      printf("tacho %4d rpm -> medido %4d (%.1f %%), rebotes ignorados %u\n", rpm, m, err * 100, ign);
      CHECK(err < 0.01, "con rpm de la ECU: mide bien pese a rebotes largos");
      int m2 = sim(rpm, 0, 0.35, 1, nullptr); // sin ECU, rebote normal
      CHECK(std::fabs(m2 - rpm) / rpm < 0.01, "sin ECU: mide bien con rebote normal");
    }
    // Cable que pierde una de cada dos chispas a 5000 rpm: debe medir ~2500,
    // aunque la ECU diga 5000 (la referencia no tapa la falla).
    int half = sim(5000, 5000, 0.5, 2, nullptr);
    printf("tacho con pulsos perdidos: ECU 5000 -> cable %d\n", half);
    CHECK(half >= 2450 && half <= 2550, "pulsos perdidos se ven como rpm de menos");
    // Arranque enganchado a un rebote (sin ECU): se corrige solo
    tacho_t t; tacho_init(&t);
    double period_us = 60e6 / (2000 * 2.0);
    uint32_t ts = 5000;
    tacho_edge(&t, ts + 1700);
    for (int i = 1; i < 40; i++) {
      uint32_t bb = ts + (uint32_t)(i * period_us);
      tacho_edge(&t, bb);
      tacho_edge(&t, bb + 1700);
      if (i == 10) tacho_take_rpm(&t, bb, 2);
    }
    int r = tacho_take_rpm(&t, ts + (uint32_t)(39 * period_us), 2);
    CHECK(r >= 1980 && r <= 2020, "se re-engancha a la chispa real despues de arrancar en un rebote");
    CHECK(tacho_take_rpm(&t, ts + (uint32_t)(39 * period_us) + 600000, 2) == 0, "sin chispas = 0 rpm");
  }
  if (fails == 0) printf("OK: todos los tests pasaron\n");
  return fails ? 1 : 0;
}
