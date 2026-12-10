/*
 * tacho.h - Medicion de la señal del cuentavueltas (cable rosa, pin 8 del
 *           conector de 13 vias del tablero, que viene de la borna C del
 *           modulo de potencia de encendido).
 *
 * La señal es la del primario de la bobina: un pulso por chispa, con
 * "rebotes" (oscilaciones) durante 1 a 3 ms despues de cada chispa. Cada
 * rebote produce flancos extra en la entrada, asi que no alcanza con contar
 * flancos: despues de aceptar una chispa se ignora todo lo que llegue antes
 * del 55 % del periodo esperado (minimo 1,5 ms).
 *
 * El periodo esperado sale de las rpm que informa la ECU (tacho_set_ref).
 * Eso no copia el valor de la ECU: el tiempo muerto solo puede descartar
 * flancos, no inventarlos. Si al cable le faltan pulsos, la medicion da
 * menos rpm que la ECU, que es justo lo que queremos detectar.
 * Sin referencia (ECU desconectada) usa el ultimo periodo medido.
 *
 * Motor de 4 cilindros, 4 tiempos: 2 chispas por vuelta, o sea
 *   rpm = 60 / (periodo_s * 2)   ->   frecuencia_Hz = rpm / 30
 *
 * Codigo C portable (sin Arduino) para poder probarlo en la PC.
 * El firmware define TACHO_ATTR como IRAM_ATTR antes de incluirlo, porque
 * tacho_edge() se llama desde la interrupcion.
 */
#ifndef TACHO_H
#define TACHO_H

#include <stdint.h>

#ifndef TACHO_ATTR
#define TACHO_ATTR
#endif

#define TACHO_MIN_GAP_US 1500u    /* tiempo muerto minimo (limite ~20000 rpm) */
#define TACHO_TIMEOUT_US 500000u  /* sin chispas en 0,5 s = motor parado */

typedef struct {
  uint32_t last_us;     /* flanco aceptado mas reciente */
  uint32_t period_us;   /* ultimo periodo aceptado */
  uint32_t acc_us;      /* suma de periodos en la ventana actual */
  uint32_t acc_n;       /* cantidad de periodos en la ventana */
  uint32_t edges;       /* flancos aceptados (total) */
  uint32_t ignored;     /* flancos ignorados por rebote (total) */
  volatile uint32_t ref_us; /* periodo esperado segun la ECU (0 = sin referencia) */
  uint8_t started;
} tacho_t;

static inline void tacho_init(tacho_t *t) {
  t->last_us = 0;
  t->period_us = 0;
  t->acc_us = 0;
  t->acc_n = 0;
  t->edges = 0;
  t->ignored = 0;
  t->ref_us = 0;
  t->started = 0;
}

/* Fija el periodo esperado a partir de las rpm de la ECU (0 = sin referencia). */
static inline void tacho_set_ref(tacho_t *t, int rpm_ecu, int ppr) {
  if (ppr < 1) ppr = 1;
  t->ref_us = (rpm_ecu > 100) ? (uint32_t)(60000000.0 / ((double)rpm_ecu * ppr)) : 0;
}

/* Llamar en cada flanco con la marca de tiempo en microsegundos.
 * Devuelve 1 si el flanco se tomo como chispa, 0 si se ignoro. */
static inline TACHO_ATTR int tacho_edge(tacho_t *t, uint32_t now_us) {
  if (!t->started) {
    t->started = 1;
    t->last_us = now_us;
    t->edges++;
    return 1;
  }
  uint32_t gap = now_us - t->last_us;
  if (gap > TACHO_TIMEOUT_US) {      /* volvio despues de un rato: re-enganchar */
    t->last_us = now_us;
    t->period_us = 0;
    t->edges++;
    return 1;
  }
  uint32_t dead = TACHO_MIN_GAP_US;
  uint32_t ref = t->ref_us ? t->ref_us : t->period_us;
  if (ref) {
    uint32_t adaptive = ref / 100u * 55u;
    if (adaptive > dead) dead = adaptive;
  }
  if (gap < dead) {
    t->ignored++;
    return 0;
  }
  t->period_us = gap;
  t->last_us = now_us;
  t->acc_us += gap;
  t->acc_n++;
  t->edges++;
  return 1;
}

/* Toma el promedio de la ventana y la reinicia. ppr = chispas por vuelta (2).
 * Devuelve rpm, o 0 si no hubo chispas recientes. */
static inline int tacho_take_rpm(tacho_t *t, uint32_t now_us, int ppr) {
  if (ppr < 1) ppr = 1;
  int rpm = 0;
  if (t->started && (now_us - t->last_us) < TACHO_TIMEOUT_US) {
    uint32_t per = 0;
    if (t->acc_n) per = t->acc_us / t->acc_n;
    else per = t->period_us;
    if (per) rpm = (int)(60000000.0 / ((double)per * ppr) + 0.5);
  }
  t->acc_us = 0;
  t->acc_n = 0;
  return rpm;
}

#endif /* TACHO_H */
