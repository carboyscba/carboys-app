// Archivo generado por tools/build_web.py a partir de dashboard/index.html. NO EDITAR A MANO.
#pragma once
#include <pgmspace.h>
static const char INDEX_HTML[] PROGMEM = R"CLIOHTML(<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<meta name="theme-color" content="#0b0f14">
<title>Clio Williams · Scanner Fenix 3B</title>
<meta name="claude:search" content="Tablero en vivo de un scanner casero para un Renault Clio Williams con ECU Siemens Fenix 3B, servido por un ESP32. Muestra relojes de RPM, mariposa, avance de encendido, presión de colector, sonda lambda, temperaturas, batería, válvula de ralentí y velocidad, estados de entradas y salidas, fallas memorizadas, gráficos, trama cruda en hexadecimal, diagnóstico automático y grabación de logs CSV. Fuera del auto arranca en modo vista previa con datos simulados. Parecido a una app OBD2 tipo Torque.">
<style>
:root{--bg:#0b0f14;--card:#121a23;--line:#1f2b38;--txt:#e6edf3;--mut:#8b9bb0;--ok:#3ddc84;--warn:#ffb020;--bad:#ff4d4d;--acc:#4da3ff;--yel:#ffd60a}
*{box-sizing:border-box}
html,body{margin:0;background:var(--bg);color:var(--txt);font:15px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;-webkit-tap-highlight-color:transparent}
header{position:sticky;top:0;z-index:5;background:#0b0f14ee;backdrop-filter:blur(6px);border-bottom:1px solid var(--line);padding:8px 12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
header h1{font-size:16px;margin:0;font-weight:700;letter-spacing:.3px}
header h1 small{color:var(--yel);font-weight:600}
.dot{width:12px;height:12px;border-radius:50%;background:var(--bad);box-shadow:0 0 8px var(--bad);display:inline-block;transition:.3s}
.dot.ok{background:var(--ok);box-shadow:0 0 8px var(--ok)}
.dot.warn{background:var(--warn);box-shadow:0 0 8px var(--warn)}
.stat{color:var(--mut);font-size:12px}
.sp{flex:1}
button{background:#1a2634;color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:7px 11px;font-size:13px;cursor:pointer}
button.pri{background:var(--acc);color:#001a33;border-color:var(--acc);font-weight:700}
button.rec{background:var(--bad);color:#fff;border-color:var(--bad);font-weight:700}
button:disabled{opacity:.45}
nav{display:flex;gap:6px;padding:8px 12px;overflow-x:auto;border-bottom:1px solid var(--line)}
nav button{white-space:nowrap}
nav button.on{background:#223246;border-color:var(--acc);color:#fff}
main{padding:10px 12px 90px;max-width:1100px;margin:0 auto}
.page{display:none}.page.on{display:block}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px}
.g{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:150px}
.g.big{grid-column:span 2}
.g canvas{width:100%;max-width:200px;aspect-ratio:1.7}
.g .v{font-size:26px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}
.g.big .v{font-size:40px}
.g .u{color:var(--mut);font-size:12px}
.g .n{color:var(--mut);font-size:12px;text-transform:uppercase;letter-spacing:.6px}
.row{display:flex;gap:10px;flex-wrap:wrap}
.row>.card{flex:1;min-width:260px}
h2{font-size:14px;margin:12px 0 6px;color:var(--mut);text-transform:uppercase;letter-spacing:.8px}
.flags{display:flex;flex-wrap:wrap;gap:6px}
.flag{padding:4px 9px;border-radius:999px;border:1px solid var(--line);font-size:12px;color:var(--mut)}
.flag.on{border-color:var(--ok);color:var(--ok);background:#0f2a1c}
.fault{padding:8px 10px;border-radius:8px;background:#2a1414;border:1px solid #5a2323;color:#ffb3b3;margin-bottom:6px;font-size:14px}
.fault.fug{background:#2a2214;border-color:#5a4a23;color:#ffe0a3}
.diag{padding:9px 11px;border-radius:8px;margin-bottom:6px;border:1px solid var(--line);font-size:14px}
.diag.ok{border-color:#1f5a3a;background:#0f2a1c;color:#b8f5d3}
.diag.warn{border-color:#5a4a23;background:#2a2214;color:#ffe0a3}
.diag.bad{border-color:#5a2323;background:#2a1414;color:#ffb3b3}
.diag b{display:block;margin-bottom:2px}
.ok-txt{color:var(--ok)}.bad-txt{color:var(--bad)}.warn-txt{color:var(--warn)}
#chart{width:100%;height:260px;display:block;background:#0e141b;border-radius:10px}
.legend{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0;font-size:12px}
.legend label{display:flex;align-items:center;gap:4px;cursor:pointer;color:var(--mut)}
.legend i{width:12px;height:12px;border-radius:3px;display:inline-block}
table{width:100%;border-collapse:collapse;font-size:13px;font-family:ui-monospace,Menlo,Consolas,monospace}
td,th{padding:4px 6px;border-bottom:1px solid var(--line);text-align:left}
th{color:var(--mut);font-weight:600}
.hex{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:4px;font-family:ui-monospace,Menlo,Consolas,monospace}
.hex div{background:#0e141b;border:1px solid var(--line);border-radius:6px;padding:4px;text-align:center;font-size:12px}
.hex div span{display:block;color:var(--mut);font-size:10px}
.hex div.k{border-color:var(--acc)}
.foot{position:fixed;bottom:0;left:0;right:0;background:#0b0f14ee;border-top:1px solid var(--line);padding:8px 12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;backdrop-filter:blur(6px)}
.foot .stat{flex:1}
input[type=text]{background:#0e141b;border:1px solid var(--line);color:var(--txt);border-radius:8px;padding:7px;font-size:14px;width:100%}
label.chk{display:flex;gap:8px;align-items:center;padding:6px 0;cursor:pointer}
.mut{color:var(--mut)}
code{background:#0e141b;padding:1px 5px;border-radius:4px;font-size:13px}
@media (max-width:420px){.g.big{grid-column:span 2}.grid{grid-template-columns:repeat(2,1fr)}}
</style>
</head>
<body>
<header>
  <span class="dot" id="dot"></span>
  <h1>Clio Williams <small>Fenix 3B</small></h1>
  <span class="stat" id="st">sin señal</span>
  <span class="sp"></span>
  <button id="demoBtn" title="Datos simulados para probar la pantalla">Demo</button>
</header>
<nav>
  <button class="on" data-p="tablero">Tablero</button>
  <button data-p="graficos">Gráficos</button>
  <button data-p="diag">Diagnóstico</button>
  <button data-p="fallas">Fallas</button>
  <button data-p="logs">Logs</button>
  <button data-p="crudo">Crudo</button>
  <button data-p="config">Config</button>
</nav>
<main>
<section class="page on" id="p-tablero">
  <div class="grid" id="gauges"></div>
  <h2>Entradas y salidas de la ECU</h2>
  <div class="card"><div class="flags" id="flags"></div></div>
  <div class="row" style="margin-top:10px">
    <div class="card"><h2 style="margin-top:0">ECU</h2><div id="ecuinfo" class="mut">—</div></div>
  </div>
</section>

<section class="page" id="p-graficos">
  <div class="legend" id="legend"></div>
  <canvas id="chart"></canvas>
  <p class="mut" style="font-size:12px">Últimos 60 segundos. Tocá una serie para ocultarla.</p>
</section>

<section class="page" id="p-diag">
  <div id="diaglist"></div>
  <div class="card" style="margin-top:10px">
    <b>Prueba del sensor de picado</b>
    <div style="display:flex;gap:16px;align-items:center;margin:8px 0">
      <div><div class="mut" style="font-size:11px">NIVEL AHORA</div><div id="kNow" style="font-size:40px;font-weight:700">–</div></div>
      <div><div class="mut" style="font-size:11px">PICO (mantenido)</div><div id="kPeak" style="font-size:40px;font-weight:700;color:#ffb020">–</div></div>
      <div><div class="mut" style="font-size:11px">RETARDO (byte 27)</div><div id="kDelay" style="font-size:40px;font-weight:700">–</div></div>
      <button class="btn" id="kReset" style="margin-left:auto">Reiniciar pico</button>
    </div>
    <div id="kVerdict" class="mut" style="font-size:12px"></div>
    <p class="mut" style="font-size:12px;margin:6px 0 0" data-k="knockhelp">Cómo probar: con el motor en ralentí, el nivel debe estar entre 0 y 15 y moverse. Golpeá suave 3 o 4 veces el bloque cerca del sensor con el mango de una llave (nunca el sensor): el pico debe saltar. Después acelerá a 3000 o 4000 rpm sin carga: el nivel sube a 20 a 60. Si el nivel queda clavado en 0 o en un valor fijo, el sensor o su cable están cortados.</p>
  </div>
  <div class="card" style="margin-top:10px" id="tachCard">
    <b>Prueba del cuentavueltas</b>
    <p class="mut" style="font-size:12px;margin:4px 0">Compara las rpm reales (las de la computadora) con la señal que llega por el cable rosa al tablero, medida con la sonda en GPIO4. Ver la guía del cuentavueltas.</p>
    <div style="display:flex;gap:16px;align-items:flex-end;margin:8px 0;flex-wrap:wrap">
      <div><div class="mut" style="font-size:11px">RPM COMPUTADORA</div><div id="tEcu" style="font-size:36px;font-weight:700;color:#4da3ff">–</div></div>
      <div><div class="mut" style="font-size:11px">RPM EN EL CABLE</div><div id="tCab" style="font-size:36px;font-weight:700;color:#ff6ec7">–</div></div>
      <div><div class="mut" style="font-size:11px">DIFERENCIA</div><div id="tDif" style="font-size:36px;font-weight:700">–</div></div>
      <button class="btn" id="tReset" style="margin-left:auto">Reiniciar prueba</button>
    </div>
    <div class="mut" style="font-size:12px" id="tStat"></div>
    <table id="tBands" style="width:100%;font-size:13px;margin:8px 0;border-collapse:collapse"></table>
    <div id="tVerdict" style="font-size:13px"></div>
  </div>
  <p class="mut" style="font-size:12px">Reglas automáticas sobre los datos en vivo. Para un análisis a fondo, grabá un log y mandáselo a Claude.</p>
</section>

<section class="page" id="p-fallas">
  <div id="faults"></div>
</section>

<section class="page" id="p-logs">
  <div class="card">
    <div class="stat" id="logsinfo">—</div>
    <div class="ctrl" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <button id="logsRefresh">Actualizar lista</button>
      <button id="logsDelAll">Borrar todos</button>
    </div>
  </div>
  <div id="logslist" style="margin-top:10px"></div>
  <div class="tip" id="logstip">Los logs se graban en la memoria del ESP32 y quedan ahí aunque se apague. Si "Descargar" abre una pestaña en blanco, cerrá la ventanita que abrió el WiFi y entrá a <code>192.168.4.1</code> desde Chrome: ahí la descarga funciona. Si no, "Copiar" te deja el contenido en el portapapeles para pegarlo en un mensaje.</div>
  <div class="card" id="logconfirm" style="display:none;margin-top:10px;border-color:var(--bad)"></div>
</section>

<section class="page" id="p-crudo">
  <div class="card">
    <div class="stat" id="rawinfo">—</div>
    <div class="hex" id="hex" style="margin-top:8px"></div>
  </div>
  <h2>Mapa de bytes usado (Fenix 3)</h2>
  <div class="card"><table id="mapTable"></table></div>
</section>

<section class="page" id="p-config">
  <div class="card">
    <h2 style="margin-top:0">Línea de diagnóstico</h2>
    <label class="chk"><input type="checkbox" id="cfgInvert"> Invertir polaridad de la señal (probar si no sincroniza)</label>
    <label class="chk"><input type="checkbox" id="cfgRawDump"> Volcar tramas crudas por USB (depuración)</label>
    <p class="mut" style="font-size:13px">Baudios: <code>62500</code> · Formato: <code>8N1</code> · Encabezado: <code>FF 00</code></p>
    <button class="pri" id="cfgSave">Guardar en el ESP32</button>
    <button id="cfgReboot">Reiniciar ESP32</button>
  </div>
  <div class="card" style="margin-top:10px">
    <h2 style="margin-top:0">Grabación</h2>
    <p class="mut" style="font-size:13px">Los logs se guardan en la memoria del ESP32 (pestaña Logs). El CSV incluye la trama cruda en hexadecimal, así se puede re-decodificar después si el mapa de bytes cambia.</p>
    <label class="chk"><input type="checkbox" id="cfgAutoRec" checked> Grabar automáticamente cuando la ECU transmite (se corta sola a los 60 s sin señal)</label>
    <label class="chk">Muestras por segundo: <select id="cfgHz"><option value="2">2</option><option value="5" selected>5</option><option value="10">10</option></select> <span class="mut" style="font-size:12px">(5/s ≈ 40 min de grabación en la memoria)</span></label>
    <button class="pri" id="cfgSaveRec">Guardar</button>
  </div>
  <div class="card" style="margin-top:10px">
    <h2 style="margin-top:0">Cuentavueltas (sonda en GPIO4)</h2>
    <label class="chk">Chispas por vuelta en el cable: <select id="cfgTppr"><option value="1">1</option><option value="2" selected>2 (4 cilindros, normal)</option><option value="4">4</option></select></label>
    <button class="pri" id="cfgSaveTach">Guardar</button>
  </div>
  <div class="card" style="margin-top:10px">
    <h2 style="margin-top:0">Acerca de</h2>
    <p class="mut" style="font-size:13px">Scanner XR25 casero para Renault Clio Williams (ECU Siemens Fenix 3B). Lee el flujo de diagnóstico de la ficha de 12 pines y lo muestra en vivo. Solo lectura: no puede modificar nada en la ECU.</p>
    <div class="mut" style="font-size:13px" id="fwinfo"></div>
  </div>
</section>
</main>
<div class="foot">
  <button id="recBtn" class="pri">● Grabar</button>
  <button id="dlBtn" disabled>Descargar CSV</button>
  <button id="shareBtn" disabled>Compartir</button>
  <span class="stat" id="recst">0 muestras</span>
</div>

<script>
(function(){
'use strict';
// ----------------------------------------------------------------------------
// Definición de medidores (nombre, campo JSON, unidad, mín, máx, zonas de color)
// ----------------------------------------------------------------------------
const GAUGES=[
 {k:'rpm',n:'RPM',u:'rpm',min:0,max:8000,big:true,dec:0,red:[7000,8000],yel:[6300,7000]},
 {k:'tps',n:'Mariposa (TPS)',u:'%',min:0,max:100,dec:1},
 {k:'adv',n:'Avance encendido',u:'° APMS',min:0,max:60,dec:0},
 {k:'map',n:'Presión colector (MAP)',u:'mbar',min:0,max:1100,dec:0},
 {k:'lambda',n:'Sonda lambda',u:'mV',min:0,max:1000,dec:0},
 {k:'inj',n:'Tiempo inyección',u:'ms',min:0,max:20,dec:2},
 {k:'agua',n:'Temp. agua',u:'°C',min:-40,max:130,dec:1,red:[108,130],yel:[100,108]},
 {k:'aire',n:'Temp. aire',u:'°C',min:-40,max:100,dec:1},
 {k:'batt',n:'Batería',u:'V',min:8,max:16,dec:2,red:[8,11.5],yel:[11.5,12.8]},
 {k:'idle',n:'Válvula ralentí',u:'%',min:0,max:100,dec:1},
 {k:'spd',n:'Velocidad',u:'km/h',min:0,max:255,dec:0},
 {k:'knock',n:'Sensor picado',u:'nivel',min:0,max:255,dec:0,yel:[60,120],red:[120,255]},
 {k:'atmos',n:'Presión atmosférica',u:'mbar',min:600,max:1100,dec:0},
];
const IN_FLAGS=[[0x02,'Pedido A/A'],[0x04,'Compresor A/A'],[0x08,'Mariposa cerrada'],[0x10,'Punto muerto'],[0x20,'Mariposa a fondo'],[0x80,'Motor parado (?)']];
const OUT_FLAGS=[[0x01,'Bomba nafta'],[0x02,'Regulación ralentí'],[0x04,'Reg. wastegate'],[0x08,'Lazo lambda cerrado'],[0x20,'EGR'],[0x80,'Testigo motor']];
const FAULTS={
 f0:[[0x01,'Sensor temp. agua: circuito abierto'],[0x02,'Sensor temp. agua: cortocircuito'],[0x04,'Sensor temp. aire: circuito abierto'],[0x08,'Sensor temp. aire: cortocircuito'],[0x40,'Potenciómetro mariposa (TPS): señal baja'],[0x80,'Potenciómetro mariposa (TPS): señal alta']],
 f1:[[0x04,'Sensor de presión (MAP)'],[0x10,'Sensor de velocidad'],[0x20,'Sonda lambda: calentamiento / temperatura'],[0x80,'Sonda lambda: señal']],
 f2:[[0x20,'Checksum EEPROM (memoria ECU) (a confirmar)'],[0x80,'Checksum programa (ECU) (a confirmar en la Williams)']],
 f3:[[0x10,'Inyectores']],
 f4:[[0x01,'Relé / bomba de nafta'],[0x04,'Wastegate'],[0x08,'EGR'],[0x20,'Válvula de ralentí']],
};
const MAP_DOC=[[2,'Versión programa'],[3,'Versión calibración'],[4,'Entradas (bits)'],[5,'Salidas (bits)'],[6,'MAP = 4·b mbar'],[7,'Periodo RPM (bajo)'],[8,'Periodo RPM (alto): rpm = 15.000.000/periodo'],[9,'TPS = b/2,55 %'],[10,'Fallas grupo 1'],[11,'Nivel señal sensor de picado (sube con rpm)'],[12,'Inyección (bajo)'],[13,'Inyección (alto): µs = 2·(hi·256+lo)'],[14,'Avance encendido (°)'],[16,'Fallas grupo 0'],[17,'Fallas fugitivas'],[18,'Fallas grupo 2'],[19,'Fallas grupo 4'],[20,'Fallas grupo 3'],[21,'Temp. agua = b/1,6 − 40'],[22,'Temp. aire = b/1,6 − 40'],[23,'Batería = b/32 + 8 V'],[24,'Lambda = 6·b mV'],[25,'Válvula ralentí = b/2,55 %'],[26,'Periodo válvula ralentí'],[27,'Retardo por cliquetis (a confirmar: 5 fijo en la Williams)'],[28,'P. atmosférica = 4·(~b) mbar'],[30,'Desconocido (varía con el motor)'],[31,'Desconocido (0x80 fijo)'],[32,'Corrección mezcla % (0x64 = 100, hipótesis)'],[34,'Velocidad km/h'],[38,'Presión atmosférica (b·4 mbar, igual que 28)']];
const SERIES=[
 {k:'rpm',c:'#4da3ff',min:0,max:8000},{k:'tps',c:'#3ddc84',min:0,max:100},{k:'adv',c:'#ffd60a',min:0,max:60},
 {k:'map',c:'#ff8c42',min:0,max:1100},{k:'lambda',c:'#c77dff',min:0,max:1000},{k:'agua',c:'#ff4d4d',min:0,max:130},{k:'inj',c:'#5ce1e6',min:0,max:20},{k:'tach',c:'#ff6ec7',min:0,max:8000}
];
const HIST_SEC=60, POLL_MS=100;

const $=s=>document.querySelector(s);
const PREVIEW=!/^192\.168\./.test(location.hostname);
let last=null, lastOk=0, demo=false, demoT=0, hist=[], rec=false, recRows=[], recStart=0, hidden={}, failStreak=0, autoRecDone=false;

// ---------------- navegación ----------------
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('nav button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('on'));$('#p-'+b.dataset.p).classList.add('on');
  if(b.dataset.p==='graficos')drawChart();
});

// ---------------- medidores ----------------
const gEls={};
GAUGES.forEach(g=>{
  const d=document.createElement('div');d.className='card g'+(g.big?' big':'');
  d.innerHTML=`<div class="n">${g.n}</div><canvas width="200" height="118"></canvas><div class="v">—</div><div class="u">${g.u}</div>`;
  $('#gauges').appendChild(d);gEls[g.k]={el:d,cv:d.querySelector('canvas'),v:d.querySelector('.v'),g};
});
function zoneColor(g,v){if(g.red&&v>=g.red[0]&&v<=g.red[1])return '#ff4d4d';if(g.yel&&v>=g.yel[0]&&v<=g.yel[1])return '#ffb020';return '#4da3ff';}
function drawGauge(o,v){
  const {cv,g}=o,ctx=cv.getContext('2d'),W=cv.width,H=cv.height,cx=W/2,cy=H-10,r=Math.min(W/2-8,H-16);
  ctx.clearRect(0,0,W,H);
  const a0=Math.PI*0.85,a1=Math.PI*2.15;
  ctx.lineWidth=12;ctx.lineCap='round';
  ctx.strokeStyle='#1f2b38';ctx.beginPath();ctx.arc(cx,cy,r,a0,a1);ctx.stroke();
  if(v==null||isNaN(v))return;
  const f=Math.max(0,Math.min(1,(v-g.min)/(g.max-g.min)));
  ctx.strokeStyle=zoneColor(g,v);ctx.beginPath();ctx.arc(cx,cy,r,a0,a0+(a1-a0)*f);ctx.stroke();
}
function fmt(v,dec){return (v==null||isNaN(v))?'—':Number(v).toFixed(dec);}

// ---------------- render ----------------
function render(d){
  const sync=d&&d.sync;
  $('#dot').className='dot '+(demo?'warn':(sync?'ok':''));
  $('#st').textContent=demo?(PREVIEW?'VISTA PREVIA · datos simulados':'DEMO (datos simulados)'):(sync?`sincronizado · ${d.ok??d.fps} tramas/s`+(d.bad?` · ${d.bad} descartadas/s`:'')+` · ${d.len} bytes`:(d&&d.alive?'ESP32 conectado, sin señal de la ECU':'sin conexión con el ESP32'));
  if(!d)return;
  for(const k in gEls){const o=gEls[k];const v=d[k];o.v.textContent=fmt(v,o.g.dec);o.v.style.color=zoneColor(o.g,v??0);drawGauge(o,v);}
  $('#flags').innerHTML=IN_FLAGS.map(([m,n])=>`<span class="flag ${d.in&m?'on':''}">${n}</span>`).join('')+OUT_FLAGS.map(([m,n])=>`<span class="flag ${d.out&m?'on':''}">${n}</span>`).join('');
  $('#ecuinfo').innerHTML=`Programa <b>0x${hx(d.prog)}</b> · Calibración <b>0x${hx(d.calib)}</b> · Tramas recibidas <b>${d.frames}</b> · Trama ${d.complete?'<span class="ok-txt">completa</span>':'<span class="warn-txt">corta (revisar mapa)</span>'}`;
  renderFaults(d);renderDiag(d);renderRaw(d);
  if(!PREVIEW){recEsp=!!d.rec;$('#recBtn').textContent=recEsp?'■ Detener':'● Grabar';$('#recBtn').className=recEsp?'rec':'pri';
    $('#recst').textContent=recEsp?`Grabando ${d.recfile} · ${d.recrows} filas`:(d.total?`Memoria libre ${fmtKB(d.free)} de ${fmtKB(d.total)}`:'');
    $('#dlBtn').style.display='none';$('#shareBtn').style.display='none';}
}
function fmtKB(b){b=+b||0;return b>1048576?(b/1048576).toFixed(1)+' MB':Math.round(b/1024)+' KB';}
function hx(b){return (b==null?0:b).toString(16).padStart(2,'0').toUpperCase();}
function faultList(d){
  const out=[];for(const grp in FAULTS)FAULTS[grp].forEach(([m,n])=>{if(d[grp]&m)out.push(n);});return out;
}
function renderFaults(d){
  const f=faultList(d);let h='';
  if(!d.sync)h='<div class="diag warn">Sin datos de la ECU.</div>';
  else if(!f.length&&!d.fug)h='<div class="diag ok"><b>Sin fallas memorizadas</b>La ECU no reporta ninguna falla activa.</div>';
  h+=f.map(x=>`<div class="fault">⚠ ${x}</div>`).join('');
  if(d.fug)h+=`<div class="fault fug">Fallas fugitivas (intermitentes): byte 0x${hx(d.fug)}</div>`;
  $('#faults').innerHTML=h;
  const nb=document.querySelector('nav button[data-p=fallas]');nb.textContent='Fallas'+(f.length?` (${f.length})`:'');nb.style.color=f.length?'#ff4d4d':'';
}

// ---------------- diagnóstico en vivo ----------------
// Cada regla recibe el último dato y el historial (últimos 60 s) y devuelve
// null (nada que decir) o {lvl:'ok'|'warn'|'bad', t:'título', m:'mensaje'}.
const RULES=[
 (d)=>!d.sync?{lvl:'bad',t:'No llega la trama de la ECU',m:'Revisá: llave en contacto, masa (pin 2) y señal (pin 9) de la ficha de 12 pines, y probá "Invertir polaridad" en Config. Si el ESP32 recibe bytes pero no sincroniza, el problema es la polaridad o la velocidad.'}:null,
 (d)=>d.sync&&!d.complete?{lvl:'warn',t:'Trama más corta que la esperada',m:`Llegan ${d.len} bytes y el mapa Fenix 3 usa hasta el 34. Esta ECU puede tener otro mapa: mandá un log para re-mapear los bytes.`}:null,
 (d)=>d.sync&&d.bad>0&&d.ok>=0&&(d.bad/(d.ok+d.bad))>0.1?{lvl:'warn',t:'Ruido en la línea de diagnóstico',m:`${d.bad} de ${d.ok+d.bad} tramas por segundo llegan rotas y se descartan. Con motor parado debería ser 0. Acortar y trenzar los cables de pin 9 y masa, y un capacitor de 220 a 470 pF entre base y emisor del transistor.`}:null,
 (d)=>d.sync&&d.rpm>400&&Math.abs(d.tps-50.2)<0.3&&!(d.in&0x08)?{lvl:'bad',t:'TPS en valor de reemplazo',m:'La ECU muestra el TPS clavado en 50,2 % (byte 0x80): es el valor sustituto que usa cuando el potenciómetro de mariposa falla. Revisar conector, cableado y pista del potenciómetro. En este modo el ralentí queda alto y la mezcla/avance van de emergencia.'}:null,
 (d)=>d.sync&&faultList(d).length?{lvl:'bad',t:`${faultList(d).length} falla(s) memorizada(s)`,m:faultList(d).join(' · ')}:null,
 (d)=>d.sync&&d.rpm>400&&d.agua>105?{lvl:'bad',t:'Temperatura de agua alta',m:`${fmt(d.agua,0)} °C. Verificá electroventilador, termostato, nivel de refrigerante.`}:null,
 (d)=>d.sync&&d.rpm>400&&d.batt<12.8?{lvl:'warn',t:'Tensión baja con motor en marcha',m:`${fmt(d.batt,2)} V. Con el motor andando debería estar entre 13,5 y 14,5 V: revisar alternador, correa y masas.`}:null,
 (d)=>d.sync&&d.rpm>400&&d.batt>15?{lvl:'bad',t:'Tensión alta',m:`${fmt(d.batt,2)} V. Regulador del alternador sospechoso.`}:null,
 (d)=>d.sync&&d.rpm<400&&d.batt>0&&d.batt<11.8?{lvl:'warn',t:'Batería baja (motor parado)',m:`${fmt(d.batt,2)} V.`}:null,
 (d)=>d.sync&&d.rpm<400&&(d.in&0x08)===0&&d.tps>3?{lvl:'warn',t:'TPS no marca mariposa cerrada',m:`Pie levantado pero TPS = ${fmt(d.tps,1)} % y la ECU no ve "mariposa cerrada". Ajuste del potenciómetro o cable de acelerador tenso.`}:null,
 (d,h)=>{ if(!d.sync||d.rpm<600||d.rpm>1100||d.agua<75||d.tps>3)return null; const r=h.filter(x=>x.rpm>0).slice(-100).map(x=>x.rpm); if(r.length<50)return null; const mn=Math.min(...r),mx=Math.max(...r); return (mx-mn)>150?{lvl:'warn',t:'Ralentí inestable',m:`Oscila entre ${mn} y ${mx} rpm en caliente. Revisar válvula de ralentí, entradas de aire falsas, bujías.`}:{lvl:'ok',t:'Ralentí estable',m:`${mn} a ${mx} rpm en caliente.`};},
 (d)=>d.sync&&d.rpm>600&&d.rpm<1100&&d.agua>75&&d.tps<3&&d.map>500?{lvl:'warn',t:'MAP alto en ralentí',m:`${d.map} mbar. En ralentí caliente se espera ~300 a 450 mbar. Posible entrada de aire falsa, manguera del MAP (va a la ECU) rota o válvula de ralentí abierta.`}:null,
 (d,h)=>{ if(!d.sync||d.rpm<600||d.agua<80||d.tps>3||d.rpm>1200)return null; if(!(d.out&0x08))return {lvl:'warn',t:'Lazo lambda abierto en caliente',m:'La ECU no está regulando con la sonda aunque el motor está caliente y en ralentí. Sonda lambda o su calentador sospechosos.'}; const l=h.slice(-100).map(x=>x.lambda); if(l.length<60)return null; const hi=l.filter(v=>v>600).length,lo=l.filter(v=>v<300).length; if(hi>5&&lo>5)return {lvl:'ok',t:'Sonda lambda oscilando',m:'La sonda conmuta rico/pobre: regulación de mezcla funcionando.'}; if(hi>lo)return {lvl:'warn',t:'Mezcla rica sostenida',m:'La sonda queda alta (>600 mV). Inyector goteando, presión de nafta alta, sensor de temp. agua, o sonda vencida.'}; return {lvl:'warn',t:'Mezcla pobre sostenida',m:'La sonda queda baja (<300 mV). Entrada de aire falsa, poca presión de nafta, inyectores tapados, o sonda vencida.'};},
 (d)=>d.sync&&d.rpm>600&&d.rpm<1100&&d.tps<3&&d.agua>75&&(d.adv<4||d.adv>22)?{lvl:'warn',t:'Avance de ralentí fuera de lo habitual',m:`${d.adv}°. En ralentí caliente suele estar entre 6° y 18°. Si está muy distinto, revisar sensor de cigüeñal/volante y señal de cliquetis.`}:null,
 (d)=>d.sync&&d.knock>120&&d.rpm>2500?{lvl:'warn',t:'Señal de picado muy alta',m:`Nivel ${d.knock}, retardo ${d.knock_delay}. A ralentí lo normal es 0 a 15 y sube con las rpm. Si se mantiene alto: nafta de bajo octanaje, motor caliente, carbonilla o sensor flojo.`}:null,
 (d)=>d.sync&&d.rpm>400&&(d.aire<-30||d.aire>80)?{lvl:'warn',t:'Temperatura de aire rara',m:`${fmt(d.aire,0)} °C. Sensor de aire o su conector.`}:null,
 (d)=>d.sync&&d.rpm>400&&(d.agua<-30)?{lvl:'bad',t:'Sensor de temp. agua desconectado',m:'Lee -40 °C: la ECU va a enriquecer de más. Revisar conector del sensor.'}:null,
 (d)=>d.sync&&d.rpm>400&&d.agua>=75&&d.agua<=105&&d.batt>=12.8&&d.batt<=15&&!faultList(d).length?{lvl:'ok',t:'Parámetros básicos normales',m:`Agua ${fmt(d.agua,0)} °C · Batería ${fmt(d.batt,1)} V · sin fallas.`}:null,
 (d)=>d.sync&&d.rpm>400&&d.agua<75?{lvl:'ok',t:'Motor calentando',m:`${fmt(d.agua,0)} °C. Varias reglas esperan a que llegue a 75 °C.`}:null,
];
let kPeak=0,kSeen=[];
$('#kReset').onclick=()=>{kPeak=0;kSeen=[];};
function renderKnock(d){
  if(!d.sync){$('#kVerdict').textContent='Sin señal de la ECU.';return;}
  kPeak=Math.max(kPeak,d.knock);kSeen.push(d.knock);if(kSeen.length>300)kSeen.shift();
  $('#kNow').textContent=d.knock;$('#kPeak').textContent=kPeak;$('#kDelay').textContent=d.knock_delay;
  const distinct=new Set(kSeen).size,running=d.rpm>400;
  let v='';
  if(!running)v='Arrancá el motor para probar.';
  else if(kSeen.length<30)v='Midiendo…';
  else if(distinct<=1)v='⚠️ El nivel no se mueve nada: sensor desconectado, cable cortado o byte mal mapeado. Golpeá el bloque y mirá si el pico salta.';
  else if(d.rpm<1200&&kPeak>120)v='⚠️ Nivel muy alto en ralentí: ruido mecánico fuerte, sensor flojo o detonación real.';
  else v='✅ El sensor responde: el nivel varía y sube con las rpm. Eso indica que está conectado y midiendo vibración.';
  $('#kVerdict').textContent=v;
}
const T_BANDS=[[700,2000],[2000,3000],[3000,3500],[3500,4500],[4500,8000]];
let tB=T_BANDS.map(()=>({n:0,sum:0})),tNoSig=0;
$('#tReset').onclick=()=>{tB=T_BANDS.map(()=>({n:0,sum:0}));tNoSig=0;};
function renderTach(d){
  const has=d.tach!==undefined;
  if(!has){$('#tStat').textContent='Este firmware no mide el cuentavueltas: grabá la versión 0.4.0 o más nueva.';return;}
  $('#tEcu').textContent=d.sync?d.rpm:'–';$('#tCab').textContent=d.tach||0;
  const run=d.sync&&d.rpm>600;
  let dif='–';if(run&&d.tach>0){const r=(d.tach-d.rpm)/d.rpm*100;dif=(r>0?'+':'')+r.toFixed(0)+' %';$('#tDif').style.color=Math.abs(r)<5?'#3ddc84':(Math.abs(r)<15?'#ffb020':'#ff4d4d');}
  $('#tDif').textContent=dif;
  $('#tStat').textContent=`Pulsos por segundo en el cable: ${d.tach_e||0} · rebotes filtrados: ${d.tach_i||0}/s · chispas por vuelta: ${d.tppr||2}`;
  if(run){
    if(!d.tach)tNoSig++;else tNoSig=0;
    T_BANDS.forEach(([a,b],i)=>{if(d.rpm>=a&&d.rpm<b&&d.tach>0){tB[i].n++;tB[i].sum+=d.tach/d.rpm;}});
  }
  $('#tBands').innerHTML='<tr class="mut"><td>Rango (rpm computadora)</td><td style="text-align:right">Muestras</td><td style="text-align:right">Cable / computadora</td></tr>'+
    T_BANDS.map(([a,b],i)=>{const x=tB[i],r=x.n?x.sum/x.n:null;const c=r==null?'':(Math.abs(r-1)<.05?'#3ddc84':(Math.abs(r-1)<.15?'#ffb020':'#ff4d4d'));
      return `<tr><td>${a} a ${b>=8000?'máx':b}</td><td style="text-align:right">${x.n}</td><td style="text-align:right;color:${c};font-weight:700">${r==null?'–':(r*100).toFixed(0)+' %'}</td></tr>`;}).join('');
  const rr=tB.map(x=>x.n>=8?x.sum/x.n:null),low=rr.slice(0,3).filter(v=>v!=null),high=rr.slice(3).filter(v=>v!=null);
  let v='';
  if(!d.sync)v='Esperando datos de la computadora (ficha de diagnóstico).';
  else if(!run)v='Arrancá el motor. Después acelerá en vacío por escalones: 2000, 3000, 4000 y 5000 rpm, unos segundos cada uno.';
  else if(tNoSig>30)v='⚠️ La sonda no ve ninguna chispa en el cable. Revisá que la punta esté en el cable rosa del pin 8 y que la masa del ESP32 sea la del auto. Si está bien conectada, ese cable no trae señal: seguí con la prueba de continuidad de la guía.';
  else if(low.length&&low.every(x=>Math.abs(x-2)<.1))v='ℹ️ El cable marca el doble que la computadora en todos los rangos: poné "chispas por vuelta" en 4 (Config). No es una falla.';
  else if(low.length&&low.every(x=>Math.abs(x-.5)<.05))v='ℹ️ El cable marca la mitad en todos los rangos: poné "chispas por vuelta" en 1 (Config). No es una falla.';
  else if(!high.length)v='Falta el dato de arriba de 3500 rpm. Acelerá en vacío hasta 4500 a 5000 rpm unos segundos (sin pasarte).';
  else if(high.every(x=>Math.abs(x-1)<.05))v='✅ La señal llega COMPLETA al tablero también arriba de 3500 rpm. El cable y el módulo de encendido están bien: la falla está en el tablero. Seguí con las pruebas de alimentación (+12 amarillo), masa (negro) y la placa del cuentavueltas.';
  else if(high.some(x=>x<.9))v='❌ Arriba de 3500 rpm el cable lleva MENOS pulsos que la computadora: la señal se pierde antes del tablero. Revisá el módulo de encendido (borna C) y los empalmes R67 y R107.';
  else v='Medición dudosa: hay diferencia chica. Repetí la prueba con la sonda bien firme y el motor estable en cada escalón.';
  $('#tVerdict').textContent=v;
}
function renderDiag(d){
  renderKnock(d);renderTach(d);
  const res=RULES.map(r=>{try{return r(d,hist);}catch(e){return null;}}).filter(Boolean);
  $('#diaglist').innerHTML=res.length?res.map(r=>`<div class="diag ${r.lvl}"><b>${r.t}</b>${r.m}</div>`).join(''):'<div class="diag ok"><b>Todo normal</b>Nada que reportar con los datos actuales.</div>';
  const bad=res.filter(r=>r.lvl==='bad').length,warn=res.filter(r=>r.lvl==='warn').length;
  const nb=document.querySelector('nav button[data-p=diag]');nb.textContent='Diagnóstico'+(bad+warn?` (${bad+warn})`:'');nb.style.color=bad?'#ff4d4d':(warn?'#ffb020':'');
}

// ---------------- crudo ----------------
function renderRaw(d){
  $('#rawinfo').textContent=d.sync?`Última trama: ${d.len} bytes · ${d.frames} tramas · ${d.errs} errores de sincronismo · ${d.bps||0} bytes/s en la línea`:`Sin trama. Bytes recibidos en la línea: ${d.bps||0}/s ${d.bps>0?'(llegan datos pero no sincroniza: probá invertir polaridad)':''}`;
  const raw=(d.raw||'').match(/../g)||[];
  const doc={};MAP_DOC.forEach(([i,n])=>doc[i]=n);
  $('#hex').innerHTML=raw.map((b,i)=>`<div class="${doc[i]?'k':''}" title="${doc[i]||''}">${b}<span>${i}</span></div>`).join('');
}
$('#mapTable').innerHTML='<tr><th>Byte</th><th>Significado</th></tr>'+MAP_DOC.map(([i,n])=>`<tr><td>${i}</td><td>${n}</td></tr>`).join('');

// ---------------- gráficos ----------------
SERIES.forEach(s=>{const l=document.createElement('label');l.innerHTML=`<i style="background:${s.c}"></i>${s.k}`;l.onclick=()=>{hidden[s.k]=!hidden[s.k];l.style.opacity=hidden[s.k]?.4:1;drawChart();};$('#legend').appendChild(l);});
function drawChart(){
  const cv=$('#chart');const W=cv.width=cv.clientWidth*2,H=cv.height=cv.clientHeight*2;const ctx=cv.getContext('2d');
  ctx.clearRect(0,0,W,H);ctx.strokeStyle='#1f2b38';ctx.lineWidth=2;
  for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(0,H*i/4);ctx.lineTo(W,H*i/4);ctx.stroke();}
  if(hist.length<2)return;
  const t1=hist[hist.length-1].t,t0=t1-HIST_SEC*1000;
  SERIES.forEach(s=>{if(hidden[s.k])return;ctx.strokeStyle=s.c;ctx.lineWidth=3;ctx.beginPath();let first=true;
    hist.forEach(p=>{if(p.t<t0)return;const x=(p.t-t0)/(t1-t0)*W,y=H-((p[s.k]-s.min)/(s.max-s.min))*H;if(first){ctx.moveTo(x,y);first=false;}else ctx.lineTo(x,y);});ctx.stroke();});
}

// ---------------- grabación ----------------
let recEsp=false;
const COLS=['t_ms','hora','rpm','tps','adv','map','inj','lambda','agua','aire','batt','idle','idle_per','knock','knock_delay','atmos','afr','spd','in','out','f0','f1','f2','f3','f4','fug','prog','calib','len','tacho','raw'];
function recSample(d){
  if(!PREVIEW||!rec||!d.sync)return;
  const now=new Date();
  recRows.push([Date.now()-recStart,now.toISOString(),d.rpm,fmt(d.tps,1),d.adv,d.map,fmt(d.inj,2),d.lambda,fmt(d.agua,1),fmt(d.aire,1),fmt(d.batt,2),fmt(d.idle,1),d.idle_per,d.knock,d.knock_delay,d.atmos,d.afr,d.spd,d.in,d.out,d.f0,d.f1,d.f2,d.f3,d.f4,d.fug,d.prog,d.calib,d.len,d.tach||0,d.raw].join(','));
  $('#recst').textContent=`${recRows.length} muestras · ${Math.round((Date.now()-recStart)/1000)} s`;
}
function csvBlob(){return new Blob([COLS.join(',')+'\n'+recRows.join('\n')+'\n'],{type:'text/csv'});}
function fileName(){return 'clio_williams_'+new Date().toISOString().replace(/[:T]/g,'-').slice(0,19)+'.csv';}
$('#recBtn').onclick=async()=>{
  if(!PREVIEW){try{await fetch(recEsp?'/rec?stop=1':'/rec?start=1',{cache:'no-store'});}catch(e){$('#recst').textContent='No se pudo hablar con el ESP32';}return;}
  rec=!rec;
  if(rec){recRows=[];recStart=Date.now();$('#recBtn').textContent='■ Detener';$('#recBtn').className='rec';$('#dlBtn').disabled=true;$('#shareBtn').disabled=true;}
  else{$('#recBtn').textContent='● Grabar';$('#recBtn').className='pri';$('#dlBtn').disabled=!recRows.length;$('#dlBtn').textContent=PREVIEW?'Copiar CSV':'Descargar CSV';$('#shareBtn').disabled=!(recRows.length&&navigator.share&&!PREVIEW);}
};
$('#dlBtn').onclick=async()=>{if(PREVIEW){try{await navigator.clipboard.writeText(COLS.join(',')+'\n'+recRows.join('\n'));$('#recst').textContent='CSV copiado al portapapeles ('+recRows.length+' muestras)';}catch(e){$('#recst').textContent='No se pudo copiar';}return;}const a=document.createElement('a');a.href=URL.createObjectURL(csvBlob());a.download=fileName();document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);};
$('#shareBtn').onclick=async()=>{const f=new File([csvBlob()],fileName(),{type:'text/csv'});try{await navigator.share({files:[f],title:'Log Clio Williams'});}catch(e){}};

// ---------------- logs en el ESP32 ----------------
async function loadLogs(){
  if(PREVIEW){$('#logsinfo').textContent='Vista previa: acá se listan los archivos guardados en el ESP32.';$('#logslist').innerHTML=[['log_2026-12-10_1830.csv',184320,0],['log_0003.csv',61440,0]].map(([n,sz])=>logRow(n,sz,0)).join('');return;}
  try{const r=await fetch('/logs',{cache:'no-store'});const list=await r.json();
    list.sort((a,b)=>a.name<b.name?1:-1);
    $('#logsinfo').textContent=list.length?`${list.length} archivo(s) en el ESP32`:'Todavía no hay logs. Se graban solos cuando la ECU transmite (o con el botón Grabar).';
    $('#logslist').innerHTML=list.map(f=>logRow(f.name,f.size,f.rec)).join('');
  }catch(e){$('#logsinfo').textContent='No se pudo leer la lista (¿estás conectado al WiFi del ESP32?)';}
}
function logRow(n,sz,rec){
  return `<div class="card" style="margin-bottom:8px"><div><b>${n}</b> <span class="mut">· ${fmtKB(sz)}${rec?' · <span class="bad-txt">grabando</span>':''}</span></div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
   <a href="/logs/download?f=${encodeURIComponent(n)}" download="${n}"><button class="pri">Descargar</button></a>
   <a href="/logs/download?f=${encodeURIComponent(n)}&view=1" target="_blank"><button>Ver</button></a>
   <button data-copy="${n}">Copiar</button>
   <button data-del="${n}" ${rec?'disabled':''}>Borrar</button></div></div>`;
}
$('#logslist').addEventListener('click',async ev=>{
  const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.copy){try{const r=await fetch('/logs/download?f='+encodeURIComponent(b.dataset.copy)+'&view=1');const t=await r.text();await navigator.clipboard.writeText(t);b.textContent='¡Copiado!';setTimeout(()=>b.textContent='Copiar',2000);}catch(e){b.textContent='No se pudo';}}
  if(b.dataset.del){const n=b.dataset.del;const c=$('#logconfirm');c.style.display='block';c.innerHTML=`¿Borrar <b>${n}</b>? <button class="rec" id="delYes">Sí, borrar</button> <button id="delNo">No</button>`;
    $('#delNo').onclick=()=>c.style.display='none';
    $('#delYes').onclick=async()=>{try{await fetch('/logs/delete?f='+encodeURIComponent(n));}catch(e){}c.style.display='none';loadLogs();};}
});
$('#logsRefresh').onclick=loadLogs;
$('#logsDelAll').onclick=()=>{const c=$('#logconfirm');c.style.display='block';c.innerHTML=`¿Borrar <b>todos</b> los logs del ESP32? <button class="rec" id="delYes">Sí, borrar todos</button> <button id="delNo">No</button>`;
  $('#delNo').onclick=()=>c.style.display='none';$('#delYes').onclick=async()=>{try{await fetch('/logs/delete?all=1');}catch(e){}c.style.display='none';loadLogs();};};
document.querySelector('nav button[data-p=logs]').addEventListener('click',loadLogs);
// hora del celular para nombrar los logs (AAAA-MM-DD_HHMM, hora local)
function sendTime(){if(PREVIEW)return;const d=new Date(),z=n=>String(n).padStart(2,'0');fetch(`/time?t=${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}`).catch(()=>{});}
sendTime();setInterval(sendTime,30000);

// ---------------- config ----------------
$('#cfgSave').onclick=async()=>{
  const q=`invert=${$('#cfgInvert').checked?1:0}&rawdump=${$('#cfgRawDump').checked?1:0}`;
  try{const r=await fetch('/config?'+q);alert(r.ok?'Guardado. La línea se reconfiguró.':'Error al guardar');}catch(e){alert('No se pudo hablar con el ESP32');}
};
$('#cfgReboot').onclick=async()=>{try{await fetch('/reboot');}catch(e){}};
$('#cfgSaveRec').onclick=async()=>{
  if(PREVIEW){$('#cfgSaveRec').textContent='Guardado (vista previa)';return;}
  try{const r=await fetch(`/config?autorec=${$('#cfgAutoRec').checked?1:0}&hz=${$('#cfgHz').value}`);$('#cfgSaveRec').textContent=r.ok?'Guardado':'Error';}catch(e){$('#cfgSaveRec').textContent='No se pudo hablar con el ESP32';}
  setTimeout(()=>$('#cfgSaveRec').textContent='Guardar',2000);
};
$('#cfgSaveTach').onclick=async()=>{
  if(PREVIEW){$('#cfgSaveTach').textContent='Guardado (vista previa)';return;}
  try{const r=await fetch(`/config?tppr=${$('#cfgTppr').value}`);$('#cfgSaveTach').textContent=r.ok?'Guardado':'Error';}catch(e){$('#cfgSaveTach').textContent='No se pudo hablar con el ESP32';}
  setTimeout(()=>$('#cfgSaveTach').textContent='Guardar',2000);
};
async function loadConfig(){if(PREVIEW){$('#fwinfo').textContent='Vista previa fuera del auto: la configuración se aplica cuando se abre desde el ESP32.';return;}try{const r=await fetch('/config');const c=await r.json();$('#cfgInvert').checked=!!c.invert;$('#cfgRawDump').checked=!!c.rawdump;$('#cfgAutoRec').checked=c.autorec!==0;if(c.hz)$('#cfgHz').value=String(c.hz);if(c.tppr)$('#cfgTppr').value=String(c.tppr);$('#fwinfo').textContent=`Firmware ${c.fw} · ${c.ip} · pin RX ${c.rxpin}`;}catch(e){}}

// ---------------- demo ----------------
$('#demoBtn').onclick=()=>{demo=!demo;$('#demoBtn').className=demo?'rec':'';if(!demo){hist=[];}};
function demoData(){
  demoT+=POLL_MS/1000;const t=demoT;
  const warm=Math.min(1,t/90);
  const tps=Math.max(0,Math.min(100,50+50*Math.sin(t/4)))*(Math.sin(t/13)>0?1:0);
  const rpm=Math.round(850+30*Math.sin(t*5)+tps*55);
  const map=Math.round(350+tps*6+20*Math.sin(t*3));
  const lambda=warm>0.8?(Math.sin(t*6)>0?780:150)+Math.round(40*Math.random()):450;
  const raw=['FF','00','72','04',(tps<2?'08':(tps>95?'20':'00')),(warm>0.8?'0B':'03'),hx(Math.round(map/4)),'00','00',hx(Math.round(tps*2.55)),'00','00','00','00',hx(Math.round(10+tps/5)),'00','00','00','00','00','00',hx(Math.round(((20+70*warm)+40)*1.6)),hx(Math.round(62*1.6)),hx(Math.round((14-8)*32)),hx(Math.round(lambda/6)),'4C','20','00',hx((~Math.round(1010/4))&255),'00','80','00','00','00','00'];
  const per=Math.round(15000000/rpm);raw[7]=hx(per&255);raw[8]=hx(per>>8);
  return {alive:1,sync:1,fps:12,ok:12,bad:0,errs:0,rec:0,recfile:'',recrows:0,free:1400000,total:1500000,frames:Math.round(t*12),len:35,complete:1,bps:450,prog:0x72,calib:0x04,
    rpm,tps,adv:Math.round(10+tps/5),map,lambda,inj:2.5+tps*0.08,agua:20+70*warm,aire:28,batt:13.9+0.2*Math.sin(t),idle:30-warm*8,idle_per:32,knock:Math.round(3+rpm/150+Math.random()*4),knock_delay:5,atmos:1010,afr:128,spd:Math.round(tps*1.1),
    in:(tps<2?0x08:0)|(tps>95?0x20:0),out:(warm>0.8?0x0B:0x03),f0:0,f1:0,f2:0,f3:0,f4:0,fug:0,
    tach:Math.round(rpm*(1+0.01*Math.sin(t*7))),tach_e:Math.round(rpm/30),tach_i:Math.round(rpm/20),tppr:2,raw:raw.join('')};
}

// ---------------- bucle de lectura ----------------
async function tick(){
  let d=null;
  if(demo){d=demoData();}
  else{
    try{const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),900);const r=await fetch('/data.json',{signal:ctl.signal,cache:'no-store'});clearTimeout(to);d=await r.json();d.alive=1;failStreak=0;}
    catch(e){failStreak++;d=last?Object.assign({},last,{sync:0,alive:failStreak<5?1:0}):{alive:0,sync:0};}
  }
  last=d;
  if(d.sync){hist.push({t:Date.now(),rpm:d.rpm,tps:d.tps,adv:d.adv,map:d.map,lambda:d.lambda,agua:d.agua,inj:d.inj,tach:d.tach||0});const t0=Date.now()-HIST_SEC*1000;while(hist.length&&hist[0].t<t0)hist.shift();
    recSample(d);}
  render(d);
  if($('#p-graficos').classList.contains('on'))drawChart();
  setTimeout(tick,POLL_MS);
}
loadConfig();tick();
if(PREVIEW||location.search.indexOf('demo')>=0)$('#demoBtn').click();
})();
</script>
</body>
</html>
)CLIOHTML";
