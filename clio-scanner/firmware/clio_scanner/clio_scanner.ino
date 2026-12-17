/*
 * clio_scanner.ino - FENIXOBD: scanner XR25 para ECUs Siemens/Renix
 *                    (Fenix 1/3/3B, probado en Clio Williams) con ESP32.
 *
 * Que hace:
 *   1. Lee el flujo de diagnostico de la ECU (pin 9 de la ficha de 12 pines)
 *      por UART2 a 62500 baudios 8N1, a traves del adaptador de nivel
 *      (ver docs/CIRCUITO.md).
 *   2. Sincroniza y decodifica las tramas (fenix3.h).
 *   3. Levanta una red WiFi propia "FENIXOBD" y sirve la app FENIXOBD
 *      (dashboard/v2, comprimida con gzip en index_html.h) en http://192.168.4.1
 *   4. Expone /data.json con la ultima trama decodificada + cruda.
 *   5. Mide la señal del cuentavueltas (cable rosa del tablero) en GPIO4 y la
 *      compara con las rpm de la ECU (tacho.h, ver docs/CUENTAVUELTAS.md).
 *   6. Caja negra: graba sola en la flash (LittleFS); con la memoria llena
 *      borra la grabacion mas vieja que no este protegida. Marcas (/mark) en
 *      la columna "evento". Actualizacion de firmware por WiFi (/update).
 *
 * Placas: "ESP32 Dev Module" (ESP32 clasico, WROOM) y "ESP32S3 Dev Module"
 * (ESP32-S3 DevKitC). El mismo codigo compila para las dos.
 *
 * Pines por defecto:
 *   GPIO16        <- salida del adaptador de nivel (señal de la ECU)
 *   GPIO4         <- sonda del cuentavueltas (opcional; sin sonda no molesta)
 *   LED           -> ESP32 clasico: LED azul en GPIO2. ESP32-S3: LED RGB de
 *                    la placa (GPIO48). Titila sin señal, fijo con sincronismo.
 */

#include <DNSServer.h>
#include <FS.h>
#include <LittleFS.h>
#include <Preferences.h>
#include <WebServer.h>
#include <Update.h>
#include <esp_flash.h>
#include <WiFi.h>
#include <vector>

#include "fenix3.h"
#define TACHO_ATTR IRAM_ATTR
#include "tacho.h"
#include "index_html.h"

// ---------------------------------------------------------------- config ----
#define FW_VERSION "0.6.0"
// Placa: la propia FENIXOBD v1 (Seeed XIAO ESP32-S3) o una placa de desarrollo
// con el circuito armado aparte (ESP32-S3 DevKitC / ESP32 clasico).
#if defined(ARDUINO_XIAO_ESP32S3)
#define BOARD_NAME "FENIXOBD v1"
#define BOARD_FENIXOBD 1
#define PIN_KLINE_RX 3     // D2  linea Renix / Fenix (pin 9 del conector)
#define PIN_TACH_IN 4      // D3  sonda del cuentavueltas
#define PIN_K_RX 5         // D4  linea K (reservado)
#define PIN_K_TX 6         // D5  linea K (reservado)
#define PIN_L_TX 7         // D8  linea L (reservado)
#define PIN_LED_ECU 8      // D9  luz verde
#define PIN_LED_REC 9      // D10 luz roja
#define PIN_BTN 44         // D7  pulsador MARCAR (a masa)
#define PIN_ADC_VBAT 1     // D0  bateria, divisor 100k/22k despues del diodo
#define PIN_ADC_P8 2       // D1  pin 8 del conector, divisor 100k/22k
#define ADC_FACTOR (122.0f / 22.0f)
#define VBAT_DIODE 0.30f   // caida del 1N5819 de entrada
#else
#define BOARD_NAME "placa de desarrollo"
#define PIN_KLINE_RX 16
#define PIN_LED 2
#define PIN_TACH_IN 4
#endif
#define KLINE_BAUD 62500
#define AP_SSID "FENIXOBD"
#define AP_PASS "williams2000" // minimo 8 caracteres; cambiar si se quiere
#define USB_BAUD 115200

HardwareSerial ECU(2);
WebServer server(80);
DNSServer dns;
Preferences prefs;

// --------------------------------------------------------------- estado ----
static fenix_sync_t sync_state;
static fenix3_data_t data;
static fenix_validator_t validator;
static uint32_t ok_this_sec = 0, bad_this_sec = 0, ok_ps = 0, bad_ps = 0;
static uint8_t last_frame[FENIX_MAX_FRAME];
static int last_len = 0;
static uint32_t last_frame_ms = 0;
static uint32_t frames_this_sec = 0, bytes_this_sec = 0;
static uint32_t fps = 0, bps = 0, sec_mark = 0;
static bool cfg_invert = false;
static bool cfg_rawdump = false;
static bool cfg_autorec = true;   // grabar solo cuando la ECU transmite
static uint32_t cfg_rec_hz = 5;   // muestras por segundo en el log
static uint32_t cfg_tppr = 2;     // chispas por vuelta en el cable del cuentavueltas (4 cil = 2)

// ---- cuentavueltas (sonda en GPIO4) ----
static tacho_t tacho;
static portMUX_TYPE tach_mux = portMUX_INITIALIZER_UNLOCKED;
static int tach_rpm = 0;
static uint32_t tach_edges_ps = 0, tach_ign_ps = 0, tach_prev_edges = 0, tach_prev_ign = 0;
static void IRAM_ATTR tach_isr() {
  uint32_t t = micros();
  portENTER_CRITICAL_ISR(&tach_mux);
  tacho_edge(&tacho, t);
  portEXIT_CRITICAL_ISR(&tach_mux);
}

// ---- grabacion de logs en la flash del ESP32 (LittleFS) ----
static File log_file;
static bool rec_on = false;
static bool rec_auto_started = false;
static String rec_name;
static uint32_t rec_rows = 0, rec_last_ms = 0, rec_flush_ms = 0, rec_start_ms = 0;
static char phone_time[24] = "";       // "AAAA-MM-DD_HHMM" que manda el tablero
static uint32_t phone_time_ms = 0;
static bool fs_ok = false;
#define REC_MIN_FREE 32768        // por debajo de esto se libera lugar
#define REC_KEEP_FREE 131072      // lugar que se deja libre al borrar viejas
static char pending_mark[128] = "";  // marca que se escribe en la proxima fila
static uint32_t pending_mark_ms = 0;
static uint32_t ota_size = 0;
static bool ota_ok = false;
static String ota_err;

static void start_kline() {
  ECU.end();
  ECU.setRxBufferSize(2048);
  // begin(baud, config, rx, tx, invert): tx=-1 porque solo escuchamos.
  ECU.begin(KLINE_BAUD, SERIAL_8N1, PIN_KLINE_RX, -1, cfg_invert);
  fenix_sync_init(&sync_state);
  fenix_validator_init(&validator);
  Serial.printf("[kline] UART2 %d baudios 8N1, RX=GPIO%d, invertido=%d\n", KLINE_BAUD, PIN_KLINE_RX, cfg_invert);
}

static void load_config() {
  prefs.begin("clio", false);
  cfg_invert = prefs.getBool("invert", false);
  cfg_rawdump = prefs.getBool("rawdump", false);
  cfg_autorec = prefs.getBool("autorec", true);
  cfg_rec_hz = prefs.getUInt("rechz", 5);
  cfg_tppr = prefs.getUInt("tppr", 2);
  if (cfg_tppr < 1 || cfg_tppr > 8) cfg_tppr = 2;
  if (cfg_rec_hz < 1) cfg_rec_hz = 1;
  if (cfg_rec_hz > 20) cfg_rec_hz = 20;
}

static void save_config() {
  prefs.putBool("invert", cfg_invert);
  prefs.putBool("rawdump", cfg_rawdump);
  prefs.putBool("autorec", cfg_autorec);
  prefs.putUInt("rechz", cfg_rec_hz);
  prefs.putUInt("tppr", cfg_tppr);
}

static bool synced_now() { return last_len > 0 && (millis() - last_frame_ms) < 1500; }

// ------------------------------------------------------------ grabacion ----
static size_t fs_free() { return fs_ok ? (LittleFS.totalBytes() - LittleFS.usedBytes()) : 0; }

static bool name_ok(const String &n) {
  if (n.length() < 5 || n.length() > 40 || !n.endsWith(".csv")) return false;
  for (size_t i = 0; i < n.length(); i++) {
    char c = n[i];
    if (!(isalnum((unsigned char)c) || c == '_' || c == '-' || c == '.')) return false;
  }
  return n.indexOf("..") < 0;
}

static const char *CSV_HEADER =
    "t_ms,hora,rpm,tps,adv,map,inj,lambda,agua,aire,batt,idle,idle_per,knock,knock_delay,atmos,afr,spd,in,out,"
    "f0,f1,f2,f3,f4,fug,prog,calib,len,tacho,raw,evento\n";

// ---- grabaciones protegidas: lista en /prot.lst (un nombre por linea) ----
static bool prot_has(const String &n) {
  File f = LittleFS.open("/prot.lst", FILE_READ);
  if (!f) return false;
  bool found = false;
  while (f.available() && !found) { String l = f.readStringUntil('\n'); l.trim(); found = (l == n); }
  f.close();
  return found;
}
static void prot_set(const String &n, bool on) {
  std::vector<String> names;
  File f = LittleFS.open("/prot.lst", FILE_READ);
  if (f) {
    while (f.available()) { String l = f.readStringUntil('\n'); l.trim(); if (l.length() && l != n && LittleFS.exists("/" + l)) names.push_back(l); }
    f.close();
  }
  if (on) names.push_back(n);
  f = LittleFS.open("/prot.lst", FILE_WRITE);
  if (!f) return;
  for (auto &x : names) f.print(x + "\n");
  f.close();
}

// Numero de orden de una grabacion: "log_0012_....csv" -> 12. Los nombres viejos
// ("log_2026-12-10_1530.csv") o desconocidos cuentan como 0: se borran primero.
static long log_order(const String &n) {
  if (!n.startsWith("log_")) return 0;
  long v = 0;
  size_t i = 4;
  while (i < n.length() && isdigit((unsigned char)n[i])) v = v * 10 + (n[i++] - '0');
  if (i == 4 || i >= n.length() || n[i] == '-') return 0;
  return v;
}

// Caja negra circular: borra las grabaciones mas viejas sin proteger hasta
// que queden `need` bytes libres. Devuelve false si no alcanzo.
static bool fs_make_room(size_t need) {
  while (fs_ok && fs_free() < need) {
    String victim;
    long best = 0x7fffffff;
    File root = LittleFS.open("/");
    File f = root.openNextFile();
    while (f) {
      String n = String(f.name());
      if (n.startsWith("/")) n = n.substring(1);
      if (n.endsWith(".csv") && !(rec_on && n == rec_name) && !prot_has(n)) {
        long o = log_order(n);
        if (o < best || (o == best && n < victim)) { best = o; victim = n; }
      }
      f = root.openNextFile();
    }
    if (!victim.length()) return false;
    Serial.printf("[log] memoria llena: se borra %s\n", victim.c_str());
    LittleFS.remove("/" + victim);
  }
  return true;
}

static bool rec_start(bool automatic) {
  if (rec_on || !fs_ok) return false;
  if (fs_free() < REC_KEEP_FREE && !fs_make_room(REC_KEEP_FREE) && fs_free() < REC_MIN_FREE) {
    Serial.println("[log] sin espacio (todo protegido), no se graba");
    return false;
  }
  char name[48];
  uint32_t n = prefs.getUInt("lognum", 0) + 1;
  prefs.putUInt("lognum", n);
  if (phone_time[0] && (millis() - phone_time_ms) < 3600000UL) {
    snprintf(name, sizeof(name), "/log_%04lu_%s.csv", (unsigned long)n, phone_time);
    phone_time[0] = 0; // usar una sola vez (la app manda la hora cada 30 s)
  } else {
    snprintf(name, sizeof(name), "/log_%04lu.csv", (unsigned long)n);
  }
  if (LittleFS.exists(name)) LittleFS.remove(name);
  log_file = LittleFS.open(name, FILE_WRITE);
  if (!log_file) { Serial.printf("[log] no se pudo crear %s\n", name); return false; }
  log_file.print(CSV_HEADER);
  rec_on = true;
  rec_auto_started = automatic;
  rec_name = String(name + 1);
  rec_rows = 0;
  rec_last_ms = 0;
  rec_start_ms = millis();
  rec_flush_ms = millis();
  Serial.printf("[log] grabando en %s (%s)\n", name, automatic ? "auto" : "manual");
  return true;
}

static void rec_stop() {
  if (!rec_on) return;
  log_file.flush();
  log_file.close();
  rec_on = false;
  Serial.printf("[log] cerrado %s: %lu filas\n", rec_name.c_str(), (unsigned long)rec_rows);
}

// Escribe una fila con la ultima trama. Se llama al recibir cada trama; respeta cfg_rec_hz.
static void rec_row() {
  if (!rec_on) return;
  uint32_t now = millis();
  if (rec_last_ms && (now - rec_last_ms) < (1000 / cfg_rec_hz)) return;
  rec_last_ms = now;
  static char raw[FENIX_MAX_FRAME * 2 + 1];
  int p = 0;
  for (int i = 0; i < last_len; i++) p += snprintf(raw + p, sizeof(raw) - p, "%02X", last_frame[i]);
  raw[p] = 0;
  // marca pendiente (si llego hace mas de 10 s sin grabar, se descarta)
  const char *ev = "";
  if (pending_mark[0] && (now - pending_mark_ms) < 10000UL) ev = pending_mark;
  static char row[840];
  snprintf(row, sizeof(row),
           "%lu,,%d,%.1f,%d,%d,%.2f,%d,%.1f,%.1f,%.2f,%.1f,%u,%u,%u,%d,%u,%d,%u,%u,%u,%u,%u,%u,%u,%u,%u,%u,%d,%d,%s,%s\n",
           (unsigned long)(now - rec_start_ms), data.rpm, data.throttle_pct, data.advance_deg, data.map_mbar,
           data.injection_us / 1000.0f, data.lambda_mv, data.temp_water_c, data.temp_air_c, data.batt_v,
           data.idle_pct, data.idle_period, data.knock, data.knock_delay, data.atmos_mbar, data.afr_correction,
           data.speed_kmh, data.in_flags, data.out_flags, data.fault0, data.fault1, data.fault2, data.fault3,
           data.fault4, data.fault_fugitive, data.program_vrsn, data.calib_vrsn, last_len, tach_rpm, raw, ev);
  pending_mark[0] = 0;
  log_file.print(row);
  rec_rows++;
  if (now - rec_flush_ms > 2000) {
    log_file.flush();
    rec_flush_ms = now;
    if (fs_free() < REC_MIN_FREE && !fs_make_room(REC_KEEP_FREE) && fs_free() < REC_MIN_FREE / 2) {
      Serial.println("[log] flash llena y todo protegido, se detiene la grabacion");
      rec_stop();
    }
  }
}

// Grabacion automatica: arranca cuando hay sincronismo, para a los 60 s sin señal.
static bool rec_user_stopped = false;   // parada a mano: no rearrancar hasta perder la señal
static void rec_auto_tick() {
  if (!synced_now()) rec_user_stopped = false;
  if (!cfg_autorec) return;
  if (!rec_on && synced_now() && !rec_user_stopped) rec_start(true);
  else if (rec_on && rec_auto_started && last_len > 0 && (millis() - last_frame_ms) > 60000UL) rec_stop();
}

// LED de estado: en el ESP32-S3 DevKitC es un LED RGB direccionable (GPIO48);
// en el ESP32 clasico es un LED comun en GPIO2.
static void led_set(bool on) {
#if defined(BOARD_FENIXOBD)
  digitalWrite(PIN_LED_ECU, on ? HIGH : LOW);
#elif defined(RGB_BUILTIN)
  if (on) rgbLedWrite(RGB_BUILTIN, 0, 24, 0);   // verde fijo = sincronizado
  else rgbLedWrite(RGB_BUILTIN, 0, 0, 0);
#else
  digitalWrite(PIN_LED, on ? HIGH : LOW);
#endif
}
static void led_blink(uint32_t now) {
#if defined(BOARD_FENIXOBD)
  digitalWrite(PIN_LED_ECU, (now % 2000) < 80);   // destello corto cada 2 s = esperando a la ECU
#elif defined(RGB_BUILTIN)
  rgbLedWrite(RGB_BUILTIN, ((now / 250) % 2) ? 24 : 0, 0, ((now / 250) % 2) ? 0 : 12); // rojo/azul = sin señal
#else
  digitalWrite(PIN_LED, (now / 250) % 2);
#endif
}

// --------------------------------------------- placa FENIXOBD: extras ----
static float vin_v = 0, p8_v = 0;
static uint32_t mark_flash_ms = 0;
static void handle_mark_text(const char *t);
#if defined(BOARD_FENIXOBD)
static void board_init() {
  pinMode(PIN_LED_ECU, OUTPUT);
  pinMode(PIN_LED_REC, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  analogSetAttenuation(ADC_11db);
  // la linea K y la L quedan en reposo (transistores apagados)
  pinMode(PIN_K_TX, OUTPUT); digitalWrite(PIN_K_TX, LOW);
  pinMode(PIN_L_TX, OUTPUT); digitalWrite(PIN_L_TX, LOW);
  pinMode(PIN_K_RX, INPUT);
}
static void board_tick(uint32_t now) {
  // tensiones, promediadas
  static uint32_t adc_mark = 0;
  if (now - adc_mark >= 100) {
    adc_mark = now;
    float v = analogReadMilliVolts(PIN_ADC_VBAT) / 1000.0f * ADC_FACTOR;
    float q = analogReadMilliVolts(PIN_ADC_P8) / 1000.0f * ADC_FACTOR;
    if (v > 1.0f) v += VBAT_DIODE;
    vin_v = vin_v == 0 ? v : vin_v * 0.8f + v * 0.2f;
    p8_v = p8_v == 0 ? q : p8_v * 0.8f + q * 0.2f;
  }
  // pulsador: toque corto = marca, apretado 2 s = grabar / dejar de grabar
  static bool prev = true;
  static uint32_t down_ms = 0;
  static bool long_done = false;
  bool b = digitalRead(PIN_BTN);
  if (prev && !b) { down_ms = now; long_done = false; }
  if (!b && !long_done && now - down_ms > 2000) {
    long_done = true;
    if (rec_on) { rec_stop(); rec_user_stopped = true; } else rec_start(false);
  }
  if (!prev && b && !long_done && now - down_ms > 40) handle_mark_text("BOTON");
  prev = b;
  // luz roja: fija grabando, parpadeo rapido al marcar
  bool red = rec_on;
  if (now - mark_flash_ms < 600) red = ((now - mark_flash_ms) / 100) % 2 == 0;
  digitalWrite(PIN_LED_REC, red ? HIGH : LOW);
}
#else
static void board_init() {}
static void board_tick(uint32_t) {}
#endif

// ------------------------------------------------------------- handlers ----
static void handle_root() {
  server.sendHeader("Cache-Control", "no-cache");
  server.sendHeader("Content-Encoding", "gzip");
  server.send_P(200, "text/html; charset=utf-8", (const char *)INDEX_HTML_GZ, INDEX_HTML_GZ_LEN);
}

static void handle_data() {
  static char buf[1600];
  static char raw[FENIX_MAX_FRAME * 2 + 1];
  int p = 0;
  for (int i = 0; i < last_len; i++) p += snprintf(raw + p, sizeof(raw) - p, "%02X", last_frame[i]);
  raw[p] = 0;

  int n = snprintf(
      buf, sizeof(buf),
      "{\"sync\":%d,\"fps\":%u,\"bps\":%u,\"errs\":%u,\"frames\":%u,\"len\":%d,\"complete\":%d,"
      "\"prog\":%u,\"calib\":%u,\"rpm\":%d,\"tps\":%.1f,\"adv\":%d,\"map\":%d,\"inj\":%.2f,"
      "\"lambda\":%d,\"agua\":%.1f,\"aire\":%.1f,\"batt\":%.2f,\"idle\":%.1f,\"idle_per\":%u,"
      "\"knock\":%u,\"knock_delay\":%u,\"atmos\":%d,\"afr\":%u,\"spd\":%d,\"in\":%u,\"out\":%u,"
      "\"f0\":%u,\"f1\":%u,\"f2\":%u,\"f3\":%u,\"f4\":%u,\"fug\":%u,\"t\":%lu,"
      "\"rec\":%d,\"recfile\":\"%s\",\"recrows\":%lu,\"free\":%lu,\"total\":%lu,"
      "\"ok\":%u,\"bad\":%u,\"rejected\":%lu,\"reflen\":%d,"
      "\"tach\":%d,\"tach_e\":%lu,\"tach_i\":%lu,\"tppr\":%u,\"vin\":%.2f,\"p8\":%.2f,\"raw\":\"%s\"}",
      synced_now() ? 1 : 0, fps, bps, sync_state.sync_errors, sync_state.frames, last_len, data.complete,
      data.program_vrsn, data.calib_vrsn, data.rpm, data.throttle_pct, data.advance_deg, data.map_mbar,
      data.injection_us / 1000.0f, data.lambda_mv, data.temp_water_c, data.temp_air_c, data.batt_v,
      data.idle_pct, data.idle_period, data.knock, data.knock_delay, data.atmos_mbar, data.afr_correction,
      data.speed_kmh, data.in_flags, data.out_flags, data.fault0, data.fault1, data.fault2, data.fault3,
      data.fault4, data.fault_fugitive, (unsigned long)millis(), rec_on ? 1 : 0, rec_on ? rec_name.c_str() : "",
      (unsigned long)rec_rows, (unsigned long)fs_free(), (unsigned long)(fs_ok ? LittleFS.totalBytes() : 0),
      ok_ps, bad_ps, (unsigned long)validator.rejected, validator.ref_len,
      tach_rpm, (unsigned long)tach_edges_ps, (unsigned long)tach_ign_ps, (unsigned)cfg_tppr, vin_v, p8_v, raw);
  (void)n;
  server.sendHeader("Cache-Control", "no-cache");
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "application/json", buf);
}

// Tamaño real del chip de flash (el .bin puede estar armado para menos)
static uint32_t flash_real_size() {
  uint32_t sz = 0;
  if (esp_flash_get_physical_size(NULL, &sz) != ESP_OK || !sz) sz = ESP.getFlashChipSize();
  return sz;
}

static void handle_config() {
  bool changed = false;
  if (server.hasArg("invert")) { cfg_invert = server.arg("invert") == "1"; changed = true; }
  if (server.hasArg("rawdump")) { cfg_rawdump = server.arg("rawdump") == "1"; changed = true; }
  bool line_changed = changed;
  if (server.hasArg("autorec")) { cfg_autorec = server.arg("autorec") == "1"; changed = true; }
  if (server.hasArg("hz")) { int h = server.arg("hz").toInt(); if (h >= 1 && h <= 20) { cfg_rec_hz = h; changed = true; } }
  if (server.hasArg("tppr")) { int k = server.arg("tppr").toInt(); if (k >= 1 && k <= 8) { cfg_tppr = k; changed = true; } }
  if (changed) save_config();
  if (line_changed) start_kline();
  char buf[420];
  snprintf(buf, sizeof(buf),
           "{\"invert\":%d,\"rawdump\":%d,\"autorec\":%d,\"hz\":%u,\"tppr\":%u,\"fw\":\"%s\",\"ip\":\"%s\",\"rxpin\":%d,\"baud\":%d,"
           "\"chip\":\"%s\",\"flash\":%lu,\"fs\":%lu,\"app_max\":%lu,\"ssid\":\"%s\",\"board\":\"%s\"}",
           cfg_invert, cfg_rawdump, cfg_autorec, (unsigned)cfg_rec_hz, (unsigned)cfg_tppr, FW_VERSION,
           WiFi.softAPIP().toString().c_str(), PIN_KLINE_RX, KLINE_BAUD, ESP.getChipModel(),
           (unsigned long)flash_real_size(), (unsigned long)(fs_ok ? LittleFS.totalBytes() : 0),
           (unsigned long)ESP.getFreeSketchSpace(), AP_SSID, BOARD_NAME);
  server.send(200, "application/json", buf);
}

// /rec            -> estado
// /rec?start=1    -> empezar a grabar (manual)
// /rec?stop=1     -> detener
static void handle_rec() {
  if (server.hasArg("start")) rec_start(false);
  if (server.hasArg("stop")) { rec_stop(); rec_user_stopped = true; }
  char buf[200];
  snprintf(buf, sizeof(buf), "{\"on\":%d,\"file\":\"%s\",\"rows\":%lu,\"free\":%lu,\"total\":%lu}", rec_on ? 1 : 0,
           rec_on ? rec_name.c_str() : "", (unsigned long)rec_rows, (unsigned long)fs_free(),
           (unsigned long)(fs_ok ? LittleFS.totalBytes() : 0));
  server.send(200, "application/json", buf);
}

// /time?t=AAAA-MM-DD_HHMM  -> el tablero manda la hora del celular para nombrar los logs
static void handle_time() {
  String t = server.arg("t");
  if (t.length() >= 10 && t.length() < sizeof(phone_time)) {
    bool ok = true;
    for (size_t i = 0; i < t.length(); i++) if (!(isalnum((unsigned char)t[i]) || t[i] == '-' || t[i] == '_')) ok = false;
    if (ok) { strncpy(phone_time, t.c_str(), sizeof(phone_time) - 1); phone_time_ms = millis(); }
  }
  server.send(200, "text/plain", "ok");
}

// /logs -> lista JSON de archivos grabados
static void handle_logs() {
  String out = "[";
  if (fs_ok) {
    File root = LittleFS.open("/");
    File f = root.openNextFile();
    bool first = true;
    while (f) {
      String n = String(f.name());
      if (n.startsWith("/")) n = n.substring(1);
      if (n.endsWith(".csv")) {
        if (!first) out += ",";
        first = false;
        out += "{\"name\":\"" + n + "\",\"size\":" + String((unsigned long)f.size()) +
               ",\"rec\":" + String((rec_on && n == rec_name) ? 1 : 0) + ",\"prot\":" + String(prot_has(n) ? 1 : 0) +
               ",\"n\":" + String(log_order(n)) + "}";
      }
      f = root.openNextFile();
    }
  }
  out += "]";
  server.send(200, "application/json", out);
}

// /logs/download?f=nombre.csv -> el archivo como descarga normal
static void handle_log_download() {
  String n = server.arg("f");
  if (!name_ok(n) || !LittleFS.exists("/" + n)) { server.send(404, "text/plain", "no existe"); return; }
  if (rec_on && n == rec_name) log_file.flush();
  File f = LittleFS.open("/" + n, FILE_READ);
  if (!f) { server.send(500, "text/plain", "error"); return; }
  bool view = server.hasArg("view");
  server.sendHeader("Content-Disposition", String(view ? "inline" : "attachment") + "; filename=\"" + n + "\"");
  server.sendHeader("Cache-Control", "no-cache");
  server.streamFile(f, view ? "text/plain; charset=utf-8" : "text/csv");
  f.close();
}

// /logs/delete?f=nombre.csv   /logs/delete?all=1
static void handle_log_delete() {
  if (server.hasArg("all")) {
    rec_stop();
    File root = LittleFS.open("/");
    File f = root.openNextFile();
    std::vector<String> names;
    while (f) { names.push_back(String(f.name())); f = root.openNextFile(); }
    for (auto &n : names) {
      String b = n.startsWith("/") ? n.substring(1) : n;
      if (b.endsWith(".csv") && !prot_has(b)) LittleFS.remove("/" + b);  // las protegidas quedan
    }
    server.send(200, "text/plain", "ok");
    return;
  }
  String n = server.arg("f");
  if (!name_ok(n)) { server.send(400, "text/plain", "nombre invalido"); return; }
  if (prot_has(n)) { server.send(403, "text/plain", "protegida"); return; }
  if (rec_on && n == rec_name) rec_stop();
  server.send(LittleFS.remove("/" + n) ? 200 : 404, "text/plain", "ok");
}

// /logs/protect?f=nombre.csv&on=1|0  -> la caja negra no la borra al llenarse
static void handle_log_protect() {
  String n = server.arg("f");
  if (!name_ok(n) || !LittleFS.exists("/" + n)) { server.send(404, "text/plain", "no existe"); return; }
  prot_set(n, server.arg("on") != "0");
  server.send(200, "application/json", String("{\"prot\":") + (prot_has(n) ? 1 : 0) + "}");
}

// /mark?x=texto  -> se escribe en la columna "evento" de la proxima fila grabada
static void handle_mark_text(const char *x) {
  size_t j = 0;
  for (size_t i = 0; x[i] && j < sizeof(pending_mark) - 1; i++) {
    char c = x[i];
    if (c == ',') c = ';';
    else if (c == '\n' || c == '\r' || c == '"') c = ' ';
    pending_mark[j++] = c;
  }
  pending_mark[j] = 0;
  pending_mark_ms = millis();
  mark_flash_ms = pending_mark_ms;
  if (!rec_on && synced_now()) rec_start(false);  // una marca sin grabar no sirve: arranca
}
static void handle_mark() {
  handle_mark_text(server.arg("x").c_str());
  server.send(200, "application/json", String("{\"ok\":1,\"rec\":") + (rec_on ? 1 : 0) + "}");
}

// /update (POST multipart con el .bin) -> actualizacion de firmware por WiFi
static void handle_update_done() {
  bool ok = ota_ok && !Update.hasError();
  server.sendHeader("Connection", "close");
  server.send(ok ? 200 : 500, "application/json",
              ok ? String("{\"ok\":1,\"size\":") + ota_size + "}" : String("{\"ok\":0,\"err\":\"") + ota_err + "\"}");
  if (ok) { delay(400); ESP.restart(); }
}
static void handle_update_upload() {
  HTTPUpload &u = server.upload();
  if (u.status == UPLOAD_FILE_START) {
    ota_ok = false; ota_size = 0; ota_err = "";
    rec_stop();  // cerrar el log antes de tocar la flash
    Serial.printf("[ota] recibiendo %s\n", u.filename.c_str());
    if (!Update.begin(UPDATE_SIZE_UNKNOWN, U_FLASH)) ota_err = Update.errorString();
  } else if (u.status == UPLOAD_FILE_WRITE) {
    if (!ota_err.length() && Update.write(u.buf, u.currentSize) != u.currentSize) ota_err = Update.errorString();
    ota_size += u.currentSize;
  } else if (u.status == UPLOAD_FILE_END) {
    if (!ota_err.length()) {
      if (Update.end(true)) ota_ok = true; else ota_err = Update.errorString();
    }
    Serial.printf("[ota] %s, %lu bytes %s\n", ota_ok ? "ok" : "ERROR", (unsigned long)ota_size, ota_err.c_str());
  } else if (u.status == UPLOAD_FILE_ABORTED) {
    Update.abort(); ota_err = "subida cortada";
  }
}

static void handle_reboot() {
  server.send(200, "text/plain", "reiniciando");
  delay(200);
  ESP.restart();
}

static void handle_not_found() {
  // Portal cautivo: cualquier URL redirige al tablero.
  server.sendHeader("Location", "http://192.168.4.1/", true);
  server.send(302, "text/plain", "");
}

// ----------------------------------------------------------------- setup ----
void setup() {
  Serial.begin(USB_BAUD);
  delay(200);
  Serial.printf("\n[FENIXOBD] firmware %s, %s\n", FW_VERSION, BOARD_NAME);
#if defined(BOARD_FENIXOBD)
  board_init();
#elif !defined(RGB_BUILTIN)
  pinMode(PIN_LED, OUTPUT);
#endif

  load_config();
  fs_ok = LittleFS.begin(true);
  Serial.printf("[fs] LittleFS %s, libre %lu de %lu bytes\n", fs_ok ? "ok" : "ERROR",
                (unsigned long)fs_free(), (unsigned long)(fs_ok ? LittleFS.totalBytes() : 0));
  start_kline();
  tacho_init(&tacho);
  pinMode(PIN_TACH_IN, INPUT_PULLUP);  // sin sonda conectada queda en 1 y no cuenta nada
  attachInterrupt(digitalPinToInterrupt(PIN_TACH_IN), tach_isr, FALLING);

  WiFi.mode(WIFI_AP);
  WiFi.softAPConfig(IPAddress(192, 168, 4, 1), IPAddress(192, 168, 4, 1), IPAddress(255, 255, 255, 0));
  WiFi.softAP(AP_SSID, AP_PASS);
  dns.start(53, "*", WiFi.softAPIP());
  Serial.printf("[wifi] red %s, clave %s, tablero en http://%s/\n", AP_SSID, AP_PASS, WiFi.softAPIP().toString().c_str());

  server.on("/", handle_root);
  server.on("/index.html", handle_root);
  server.on("/data.json", handle_data);
  server.on("/config", handle_config);
  server.on("/rec", handle_rec);
  server.on("/time", handle_time);
  server.on("/logs", handle_logs);
  server.on("/logs/download", handle_log_download);
  server.on("/logs/delete", handle_log_delete);
  server.on("/logs/protect", handle_log_protect);
  server.on("/mark", handle_mark);
  server.on("/update", HTTP_POST, handle_update_done, handle_update_upload);
  server.on("/reboot", handle_reboot);
  server.onNotFound(handle_not_found);
  server.begin();
  sec_mark = millis();
}

// ------------------------------------------------------------------ loop ----
void loop() {
  // 1. Leer todo lo que haya en la linea K
  static uint8_t out[FENIX_MAX_FRAME];
  while (ECU.available()) {
    uint8_t c = (uint8_t)ECU.read();
    bytes_this_sec++;
    int n = fenix_sync_feed(&sync_state, c, out);
    if (n) {
      frames_this_sec++;
      fenix3_data_t d;
      fenix3_decode(out, n, &d);
      int ok = fenix_validate(&validator, out, n, &d, millis());
      if (ok) {
        data = d;
        memcpy(last_frame, out, (size_t)n);
        last_len = n;
        last_frame_ms = millis();
        ok_this_sec++;
        rec_row();
      } else {
        bad_this_sec++;
      }
      if (cfg_rawdump) {
        Serial.printf("[%d]%s", n, ok ? "" : " DESCARTADA");
        for (int i = 0; i < n; i++) Serial.printf(" %02X", out[i]);
        Serial.println();
      }
    }
  }

  // 2. Cuentavueltas: cada 250 ms, referencia de la ECU y promedio de la ventana
  uint32_t now = millis();
  static uint32_t tach_mark = 0;
  if (now - tach_mark >= 250) {
    tach_mark = now;
    tacho_set_ref(&tacho, synced_now() ? data.rpm : 0, (int)cfg_tppr);
    uint32_t t_us = micros();
    portENTER_CRITICAL(&tach_mux);
    tach_rpm = tacho_take_rpm(&tacho, t_us, (int)cfg_tppr);
    portEXIT_CRITICAL(&tach_mux);
  }

  // 3. Estadisticas por segundo + LED
  if (now - sec_mark >= 1000) {
    sec_mark = now;
    fps = frames_this_sec;
    bps = bytes_this_sec;
    ok_ps = ok_this_sec;
    bad_ps = bad_this_sec;
    frames_this_sec = 0;
    bytes_this_sec = 0;
    ok_this_sec = 0;
    bad_this_sec = 0;
    rec_auto_tick();
    uint32_t te, ti;
    portENTER_CRITICAL(&tach_mux);
    te = tacho.edges;
    ti = tacho.ignored;
    portEXIT_CRITICAL(&tach_mux);
    tach_edges_ps = te - tach_prev_edges;
    tach_ign_ps = ti - tach_prev_ign;
    tach_prev_edges = te;
    tach_prev_ign = ti;
    if (!cfg_rawdump)
      Serial.printf("[estado] sync=%d tramas/s=%u (ok %u, descartadas %u) bytes/s=%u rpm=%d cuentavueltas=%d tps=%.0f agua=%.0f rec=%d filas=%lu\n",
                    synced_now(), fps, ok_ps, bad_ps, bps, data.rpm, tach_rpm, data.throttle_pct, data.temp_water_c,
                    rec_on, (unsigned long)rec_rows);
  }
  static bool led_state = false;
  if (synced_now()) { if (!led_state) { led_set(true); led_state = true; } }
  else { led_state = false; led_blink(now); }
  board_tick(now);

  // 4. Red
  dns.processNextRequest();
  server.handleClient();
}
