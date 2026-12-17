'use strict';
// ============================================================================
// Clio Scanner 2 - núcleo: utilidades, configuración, definiciones, almacén,
// cálculos derivados, eventos y simulador de recorridos.
// ============================================================================
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const fin=v=>v!=null&&isFinite(v);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hx=v=>((v|0)&255).toString(16).toUpperCase().padStart(2,'0');
const hms=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function fit(cv){const r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1,w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return{c,w,h}}
function setHTML(el,h){if(el&&el._h!==h){el.innerHTML=h;el._h=h}}
const PREVIEW=!/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);

// ---------------- configuración ----------------
const DEF={lang:'es',veh:'f7r',inj_cc:200,inj_dead:0.9,cons_k:1,gears:[7.4,12.6,17.8,23.0,28.6],tppr:2,
  idle_rpm:900,idle_tol:50,idle_lo:28,idle_hi:42,a_agua:105,a_batt:12.4,a_rpm:6800,a_knock:150,auto_phone:true,
  gkeys:['rpm','tps','lambda','agua'],gwin:120,mkey:'inj',mmode:'3d',msrc:'all',hkey:'rpm'};
let cfg=JSON.parse(JSON.stringify(DEF));
try{Object.assign(cfg,JSON.parse(localStorage.getItem('clioscan.cfg')||'{}'))}catch(e){}
function saveCfg(){try{localStorage.setItem('clioscan.cfg',JSON.stringify(cfg))}catch(e){}}
const fmt=(v,d=0)=>{if(!fin(v))return'—';const s=Number(v).toFixed(d);return cfg.lang==='es'?s.replace('.',','):s};

const TX={
 es:{tablero:'Tablero',sensores:'Sensores',fallas:'Fallas',graficos:'Gráficos',mapas:'Mapas 3D',hist:'Histogramas',ajustes:'Ajustes',pruebas:'Pruebas',grab:'Grabaciones',experto:'Experto',config:'Configuración',mark:'Marcar',live:'En vivo',demo:'Demo · recorrido simulado',off:'Sin conexión con el equipo',replay:'Reproduciendo',bb:'Caja negra'},
 en:{tablero:'Dashboard',sensores:'Sensors',fallas:'Faults',graficos:'Graphs',mapas:'3D maps',hist:'Histograms',ajustes:'Adjust',pruebas:'Tests',grab:'Recordings',experto:'Expert',config:'Settings',mark:'Mark',live:'Live',demo:'Demo · simulated drive',off:'Device not connected',replay:'Replaying',bb:'Black box'}
};
const tr=k=>(TX[cfg.lang]||TX.es)[k]||TX.es[k]||k;

// ---------------- definiciones ----------------
const GROUPS=[['motor','Motor','Engine'],['mezcla','Mezcla y sonda lambda','Mixture and lambda'],['temp','Temperaturas','Temperatures'],['elec','Eléctrico','Electrical'],['ralenti','Ralentí','Idle'],['ecu','Calculadora','ECU']];
const SENS=[
 {k:'rpm',n:'06',es:'Régimen del motor',en:'Engine speed',u:'rpm',d:0,min:0,max:7500,ok:[0,6800],g:'motor',h:'Vueltas por minuto que mide la ECU con el sensor del volante.'},
 {k:'map',n:'01',es:'Presión del múltiple (MAP)',en:'Manifold pressure',u:'mbar',d:0,min:150,max:1100,g:'motor',h:'Es la carga del motor para la ECU. En ralentí ronda 300 a 400 mbar; a fondo se acerca a la presión atmosférica. Si en ralentí da mucho más, buscá una entrada de aire o una manguera de vacío floja.'},
 {k:'tps',n:'17',es:'Mariposa (TPS)',en:'Throttle position',u:'%',d:1,min:0,max:100,g:'motor',h:'Apertura de la mariposa según el potenciómetro. Pie levantado cerca de 0 %, a fondo cerca de 100 %.'},
 {k:'inj',n:'50',es:'Tiempo de inyección',en:'Injection time',u:'ms',d:2,min:0,max:14,g:'motor',h:'Tiempo que la ECU abre los inyectores en cada vuelta. En el corte por desaceleración baja a 0.'},
 {k:'duty',n:'',es:'Ciclo del inyector',en:'Injector duty',u:'%',d:0,min:0,max:100,ok:[0,85],g:'motor',h:'Porcentaje del tiempo que el inyector está abierto. Arriba de 85 % el inyector se queda corto de caudal.'},
 {k:'adv',n:'51',es:'Avance de encendido',en:'Ignition advance',u:'°',d:0,min:0,max:50,g:'motor',h:'Grados antes del punto muerto superior en que salta la chispa.'},
 {k:'knock',n:'13',es:'Señal del sensor de picado',en:'Knock sensor signal',u:'',d:0,min:0,max:255,g:'motor',h:'Ruido que escucha el sensor de picado. Sube con las rpm; un pico aislado y alto puede ser cascabeleo.'},
 {k:'kret',n:'15',es:'Retardo por picado',en:'Knock retard',u:'°',d:0,min:0,max:10,g:'motor',h:'Grados que la ECU le saca al avance cuando detecta picado. Este byte todavía está sin confirmar en la Williams.'},
 {k:'spd',n:'18',es:'Velocidad',en:'Vehicle speed',u:'km/h',d:0,min:0,max:220,g:'motor',h:'Velocidad que recibe la ECU del sensor de la caja.'},
 {k:'gear',n:'',es:'Marcha',en:'Gear',u:'',d:0,min:0,max:5,g:'motor',h:'Calculada con la velocidad y las rpm. Se calibra en Configuración.'},
 {k:'l100',n:'',es:'Consumo instantáneo',en:'Instant consumption',u:'l/100 km',d:1,min:0,max:40,g:'motor',h:'Calculado con el tiempo de inyección, las rpm y el caudal de los inyectores. Se corrige en Configuración comparando con un tanque lleno.'},
 {k:'lh',n:'',es:'Caudal de nafta',en:'Fuel flow',u:'l/h',d:1,min:0,max:40,g:'motor',h:'Litros por hora que consume el motor en este momento.'},
 {k:'lambda',n:'05',es:'Sonda lambda',en:'Lambda sensor',u:'mV',d:0,min:0,max:1000,g:'mezcla',h:'Debajo de 450 mV la mezcla es pobre y arriba es rica. Con el motor caliente tiene que oscilar todo el tiempo.'},
 {k:'lavg',n:'60',es:'Lambda promedio',en:'Lambda average',u:'mV',d:0,min:0,max:1000,g:'mezcla',h:'Promedio de los últimos segundos. Cerca de 450 mV es mezcla correcta.'},
 {k:'lsw',n:'',es:'Conmutaciones de la sonda',en:'Lambda switching',u:'Hz',d:1,min:0,max:3,g:'mezcla',h:'Cuántas veces por segundo la sonda pasa de pobre a rica. Una sonda vieja conmuta poco y la ECU regula mal.'},
 {k:'afr',n:'35',es:'Regulación de mezcla',en:'Mixture control',u:'',d:0,min:0,max:255,g:'mezcla',h:'Corrección que aplica la ECU según la sonda. Es el byte crudo: la escala todavía está sin confirmar.'},
 {k:'agua',n:'02',es:'Temperatura del agua',en:'Coolant temperature',u:'°C',d:0,min:-20,max:130,ok:[-40,104],g:'temp',h:'Con el motor caliente y andando tiene que quedar entre 85 y 95 °C aproximadamente.'},
 {k:'aire',n:'03',es:'Temperatura del aire',en:'Intake air temperature',u:'°C',d:0,min:-20,max:90,ok:[-40,70],g:'temp',h:'Aire que entra al motor. Parado en el tráfico sube; andando baja.'},
 {k:'batt',n:'04',es:'Batería',en:'Battery',u:'V',d:1,min:8,max:16,ok:[11.8,14.9],g:'elec',h:'Con el motor andando el alternador tiene que dar entre 13,8 y 14,6 V.'},
 {k:'tach',n:'',es:'Cuentavueltas (sonda)',en:'Tach signal (probe)',u:'rpm',d:0,min:0,max:7500,g:'elec',h:'RPM medidas en el cable del cuentavueltas con la sonda del GPIO4. Tienen que coincidir con las de la ECU.'},
 {k:'idle',n:'12',es:'Válvula de ralentí',en:'Idle valve opening',u:'%',d:0,min:0,max:100,g:'ralenti',h:'Cuánto abre la ECU la válvula de ralentí para sostener las vueltas.'},
 {k:'idle_per',n:'',es:'Período de la válvula',en:'Idle valve period',u:'',d:0,min:0,max:255,g:'ralenti',h:'Valor crudo del período de la válvula de ralentí.'},
 {k:'atmos',n:'16',es:'Presión atmosférica',en:'Atmospheric pressure',u:'mbar',d:0,min:700,max:1100,g:'ecu',h:'Presión del lugar. Baja con la altura: unos 1013 mbar al nivel del mar.'},
 {k:'prog',n:'',es:'Versión de programa',en:'Program version',u:'',d:0,g:'ecu',hex:1,h:'Primer byte de identificación de la ECU. En tu Williams es 78.'},
 {k:'calib',n:'',es:'Versión de calibración',en:'Calibration version',u:'',d:0,g:'ecu',hex:1,h:'Segundo byte de identificación de la ECU. En tu Williams es 73.'},
];
const SD={};SENS.forEach(s=>SD[s.k]=s);
const sName=k=>SD[k]?(cfg.lang==='en'?SD[k].en:SD[k].es):k;
const gearTxt=g=>!fin(g)?'—':g===0?'N':g<0?'–':String(g);
const valTxt=(k,v)=>{const s=SD[k];if(k==='gear')return gearTxt(v);if(s&&s.hex)return fin(v)?hx(v):'—';return fmt(v,s?s.d:0)};
const COL={rpm:'#5b8cff',tps:'#31d483',adv:'#ffd24a',map:'#ff8f3d',inj:'#4fd6e0',lambda:'#c69bff',agua:'#ff5a5a',aire:'#7fc8ff',batt:'#e3b64c',idle:'#9be15d',knock:'#ff7ab8',kret:'#ff4fa0',spd:'#f2f5fb',tach:'#ff9de2',duty:'#4fd6e0',lavg:'#a98bff',l100:'#e3b64c',lh:'#e3b64c',afr:'#b0bcd6',atmos:'#8f9cb6',idle_per:'#8f9cb6',gear:'#f2f5fb',lsw:'#c69bff'};

const FAULTS=[
 {id:'wo',g:'f0',m:0x01,es:'Sensor de temperatura de agua: circuito abierto',en:'Coolant sensor: open circuit',h:'La ECU ve el sensor desconectado y usa un valor fijo: arranque difícil en frío y el electroventilador puede quedar prendido. Revisá la ficha del sensor, el cable hasta la ECU y medí el sensor: su resistencia tiene que bajar a medida que se calienta.'},
 {id:'ws',g:'f0',m:0x02,es:'Sensor de temperatura de agua: cortocircuito',en:'Coolant sensor: short circuit',h:'Hay un cable pelado tocando masa o el sensor está en corto. Revisá el mazo cerca del motor y la ficha del sensor.'},
 {id:'ao',g:'f0',m:0x04,es:'Sensor de temperatura de aire: circuito abierto',en:'Air temp sensor: open circuit',h:'Ficha desconectada o cable cortado. La ECU usa un valor fijo y la mezcla puede quedar corrida.'},
 {id:'as',g:'f0',m:0x08,es:'Sensor de temperatura de aire: cortocircuito',en:'Air temp sensor: short circuit',h:'Cable a masa o sensor en corto. Revisá la ficha y el mazo.'},
 {id:'tl',g:'f0',m:0x40,es:'Potenciómetro de mariposa: señal baja',en:'Throttle pot: signal low',h:'La señal está por debajo de lo normal: cable cortado, ficha sulfatada o pista gastada. La ECU pasa a modo sustituto y calcula la carga solo con el MAP. Hacé el barrido de la mariposa en Ajustes.'},
 {id:'th',g:'f0',m:0x80,es:'Potenciómetro de mariposa: señal alta',en:'Throttle pot: signal high',h:'La señal está por encima de lo normal: posible corto a +5 V o potenciómetro dañado.'},
 {id:'mp',g:'f1',m:0x04,es:'Sensor de presión del múltiple (MAP)',en:'MAP sensor',h:'Revisá la manguera de vacío que va del múltiple al sensor (fisuras, floja, tapada) y su ficha.'},
 {id:'vs',g:'f1',m:0x10,es:'Sensor de velocidad',en:'Vehicle speed sensor',h:'La ECU no recibe la señal de velocidad o es inestable. Revisá la ficha y el cable del sensor en la caja.'},
 {id:'lh',g:'f1',m:0x20,es:'Sonda lambda: calentador',en:'Lambda heater',h:'El calentador de la sonda no funciona y la sonda tarda en entrar en regulación. Medí la resistencia del calentador y revisá su fusible y relé.'},
 {id:'ls',g:'f1',m:0x80,es:'Sonda lambda: señal',en:'Lambda signal',h:'La sonda no oscila o da valores fuera de rango. Mirá la prueba de la sonda en Pruebas.'},
 {id:'ee',g:'f2',m:0x20,es:'Memoria de la ECU (checksum)',en:'ECU memory checksum',u:1},
 {id:'pr',g:'f2',m:0x80,es:'Programa de la ECU (checksum)',en:'ECU program checksum',u:1},
 {id:'in',g:'f3',m:0x10,es:'Inyectores',en:'Injectors',u:1},
 {id:'fp',g:'f4',m:0x01,es:'Relé de bomba de nafta',en:'Fuel pump relay',u:1},
 {id:'wg',g:'f4',m:0x04,es:'Wastegate',en:'Wastegate',u:1},
 {id:'eg',g:'f4',m:0x08,es:'EGR',en:'EGR',u:1},
 {id:'iv',g:'f4',m:0x20,es:'Válvula de ralentí',en:'Idle valve',u:1},
];
const fName=x=>cfg.lang==='en'?x.en:x.es;
const IO=[
 {g:'in',m:0x08,es:'Mariposa cerrada (pie levantado)',en:'Throttle closed'},
 {g:'in',m:0x20,es:'Mariposa a fondo',en:'Full throttle'},
 {g:'in',m:0x10,es:'Punto muerto',en:'Neutral'},
 {g:'in',m:0x02,es:'Pedido de aire acondicionado',en:'A/C request'},
 {g:'in',m:0x04,es:'Compresor de A/A autorizado',en:'A/C compressor allowed'},
 {g:'out',m:0x01,es:'Relé de bomba de nafta',en:'Fuel pump relay'},
 {g:'out',m:0x02,es:'Regulación de ralentí activa',en:'Idle control active'},
 {g:'out',m:0x08,es:'Regulación lambda (lazo cerrado)',en:'Lambda closed loop'},
 {g:'out',m:0x04,es:'Regulación de wastegate',en:'Wastegate control'},
 {g:'out',m:0x20,es:'EGR',en:'EGR'},
 {g:'out',m:0x80,es:'Testigo de falla',en:'Check engine lamp',bad:1},
];
const MAP_DOC={0:'Inicio de trama (FF)',1:'Inicio de trama (00)',2:'Versión de programa',3:'Versión de calibración',4:'Entradas (bits)',5:'Salidas (bits)',6:'MAP = 4·b mbar',7:'Período RPM (bajo)',8:'Período RPM (alto): rpm = 15.000.000 / período',9:'TPS = b / 2,55 %',10:'Fallas grupo 1',11:'Nivel del sensor de picado',12:'Inyección (bajo)',13:'Inyección (alto): µs = 2·(alto·256 + bajo)',14:'Avance de encendido (°)',16:'Fallas grupo 0',17:'Fallas intermitentes',18:'Fallas grupo 2',19:'Fallas grupo 4',20:'Fallas grupo 3',21:'Temp. agua = b / 1,6 − 40',22:'Temp. aire = b / 1,6 − 40',23:'Batería = b / 32 + 8 V',24:'Lambda = 6·b mV',25:'Válvula de ralentí = b / 2,55 %',26:'Período de la válvula de ralentí',27:'Retardo por picado (a confirmar)',28:'Presión atmosférica = 4·(~b) mbar',30:'Desconocido (varía con el motor)',31:'Desconocido (fijo 80)',32:'Regulación de mezcla (escala a confirmar)',34:'Velocidad km/h',38:'Presión atmosférica (b·4 mbar)'};

// ---------------- almacén de muestras (columnas) ----------------
const KEYS=['rpm','tps','adv','map','inj','lambda','agua','aire','batt','idle','idle_per','knock','kret','atmos','afr','spd','tach','in','out','f0','f1','f2','f3','f4','fug','prog','calib','duty','lh','l100','gear','lavg','lsw','km','fuel','eng'];
class Store{
 constructor(cap=2048){this.n=0;this.cap=cap;this.t=new Float64Array(cap);this.c={};for(const k of KEYS)this.c[k]=new Float32Array(cap);this.ev=[];this.max=0}
 grow(){const nc=this.cap*2,t=new Float64Array(nc);t.set(this.t);this.t=t;for(const k of KEYS){const a=new Float32Array(nc);a.set(this.c[k]);this.c[k]=a}this.cap=nc}
 push(f){
  if(this.max&&this.n>=this.max){const h=this.n>>1;this.t.copyWithin(0,h,this.n);for(const k of KEYS)this.c[k].copyWithin(0,h,this.n);this.n-=h;const t0=this.t[0];this.ev=this.ev.filter(e=>e.t>=t0)}
  if(this.n>=this.cap)this.grow();
  const i=this.n;
  if(i>0){const dt=clamp((f.t-this.t[i-1])/1000,0,2);f.km=this.c.km[i-1]+(f.spd||0)*dt/3600;f.fuel=this.c.fuel[i-1]+(f.lh||0)*dt/3600;f.eng=this.c.eng[i-1]+((f.rpm||0)>400?dt:0)}else{f.km=0;f.fuel=0;f.eng=0}
  this.t[i]=f.t;for(const k of KEYS){const v=f[k];this.c[k][i]=v==null?NaN:v}this.n++;
 }
 get(i){i=clamp(i,0,this.n-1);const f={t:this.t[i],i};for(const k of KEYS)f[k]=this.c[k][i];return f}
 idx(t){let lo=0,hi=this.n-1;if(hi<0)return-1;if(t<=this.t[0])return 0;while(lo<hi){const m=(lo+hi+1)>>1;if(this.t[m]<=t)lo=m;else hi=m-1}return lo}
 get t0(){return this.n?this.t[0]:0}
 get t1(){return this.n?this.t[this.n-1]:0}
 rate(){return this.n>1?(this.n-1)/Math.max(0.001,(this.t1-this.t0)/1000):1}
}

// ---------------- valores calculados ----------------
function newCtx(){return{lavg:null,cross:[],hi:null,faults:new Set(),al:{},first:true}}
function gearOf(spd,rpm){if(!(spd>=4)||!(rpm>=700))return spd<4?0:-1;const r=spd/(rpm/1000);let b=-1,bd=9;cfg.gears.forEach((g,i)=>{const d=Math.abs(r-g)/g;if(d<bd){bd=d;b=i}});return bd<0.09?b+1:-1}
function derive(f,x){
 const rpm=f.rpm||0,inj=f.inj||0;
 f.duty=rpm>0?inj*rpm/600:0;
 const open=Math.max(0,inj-cfg.inj_dead);
 f.lh=rpm>0&&inj>0?4*cfg.inj_cc*open/(60000/rpm)*60/1000*cfg.cons_k:0;
 f.l100=f.spd>5?f.lh/f.spd*100:NaN;
 f.gear=gearOf(f.spd,rpm);
 if(fin(f.lambda)){x.lavg=x.lavg==null?f.lambda:x.lavg+(f.lambda-x.lavg)*0.04;f.lavg=x.lavg;
  const hi=f.lambda>450;if(x.hi!==null&&hi!==x.hi)x.cross.push(f.t);x.hi=hi;while(x.cross.length&&f.t-x.cross[0]>10000)x.cross.shift();f.lsw=x.cross.length/20}
 return f;
}
const confFaults=f=>FAULTS.filter(x=>!x.u&&((f[x.g]|0)&x.m));
const uncFaults=f=>FAULTS.filter(x=>x.u&&((f[x.g]|0)&x.m));
// reglas de alerta: se disparan una vez cuando la condición dura "hold" ms
const ALERTS=[
 {id:'hot',l:'bad',hold:3000,c:f=>f.agua>cfg.a_agua,x:f=>`Temperatura de agua alta: ${fmt(f.agua)} °C`},
 {id:'bat',l:'warn',hold:6000,c:f=>f.rpm>700&&f.batt<cfg.a_batt,x:f=>`Batería baja con el motor andando: ${fmt(f.batt,1)} V`},
 {id:'rpm',l:'warn',hold:300,c:f=>f.rpm>cfg.a_rpm,x:f=>`Régimen alto: ${fmt(f.rpm)} rpm`},
 {id:'kn',l:'warn',hold:300,c:f=>f.knock>cfg.a_knock||f.kret>=2,x:f=>f.kret>=2?`Retardo por picado: ${fmt(f.kret)}°`:`Pico del sensor de picado: ${fmt(f.knock)}`},
 {id:'lean',l:'warn',hold:8000,c:f=>((f.out|0)&8)&&f.lambda<150&&f.inj>0,x:()=>'Mezcla pobre sostenida con la regulación lambda activa'},
 {id:'tach',l:'warn',hold:3000,c:f=>f.tach>0&&f.rpm>900&&Math.abs(f.tach-f.rpm)/f.rpm>0.15,x:f=>`El cuentavueltas no coincide con la ECU (${fmt(f.tach)} contra ${fmt(f.rpm)} rpm)`},
];
function checkEvents(f,st,x,quiet){
 const act=new Set(confFaults(f).map(z=>z.id));
 if(!x.first){
  for(const id of act)if(!x.faults.has(id)){const z=FAULTS.find(q=>q.id===id);st.ev.push({t:f.t,k:'fault',l:'bad',x:'Apareció: '+fName(z),id});quiet||toast('Falla: '+fName(z),'bad')}
  for(const id of x.faults)if(!act.has(id)){const z=FAULTS.find(q=>q.id===id);st.ev.push({t:f.t,k:'fault',l:'warn',x:'Se fue: '+fName(z),id,gone:1})}
 }else{for(const id of act){const z=FAULTS.find(q=>q.id===id);st.ev.push({t:f.t,k:'fault',l:'bad',x:'Presente al arrancar: '+fName(z),id})}}
 x.faults=act;x.first=false;
 for(const a of ALERTS){const on=!!a.c(f),s=x.al[a.id]||(x.al[a.id]={});
  if(on){if(!s.t0)s.t0=f.t;if(!s.fired&&f.t-s.t0>=a.hold){s.fired=1;const txt=a.x(f);st.ev.push({t:f.t,k:'alert',l:a.l,x:txt});quiet||toast(txt,a.l)}}
  else if(s.t0&&f.t-(s.off||f.t)>=0){s.t0=0;s.fired=0}}
}

// ---------------- simulador de recorrido (demo y vista previa) ----------------
const GSIM=[7.4,12.6,17.8,23.0,28.6];
function makePlan(r,first){
 const p=[];if(first)p.push({d:30+r()*20,v:0,a:0});
 for(let i=0;i<6;i++){const k=r();
  if(k<0.5){p.push({d:25+r()*30,v:35+r()*25,a:0.3+r()*0.3});p.push({d:8+r()*14,v:0,a:0})}
  else if(k<0.8){p.push({d:50+r()*70,v:95+r()*30,a:0.5});if(r()<0.7)p.push({d:9,v:160,a:1});p.push({d:30+r()*40,v:100,a:0.4})}
  else{p.push({d:11,v:130,a:1});p.push({d:25,v:60,a:0.4})}}
 return p;
}
class Sim{
 constructor(seed,agua){this.r=mulberry32(seed||7);this.t=0;this.v=0;this.g=0;this.rpm=0;this.tps=0;this.agua=agua!=null?agua:20+this.r()*8;this.aire=22+this.r()*6;this.lt=0;this.plan=makePlan(this.r,true);this.pi=0;this.pt=0;this.kret=0;this.knp=0;this.fl=[5,13,16].includes(seed)}
 step(dt){
  const r=this.r;let seg=this.plan[this.pi];this.pt+=dt;this.t+=dt;
  if(this.pt>seg.d){this.pi++;this.pt=0;if(this.pi>=this.plan.length){this.plan=makePlan(r,false);this.pi=0}seg=this.plan[this.pi]}
  const vt=seg.v,a=seg.a,err=vt-this.v,crank=this.t<1.3;
  let tT=0;
  if(vt>0){tT=err>2?Math.min(a>0.9?100:22+a*55,8+err*(1.4+a*3)+this.v*0.12):Math.max(0,(this.v*0.13+(this.v>80?6:0))*(1+0.45*Math.sin(this.t/7))+err*1.5)}
  if(this.g===0&&vt>0&&this.v<1)this.g=1;
  this.tps+=(tT-this.tps)*Math.min(1,dt*5);if(this.tps<0.4)this.tps=0;
  const idle=this.agua<60?1150-(this.agua-20)*6:900;
  if(this.g>0){let rr=this.v/GSIM[this.g-1]*1000;const up=a>0.9?6300:2300+a*1000;
   if(rr>up&&this.g<5){this.g++;rr=this.v/GSIM[this.g-1]*1000}
   if(rr<1250&&this.g>1){this.g--;rr=this.v/GSIM[this.g-1]*1000}
   if(vt===0&&this.v<6)this.g=0;
   if(this.g>0)this.rpm=Math.max(rr,this.g===1?idle+this.tps*45:idle*0.9)}
  if(this.g===0)this.rpm+=((idle+this.tps*40)-this.rpm)*Math.min(1,dt*3);
  if(crank)this.rpm=220+r()*40;
  const tq=0.72+0.28*Math.exp(-(((this.rpm-4600)/2600)**2)),A=[0,10,6.2,4.3,3.2,2.5][this.g];
  let acc=this.tps/100*A*tq-(0.12+this.v*this.v*0.00011);
  if(err<-2&&this.tps<1)acc-=Math.min(7,-err*0.6);
  if(this.g===0)acc=this.v>0?-2:0;
  this.v=Math.max(0,this.v+acc*dt);
  const cut=!crank&&this.tps<0.5&&this.rpm>1500&&this.g>0,wot=this.tps>92,cl=!crank&&this.agua>55&&!wot&&!cut,idl=this.tps<0.5&&this.rpm<1400;
  const map=crank?900:cut?208+r()*15:clamp(310+700*Math.pow(this.tps/100,0.55)*(0.8+0.2*Math.min(1,this.rpm/3000))+r()*10,290,1008);
  const afr=cl?128+Math.round(6*Math.sin(this.t/37)):128,cold=clamp((70-this.agua)/50,0,1);
  const inj=crank?6:cut?0:(0.7+map/1000*6.6)*(1+0.5*cold)*(wot?1.1:1)*(afr/128)+(r()-0.5)*0.05;
  if(wot&&this.rpm>3600&&r()<dt*0.25)this.kret=2+Math.floor(r()*3);
  this.kret=Math.max(0,this.kret-dt*0.7);
  const adv=crank?8:idl?11+r()*2:clamp(44-map/1000*26+this.rpm/1000*1.4,8,42)-Math.round(this.kret);
  this.knp=Math.max(0,this.knp-dt*60);if(this.kret>1.5)this.knp=60;
  const knock=crank?0:16+this.rpm/65+r()*8+this.knp;
  let lam;if(crank)lam=0;else if(cut)lam=25+r()*20;else if(wot)lam=850+r()*40;else if(!cl)lam=680+r()*80;else{this.lt+=dt*(0.9+this.rpm/3500);lam=450+390*Math.tanh(3*Math.sin(2*Math.PI*this.lt))+r()*30-15}
  if(this.agua<88)this.agua+=dt*(0.1+this.rpm/9000)*(1-(this.agua-20)/200);else this.agua+=(r()-0.5)*dt*0.4+(this.agua>93?-0.4*dt:0)+(this.v<5?0.05*dt:0);
  this.aire+=((this.v<10?46:30)-this.aire)*dt*0.01;
  const batt=this.rpm<400?12.3+r()*0.05:14.3-(this.rpm<1000?0.15:0)+(r()-0.5)*0.08;
  const f1=this.fl&&(this.t%300>45&&this.t%300<52)?0x10:0;
  const inn=(this.tps<1?0x08:0)|(wot?0x20:0)|(this.g===0?0x10:0);
  const out=1|(idl&&!cut?2:0)|(cl?8:0)|(f1?0x80:0);
  return{rpm:Math.round(this.rpm),tps:Math.round(this.tps*2.55)/2.55,adv:Math.round(adv),map:Math.round(map/4)*4,inj:Math.max(0,Math.round(inj*500)/500),lambda:Math.round(lam/6)*6,
   agua:Math.round(this.agua*1.6)/1.6,aire:Math.round(this.aire*1.6)/1.6,batt:Math.round(batt*32)/32,idle:idl?Math.round(((this.agua<60?44:33)+r()*4)*2.55)/2.55:20,idle_per:65,
   knock:Math.round(clamp(knock,0,255)),kret:Math.round(this.kret),atmos:1012,afr,spd:Math.round(this.v),tach:this.rpm>300&&!crank?Math.round(this.rpm*(1+(r()-0.5)*0.012)):0,
   in:inn,out,f0:0,f1,f2:0,f3:0,f4:0,fug:f1?0x10:0,prog:0x78,calib:0x73};
 }
}
// trama cruda coherente con los valores (para la vista experto en demo)
function rawFrom(f){
 const b=new Array(39).fill(0),per=f.rpm>0?Math.round(15e6/f.rpm):0xFFFF,iu=Math.round((f.inj||0)*1000/2);
 b[0]=0xFF;b[1]=0;b[2]=f.prog;b[3]=f.calib;b[4]=f.in;b[5]=f.out;b[6]=f.map/4;b[7]=per&255;b[8]=(per>>8)&255;b[9]=Math.round(f.tps*2.55);b[10]=f.f1;b[11]=f.knock;b[12]=iu&255;b[13]=(iu>>8)&255;b[14]=f.adv;
 b[16]=f.f0;b[17]=f.fug;b[18]=f.f2;b[19]=f.f4;b[20]=f.f3;b[21]=Math.round((f.agua+40)*1.6);b[22]=Math.round((f.aire+40)*1.6);b[23]=Math.round((f.batt-8)*32);b[24]=Math.round(f.lambda/6);b[25]=Math.round(f.idle*2.55);b[26]=f.idle_per;b[27]=f.kret;b[28]=(~Math.round(f.atmos/4))&255;b[30]=(f.rpm>>5)&255;b[31]=0x80;b[32]=f.afr;b[34]=f.spd;b[38]=Math.round(f.atmos/4)&255;
 return b.map(v=>Math.round(v)&255);
}
