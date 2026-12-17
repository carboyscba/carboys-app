// ============================================================================
// Fuentes de datos: equipo en vivo, demo, reproducción; grabaciones y CSV.
// ============================================================================
const BASE=PREVIEW?'demo':'live';
let mode=BASE;
const live=new Store(4096);live.max=72000;
const liveCtx=newCtx();
let tripSt=null;
const RP={pt:0,play:true,spd:4,trip:null};
let cur=null,lastJ=null,fails=0,inflight=false,raw=null;
const rawHist=[];
const sim=new Sim(5,62);
const sessionStart=Date.now();
const S=()=>mode==='replay'?tripSt:live;
const allStores=()=>{const a=trips.filter(t=>t.st).map(t=>t.st);if(live.n)a.push(live);return a};

function pushRaw(b,t){raw=b;rawHist.push({t,b});if(rawHist.length>600)rawHist.shift()}
function ingest(f){derive(f,liveCtx);live.push(f);checkEvents(f,live,liveCtx,mode==='replay');if(mode!=='replay')cur=live.get(live.n-1);if(SW.on&&mode!=='replay'&&!SW.syn)SW.data.push({t:f.t,tps:f.tps,in:f.in|0})}
function fromJson(j){return{t:Date.now(),rpm:j.rpm,tps:j.tps,adv:j.adv,map:j.map,inj:j.inj,lambda:j.lambda,agua:j.agua,aire:j.aire,batt:j.batt,idle:j.idle,idle_per:j.idle_per,knock:j.knock,kret:j.knock_delay,atmos:j.atmos,afr:j.afr,spd:j.spd,tach:j.tach,in:j.in,out:j.out,f0:j.f0,f1:j.f1,f2:j.f2,f3:j.f3,f4:j.f4,fug:j.fug,prog:j.prog,calib:j.calib}}
async function poll(){
 if(inflight)return;inflight=true;
 try{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),900);
  const r=await fetch('/data.json',{cache:'no-store',signal:ac.signal});clearTimeout(to);const j=await r.json();fails=0;lastJ=j;
  if(j.raw){const b=[];for(let i=0;i+1<j.raw.length;i+=2)b.push(parseInt(j.raw.substr(i,2),16));pushRaw(b,Date.now())}
  if(j.sync&&j.rpm<9000)ingest(fromJson(j));
 }catch(e){fails++}
 inflight=false;
}
function demoStep(){const f=sim.step(0.1);f.t=Date.now();pushRaw(rawFrom(f),f.t);ingest(f)}
function tick(){
 if(BASE==='demo')demoStep();else poll();
 if(mode==='replay'&&tripSt&&RP.play){RP.pt+=100*RP.spd;if(RP.pt>=tripSt.t1){RP.pt=tripSt.t1;RP.play=false}}
 if(mode==='replay'&&tripSt)cur=tripSt.get(tripSt.idx(RP.pt));
 if(SW.on)swTick();
}

// ---------------- grabaciones ----------------
let trips=[];
const DOW=['dom','lun','mar','mié','jue','vie','sáb'];
const dstr=ms=>{const d=new Date(ms);return`${DOW[d.getDay()]} ${d.getDate()}/${d.getMonth()+1} · ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
function tripStats(m){const st=m.st;if(!st||!st.n)return;let vmax=0,rmax=0,amax=-99;for(let i=0;i<st.n;i++){const s=st.c.spd[i],r=st.c.rpm[i],a=st.c.agua[i];if(s>vmax)vmax=s;if(r>rmax)rmax=r;if(a>amax)amax=a}
 Object.assign(m,{dur:(st.t1-st.t0)/1000,km:st.c.km[st.n-1],fuel:st.c.fuel[st.n-1],vmax,rmax,amax,nf:st.ev.filter(e=>e.k==='fault'&&!e.gone).length,nm:st.ev.filter(e=>e.k==='mark').length,na:st.ev.filter(e=>e.k==='alert').length})}
const TRIPDEF=[
 {d:0,h:-1.2,min:24,n:'Vuelta de prueba',seed:11},
 {d:1,h:9.1,min:12,n:'',seed:12},
 {d:1,h:19.6,min:38,n:'Ruta · prueba del cuentavueltas',seed:13,mk:[[420,'Cuentavueltas','la aguja no pasa de 3500'],[1500,'Ruido','zumbido a 110 km/h']]},
 {d:2,h:8.3,min:8,n:'',seed:14,agua:30},
 {d:4,h:17.2,min:29,n:'',seed:15,prot:1},
 {d:6,h:11,min:16,n:'Ida al taller',seed:16,mk:[[300,'Tironeo','al acelerar en 3ª']]},
 {d:8,h:10.5,min:47,n:'Viaje largo',seed:17,prot:1},
];
function genTrips(){
 const now=Date.now();
 for(const d of TRIPDEF){
  const day=new Date(now);day.setDate(day.getDate()-d.d);
  const start=d.h<0?now+d.h*3600e3:new Date(day.getFullYear(),day.getMonth(),day.getDate(),Math.floor(d.h),Math.round((d.h%1)*60)).getTime();
  const st=new Store(8192),ctx=newCtx(),s=new Sim(d.seed,d.agua!=null?d.agua:40+d.seed%5*8),n=Math.round(d.min*60*4);
  for(let i=0;i<n;i++){const f=s.step(0.25);f.t=start+i*250;derive(f,ctx);st.push(f);checkEvents(f,st,ctx,true)}
  (d.mk||[]).forEach(([sec,tag,note])=>st.ev.push({t:start+sec*1000,k:'mark',l:'info',x:tag+': '+note}));
  st.ev.sort((a,b)=>a.t-b.t);
  const m={id:'bb'+d.seed,name:d.n,note:'',start,st,src:'bb',prot:!!d.prot,phone:false};tripStats(m);trips.push(m);
 }
}
// CSV (mismo formato que el firmware, más columnas de marcas)
const CSVK=[['t_ms',null],['rpm','rpm'],['tps','tps'],['adv','adv'],['map','map'],['inj','inj'],['lambda','lambda'],['agua','agua'],['aire','aire'],['batt','batt'],['idle','idle'],['idle_per','idle_per'],['knock','knock'],['knock_delay','kret'],['atmos','atmos'],['afr','afr'],['spd','spd'],['in','in'],['out','out'],['f0','f0'],['f1','f1'],['f2','f2'],['f3','f3'],['f4','f4'],['fug','fug'],['prog','prog'],['calib','calib'],['tacho','tach']];
function toCsv(st){
 const ev=new Map();for(const e of st.ev){const i=st.idx(e.t);ev.set(i,(ev.has(i)?ev.get(i)+' | ':'')+e.x.replace(/[,\n]/g,' '))}
 const L=[CSVK.map(x=>x[0]).join(',')+',evento'];
 for(let i=0;i<st.n;i++){L.push(CSVK.map(([n,k])=>k?(fin(st.c[k][i])?+st.c[k][i].toFixed(k==='inj'||k==='batt'?2:1):''):Math.round(st.t[i]-st.t0)).join(',')+','+(ev.get(i)||''))}
 return L.join('\n');
}
function parseCsv(text,base){
 const lines=text.split(/\r?\n/).filter(l=>l.trim());if(lines.length<2)return null;
 const hd=lines[0].split(',').map(s=>s.trim()),ix={};hd.forEach((h,i)=>ix[h]=i);
 const map={knock_delay:'kret',tacho:'tach'},st=new Store(Math.max(256,lines.length)),ctx=newCtx();base=base||Date.now()-lines.length*100;
 for(let r=1;r<lines.length;r++){const c=lines[r].split(',');const f={t:base+(ix.t_ms!=null?+c[ix.t_ms]:r*100)};
  for(const h of hd){if(h==='t_ms'||h==='hora'||h==='raw'||h==='len'||h==='evento')continue;const k=map[h]||h;if(KEYS.includes(k)){const v=parseFloat(c[ix[h]]);f[k]=isNaN(v)?NaN:v}}
  if(f.rpm>9000||f.spd>250)continue;
  derive(f,ctx);st.push(f);checkEvents(f,st,ctx,true);
  if(ix.evento!=null&&c[ix.evento])c[ix.evento].split(' | ').forEach(x=>{if(x&&!x.startsWith('Apareció')&&!x.startsWith('Se fue')&&!x.startsWith('Presente'))st.ev.push({t:f.t,k:'mark',l:'info',x})});
 }
 return st.n?st:null;
}
function download(name,text){
 if(PREVIEW){csvSheet(name,text);return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));a.download=name;document.body.appendChild(a);a.click();a.remove()}catch(e){csvSheet(name,text)}
}
// copia en el celular (IndexedDB)
const IDB={db:null,
 open(){return new Promise(res=>{try{const q=indexedDB.open('clioscan',1);q.onupgradeneeded=()=>q.result.createObjectStore('trips',{keyPath:'id'});q.onsuccess=()=>{IDB.db=q.result;res(true)};q.onerror=()=>res(false)}catch(e){res(false)}})},
 put(o){return new Promise(res=>{try{const x=IDB.db.transaction('trips','readwrite');x.objectStore('trips').put(o);x.oncomplete=()=>res(true);x.onerror=()=>res(false)}catch(e){res(false)}})},
 all(){return new Promise(res=>{try{const q=IDB.db.transaction('trips').objectStore('trips').getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])}catch(e){res([])}})},
 del(id){return new Promise(res=>{try{const x=IDB.db.transaction('trips','readwrite');x.objectStore('trips').delete(id);x.oncomplete=()=>res(true);x.onerror=()=>res(false)}catch(e){res(false)}})}};
const metaOf=m=>({id:m.id,name:m.name,note:m.note,start:m.start,dur:m.dur,km:m.km,fuel:m.fuel,vmax:m.vmax,rmax:m.rmax,amax:m.amax,nf:m.nf,nm:m.nm,na:m.na,prot:m.prot});
async function toPhone(m,quiet){
 if(!IDB.db){quiet||toast('Este navegador no deja guardar en el celular','warn');return false}
 const st=await loadTrip(m);if(!st)return false;
 const ok=await IDB.put({id:m.id,meta:metaOf(m),csv:toCsv(st)});
 if(ok){m.phone=true;quiet||toast('Guardado en este celular: '+tripName(m))}else quiet||toast('No se pudo guardar en el celular','bad');
 return ok;
}
async function loadPhoneTrips(){
 if(!await IDB.open())return;
 for(const o of await IDB.all()){const ex=trips.find(t=>t.id===o.id);if(ex){ex.phone=true;continue}
  trips.push(Object.assign({},o.meta,{src:'phone',phone:true,st:null,csv:o.csv}))}
}
async function loadDevTrips(){
 try{const r=await fetch('/logs',{cache:'no-store'});const l=await r.json();
  for(const x of l){const ex=trips.find(t=>t.id==='dev:'+x.name);
   if(ex){if(ex.rec&&!x.rec)ex.st=null;Object.assign(ex,{size:x.size,rec:x.rec,prot:!!x.prot,n:x.n||0});continue}
   const m=/(\d{4})-(\d{2})-(\d{2})_(\d{2})(\d{2})/.exec(x.name);
   trips.push({id:'dev:'+x.name,file:x.name,name:m?'':'Grabación N° '+(x.n||x.name.replace('.csv','')),note:'',start:m?new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime():Date.now()-(1e6-(x.n||0))*1000,nodate:!m,size:x.size,rec:x.rec,n:x.n||0,src:'dev',st:null,prot:!!x.prot,phone:false})}
  const names=new Set(l.map(x=>'dev:'+x.name));trips=trips.filter(t=>t.src!=='dev'||names.has(t.id)||RP.trip===t);
 }catch(e){}
}
async function loadTrip(m){
 if(m.st)return m.st;
 try{let text=m.csv;
  if(!text&&m.src==='dev'){const r=await fetch('/logs/download?f='+encodeURIComponent(m.file));text=await r.text()}
  const st=text?parseCsv(text,m.start):null;if(!st){toast('No se pudo leer la grabación','bad');return null}
  m.st=st;tripStats(m);return st}catch(e){toast('No se pudo leer la grabación','bad');return null}
}
const tripName=m=>m.name||('Recorrido del '+dstr(m.start));
async function openTrip(m,at){
 const st=await loadTrip(m);if(!st)return;
 tripSt=st;RP.trip=m;RP.pt=at!=null?at:st.t0;RP.play=at==null;mode='replay';
 cur=st.get(st.idx(RP.pt));$('#rbar').classList.add('on');
 if(view==='grab')location.hash='tablero';
 toast('Reproduciendo: '+tripName(m));renderNow();
}
function closeReplay(){mode=BASE;tripSt=null;RP.trip=null;$('#rbar').classList.remove('on');cur=live.n?live.get(live.n-1):null;renderNow()}
