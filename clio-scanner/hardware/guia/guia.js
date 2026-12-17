(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));

// ---- colores de las resistencias ----
const BAND={negro:'#111',marron:'#7b3f00',rojo:'#e02020',naranja:'#ff8c00',amarillo:'#ffd60a',verde:'#2e9e4f',violeta:'#8a3fc0'};
const RCOL={'4,7k':['amarillo','violeta','rojo'],'10k':['marron','negro','naranja'],'33k':['naranja','naranja','naranja'],'47k':['amarillo','violeta','naranja'],'100k':['marron','negro','amarillo'],'330':['naranja','naranja','marron'],'510':['verde','marron','marron']};
const RNAME={'4,7k':'4,7 kΩ','10k':'10 kΩ','33k':'33 kΩ','47k':'47 kΩ','100k':'100 kΩ','330':'330 Ω','510':'510 Ω ½ W'};
const nice=c=>c==='marron'?'marrón':c;
const colTxt=v=>RCOL[v].map(nice).join(', ')+' y dorado';
const resSvg=(v,h)=>{const c=RCOL[v];return `<svg viewBox="0 0 220 ${h||60}" aria-hidden="true"><line x1="10" y1="30" x2="210" y2="30" stroke="#aaa" stroke-width="4"/><rect x="60" y="${v==='510'?11:15}" width="100" height="${v==='510'?38:30}" rx="12" fill="#dcc08f" stroke="#8a6a3a" stroke-width="2"/>${c.map((k,i)=>`<rect x="${78+i*18}" y="${v==='510'?11:15}" width="10" height="${v==='510'?38:30}" fill="${BAND[k]}"/>`).join('')}<rect x="138" y="${v==='510'?11:15}" width="8" height="${v==='510'?38:30}" fill="#d4af37"/></svg>`;};

// ---- info de cada pieza ----
const EXTRA={
 R:v=>` Colores: <b>${colTxt(v)}</b>. No tiene sentido de colocación: va para cualquiera de los dos lados.`,
 D:()=>' Tiene polaridad: la <b>banda</b> del diodo va del mismo lado que la banda dibujada en la placa (el de la isla cuadrada).',
 Q:()=>' Tiene posición: la <b>cara plana</b> mira hacia el fondo de la placa, igual que la media luna dibujada. Patas C, B, E.',
 CE:()=>' Tiene polaridad: la <b>pata larga</b> (positivo) va en la isla cuadrada marcada con +. La raya del capacitor queda del lado pintado de blanco.',
 C:()=>' No tiene polaridad.',
};
const INFO={
 ficha:{t:'Ficha de diagnóstico Renault de 12 vías',m:'Está en el vano motor, con tapa plástica. Es por donde el concesionario enchufaba la valija XR25. El dibujo la muestra <b>de frente</b>, como la ves en el auto. Si la numeración de tu ficha no coincide con el dibujo, mandá una foto antes de conectar nada.'},
 pin2:{t:'Pin 2: masa',m:'El negativo del auto. Con el tester en continuidad, entre este pin y cualquier tornillo del chasis tiene que pitar. Cable negro, al punto <b>2</b> de la placa.'},
 pin6:{t:'Pin 6: +12 V de batería',m:'12 V permanentes (no cortan con la llave). Alimenta toda la placa. Cable rojo, al punto <b>6</b>. En la placa pasa primero por el fusible rearmable y por el diodo que protege si se conecta al revés.'},
 pin9:{t:'Pin 9: datos de la ECU',m:'Por acá las inyecciones Renix, Siemens y Fenix 1 a 3B mandan solas, todo el tiempo, las RPM, temperaturas, avance y demás. Es lo que lee el Clio Williams. Cable amarillo, al punto <b>9</b>.'},
 pin1:{t:'Pin 1: línea K de la caja automática',m:'Solo en autos con caja AD4. Va al punto <b>1</b> de la placa y se elige con el puente <b>K1</b>. En el Williams no se usa.'},
 pin7:{t:'Pin 7: línea K de otros módulos',m:'Va al punto <b>7</b> y se elige con el puente <b>K7</b>. En el Williams no se usa.'},
 pin8:{t:'Pin 8: línea L o testigo',m:'Según el modelo es la línea L o la salida del testigo de inyección. Va al punto <b>8</b> y se elige con el puente <b>L8</b>.'},
 pin10:{t:'Pin 10: línea L',m:'Línea L de las inyecciones Fenix 5, Marelli y Motronic. Va al punto <b>10</b> y se elige con el puente <b>L10</b>.'},
 pin11:{t:'Pin 11: línea K de inyección',m:'Línea K de Fenix 5, Sagem, Marelli y Motronic, y también de ABS y airbag. Va al punto <b>11</b> y se elige con el puente <b>K11</b>.'},
 pinx:{t:'Pines que no se usan',m:'El 3 es la guía de la ficha. El 4, el 5 y el 12 no tienen uso documentado. No se conectan.'},
 esp:{t:'ESP32-S3 de 44 pines',m:'El cerebro: un microcontrolador con WiFi. Va <b>enchufado</b> en las tiras hembra, con los dos <b>USB hacia adelante</b> (lado de los cables) y la <b>antena hacia el fondo</b>, sobresaliendo de la placa. De sus 44 pines la placa usa nueve: 5V, G, 3V3 y los GPIO 14, 15, 16, 17 y 18 (más el 4 y el 5 en los puntos libres).'},
};
Object.keys(PARTS).forEach(ref=>{
  const p=PARTS[ref];let k='';
  if(/^R\d/.test(ref))k=EXTRA.R(p.val);else if(/^D\d/.test(ref))k=EXTRA.D();else if(/^Q/.test(ref))k=EXTRA.Q();
  else if(ref==='C1'||ref==='C3')k=EXTRA.CE();else if(/^C\d/.test(ref)||ref==='F1')k=EXTRA.C();
  else if(ref==='LED1')k=' La <b>pata corta</b> (lado chato del LED) va en la isla cuadrada, la que está del lado del regulador.';
  else if(ref==='U1')k=' La cara con las letras mira hacia los capacitores. Las opciones están más abajo, en «El regulador».';
  else if(ref==='U4')k=' Es la fila de más adentro. Se usa solo si tu ESP32 es de los angostos.';
  const nm=/^J\d/.test(ref)?'Punto de soldar «'+p.val.replace('pin ','')+'»':(ref==='J9'?'Puntos libres':ref+' · '+(RNAME[p.val]||p.val));
  INFO[ref]={t:nm,m:p.desc+'.'+k};
});

// ---- pasos ----
const R47=['R4','R3','R9','R10','R6','R11'];
const C=a=>a.map(r=>'c_'+r);
const STEPS=[
 {t:'Lo que vas a armar',show:[],focus:[],
  m:'Esta es la placa vacía, vista de arriba. Adelante (izquierda) están los ocho puntos donde se sueldan los cables que van a la ficha del auto. En el medio van las piezas, y arriba de todo se enchufa el ESP32. Cada lugar tiene impreso <b>el valor de la pieza que lleva</b>: no hay que mirar ningún plano.',
  why:'Se suelda de lo más bajo a lo más alto: primero resistencias y diodos, que van acostados; al final los zócalos y el regulador. Así la placa apoya plana en la mesa mientras soldás.'},
 {t:'Seis resistencias de 4,7 kΩ',show:C(R47),focus:C(R47),
  m:'Las de bandas <b>amarillo, violeta, rojo</b>. Doblá las patas a 90°, pasalas por los agujeros donde dice <b>4k7</b>, apoyá la resistencia contra la placa, soldá del otro lado y cortá lo que sobra.',
  why:'Las resistencias no tienen sentido: van para cualquier lado. Son todas las «pull-up» (mantienen una línea en alto) y las que limitan la corriente hacia los transistores.'},
 {t:'El resto de las resistencias chicas',show:C(['R1','R2','R8','R7','R12','R22']),focus:C(['R1','R2','R8','R7','R12','R22']),
  m:'<ul><li><b>10k</b>: marrón, negro, naranja (1)</li><li><b>100k</b>: marrón, negro, amarillo (1)</li><li><b>33k</b>: naranja, naranja, naranja (1)</li><li><b>47k</b>: amarillo, violeta, naranja (2)</li><li><b>330</b>: naranja, naranja, marrón (1)</li></ul>',
  why:'Ojo con las que se parecen: 10k y 100k se diferencian solo en la tercera banda (naranja o amarilla), y 4k7 y 47k también (roja o naranja). Si dudás, medilas con el tester antes de soldar.'},
 {t:'Dos resistencias de 510 Ω (las gordas)',show:C(['R5','R13']),focus:C(['R5','R13']),
  m:'Son de <b>½ W</b>, más grandes que las otras: verde, marrón, marrón. Van en los dos lugares largos que dicen <b>510</b>.',
  why:'Son las que levantan a 12 V las líneas K y L. Son de ½ W porque cuando la línea está en cero disipan casi 0,3 W y una chica se recalentaría.'},
 {t:'Dos diodos 1N4148',show:C(['D4','D5']),focus:C(['D4','D5']),
  m:'Los de <b>vidrio naranja</b>. Van donde dice <b>4148</b>. Tienen una <b>banda negra</b> en una punta: esa punta va del lado donde la placa tiene dibujada la banda (la isla cuadrada).',
  why:'Un diodo deja pasar corriente en un solo sentido. Estos recortan los picos negativos para que no lleguen a los transistores. Puesto al revés, la señal no llega: es el error más común.'},
 {t:'Dos diodos 1N5819 y el supresor P6KE',show:C(['D1','D3','D2']),focus:C(['D1','D3','D2']),
  m:'Los tres son negros con una <b>banda plateada</b>. El más gordo es el <b>P6KE24A</b> y va en el lugar más grande. Los dos <b>5819</b> van al lado. En los tres, la banda queda hacia el borde de arriba de la placa, como en el dibujo.',
  why:'Un 5819 protege si la placa se conecta al revés; el otro impide que el USB alimente al regulador cuando conectás el ESP32 a la computadora. El P6KE absorbe los picos de tensión del auto.'},
 {t:'Los dos cerámicos y el fusible',show:C(['C5','C2','F1']),focus:C(['C5','C2','F1']),
  m:'<ul><li>Lenteja con el número <b>221</b> → donde dice <b>220p</b>.</li><li>Lenteja con el número <b>104</b> → donde dice <b>100n</b>.</li><li>El disco amarillo (fusible rearmable) → donde dice <b>PTC</b>.</li></ul>Ninguno tiene polaridad.',
  why:'El fusible rearmable corta si algo se pone en corto y se rearma solo al enfriarse: protege el cableado del auto. Empujá el de 220p bien abajo, porque queda debajo del ESP32.'},
 {t:'Cuatro transistores',show:C(['Q1','Q3','Q2','Q4']),focus:C(['Q1','Q3','Q2','Q4']),
  m:'Dos <b>BC547</b> y dos <b>BC337</b>: son iguales por fuera, leé las letras con buena luz y poné cada uno donde dice su nombre. La <b>cara plana</b> mira hacia el fondo de la placa, igual que la media luna dibujada.',
  why:'Cada BC547 baja una señal de 12 V a los 3,3 V que tolera el ESP32. Los BC337 son los que transmiten por las líneas K y L. Dejalos bajos: del lomo a la placa no más de 9 mm, porque arriba va el ESP32.'},
 {t:'Dos capacitores electrolíticos',show:C(['C1','C3']),focus:C(['C1','C3']),
  m:'El más grande (<b>47 µF</b>) va donde dice <b>47u</b>; el otro (<b>22 µF</b>) donde dice <b>22u</b>. Tienen polaridad: la <b>pata larga</b> va en la isla cuadrada marcada con <b>+</b>. La raya del costado del capacitor queda del lado pintado de blanco.',
  why:'Guardan energía y alisan la tensión antes y después del regulador. Al revés se hinchan y pueden reventar: revisalos dos veces antes de soldar.'},
 {t:'El LED',show:['c_LED1'],focus:['c_LED1'],
  m:'Va donde dice <b>LED</b>. La <b>pata corta</b> (del lado chato del LED) va en la isla cuadrada, la que está del lado del regulador; la pata larga en la redonda.',
  why:'Es la luz de estado: un destello cada dos segundos es «prendido, esperando datos»; fijo es «leyendo la ECU». Está adelante, fuera de la sombra del ESP32, para que se vea desde arriba.'},
 {t:'Las tiras de pines de los puentes',show:['c_JP1','c_JP2','jmpK','jmpL'],focus:['c_JP1','c_JP2'],
  m:'Cortá de la tira macho <b>tres tramos de 3 pines</b>. Dos van juntos en el lugar de la izquierda, el de <b>K11, K1, K7</b>; el otro en el de la derecha, el de <b>L10, L8</b>. Los puentes azules se calzan después, a presión.',
  why:'Con un puente elegís a qué pin de la ficha va la línea K y con otro la línea L, según el auto. <b>Para el Clio Williams no hace falta ninguno</b>: podés dejarlos sin poner. En el dibujo están en K11 y L10, la posición para Fenix 5 y Marelli.'},
 {t:'Los zócalos del ESP32',show:['c_U2','c_U3'],focus:['c_U2','c_U3'],
  m:'Cortá dos tramos de <b>22 pines</b> de tira hembra. El truco para que queden derechos: <b>enchufalos primero en los pines del ESP32</b>, presentá todo sobre la placa, y soldá las tiras con el ESP32 puesto. La de arriba va siempre en la fila de arriba. La de abajo cae sola en la fila que corresponde a tu ESP32: hay dos porque vienen en dos anchos.',
  why:'Con zócalos el ESP32 se puede sacar para grabarlo por USB o cambiarlo. Soldá primero un pin de cada punta, mirá que la tira esté bien apoyada y recién ahí el resto. La fila que no uses queda vacía.'},
 {t:'El regulador de 5 V',show:['c_U1'],focus:['c_U1'],
  m:'Va en los tres agujeros <b>IN, G, OUT</b>. Si es un regulador conmutado tipo 7805 (opción A) o un 7805 común (opción C), entra directo: la cara con las letras mira hacia los capacitores. Si es un mini módulo (opción B), se une con tres cablecitos cortos: su entrada a IN, su masa a G y su salida a OUT.',
  why:'Baja los 12 V del auto a los 5 V que necesita el ESP32. Si usás un mini módulo con tornillito, <b>regulalo a 5,0 V con el tester antes de conectarlo</b>: mal regulado quema el ESP32.'},
 {t:'Los tres cables que siempre van',show:['w2b','w2','w6','w9'],focus:['w6','w2','w9','pin2','pin6','pin9'],
  m:'<ul><li><b>Negro</b>: del punto <b>2</b> de la placa al <b>pin 2</b> de la ficha (masa).</li><li><b>Rojo</b>: del punto <b>6</b> al <b>pin 6</b> (+12 V).</li><li><b>Amarillo</b>: del punto <b>9</b> al <b>pin 9</b> (datos).</li></ul>Pelá 3 mm, pasá el cable por el agujero y soldalo. Con estos tres ya funciona en el Clio Williams.',
  why:'El dibujo muestra la ficha de frente, como se ve en el auto. Antes de enchufar nada, confirmá con el tester: entre pin 6 y pin 2 tiene que haber unos 12 V.'},
 {t:'Los cables para otros autos (opcional)',show:['w1','w7','w8','w10','w11'],focus:['w1','w7','w8','w10','w11'],
  m:'Si la querés usar en otros Renault con esta ficha, sumá los cables de los puntos <b>1, 7, 8, 10 y 11</b> a los pines del mismo número. Si es solo para el Williams, salteá este paso.',
  why:'Por estos pines van las líneas K y L de las inyecciones más nuevas, la caja automática, el ABS y el airbag. La placa ya trae toda esa electrónica; el programa para hablar por K y L llega con una actualización.'},
 {t:'Probar con el tester, todavía sin el ESP32',show:['tester'],focus:['tester'],
  m:'Alimentá la placa con 12 V (punto 6 al positivo, punto 2 al negativo; puede ser la ficha del auto). Con el tester en volts de continua, puntas en los agujeros <b>5V</b> y <b>G</b> del zócalo de arriba: tiene que marcar <b>entre 4,6 y 5 V</b>.',
  why:'Marca un poco menos de 5 porque pasa por un diodo; está bien así. Si marca 0: revisá el sentido de los diodos y del regulador. Si marca más de 5,2 V: <b>no enchufes el ESP32</b> y revisá el regulador.'},
 {t:'Grabar el programa en el ESP32',show:[],focus:[],
  m:'Con el ESP32 <b>suelto</b>, conectalo por USB a una computadora. En Chrome abrí <code>espressif.github.io/esptool-js</code>, tocá Connect, elegí el puerto, poné la dirección <code>0x0</code>, elegí el archivo <code>fenixobd_esp32s3_merged.bin</code> y tocá Program.',
  why:'Se hace una sola vez. Una vez enchufado en la placa, el USB queda del lado de los cables: las actualizaciones siguientes se hacen por WiFi desde el tablero. Si no aparece el puerto, probá el otro USB o mantené apretado BOOT mientras lo conectás.'},
 {t:'Enchufar el ESP32',show:['esp'],focus:['esp'],
  m:'Sin alimentación, enchufalo en los zócalos con los <b>dos USB hacia adelante</b> (lado de los cables) y la <b>antena hacia el fondo</b>, como dice la placa. Mirá de costado que los 44 pines hayan entrado, sin correrse un lugar.',
  why:'Al revés o corrido un agujero, los 5 V terminan en un pin que no los aguanta y el ESP32 se quema. Las marcas 5V, G y 3V3 de la placa tienen que coincidir con las del ESP32.'},
 {t:'Probar en el auto',show:['wifi'],focus:['c_LED1','esp'],
  m:'Enchufá la ficha. El LED hace <b>un destello cada 2 segundos</b>. Poné contacto: cuando la ECU empieza a transmitir, el LED queda <b>fijo</b>. En el celular: WiFi <b>FENIXOBD</b>, clave <b>williams2000</b>, y en Chrome abrís <b>192.168.4.1</b>.',
  why:'El tablero es una página que vive dentro del ESP32: no hay que instalar nada ni tener internet. Desde ahí se graban recorridos, se ponen marcas y se actualiza el programa.'},
];

let cur=0;
function show(id,on){const e=document.getElementById(id);if(!e)return;e.classList.toggle('hid',!on);e.classList.toggle('vis',on);
  if(on&&e.classList.contains('wire')&&!e.dataset.drawn){e.classList.add('draw');e.dataset.drawn=1;}
  if(!on){e.classList.remove('draw');delete e.dataset.drawn;}}
function render(scroll){
  $$('.glow').forEach(e=>e.classList.remove('glow'));
  const shown=new Set();STEPS.slice(0,cur+1).forEach(s=>s.show.forEach(id=>shown.add(id)));
  // el tester solo se ve en su paso; los puentes se ven con sus tiras
  if(STEPS[cur].show.indexOf('tester')<0)shown.delete('tester');
  const all=new Set();STEPS.forEach(s=>s.show.forEach(id=>all.add(id)));
  all.forEach(id=>show(id,shown.has(id)));
  const s=STEPS[cur];
  s.focus.forEach(id=>{const e=document.getElementById(id);if(e)e.classList.add('glow');});
  const last=cur===STEPS.length-1;
  $('#stepBox').innerHTML=`<h2><span>${cur+1}</span>${s.t}</h2>${s.m.startsWith('<ul')?s.m:'<p>'+s.m+'</p>'}<p class="why">${s.why}</p>`+
    (cur===0?'<div class="tip">Esta placa todavía no se fabricó ni se probó. El diseño pasó el control de errores, pero la primera tanda es de prueba: armá una, probala, y recién después el resto.</div>':'')+
    (last?'<div class="tip">Si el LED sigue destellando con el contacto puesto: en el tablero, Config → «Invertir la polaridad de la señal». Si sigue igual, revisá con el tester el cable amarillo (pin 9) y la masa.</div>':'');
  $('#bar').style.width=((cur+1)/STEPS.length*100)+'%';
  $('#prev').disabled=cur===0;$('#next').disabled=last;
  const l=$('#ledBody');if(l)l.classList.toggle('on',last);
  const el=$('#espLed');if(el)el.classList.toggle('on',last);
  $('#infoBox').classList.remove('on');
  // en celular el dibujo es mas ancho que la pantalla: lo centro en la pieza del paso
  const stage=$('.stage'),f=s.focus.length?document.getElementById(s.focus[0]):null;
  if(scroll!==false&&stage.scrollWidth>stage.clientWidth+4){
    let left=0;
    if(f){const r=f.getBoundingClientRect(),sr=stage.getBoundingClientRect();left=stage.scrollLeft+r.left-sr.left+r.width/2-stage.clientWidth/2;}
    try{stage.scrollTo({left:Math.max(0,left),behavior:'smooth'});}catch(e){stage.scrollLeft=Math.max(0,left);}
  }
}
const go=n=>{cur=Math.max(0,Math.min(STEPS.length-1,n));render();};
$('#prev').onclick=()=>go(cur-1);
$('#next').onclick=()=>go(cur+1);
$('#all').onclick=()=>go(STEPS.length-1);
$('#zoom').onclick=()=>{$('.stage').classList.toggle('zoom');render();};
document.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,select'))return;if(e.key==='ArrowRight')go(cur+1);else if(e.key==='ArrowLeft')go(cur-1);});

// ---- tocar piezas ----
$('#svg').addEventListener('click',ev=>{
  let el=ev.target;while(el&&el!==ev.currentTarget&&!(el.dataset&&el.dataset.info))el=el.parentNode;
  if(!el||el===ev.currentTarget)return;
  const i=INFO[el.dataset.info];if(!i)return;
  $('#infoBox').innerHTML=`<button class="x" aria-label="cerrar">✕</button><h3>${i.t}</h3><p>${i.m}</p>`;$('#infoBox').classList.add('on');
  $('#infoBox').querySelector('.x').onclick=()=>$('#infoBox').classList.remove('on');
  $('#infoBox').scrollIntoView({behavior:'smooth',block:'nearest'});
});

// ---- las piezas, con dibujos ----
const cnt={};Object.keys(PARTS).forEach(r=>{const v=PARTS[r].val;if(RCOL[v])cnt[v]=(cnt[v]||0)+1;});
const PICS={
 res:'<div class="rvs">'+['4,7k','10k','33k','47k','100k','330','510'].map(v=>`<div class="rv">${resSvg(v)}<span><b>${RNAME[v]}</b> × ${cnt[v]||0}<br><span class="mut">${colTxt(v)}</span></span></div>`).join('')+'</div>',
 d4148:`<svg viewBox="0 0 220 60" aria-hidden="true"><line x1="10" y1="30" x2="210" y2="30" stroke="#aaa" stroke-width="4"/><rect x="70" y="18" width="80" height="24" rx="8" fill="#ff8c42" stroke="#b35a1a" stroke-width="2"/><rect x="80" y="18" width="10" height="24" fill="#111"/><text x="20" y="56" fill="#8b9bb0" font-size="11">banda = isla cuadrada</text></svg>`,
 d5819:`<svg viewBox="0 0 220 60" aria-hidden="true"><line x1="10" y1="30" x2="210" y2="30" stroke="#aaa" stroke-width="5"/><rect x="60" y="14" width="100" height="32" rx="5" fill="#1b1d21" stroke="#5d6670" stroke-width="2"/><rect x="70" y="14" width="13" height="32" fill="#cfd6dc"/><text x="121" y="35" fill="#ddd" font-size="12" text-anchor="middle">1N5819</text></svg>`,
 p6ke:`<svg viewBox="0 0 220 70" aria-hidden="true"><line x1="10" y1="35" x2="210" y2="35" stroke="#aaa" stroke-width="6"/><rect x="50" y="12" width="120" height="46" rx="6" fill="#1b1d21" stroke="#5d6670" stroke-width="2"/><rect x="62" y="12" width="15" height="46" fill="#cfd6dc"/><text x="124" y="40" fill="#ddd" font-size="13" text-anchor="middle">P6KE24A</text></svg>`,
 q:`<svg viewBox="0 0 220 120" aria-hidden="true"><path d="M70 20 H150 V80 H70 Z" fill="#1a1a1a" stroke="#555" stroke-width="2"/><path d="M70 20 A40 40 0 0 1 150 20" fill="#2a2a2a" stroke="#555" stroke-width="2"/><text x="110" y="48" fill="#ddd" font-size="13" text-anchor="middle" font-weight="700">BC547</text><text x="110" y="66" fill="#8b9bb0" font-size="11" text-anchor="middle">o BC337</text><g stroke="#aaa" stroke-width="4"><line x1="85" y1="80" x2="85" y2="108"/><line x1="110" y1="80" x2="110" y2="108"/><line x1="135" y1="80" x2="135" y2="108"/></g><g fill="#ffd60a" font-size="13" font-weight="700" text-anchor="middle"><text x="85" y="119">C</text><text x="110" y="119">B</text><text x="135" y="119">E</text></g><text x="8" y="50" fill="#8b9bb0" font-size="11">cara</text><text x="8" y="64" fill="#8b9bb0" font-size="11">plana →</text></svg>`,
 ce:`<svg viewBox="0 0 220 120" aria-hidden="true"><rect x="80" y="10" width="60" height="70" rx="6" fill="#1d2d52" stroke="#0e1830" stroke-width="2"/><rect x="122" y="10" width="18" height="70" rx="4" fill="#cfd6dc"/><text x="131" y="50" fill="#111" font-size="18" text-anchor="middle" font-weight="700">−</text><text x="101" y="50" fill="#e6edf3" font-size="12" text-anchor="middle">47µF</text><g stroke="#aaa" stroke-width="4"><line x1="98" y1="80" x2="98" y2="116"/><line x1="124" y1="80" x2="124" y2="104"/></g><text x="20" y="106" fill="#ffd60a" font-size="12" font-weight="700">larga = +</text></svg>`,
 cc:`<svg viewBox="0 0 220 100" aria-hidden="true"><g stroke="#aaa" stroke-width="3"><line x1="58" y1="50" x2="58" y2="92"/><line x1="82" y1="50" x2="82" y2="92"/><line x1="140" y1="52" x2="140" y2="92"/><line x1="176" y1="52" x2="176" y2="92"/></g><ellipse cx="70" cy="36" rx="26" ry="22" fill="#c98a2b" stroke="#8a5a14" stroke-width="2"/><text x="70" y="41" fill="#111" font-size="14" text-anchor="middle" font-weight="700">104</text><ellipse cx="158" cy="34" rx="36" ry="26" fill="#e8b730" stroke="#9a7410" stroke-width="2"/><text x="158" y="39" fill="#111" font-size="13" text-anchor="middle" font-weight="700">PTC</text></svg>`,
 reg:`<svg viewBox="0 0 220 120" aria-hidden="true"><rect x="60" y="8" width="100" height="72" rx="5" fill="#15181d" stroke="#6b7480" stroke-width="2"/><text x="110" y="40" fill="#e6edf3" font-size="14" text-anchor="middle" font-weight="700">K7805</text><text x="110" y="58" fill="#8b9bb0" font-size="11" text-anchor="middle">de frente</text><g stroke="#aaa" stroke-width="4"><line x1="85" y1="80" x2="85" y2="104"/><line x1="110" y1="80" x2="110" y2="104"/><line x1="135" y1="80" x2="135" y2="104"/></g><g fill="#ffd60a" font-size="12" font-weight="700" text-anchor="middle"><text x="82" y="117">IN</text><text x="110" y="117">G</text><text x="140" y="117">OUT</text></g></svg>`,
 zoc:`<svg viewBox="0 0 220 70" aria-hidden="true"><rect x="14" y="22" width="192" height="26" rx="3" fill="#15181d" stroke="#555e69" stroke-width="2"/>${Array.from({length:11},(_,i)=>`<rect x="${22+i*17}" y="29" width="11" height="12" rx="1" fill="#05070a" stroke="#8a7332"/>`).join('')}</svg>`,
 esp:`<svg viewBox="0 0 220 110" aria-hidden="true"><rect x="16" y="20" width="184" height="70" rx="6" fill="#12161c" stroke="#3b5068" stroke-width="2"/><rect x="128" y="30" width="60" height="50" rx="3" fill="#aab4bf"/><path d="M192 30v10h8v-10h8v50" fill="none" stroke="#d9b45b" stroke-width="3"/><rect x="8" y="30" width="24" height="18" rx="4" fill="#c3cbd4"/><rect x="8" y="62" width="24" height="18" rx="4" fill="#c3cbd4"/><g fill="#d9b45b">${Array.from({length:11},(_,i)=>`<circle cx="${40+i*13}" cy="25" r="2.6"/><circle cx="${40+i*13}" cy="85" r="2.6"/>`).join('')}</g><text x="22" y="14" fill="#8b9bb0" font-size="11">USB: adelante</text><text x="150" y="104" fill="#8b9bb0" font-size="11">antena: fondo</text></svg>`,
 led:`<svg viewBox="0 0 220 110" aria-hidden="true"><path d="M80 60V34a30 30 0 0 1 60 0v26z" fill="#ff5a5a" stroke="#a11" stroke-width="2"/><rect x="74" y="60" width="72" height="8" rx="2" fill="#d94444"/><g stroke="#aaa" stroke-width="4"><line x1="96" y1="68" x2="96" y2="96"/><line x1="124" y1="68" x2="124" y2="108"/></g><text x="8" y="92" fill="#8b9bb0" font-size="11">corta = isla</text><text x="8" y="105" fill="#8b9bb0" font-size="11">cuadrada</text></svg>`,
};
const LEG=[
 ['Resistencias',PICS.res,'Limitan la corriente. No tienen sentido de colocación. Se leen por las bandas de color, empezando por la punta contraria a la dorada.'],
 ['Diodo 1N4148 × 2',PICS.d4148,'De vidrio naranja. Deja pasar corriente en un solo sentido. La banda negra marca el cátodo.'],
 ['Diodo 1N5819 × 2',PICS.d5819,'Schottky negro con banda plateada. Uno protege contra conexión al revés; el otro separa el USB del regulador.'],
 ['Supresor P6KE24A × 1',PICS.p6ke,'Parece un diodo gordo. Absorbe los picos de tensión del auto. Pedí la versión «A», no «CA».'],
 ['Transistores × 4',PICS.q,'Dos BC547 y dos BC337. Llaves electrónicas de tres patas. Mirando la cara plana con las patas hacia abajo: C, B, E.'],
 ['Electrolíticos × 2',PICS.ce,'47 µF 50 V y 22 µF 16 V. Tienen polaridad: la raya es el negativo y la pata larga el positivo.'],
 ['Cerámicos y fusible',PICS.cc,'220 pF (dice 221), 100 nF (dice 104) y el fusible rearmable PTC de 0,5 A. Ninguno tiene polaridad.'],
 ['Regulador de 5 V',PICS.reg,'Baja los 12 V del auto a 5 V. Mirándolo de frente con las patas hacia abajo: entrada, masa, salida.'],
 ['LED de 3 mm',PICS.led,'La luz de estado. La pata corta y el lado chato son el negativo.'],
 ['Tira hembra × 2',PICS.zoc,'Dos tramos de 22 pines: el zócalo donde se enchufa el ESP32. Se cortan de una tira de 40 (se pierde un pin en el corte).'],
 ['ESP32-S3 de 44 pines',PICS.esp,'La placa con WiFi que hace todo el trabajo. Va enchufada, con los USB hacia adelante y la antena hacia el fondo.'],
];
$('#legend').innerHTML=LEG.map(([n,pic,txt],i)=>`<div class="card${i?'':' wide'}"><h3>${n}</h3>${pic}<p>${txt}</p></div>`).join('');

// ---- copiar la lista ----
$('#copy').onclick=()=>{const ok=()=>{$('#copyS').textContent='Lista copiada.';},no=()=>{$('#copyS').textContent='No se pudo copiar: seleccioná la tabla de abajo y copiala a mano.';};
  try{navigator.clipboard.writeText('FENIXOBD v2 - lista de compras\n\n'+LISTA).then(ok,no);}catch(e){no();}};

// ---- arranque (recuerda el paso si la pagina se recarga por una version nueva) ----
const hot=window.claude&&window.claude.hot;
const start=d=>{if(d&&Number.isInteger(d.cur))cur=Math.max(0,Math.min(STEPS.length-1,d.cur));render(false);};
if(hot&&hot.snapshot)try{hot.snapshot(()=>({cur}));}catch(e){}
if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data||{});
})();
