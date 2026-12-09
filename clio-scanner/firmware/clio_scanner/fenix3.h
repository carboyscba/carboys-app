/*
 * fenix3.h - Decodificador del flujo de diagnostico XR25 de la ECU
 *            Siemens Fenix 3 / 3B (Renault Clio Williams, Clio 16S, R19 16S).
 *
 * Codigo portable (C puro): se compila igual en el ESP32 y en una PC para
 * correr los tests de tests/test_parser.cpp.
 *
 * Protocolo (fuente: xr25_diag de Javier Lopez-Gomez, GPL, 2016, y foros
 * de FenixEcu):
 *   - La ECU emite sola, de forma continua, con la llave en contacto.
 *   - Serie 62500 baudios, 8 bits, sin paridad, 1 stop (8N1).
 *   - Cada trama arranca con FF 00. Dentro de la trama un byte FF real se
 *     transmite como FF FF (escape). Un FF 00 marca el inicio de la siguiente.
 *   - Mapa de bytes Fenix 3 (indice contando desde el FF=0, 00=1):
 *       2  version de programa          3  version de calibracion
 *       4  entradas (bits)              5  salidas (bits)
 *       6  MAP = 4*b mbar               7,8 periodo RPM (lo,hi): rpm = 15000000/periodo
 *       9  TPS = b/2.55 %              10  fallas grupo 1
 *      11  cliquetis (detonacion)      12,13 inyeccion = 2*(hi<<8|lo) us
 *      14  avance de encendido grados  16  fallas grupo 0
 *      17  fallas fugitivas            18  fallas grupo 2
 *      19  fallas grupo 4              20  fallas grupo 3
 *      21  temp agua = b/1.6-40 C      22  temp aire = b/1.6-40 C
 *      23  bateria = b/32+8 V          24  lambda = 6*b mV
 *      25  valvula ralenti = b/2.55 %  26  periodo valvula ralenti
 *      27  retardo por cliquetis       28  presion atmosferica = 4*(~b) mbar
 *      30  correccion AFR              34  velocidad km/h
 *   El mapa de la Clio Williams (ROM 7881) deberia coincidir con el de la
 *   Fenix 3 de la R19/Clio 16S. Si algun valor no cierra, la vista "crudo"
 *   del tablero muestra todos los bytes para corregir el mapa.
 */
#ifndef FENIX3_H
#define FENIX3_H

#include <stdint.h>
#include <string.h>

#ifdef __cplusplus
extern "C" {
#endif

#define FENIX_MAX_FRAME 128
#define FENIX_MIN_FRAME_F3 35 /* bytes necesarios para decodificar todo (indice 34 = velocidad) */

/* ---- bits de entradas (byte 4) ---- */
#define F3_IN_AC_REQUEST 0x02
#define F3_IN_AC_COMPRES 0x04
#define F3_IN_THROTTLE_0 0x08 /* mariposa cerrada (pie levantado) */
#define F3_IN_PARKED 0x10     /* punto muerto / park */
#define F3_IN_THROTTLE_1 0x20 /* mariposa a fondo */

/* ---- bits de salidas (byte 5) ---- */
#define F3_OUT_PUMP_ENABLE 0x01
#define F3_OUT_IDLE_REGULATION 0x02
#define F3_OUT_WASTEGATE_REG 0x04
#define F3_OUT_LAMBDA_LOOP 0x08 /* lazo cerrado de sonda lambda activo */
#define F3_OUT_EGR_ENABLE 0x20
#define F3_OUT_CHECK_ENGINE 0x80

/* ---- fallas grupo 0 (byte 16) ---- */
#define F3_FAULT0_WATER_OPEN 0x01
#define F3_FAULT0_WATER_SHORT 0x02
#define F3_FAULT0_AIR_OPEN 0x04
#define F3_FAULT0_AIR_SHORT 0x08
#define F3_FAULT0_TPS_LOW 0x40
#define F3_FAULT0_TPS_HIGH 0x80
/* ---- fallas grupo 1 (byte 10) ---- */
#define F3_FAULT1_MAP 0x04
#define F3_FAULT1_SPD_SENSOR 0x10
#define F3_FAULT1_LAMBDA_TMP 0x20
#define F3_FAULT1_LAMBDA 0x80
/* ---- fallas grupo 2 (byte 18) ---- */
#define F3_FAULT2_EEPROM_CHECKSUM 0x20
#define F3_FAULT2_PROG_CHECKSUM 0x80
/* ---- fallas grupo 3 (byte 20) ---- */
#define F3_FAULT3_INJECTORS 0x10
/* ---- fallas grupo 4 (byte 19) ---- */
#define F3_FAULT4_PUMP 0x01
#define F3_FAULT4_WASTEGATE 0x04
#define F3_FAULT4_EGR 0x08
#define F3_FAULT4_IDLE_REG 0x20

typedef struct {
  uint8_t program_vrsn;
  uint8_t calib_vrsn;
  uint8_t in_flags;
  uint8_t out_flags;
  int map_mbar;
  int rpm;
  float throttle_pct;
  uint8_t fault1;
  uint8_t knock;
  int injection_us;
  int advance_deg;
  uint8_t fault0;
  uint8_t fault_fugitive;
  uint8_t fault2;
  uint8_t fault4;
  uint8_t fault3;
  float temp_water_c;
  float temp_air_c;
  float batt_v;
  int lambda_mv;
  float idle_pct;
  uint8_t idle_period;
  uint8_t knock_delay;
  int atmos_mbar;
  uint8_t afr_correction;
  int speed_kmh;
  int complete; /* 1 si la trama tenia largo suficiente para todos los campos */
} fenix3_data_t;

/* Estado del sincronizador de tramas (maquina de estados byte a byte). */
typedef struct {
  uint8_t buf[FENIX_MAX_FRAME];
  int len;          /* bytes acumulados de la trama en curso (incluye FF 00) */
  int synced;       /* 1 cuando ya vimos un FF 00 */
  int pending_ff;   /* 1 si el ultimo byte leido fue FF y falta decidir que es */
  uint32_t frames;  /* tramas completas entregadas */
  uint32_t sync_errors; /* desbordes / perdidas de sincronismo */
} fenix_sync_t;

static inline void fenix_sync_init(fenix_sync_t *s) { memset(s, 0, sizeof(*s)); }

/*
 * Alimenta un byte recibido. Devuelve el largo de una trama completa (ya
 * des-escapada, copiada en `out`) cuando se detecta el inicio de la
 * siguiente; devuelve 0 si todavia no hay trama completa.
 */
static inline int fenix_sync_feed(fenix_sync_t *s, uint8_t c, uint8_t *out) {
  int result = 0;

  if (s->pending_ff) {
    s->pending_ff = 0;
    if (c == 0x00) {
      /* FF 00 = inicio de trama. Entregamos la anterior si estaba completa. */
      if (s->synced && s->len > 2) {
        memcpy(out, s->buf, (size_t)s->len);
        result = s->len;
        s->frames++;
      }
      s->buf[0] = 0xFF;
      s->buf[1] = 0x00;
      s->len = 2;
      s->synced = 1;
      return result;
    }
    if (c == 0xFF) {
      /* FF FF = un unico FF de datos */
      if (s->synced) {
        if (s->len < FENIX_MAX_FRAME) {
          s->buf[s->len++] = 0xFF;
        } else {
          s->synced = 0;
          s->sync_errors++;
        }
      }
      return 0;
    }
    /* FF seguido de otra cosa: dato FF suelto (no deberia pasar). Lo
     * guardamos como FF y seguimos procesando `c` como byte normal. */
    if (s->synced) {
      if (s->len < FENIX_MAX_FRAME) {
        s->buf[s->len++] = 0xFF;
      } else {
        s->synced = 0;
        s->sync_errors++;
      }
    }
  }

  if (c == 0xFF) {
    s->pending_ff = 1;
    return 0;
  }

  if (s->synced) {
    if (s->len < FENIX_MAX_FRAME) {
      s->buf[s->len++] = c;
    } else {
      s->synced = 0;
      s->sync_errors++;
    }
  }
  return 0;
}

static inline int fenix_rpm_from_period(uint8_t lo, uint8_t hi) {
  int period = ((int)hi << 8) | lo;
  return period ? (0x00e4e1c0 / period) : 0; /* 0x00e4e1c0 = 15.000.000 */
}

/* Decodifica una trama Fenix 3 (ya des-escapada). Devuelve 1 si estaba completa. */
static inline int fenix3_decode(const uint8_t *c, int len, fenix3_data_t *d) {
  uint8_t b[FENIX_MAX_FRAME];
  memset(b, 0, sizeof(b));
  if (len > FENIX_MAX_FRAME) len = FENIX_MAX_FRAME;
  if (len > 0) memcpy(b, c, (size_t)len);
  memset(d, 0, sizeof(*d));

  d->program_vrsn = b[2];
  d->calib_vrsn = b[3];
  d->in_flags = b[4];
  d->out_flags = b[5];
  d->map_mbar = 4 * b[6];
  d->rpm = fenix_rpm_from_period(b[7], b[8]);
  d->throttle_pct = b[9] / 2.55f;
  d->fault1 = b[10];
  d->knock = b[11];
  d->injection_us = 2 * (((int)b[13] << 8) | b[12]);
  d->advance_deg = b[14];
  d->fault0 = b[16];
  d->fault_fugitive = b[17];
  d->fault2 = b[18];
  d->fault4 = b[19];
  d->fault3 = b[20];
  d->temp_water_c = (b[21] / 1.6f) - 40.0f;
  d->temp_air_c = (b[22] / 1.6f) - 40.0f;
  d->batt_v = (b[23] / 32.0f) + 8.0f;
  d->lambda_mv = 6 * b[24];
  d->idle_pct = b[25] / 2.55f;
  d->idle_period = b[26];
  d->knock_delay = b[27];
  d->atmos_mbar = 4 * ((~b[28]) & 0xFF);
  d->afr_correction = b[30];
  d->speed_kmh = b[34];
  d->complete = (len >= FENIX_MIN_FRAME_F3);
  return d->complete;
}

/* Cantidad total de bits de falla activos (para el tablero). */
static inline int fenix3_fault_count(const fenix3_data_t *d) {
  int n = 0;
  uint8_t v;
  v = d->fault0; while (v) { n += v & 1; v >>= 1; }
  v = d->fault1; while (v) { n += v & 1; v >>= 1; }
  v = d->fault2; while (v) { n += v & 1; v >>= 1; }
  v = d->fault3; while (v) { n += v & 1; v >>= 1; }
  v = d->fault4; while (v) { n += v & 1; v >>= 1; }
  return n;
}

#ifdef __cplusplus
}
#endif

#endif /* FENIX3_H */
