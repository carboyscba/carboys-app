(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));

// ---- colores de las resistencias ----
const BAND={negro:'#111',marron:'#7b3f00',rojo:'#e02020',naranja:'#ff8c00',amarillo:'#ffd60a',verde:'#2e9e4f',violeta:'#8a3fc0'};
const RCOL={'330':['naranja','naranja','marron'],'2,2k':['rojo','rojo','rojo'],'4,7k':['amarillo','violeta','rojo'],'15k':['marron','verde','naranja'],'22k':['rojo','rojo','naranja'],'47k':['amarillo','violeta','naranja'],'100k':['marron','negro','amarillo'],'510':['verde','marron','marron']};
const RNAME={'330':'330 Ω','2,2k':'2,2 kΩ','4,7k':'4,7 kΩ','15k':'15 kΩ','22k':'22 kΩ','47k':'47 kΩ','100k':'100 kΩ','510':'510 Ω ½ W'};
const nice=c=>c==='marron'?'marrón':c;
const colTxt=v=>RCOL[v].map(nice).join(', ')+' y dorado';
const resSvg=(v,h)=>{const c=RCOL[v];return `<svg viewBox="0 0 220 ${h||60}" aria-hidden="true"><line x1="10" y1="30" x2="210" y2="30" stroke="#aaa" stroke-width="4"/><rect x="60" y="${v==='510'?11:15}" width="100" height="${v==='510'?38:30}" rx="12" fill="#dcc08f" stroke="#8a6a3a" stroke-width="2"/>${c.map((k,i)=>`<rect x="${78+i*18}" y="${v==='510'?11:15}" width="10" height="${v==='510'?38:30}" fill="${BAND[k]}"/>`).join('')}<rect x="138" y="${v==='510'?11:15}" width="8" height="${v==='510'?38:30}" fill="#d4af37"/></svg>`;};

// ---- info de cada pieza ----
const EXTRA={
 R:v=>` Colores: <b>${colTxt(v)}</b>. No tiene sentido de colocación: va para cualquiera de los dos lados.`,
 D:()=>' Tiene polaridad: la <b>banda</b> del diodo va del mismo lado que la banda dibujada en la placa (el de la isla cuadrada, hacia adelante).',
 Q:()=>' Tiene posición: la <b>cara plana</b> mira hacia adelante (el lado de los cables), igual que el dibujo de la placa. Patas C, B, E.',
 CE:()=>' Tiene polaridad: la <b>pata larga</b> (positivo) va en la isla cuadrada marcada con +. La raya del capacitor queda del lado pintado de blanco.',
 C:()=>' No tiene polaridad.',
 U:()=>' Tiene posición: la <b>muesca</b> (media luna en una punta) mira hacia el fondo de la placa, igual que en el dibujo. La pata 1 es la de la isla cuadrada.',
};
const escucha=' La placa lo <b>escucha</b> siempre, a través de una resistencia de 47 kΩ, y lo mantiene en alto con 15 kΩ.';
const INFO={
 ficha:{t:'Ficha de diagnóstico Renault de 12 vías',m:'Está en el vano motor, con tapa plástica. Es por donde el concesionario enchufaba la valija XR25. El dibujo la muestra <b>de frente</b>, como la ves en el auto: 1-2-traba arriba, 10-11-12 abajo. Si la numeración de tu ficha no coincide con el dibujo, mandá una foto antes de conectar nada.'},
 pin1:{t:'Pin 1: caja automática (línea «A»)',m:'Diagnóstico de las cajas automáticas AD4 y AD8. En autos con caja manual no hay nada.'+escucha+' Puede transmitir y tiene pull-up de 4,7 kΩ conectable por programa.'},
 pin2:{t:'Pin 2: masa',m:'El negativo del auto. Con el tester en continuidad, entre este pin y cualquier tornillo del chasis tiene que pitar. Cable negro, al punto <b>2</b> de la placa.'},
 pin4:{t:'Pin 4: regulador de velocidad',m:'Solo en algunos Renault 21 y Alpine con control de crucero. En el resto está vacío.'+escucha+' No transmite.'},
 pin5:{t:'Pin 5: dirección asistida variable',m:'Solo en algunos Renault 25. En el resto está vacío.'+escucha+' No transmite.'},
 pin6:{t:'Pin 6: +12 V de batería',m:'Alimenta toda la placa. Según el auto es permanente o corta con la llave. Cable rojo, al punto <b>6</b>. En la placa pasa primero por el fusible rearmable y por el diodo que protege si se conecta al revés.'},
 pin7:{t:'Pin 7: caja automática (línea «M») y su testigo',m:'Segunda línea de diagnóstico de la caja automática y cable de su luz de falla.'+escucha+' Puede transmitir y tiene pull-up de 4,7 kΩ conectable por programa.'},
 pin8:{t:'Pin 8: testigo de inyección del tablero',m:'Es el cable de la luz de falla de inyección. En muchos autos la tapa de la ficha lo une al pin 9; al sacar la tapa esa luz deja de andar.'+escucha+' La placa puede <b>prender el testigo</b> por programa (llave doble a masa).'},
 pin9:{t:'Pin 9: datos de la inyección',m:'Por acá las inyecciones Renix, Siemens y Fenix 1 a 3B mandan solas, todo el tiempo, las RPM, temperaturas, avance y demás. Es lo que lee el Clio Williams. Cable amarillo, al punto <b>9</b>.'+escucha+' También puede transmitir y tiene pull-up de 4,7 kΩ conectable por programa.'},
 pin10:{t:'Pin 10: línea L',m:'En los autos más viejos es la «selección de diagnóstico»; en los más nuevos, la línea L de la norma ISO 9141.'+escucha+' Puede transmitir y tiene el pull-up fuerte de 510 Ω que pide la norma, conectable por programa.'},
 pin11:{t:'Pin 11: línea K',m:'Línea K de las inyecciones más nuevas (Fenix 5, Sagem, Marelli, Motronic), ABS, airbag, inmovilizador y climatizador. En el Renault 25, información de las butacas con memoria.'+escucha+' Puede transmitir y tiene el pull-up fuerte de 510 Ω, conectable por programa.'},
 pin12:{t:'Pin 12: butacas con memoria',m:'Selección de diagnóstico de las butacas eléctricas con memoria del Renault 25. En el resto está vacío.'+escucha+' Puede transmitir.'},
 esp:{t:'ESP32-S3 de 44 pines',m:'El cerebro: un microcontrolador con WiFi. Va <b>enchufado</b> en las tiras hembra, con los dos <b>USB hacia adelante</b> (lado de los cables) y la <b>antena hacia el fondo</b>, sobresaliendo de la placa. Usa 21 de sus patas para manejar la placa: 9 para escuchar, 7 para transmitir, 3 para el nivel de decisión y los pull-up, una para medir la batería y una para el LED.'},
};
Object.keys(PARTS).forEach(ref=>{
  const p=PARTS[ref];let k='';
  if(/^R/.test(ref))k=EXTRA.R(p.val);else if(/^D/.test(ref))k=EXTRA.D();else if(/^Q/.test(ref))k=EXTRA.Q();
  else if(ref==='C1'||ref==='C3')k=EXTRA.CE();else if(/^C/.test(ref)||ref==='F1')k=EXTRA.C();
  else if(/^U[5-9]$/.test(ref))k=EXTRA.U();
  else if(ref==='LED1')k=' La <b>pata corta</b> (lado chato del LED) va en la isla cuadrada, la que queda hacia la esquina de la placa.';
  else if(ref==='U1')k=' La cara con las letras mira hacia el borde de abajo de la placa, donde dice FENIXOBD v3. Las opciones están más abajo, en «El regulador».';
  else if(ref==='U4')k=' Es la fila de más adentro. Se usa solo si tu ESP32 es de los angostos.';
  const nm=/^J\d+$/.test(ref)&&ref!=='J12'?'Punto de soldar «'+p.val.replace('pin ','')+'»':(ref==='J12'?'Puntos libres (3V3, masa, GPIO 4 y 5)':(RNAME[p.val]||p.val));
  INFO[ref]={t:nm,m:p.desc+'.'+k};
});

// ---- pasos ----
const byVal=v=>Object.keys(PARTS).filter(r=>PARTS[r].val===v);
const C=a=>a.map(r=>'c_'+r);
const R15=byVal('15k'),R47=byVal('47k'),R4K7=byVal('4,7k'),RRES=byVal('22k').concat(byVal('2,2k'),byVal('100k'),byVal('330')),R510=byVal('510');
const D48=byVal('1N4148'),DPW=byVal('1N5819').concat(byVal('P6KE24A')),C47=byVal('47pF'),C100=byVal('100nF');
const ICS=byVal('ULN2003A').concat(byVal('LM339'),byVal('LM393')),QS=byVal('BC327');
const STEPS=[
 {t:'Lo que vas a armar',show:[],focus:[],
  m:'Esta es la placa vacía, vista de arriba. Adelante (izquierda) están los <b>once puntos</b> donde se sueldan los cables que van a la ficha del auto, uno por cada pin. Arriba se enchufa el ESP32; debajo de él y en la parte de abajo van las piezas. Cada lugar tiene impreso <b>el valor de la pieza que lleva</b>.',
  why:'Esta versión no tiene puentes: los nueve pines de señal tienen su propio circuito y el programa elige cuál usar. Se suelda de lo más bajo a lo más alto: primero resistencias y diodos, que van acostados; al final integrados, zócalos y regulador.'},
 {t:'Once resistencias de 15 kΩ',show:C(R15),focus:C(R15),
  m:'Las de bandas <b>marrón, verde, naranja</b>. Doblá las patas a 90°, pasalas por los agujeros donde dice <b>15k</b>, apoyá la resistencia contra la placa, soldá del otro lado y cortá lo que sobra.',
  why:'Nueve son el «pull-up suave»: mantienen cada pin de la ficha en alto cuando nadie transmite. Las otras dos ayudan a apagar los transistores. Las resistencias no tienen sentido: van para cualquier lado.'},
 {t:'Nueve resistencias de 47 kΩ',show:C(R47),focus:C(R47),
  m:'Las de bandas <b>amarillo, violeta, naranja</b>. Van las nueve juntas, en la fila de abajo, donde dice <b>47k</b>.',
  why:'Son la entrada de «escucha» de cada pin. Con 47 kΩ en serie, pase lo que pase en el cable del auto, hacia la placa circula una corriente mínima: protege a la placa y no molesta a la computadora del auto.'},
 {t:'Seis resistencias de 4,7 kΩ',show:C(R4K7),focus:C(R4K7),
  m:'Las de bandas <b>amarillo, violeta, rojo</b>, donde dice <b>4k7</b>. Hay tres adelante y tres debajo del ESP32.',
  why:'Ojo: 4k7 y 47k se diferencian solo en la tercera banda (roja o naranja). Si dudás, medilas con el tester antes de soldar. Tres son el «pull-up medio» de los pines 9, 1 y 7.'},
 {t:'El resto de las resistencias chicas',show:C(RRES),focus:C(RRES),
  m:'<ul><li><b>22k</b>: rojo, rojo, naranja (3)</li><li><b>2k2</b>: rojo, rojo, rojo (1)</li><li><b>100k</b>: marrón, negro, amarillo (1)</li><li><b>330</b>: naranja, naranja, marrón (1)</li></ul>',
  why:'Las de 22k y la de 2k2 fijan el «nivel de decisión»: la tensión a partir de la cual la placa considera que un pin está en alto (la mitad de la batería). La de 100k con una de 22k miden la batería, y la de 330 es la del LED.'},
 {t:'Dos resistencias de 510 Ω (las gordas)',show:C(R510),focus:C(R510),
  m:'Son de <b>½ W</b>, más grandes que las otras: verde, marrón, marrón. Van en los dos lugares largos que dicen <b>510</b>.',
  why:'Son el «pull-up fuerte» de los pines 10 y 11 (líneas L y K), el valor que pide la norma. Son de ½ W porque cuando la línea está en cero disipan casi 0,4 W y una chica se recalentaría.'},
 {t:'Cinco diodos 1N4148',show:C(D48),focus:C(D48),
  m:'Los de <b>vidrio naranja</b>. Van donde dice <b>4148</b>. Tienen una <b>banda negra</b> en una punta: esa punta va hacia adelante (el lado de los cables), en la isla cuadrada, como muestra el dibujo de la placa.',
  why:'Un diodo deja pasar corriente en un solo sentido. Estos hacen que cada pull-up conectable solo pueda empujar corriente hacia el pin, nunca recibirla. Al revés, ese pull-up no funciona: es el error más común.'},
 {t:'Dos diodos 1N5819 y dos supresores P6KE',show:C(DPW),focus:C(DPW),
  m:'Los cuatro son negros con una <b>banda plateada</b>. Los dos más gordos son los <b>P6KE24A</b> y van en los lugares más grandes; los dos <b>5819</b>, en los otros. En los cuatro la banda queda hacia adelante (el lado de los cables), como en el dibujo.',
  why:'Un 5819 protege si la placa se conecta al revés; el otro impide que el USB alimente al regulador cuando conectás el ESP32 a la computadora. Un P6KE absorbe los picos de tensión del auto y el otro los que puedan venir por los pines.'},
 {t:'Nueve capacitores de 47 pF',show:C(C47),focus:C(C47),
  m:'Las lentejas chiquitas con el número <b>47</b> (o 470). Van en la fila de nueve lugares chicos, justo arriba de las resistencias de 47k. No tienen polaridad.',
  why:'Con la resistencia de 47k forman un filtro que borra los chispazos del encendido. En el prototipo, con el motor en marcha se perdía uno de cada cuatro mensajes por ese ruido.'},
 {t:'Seis capacitores de 100 nF y el fusible',show:C(C100.concat(['F1'])),focus:C(C100.concat(['F1'])),
  m:'<ul><li>Lentejas con el número <b>104</b> → en los seis lugares que dicen <b>100n</b>.</li><li>El disco amarillo (fusible rearmable) → donde dice <b>PTC</b>.</li></ul>Ninguno tiene polaridad.',
  why:'Cada integrado tiene su capacitor de 100 nF pegado para que su alimentación quede limpia. El fusible rearmable corta si algo se pone en corto y se rearma solo al enfriarse: protege el cableado del auto.'},
 {t:'Los cinco integrados',show:C(ICS),focus:C(ICS),
  m:'Dos <b>ULN2003A</b> (16 patas) arriba, y abajo dos <b>LM339</b> (14 patas) y un <b>LM393</b> (8 patas): cada lugar dice cuál va. Todos con la <b>muesca hacia el fondo</b> de la placa (a la derecha en el dibujo). Si compraste zócalos, soldá el zócalo con la muesca igual y calzá el integrado al final.',
  why:'Los LM339 y el LM393 son «comparadores»: miran cada pin y le dicen al ESP32 si está en alto o en bajo, sin que los 12 V del auto le lleguen nunca. Los ULN2003A son siete llaves a masa cada uno: con ellas la placa transmite. Al revés se queman: mirá la muesca dos veces.'},
 {t:'Dos transistores BC327',show:C(QS),focus:C(QS),
  m:'Van debajo del ESP32, donde dice <b>BC327</b>. La <b>cara plana</b> mira hacia adelante (el lado de los cables), como el dibujo de la placa.',
  why:'Son las llaves que conectan o desconectan los pull-up medio y fuerte. Dejalos bajos: del lomo a la placa no más de 9 mm, porque arriba va el ESP32.'},
 {t:'Dos capacitores electrolíticos',show:C(['C1','C3']),focus:C(['C1','C3']),
  m:'El más grande (<b>47 µF</b>) va donde dice <b>47u</b>; el otro (<b>22 µF</b>) donde dice <b>22u</b>. Tienen polaridad: la <b>pata larga</b> va en la isla cuadrada marcada con <b>+</b>. La raya del costado del capacitor queda del lado pintado de blanco.',
  why:'Guardan energía y alisan la tensión antes y después del regulador. Al revés se hinchan y pueden reventar: revisalos dos veces antes de soldar.'},
 {t:'El LED',show:['c_LED1'],focus:['c_LED1'],
  m:'Va en la esquina de arriba, adelante, en el círculo dibujado. La <b>pata corta</b> (del lado chato del LED) va en la isla cuadrada, la que queda hacia la esquina; la pata larga en la redonda.',
  why:'Es la luz de estado: un destello cada dos segundos es «prendido, esperando datos»; fijo es «leyendo la ECU». Está adelante, fuera de la sombra del ESP32, para que se vea.'},
 {t:'Los zócalos del ESP32',show:['c_U2','c_U3'],focus:['c_U2','c_U3'],
  m:'Cortá dos tramos de <b>22 pines</b> de tira hembra. El truco para que queden derechos: <b>enchufalos primero en los pines del ESP32</b>, presentá todo sobre la placa, y soldá las tiras con el ESP32 puesto. La de arriba va siempre en la fila de arriba. La de abajo cae sola en la fila que corresponde a tu ESP32: hay dos porque vienen en dos anchos.',
  why:'Con zócalos el ESP32 se puede sacar para grabarlo por USB o cambiarlo. Soldá primero un pin de cada punta, mirá que la tira esté bien apoyada y recién ahí el resto. La fila que no uses queda vacía.'},
 {t:'El regulador de 5 V',show:['c_U1'],focus:['c_U1'],
  m:'Va en los tres agujeros <b>IN, G, OUT</b>. Si es un regulador conmutado tipo 7805 (opción A) o un 7805 común (opción C), entra directo: la cara con las letras mira hacia el borde de abajo de la placa. Si es un mini módulo (opción B), se une con tres cablecitos cortos: su entrada a IN, su masa a G y su salida a OUT.',
  why:'Baja los 12 V del auto a los 5 V que necesita el ESP32. Si usás un mini módulo con tornillito, <b>regulalo a 5,0 V con el tester antes de conectarlo</b>: mal regulado quema el ESP32.'},
 {t:'Los tres cables que siempre van',show:['w2b','w2','w6','w9'],focus:['w6','w2','w9','pin2','pin6','pin9'],
  m:'<ul><li><b>Negro</b>: del punto <b>2</b> de la placa al <b>pin 2</b> de la ficha (masa).</li><li><b>Rojo</b>: del punto <b>6</b> al <b>pin 6</b> (+12 V).</li><li><b>Amarillo</b>: del punto <b>9</b> al <b>pin 9</b> (datos).</li></ul>Pelá 3 mm, pasá el cable por el agujero y soldalo. Con estos tres ya funciona en el Clio Williams.',
  why:'El dibujo muestra la ficha de frente, como se ve en el auto. Antes de enchufar nada, confirmá con el tester: entre pin 6 y pin 2 tiene que haber unos 12 V (en algunos autos, solo con el contacto puesto).'},
 {t:'Los otros ocho cables (para otros autos)',show:['w1','w4','w5','w7','w8','w10','w11','w12'],focus:['w1','w4','w5','w7','w8','w10','w11','w12'],
  m:'Para dejarla completa, sumá los cables de los puntos <b>1, 4, 5, 7, 8, 10, 11 y 12</b> a los pines del mismo número. No hay que elegir nada ni poner puentes: cada pin tiene su circuito. Si es solo para el Williams, podés saltear este paso.',
  why:'Por estos pines van las líneas K y L de las inyecciones más nuevas, la caja automática, el ABS, el airbag y el testigo del tablero. La placa ya trae la electrónica para todos; el programa para hablar con cada sistema llega con actualizaciones.'},
 {t:'Probar con el tester, todavía sin el ESP32',show:['tester'],focus:['tester'],
  m:'Alimentá la placa con 12 V (punto 6 al positivo, punto 2 al negativo; puede ser la ficha del auto). Con el tester en volts de continua, puntas en los agujeros <b>5V</b> y <b>G</b> del zócalo de arriba: tiene que marcar <b>entre 4,6 y 5 V</b>. Después medí cualquier punto de cable (1, 4, 5, 7…) contra masa, con los cables sueltos: tiene que dar casi lo mismo que la batería.',
  why:'Marca un poco menos de 5 porque pasa por un diodo; está bien así. Si marca 0: revisá el sentido de los diodos y del regulador. Si marca más de 5,2 V: <b>no enchufes el ESP32</b> y revisá el regulador. Si algún punto de cable da 0 V, hay un integrado ULN2003A al revés o un puente de estaño.'},
 {t:'Grabar el programa en el ESP32',show:[],focus:[],
  m:'Con el ESP32 <b>suelto</b>, conectalo por USB a una computadora. En Chrome abrí <code>espressif.github.io/esptool-js</code>, tocá Connect, elegí el puerto, poné la dirección <code>0x0</code>, elegí el archivo <code>fenixobd_esp32s3_merged.bin</code> y tocá Program.',
  why:'Se hace una sola vez. Una vez enchufado en la placa, las actualizaciones siguientes se hacen por WiFi desde el tablero. Si no aparece el puerto, probá el otro USB o mantené apretado BOOT mientras lo conectás.'},
 {t:'Enchufar el ESP32',show:['esp'],focus:['esp'],
  m:'Sin alimentación, enchufalo en los zócalos con los <b>dos USB hacia adelante</b> (lado de los cables) y la <b>antena hacia el fondo</b>. Mirá de costado que los 44 pines hayan entrado, sin correrse un lugar.',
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
  // el tester solo se ve en su paso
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
 res:'<div class="rvs">'+['15k','47k','4,7k','22k','2,2k','100k','330','510'].map(v=>`<div class="rv">${resSvg(v)}<span><b>${RNAME[v]}</b> × ${cnt[v]||0}<br><span class="mut">${colTxt(v)}</span></span></div>`).join('')+'</div>',
 d4148:`<svg viewBox="0 0 220 60" aria-hidden="true"><line x1="10" y1="30" x2="210" y2="30" stroke="#aaa" stroke-width="4"/><rect x="70" y="18" width="80" height="24" rx="8" fill="#ff8c42" stroke="#b35a1a" stroke-width="2"/><rect x="80" y="18" width="10" height="24" fill="#111"/><text x="20" y="56" fill="#8b9bb0" font-size="11">banda = isla cuadrada</text></svg>`,
 d5819:`<svg viewBox="0 0 220 60" aria-hidden="true"><line x1="10" y1="30" x2="210" y2="30" stroke="#aaa" stroke-width="5"/><rect x="60" y="14" width="100" height="32" rx="5" fill="#1b1d21" stroke="#5d6670" stroke-width="2"/><rect x="70" y="14" width="13" height="32" fill="#cfd6dc"/><text x="121" y="35" fill="#ddd" font-size="12" text-anchor="middle">1N5819</text></svg>`,
 p6ke:`<svg viewBox="0 0 220 70" aria-hidden="true"><line x1="10" y1="35" x2="210" y2="35" stroke="#aaa" stroke-width="6"/><rect x="50" y="12" width="120" height="46" rx="6" fill="#1b1d21" stroke="#5d6670" stroke-width="2"/><rect x="62" y="12" width="15" height="46" fill="#cfd6dc"/><text x="124" y="40" fill="#ddd" font-size="13" text-anchor="middle">P6KE24A</text></svg>`,
 q:`<svg viewBox="0 0 220 120" aria-hidden="true"><path d="M70 20 H150 V80 H70 Z" fill="#1a1a1a" stroke="#555" stroke-width="2"/><path d="M70 20 A40 40 0 0 1 150 20" fill="#2a2a2a" stroke="#555" stroke-width="2"/><text x="110" y="48" fill="#ddd" font-size="13" text-anchor="middle" font-weight="700">BC327</text><g stroke="#aaa" stroke-width="4"><line x1="85" y1="80" x2="85" y2="108"/><line x1="110" y1="80" x2="110" y2="108"/><line x1="135" y1="80" x2="135" y2="108"/></g><g fill="#ffd60a" font-size="13" font-weight="700" text-anchor="middle"><text x="85" y="119">C</text><text x="110" y="119">B</text><text x="135" y="119">E</text></g><text x="8" y="50" fill="#8b9bb0" font-size="11">cara</text><text x="8" y="64" fill="#8b9bb0" font-size="11">plana →</text></svg>`,
 ce:`<svg viewBox="0 0 220 120" aria-hidden="true"><rect x="80" y="10" width="60" height="70" rx="6" fill="#1d2d52" stroke="#0e1830" stroke-width="2"/><rect x="122" y="10" width="18" height="70" rx="4" fill="#cfd6dc"/><text x="131" y="50" fill="#111" font-size="18" text-anchor="middle" font-weight="700">−</text><text x="101" y="50" fill="#e6edf3" font-size="12" text-anchor="middle">47µF</text><g stroke="#aaa" stroke-width="4"><line x1="98" y1="80" x2="98" y2="116"/><line x1="124" y1="80" x2="124" y2="104"/></g><text x="20" y="106" fill="#ffd60a" font-size="12" font-weight="700">larga = +</text></svg>`,
 cc:`<svg viewBox="0 0 220 100" aria-hidden="true"><g stroke="#aaa" stroke-width="3"><line x1="58" y1="50" x2="58" y2="92"/><line x1="82" y1="50" x2="82" y2="92"/><line x1="140" y1="52" x2="140" y2="92"/><line x1="176" y1="52" x2="176" y2="92"/></g><ellipse cx="70" cy="36" rx="26" ry="22" fill="#c98a2b" stroke="#8a5a14" stroke-width="2"/><text x="70" y="41" fill="#111" font-size="14" text-anchor="middle" font-weight="700">104</text><ellipse cx="158" cy="34" rx="36" ry="26" fill="#e8b730" stroke="#9a7410" stroke-width="2"/><text x="158" y="39" fill="#111" font-size="13" text-anchor="middle" font-weight="700">PTC</text></svg>`,
 reg:`<svg viewBox="0 0 220 120" aria-hidden="true"><rect x="60" y="8" width="100" height="72" rx="5" fill="#15181d" stroke="#6b7480" stroke-width="2"/><text x="110" y="40" fill="#e6edf3" font-size="14" text-anchor="middle" font-weight="700">K7805</text><text x="110" y="58" fill="#8b9bb0" font-size="11" text-anchor="middle">de frente</text><g stroke="#aaa" stroke-width="4"><line x1="85" y1="80" x2="85" y2="104"/><line x1="110" y1="80" x2="110" y2="104"/><line x1="135" y1="80" x2="135" y2="104"/></g><g fill="#ffd60a" font-size="12" font-weight="700" text-anchor="middle"><text x="82" y="117">IN</text><text x="110" y="117">G</text><text x="140" y="117">OUT</text></g></svg>`,
 zoc:`<svg viewBox="0 0 220 70" aria-hidden="true"><rect x="14" y="22" width="192" height="26" rx="3" fill="#15181d" stroke="#555e69" stroke-width="2"/>${Array.from({length:11},(_,i)=>`<rect x="${22+i*17}" y="29" width="11" height="12" rx="1" fill="#05070a" stroke="#8a7332"/>`).join('')}</svg>`,
 esp:`<svg viewBox="0 0 220 110" aria-hidden="true"><rect x="16" y="20" width="184" height="70" rx="6" fill="#12161c" stroke="#3b5068" stroke-width="2"/><rect x="128" y="30" width="60" height="50" rx="3" fill="#aab4bf"/><path d="M192 30v10h8v-10h8v50" fill="none" stroke="#d9b45b" stroke-width="3"/><rect x="8" y="30" width="24" height="18" rx="4" fill="#c3cbd4"/><rect x="8" y="62" width="24" height="18" rx="4" fill="#c3cbd4"/><g fill="#d9b45b">${Array.from({length:11},(_,i)=>`<circle cx="${40+i*13}" cy="25" r="2.6"/><circle cx="${40+i*13}" cy="85" r="2.6"/>`).join('')}</g><text x="22" y="14" fill="#8b9bb0" font-size="11">USB: adelante</text><text x="150" y="104" fill="#8b9bb0" font-size="11">antena: fondo</text></svg>`,
 ic:`<svg viewBox="0 0 220 110" aria-hidden="true"><g fill="#aab4bf">${Array.from({length:8},(_,i)=>`<rect x="${37+i*20}" y="22" width="7" height="12"/><rect x="${37+i*20}" y="76" width="7" height="12"/>`).join('')}</g><rect x="26" y="32" width="170" height="46" rx="4" fill="#17191d" stroke="#6b7480" stroke-width="2"/><path d="M196 45a10 10 0 0 0 0 20" fill="#121a23" stroke="#6b7480" stroke-width="2"/><circle cx="182" cy="42" r="3" fill="#6b7480"/><text x="106" y="60" fill="#e6edf3" font-size="15" text-anchor="middle" font-weight="700">ULN2003A</text><text x="150" y="104" fill="#ffd60a" font-size="11" font-weight="700">muesca → fondo</text><text x="150" y="16" fill="#8b9bb0" font-size="11">pata 1 ↓</text></svg>`,
 led:`<svg viewBox="0 0 220 110" aria-hidden="true"><path d="M80 60V34a30 30 0 0 1 60 0v26z" fill="#ff5a5a" stroke="#a11" stroke-width="2"/><rect x="74" y="60" width="72" height="8" rx="2" fill="#d94444"/><g stroke="#aaa" stroke-width="4"><line x1="96" y1="68" x2="96" y2="96"/><line x1="124" y1="68" x2="124" y2="108"/></g><text x="8" y="92" fill="#8b9bb0" font-size="11">corta = isla</text><text x="8" y="105" fill="#8b9bb0" font-size="11">cuadrada</text></svg>`,
};
const LEG=[
 ['Resistencias',PICS.res,'Limitan la corriente. No tienen sentido de colocación. Se leen por las bandas de color, empezando por la punta contraria a la dorada.'],
 ['Diodo 1N4148 × 5',PICS.d4148,'De vidrio naranja. Deja pasar corriente en un solo sentido. La banda negra marca el cátodo.'],
 ['Diodo 1N5819 × 2',PICS.d5819,'Schottky negro con banda plateada. Uno protege contra conexión al revés; el otro separa el USB del regulador.'],
 ['Supresor P6KE24A × 2',PICS.p6ke,'Parece un diodo gordo. Absorbe los picos de tensión del auto. Pedí la versión «A», no «CA».'],
 ['Integrados × 5',PICS.ic,'Dos ULN2003A (16 patas), dos LM339 (14 patas) y un LM393 (8 patas). La muesca marca la punta donde está la pata 1. Conviene ponerlos en zócalos.'],
 ['Transistores BC327 × 2',PICS.q,'Llaves electrónicas de tres patas. Mirando la cara plana con las patas hacia abajo: C, B, E.'],
 ['Electrolíticos × 2',PICS.ce,'47 µF 50 V y 22 µF 16 V. Tienen polaridad: la raya es el negativo y la pata larga el positivo.'],
 ['Cerámicos y fusible',PICS.cc,'Nueve de 47 pF (dicen 47 o 470), seis de 100 nF (dicen 104) y el fusible rearmable PTC de 0,5 A. Ninguno tiene polaridad.'],
 ['Regulador de 5 V',PICS.reg,'Baja los 12 V del auto a 5 V. Mirándolo de frente con las patas hacia abajo: entrada, masa, salida.'],
 ['LED de 3 mm',PICS.led,'La luz de estado. La pata corta y el lado chato son el negativo.'],
 ['Tira hembra × 2',PICS.zoc,'Dos tramos de 22 pines: el zócalo donde se enchufa el ESP32. Se cortan de una tira de 40 (se pierde un pin en el corte).'],
 ['ESP32-S3 de 44 pines',PICS.esp,'La placa con WiFi que hace todo el trabajo. Va enchufada, con los USB hacia adelante y la antena hacia el fondo.'],
];
$('#legend').innerHTML=LEG.map(([n,pic,txt],i)=>`<div class="card${i?'':' wide'}"><h3>${n}</h3>${pic}<p>${txt}</p></div>`).join('');

// ---- copiar la lista ----
$('#copy').onclick=()=>{const ok=()=>{$('#copyS').textContent='Lista copiada.';},no=()=>{$('#copyS').textContent='No se pudo copiar: seleccioná la tabla de abajo y copiala a mano.';};
  try{navigator.clipboard.writeText('FENIXOBD v3 - lista de compras\n\n'+LISTA).then(ok,no);}catch(e){no();}};

// ---- arranque (recuerda el paso si la pagina se recarga por una version nueva) ----
const hot=window.claude&&window.claude.hot;
const start=d=>{if(d&&Number.isInteger(d.cur))cur=Math.max(0,Math.min(STEPS.length-1,d.cur));render(false);};
if(hot&&hot.snapshot)try{hot.snapshot(()=>({cur}));}catch(e){}
if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data||{});
})();
