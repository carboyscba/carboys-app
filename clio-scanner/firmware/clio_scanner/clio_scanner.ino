/*
 * clio_scanner.ino - Scanner XR25 casero para Renault Clio Williams
 *                    (ECU Siemens Fenix 3B) con ESP32.
 *
 * Que hace:
 *   1. Lee el flujo de diagnostico de la ECU (pin 9 de la ficha de 12 pines)
 *      por UART2 a 62500 baudios 8N1, a traves del adaptador de nivel
 *      (ver docs/CIRCUITO.md).
 *   2. Sincroniza y decodifica las tramas (fenix3.h).
 *   3. Levanta una red WiFi propia "CLIO-WILLIAMS" y sirve el tablero web
 *      (dashboard/index.html incrustado en index_html.h) en http://192.168.4.1
 *   4. Expone /data.json con la ultima trama decodificada + cruda.
 *
 * Placas: "ESP32 Dev Module" (ESP32 clasico, WROOM) y "ESP32S3 Dev Module"
 * (ESP32-S3 DevKitC). El mismo codigo compila para las dos.
 *
 * Pines por defecto:
 *   GPIO16        <- salida del adaptador de nivel (señal de la ECU)
 *   LED           -> ESP32 clasico: LED azul en GPIO2. ESP32-S3: LED RGB de
 *                    la placa (GPIO48). Titila sin señal, fijo con sincronismo.
 */

#include <DNSServer.h>
#include <Preferences.h>
#include <WebServer.h>
#include <WiFi.h>

#include "fenix3.h"
#include "index_html.h"

// ---------------------------------------------------------------- config ----
#define FW_VERSION "0.1.0"
#define PIN_KLINE_RX 16
#define PIN_LED 2
#define KLINE_BAUD 62500
#define AP_SSID "CLIO-WILLIAMS"
#define AP_PASS "williams2000" // minimo 8 caracteres; cambiar si se quiere
#define USB_BAUD 115200

HardwareSerial ECU(2);
WebServer server(80);
DNSServer dns;
Preferences prefs;

// --------------------------------------------------------------- estado ----
static fenix_sync_t sync_state;
static fenix3_data_t data;
static uint8_t last_frame[FENIX_MAX_FRAME];
static int last_len = 0;
static uint32_t last_frame_ms = 0;
static uint32_t frames_this_sec = 0, bytes_this_sec = 0;
static uint32_t fps = 0, bps = 0, sec_mark = 0;
static bool cfg_invert = false;
static bool cfg_rawdump = false;

static void start_kline() {
  ECU.end();
  ECU.setRxBufferSize(2048);
  // begin(baud, config, rx, tx, invert): tx=-1 porque solo escuchamos.
  ECU.begin(KLINE_BAUD, SERIAL_8N1, PIN_KLINE_RX, -1, cfg_invert);
  fenix_sync_init(&sync_state);
  Serial.printf("[kline] UART2 %d baudios 8N1, RX=GPIO%d, invertido=%d\n", KLINE_BAUD, PIN_KLINE_RX, cfg_invert);
}

static void load_config() {
  prefs.begin("clio", false);
  cfg_invert = prefs.getBool("invert", false);
  cfg_rawdump = prefs.getBool("rawdump", false);
}

static void save_config() {
  prefs.putBool("invert", cfg_invert);
  prefs.putBool("rawdump", cfg_rawdump);
}

static bool synced_now() { return last_len > 0 && (millis() - last_frame_ms) < 1500; }

// LED de estado: en el ESP32-S3 DevKitC es un LED RGB direccionable (GPIO48);
// en el ESP32 clasico es un LED comun en GPIO2.
static void led_set(bool on) {
#ifdef RGB_BUILTIN
  if (on) rgbLedWrite(RGB_BUILTIN, 0, 24, 0);   // verde fijo = sincronizado
  else rgbLedWrite(RGB_BUILTIN, 0, 0, 0);
#else
  digitalWrite(PIN_LED, on ? HIGH : LOW);
#endif
}
static void led_blink(uint32_t now) {
#ifdef RGB_BUILTIN
  rgbLedWrite(RGB_BUILTIN, ((now / 250) % 2) ? 24 : 0, 0, ((now / 250) % 2) ? 0 : 12); // rojo/azul = sin señal
#else
  digitalWrite(PIN_LED, (now / 250) % 2);
#endif
}

// ------------------------------------------------------------- handlers ----
static void handle_root() {
  server.sendHeader("Cache-Control", "no-cache");
  server.send_P(200, "text/html; charset=utf-8", INDEX_HTML);
}

static void handle_data() {
  static char buf[1400];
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
      "\"f0\":%u,\"f1\":%u,\"f2\":%u,\"f3\":%u,\"f4\":%u,\"fug\":%u,\"t\":%lu,\"raw\":\"%s\"}",
      synced_now() ? 1 : 0, fps, bps, sync_state.sync_errors, sync_state.frames, last_len, data.complete,
      data.program_vrsn, data.calib_vrsn, data.rpm, data.throttle_pct, data.advance_deg, data.map_mbar,
      data.injection_us / 1000.0f, data.lambda_mv, data.temp_water_c, data.temp_air_c, data.batt_v,
      data.idle_pct, data.idle_period, data.knock, data.knock_delay, data.atmos_mbar, data.afr_correction,
      data.speed_kmh, data.in_flags, data.out_flags, data.fault0, data.fault1, data.fault2, data.fault3,
      data.fault4, data.fault_fugitive, (unsigned long)millis(), raw);
  (void)n;
  server.sendHeader("Cache-Control", "no-cache");
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "application/json", buf);
}

static void handle_config() {
  bool changed = false;
  if (server.hasArg("invert")) { cfg_invert = server.arg("invert") == "1"; changed = true; }
  if (server.hasArg("rawdump")) { cfg_rawdump = server.arg("rawdump") == "1"; changed = true; }
  if (changed) { save_config(); start_kline(); }
  char buf[200];
  snprintf(buf, sizeof(buf), "{\"invert\":%d,\"rawdump\":%d,\"fw\":\"%s\",\"ip\":\"%s\",\"rxpin\":%d,\"baud\":%d}",
           cfg_invert, cfg_rawdump, FW_VERSION, WiFi.softAPIP().toString().c_str(), PIN_KLINE_RX, KLINE_BAUD);
  server.send(200, "application/json", buf);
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
  Serial.printf("\n[clio-scanner] firmware %s\n", FW_VERSION);
#ifndef RGB_BUILTIN
  pinMode(PIN_LED, OUTPUT);
#endif

  load_config();
  start_kline();

  WiFi.mode(WIFI_AP);
  WiFi.softAPConfig(IPAddress(192, 168, 4, 1), IPAddress(192, 168, 4, 1), IPAddress(255, 255, 255, 0));
  WiFi.softAP(AP_SSID, AP_PASS);
  dns.start(53, "*", WiFi.softAPIP());
  Serial.printf("[wifi] red %s, clave %s, tablero en http://%s/\n", AP_SSID, AP_PASS, WiFi.softAPIP().toString().c_str());

  server.on("/", handle_root);
  server.on("/index.html", handle_root);
  server.on("/data.json", handle_data);
  server.on("/config", handle_config);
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
      memcpy(last_frame, out, (size_t)n);
      last_len = n;
      last_frame_ms = millis();
      frames_this_sec++;
      fenix3_decode(out, n, &data);
      if (cfg_rawdump) {
        Serial.printf("[%d]", n);
        for (int i = 0; i < n; i++) Serial.printf(" %02X", out[i]);
        Serial.println();
      }
    }
  }

  // 2. Estadisticas por segundo + LED
  uint32_t now = millis();
  if (now - sec_mark >= 1000) {
    sec_mark = now;
    fps = frames_this_sec;
    bps = bytes_this_sec;
    frames_this_sec = 0;
    bytes_this_sec = 0;
    if (!cfg_rawdump)
      Serial.printf("[estado] sync=%d tramas/s=%u bytes/s=%u err=%u rpm=%d tps=%.0f agua=%.0f\n",
                    synced_now(), fps, bps, sync_state.sync_errors, data.rpm, data.throttle_pct, data.temp_water_c);
  }
  static bool led_state = false;
  if (synced_now()) { if (!led_state) { led_set(true); led_state = true; } }
  else { led_state = false; led_blink(now); }

  // 3. Red
  dns.processNextRequest();
  server.handleClient();
}
