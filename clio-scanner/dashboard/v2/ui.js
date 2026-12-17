// ============================================================================
// Interfaz: navegación, avisos, hojas y cada pantalla.
// ============================================================================
const ICON={
 tablero:'<circle cx="12" cy="13" r="8"/><path d="M12 13l4.5-4.5"/><path d="M8.5 18.5h7"/>',
 sensores:'<path d="M4 20V10M9 20V4M14 20v-7M19 20V8"/>',
 fallas:'<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.5"/>',
 graficos:'<path d="M3 17l5-6 4 3 5-8 4 5"/><path d="M3 21h18"/>',
 mapas:'<path d="M3 16l6-3 6 2 6-5"/><path d="M3 11l6-5 6 3 6-4"/><path d="M3 21h18"/>',
 hist:'<path d="M5 20v-7M10 20V6M15 20v-9M20 20v-4"/>',
 ajustes:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
 pruebas:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M7.5 15h9"/>',
 grab:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>',
 experto:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',
 config:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'
};
const VIEWS=Object.keys(ICON);
const svgI=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
$('#nav').innerHTML=VIEWS.map(v=>`<button data-v="${v}">${svgI(ICON[v])}<span data-t="${v}">${tr(v)}</span></button>`).join('');
let view='tablero';
function go(v){if(!VIEWS.includes(v))v='tablero';view=v;$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));$$('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));renderNow();scrollTo(0,0)}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)location.hash=b.dataset.v});
addEventListener('hashchange',()=>go(location.hash.slice(1)));
function applyLang(){document.documentElement.lang=cfg.lang;$$('[data-t]').forEach(el=>el.textContent=tr(el.dataset.t));$('#markBtn').textContent=tr('mark');buildSens();buildCfg()}
const topRO=new ResizeObserver(()=>document.documentElement.style.setProperty('--toph',$('#top').offsetHeight+'px'));topRO.observe($('#top'));

// ---------------- avisos y hojas ----------------
function toast(msg,l){const box=$('#toasts');const d=document.createElement('div');d.className='toast '+(l||'');d.textContent=msg;box.appendChild(d);while(box.children.length>3)box.firstChild.remove();setTimeout(()=>d.remove(),4500)}
function sheet(html,mount){$('#sheetBox').innerHTML=html;$('#sheet').classList.add('on');mount&&mount($('#sheetBox'))}
function closeSheet(){$('#sheet').classList.remove('on');$('#sheetBox').innerHTML='';SHT=null}
let SHT=null;
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'||e.target.closest('[data-close]'))closeSheet()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
function csvSheet(name,text){sheet(`<h3 style="font-size:26px">${esc(name)}</h3><p class="mut">En la vista previa el navegador no deja descargar archivos. En el equipo real esto baja el CSV directo. Podés copiarlo:</p><textarea readonly rows="8" style="font:13px ui-monospace,monospace">${esc(text.slice(0,20000))}${text.length>20000?'\n…':''}</textarea><div class="row" style="margin-top:10px"><button class="pri" id="cpy">Copiar CSV completo</button><span class="sp"></span><button data-close>Cerrar</button></div>`,b=>b.querySelector('#cpy').onclick=()=>navigator.clipboard.writeText(text).then(()=>toast('CSV copiado')).catch(()=>toast('No se pudo copiar','bad')))}

// ---------------- marcas ----------------
const TAGS=['Tironeo','Ruido','Falla de encendido','Cuentavueltas','Olor','Humo','Otro'];
$('#markBtn').onclick=()=>{
 let tag=TAGS[0];
 sheet(`<h3 style="font-size:28px">Marcar este momento</h3><p class="mut">Queda guardado en la grabación con la hora exacta. Sirve para encontrar después el instante del problema.</p><div class="chips" id="mkT">${TAGS.map((t,i)=>`<button class="chip ${i?'':'on'}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div><label class="small mut" for="mkN" style="display:block;margin:12px 0 4px">Nota (opcional)</label><input id="mkN" placeholder="por ejemplo: al pasar de 3500 en 4ª" maxlength="120"><div class="row" style="margin-top:14px"><button class="gold" id="mkOk">Guardar marca</button><span class="sp"></span><button data-close>Cancelar</button></div>`,b=>{
  b.querySelector('#mkT').onclick=e=>{const c=e.target.closest('button');if(!c)return;tag=c.dataset.t;b.querySelectorAll('#mkT button').forEach(x=>x.classList.toggle('on',x===c))};
  b.querySelector('#mkOk').onclick=()=>{const note=b.querySelector('#mkN').value.trim(),st=S(),t=mode==='replay'?RP.pt:Date.now();
   if(!st){closeSheet();return}st.ev.push({t,k:'mark',l:'info',x:tag+(note?': '+note:'')});st.ev.sort((a,c)=>a.t-c.t);
   if(mode==='replay'&&RP.trip)tripStats(RP.trip);
   if(BASE==='live')fetch('/mark?x='+encodeURIComponent(tag+(note?': '+note:''))).catch(()=>{});
   closeSheet();toast('Marca guardada: '+tag)};
  setTimeout(()=>b.querySelector('#mkN').focus(),50);
 })};
$('#recPill').onclick=()=>location.hash='grab';
$('#vehChip').onclick=()=>location.hash='config';
$('#srcPill').onclick=()=>{if(mode==='replay')closeReplay()};

// ---------------- barra superior ----------------
function rHeader(){
 const dot=$('#srcDot');let txt,cl;
 if(mode==='replay'){cl='rp';txt=tr('replay')}
 else if(BASE==='demo'){cl='demo';txt=tr('demo')}
 else if(fails>20||!lastJ){cl='off';txt=tr('off')}
 else if(!lastJ.sync){cl='off';txt='Equipo conectado · sin señal de la ECU'}
 else{cl='live';txt=`${tr('live')} · ${lastJ.ok??lastJ.fps} tramas/s`}
 dot.className='dot '+cl;$('#srcTxt').textContent=txt;
 let rt;
 if(BASE==='demo')rt=`${tr('bb')} · grabando ${hms((Date.now()-(live.n?live.t0:sessionStart))/1000)}`;
 else if(lastJ&&lastJ.rec)rt=`${tr('bb')} · grabando ${lastJ.recrows||0} filas`;
 else rt=`${tr('bb')} · en espera`;
 $('#recTxt').innerHTML=rt.replace(tr('bb')+' · ','<span class="hm">'+tr('bb')+' · </span>');
 const e=ecuId();$('#vehChip').textContent=!e?profName()+' · sin datos':e.known?e.name+' ✓':'ECU '+e.id+' · sin identificar';
}

// ---------------- relojes ----------------
function dial(cv,o,val,dig,extra){
 const{c,w,h}=fit(cv);c.clearRect(0,0,w,h);
 const cx=w/2,cy=h/2,R=Math.min(w,h)/2-3,a0=Math.PI*0.75,sw=Math.PI*1.5,big=!!o.big;
 const ang=v=>a0+sw*clamp((v-o.min)/(o.max-o.min),0,1);
 const g=c.createRadialGradient(cx,cy-R*0.35,R*0.05,cx,cy,R);g.addColorStop(0,'#16213c');g.addColorStop(1,'#04070d');
 c.fillStyle=g;c.beginPath();c.arc(cx,cy,R,0,7);c.fill();c.lineWidth=Math.max(1.5,R*0.025);c.strokeStyle='#2a3d66';c.stroke();
 (o.zones||[]).forEach(([a,b,col])=>{c.strokeStyle=col;c.lineWidth=R*0.07;c.beginPath();c.arc(cx,cy,R*0.87,ang(a),ang(b));c.stroke()});
 const n=Math.round((o.max-o.min)/o.minor),per=Math.round(o.major/o.minor);
 c.textAlign='center';c.textBaseline='middle';
 for(let i=0;i<=n;i++){const v=o.min+i*o.minor,a=ang(v),maj=i%per===0,r1=R*0.93,r2=R*(maj?0.79:0.86);
  c.strokeStyle=maj?'#eef3fb':'#5d6b8a';c.lineWidth=maj?Math.max(2,R*0.03):Math.max(1,R*0.014);
  c.beginPath();c.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);c.lineTo(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);c.stroke();
  if(maj&&(big||R>60||i===0||i===n)){c.fillStyle='#eef3fb';c.font=`600 ${Math.round(R*(big?0.14:0.2))}px "Barlow Condensed",sans-serif`;c.fillText(o.lab?o.lab(v):String(Math.round(v)),cx+Math.cos(a)*R*0.63,cy+Math.sin(a)*R*0.63)}}
 c.fillStyle='#93a0b9';c.font=`500 ${Math.round(R*(big?0.11:0.15))}px Barlow,sans-serif`;c.fillText(o.title,cx,cy-R*0.3);
 if(dig!=null){c.fillStyle='#eef3fb';c.font=`700 ${Math.round(R*(big?0.24:0.3))}px "Barlow Condensed",sans-serif`;c.fillText(dig,cx,cy+R*(big?0.4:0.45));
  if(o.unit&&big){c.fillStyle='#93a0b9';c.font=`500 ${Math.round(R*0.1)}px Barlow,sans-serif`;c.fillText(o.unit,cx,cy+R*0.56)}}
 extra&&extra(c,cx,cy,R);
 if(fin(val)){const a=ang(val);c.save();c.shadowColor='rgba(255,90,46,.8)';c.shadowBlur=R*0.07;c.strokeStyle='#ff5a2e';c.lineCap='round';c.lineWidth=Math.max(2.5,R*0.04);
  c.beginPath();c.moveTo(cx-Math.cos(a)*R*0.14,cy-Math.sin(a)*R*0.14);c.lineTo(cx+Math.cos(a)*R*0.86,cy+Math.sin(a)*R*0.86);c.stroke();c.restore()}
 c.fillStyle='#1b2640';c.beginPath();c.arc(cx,cy,R*0.09,0,7);c.fill();c.strokeStyle='#3d5080';c.lineWidth=2;c.stroke();
}
const DIALS=[
 {id:'cSpd',k:'spd',min:0,max:220,major:20,minor:10,title:'km/h',big:1,unit:''},
 {id:'cRpm',k:'rpm',min:0,max:8,major:1,minor:0.25,sc:0.001,title:'rpm × 1000',big:1,zones:[[6.5,8,'#ff5252'],[6,6.5,'#ffae21']],unit:'rpm'},
 {id:'cTps',k:'tps',min:0,max:100,major:25,minor:12.5,title:'Mariposa %'},
 {id:'cMap',k:'map',min:0.2,max:1.0,major:0.2,minor:0.1,sc:0.001,title:'MAP bar',lab:v=>v.toFixed(1),dd:2},
 {id:'cAgua',k:'agua',min:40,max:120,major:20,minor:10,title:'Agua °C',zones:[[105,120,'#ff5252']]},
 {id:'cAire',k:'aire',min:-20,max:80,major:20,minor:10,title:'Aire °C'},
 {id:'cBatt',k:'batt',min:8,max:16,major:2,minor:1,title:'Batería V',zones:[[8,11.5,'#ff5252'],[15.2,16,'#ff5252']],dd:1},
 {id:'cAdv',k:'adv',min:0,max:50,major:10,minor:5,title:'Avance °'},
];
const disp={};
function damp(k,v){if(!fin(v)){disp[k]=v;return v}const o=disp[k];disp[k]=!fin(o)?v:o+(v-o)*0.25;return disp[k]}
const LIGHTS=[
 {n:'Motor',ic:'<path d="M4 10h3l2-3h6v3h3v6h-3v2H8l-2-3H4z"/>',st:f=>((f.out|0)&0x80)||confFaults(f).length?'bad':''},
 {n:'Temperatura',ic:'<path d="M12 4v10"/><circle cx="12" cy="17" r="3"/><path d="M15 7h3M15 11h3"/>',st:f=>f.agua>cfg.a_agua?'bad':''},
 {n:'Carga',ic:'<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M7 7V5M17 7V5M6.5 13h3.5M14 13h4M16 11v4"/>',st:f=>f.rpm>700&&f.batt<cfg.a_batt?'bad':''},
 {n:'Regulación λ',ic:'<path d="M7 20l5-10M8.5 4l8.5 16"/>',st:f=>((f.out|0)&8)?'ok':''},
 {n:'Picado',ic:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',st:f=>f.kret>=1||f.knock>cfg.a_knock?'warn':''},
 {n:'Corte de inyección',ic:'<path d="M12 3c3 4 5 7 5 10a5 5 0 01-10 0c0-3 2-6 5-10z"/><path d="M4 20L20 4"/>',st:f=>f.inj===0&&f.rpm>1200?'info':''},
 {n:'A fondo',ic:'<path d="M5 19h14M7 15l5-10 5 10"/>',st:f=>((f.in|0)&0x20)?'info':''},
];
function rTablero(){
 const f=cur||{};
 for(const o of DIALS){const cv=$('#'+o.id);const raw=f[o.k],v=fin(raw)?raw*(o.sc||1):NaN,dv=damp(o.k,v);
  let dig=fin(raw)?(o.k==='map'?fmt(raw):fmt(raw*(o.k==='rpm'?1:1),o.dd||0)):'—';
  let ex=null;
  if(o.k==='spd')ex=(c,cx,cy,R)=>{const g=f.gear,t=gearTxt(g);c.fillStyle='#0d1730';c.strokeStyle='#e3b64c';c.lineWidth=2;const bw=R*0.36,bh=R*0.24,x=cx-bw/2,y=cy+R*0.6;c.beginPath();c.roundRect?c.roundRect(x,y,bw,bh,6):c.rect(x,y,bw,bh);c.fill();c.stroke();c.fillStyle='#e3b64c';c.font=`700 ${Math.round(R*0.2)}px "Barlow Condensed",sans-serif`;c.fillText(t,cx,y+bh/2+1)};
  if(o.k==='rpm')ex=(c,cx,cy,R)=>{const l=f.lambda;const x0=cx-R*0.34,x1=cx+R*0.34,y=cy+R*0.7;const gr=c.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'#ffae21');gr.addColorStop(0.5,'#31d483');gr.addColorStop(1,'#ff5252');c.fillStyle=gr;c.fillRect(x0,y,x1-x0,R*0.05);c.fillStyle='#93a0b9';c.font=`500 ${Math.round(R*0.085)}px Barlow,sans-serif`;c.fillText('pobre',x0+R*0.08,y+R*0.14);c.fillText('rica',x1-R*0.06,y+R*0.14);if(fin(l)){const x=x0+(x1-x0)*clamp(l/1000,0,1);c.fillStyle='#eef3fb';c.fillRect(x-2,y-R*0.04,4,R*0.13)}};
  dial(cv,o,dv,dig,ex)}
 setHTML($('#lights'),LIGHTS.map(L=>{const s=cur?L.st(f):'';return`<span class="lt ${s}">${svgI(L.ic)}${L.n}</span>`}).join(''));
 const cons=f.spd>5?[fmt(f.l100,1),'l/100 km']:[fmt(f.lh,1),'l/h'];
 const avg=f.km>0.3?fmt(f.fuel/f.km*100,1):'—';
 const T=[['Consumo ahora',cons[0],cons[1]],['Promedio del recorrido',avg,'l/100 km'],['Distancia',fmt(f.km,1),'km'],['Motor en marcha',fin(f.eng)?hms(f.eng):'—',''],['Sonda lambda',fmt(f.lambda),'mV '+(fin(f.lambda)?(f.lambda>450?'rica':'pobre'):'')],['Inyección',fmt(f.inj,2),'ms']];
 setHTML($('#tiles'),T.map(([l,v,u])=>`<div class="tile"><div class="l">${l}</div><div class="v">${v}<small>${u}</small></div></div>`).join(''));
}

// ---------------- sensores ----------------
const pct=(s,v)=>clamp((v-s.min)/(s.max-s.min)*100,0,100);
let sRefs={},mm={};
function buildSens(){
 $('#sensGrid').innerHTML=GROUPS.map(([g,es,en])=>`<div class="pan sg"><h3>${cfg.lang==='en'?en:es}</h3>${SENS.filter(s=>s.g===g).map(s=>`<div class="sr" data-k="${s.k}" role="button" tabindex="0"><span class="tag">${s.n?'#'+s.n:'·'}</span><span class="nm">${esc(sName(s.k))}</span><span class="vv"><span class="vt">—</span><small>${esc(s.u)}</small></span>${s.max!=null?`<div class="bar">${s.ok?`<i class="okz" style="left:${pct(s,s.ok[0])}%;width:${pct(s,s.ok[1])-pct(s,s.ok[0])}%"></i>`:''}<i class="mk" style="left:0"></i></div><div class="mm"><span class="mn"></span><span class="mx"></span></div>`:''}</div>`).join('')}</div>`).join('');
 sRefs={};$$('#sensGrid .sr').forEach(r=>sRefs[r.dataset.k]={r,v:r.querySelector('.vt'),mk:r.querySelector('.mk'),mn:r.querySelector('.mn'),mx:r.querySelector('.mx')});
}
$('#sensGrid').addEventListener('click',e=>{const r=e.target.closest('.sr');if(r)sensSheet(r.dataset.k)});
$('#sensGrid').addEventListener('keydown',e=>{if(e.key==='Enter'){const r=e.target.closest('.sr');if(r)sensSheet(r.dataset.k)}});
let mmAt=0;
function calcMM(){const st=S();mm={};if(!st||!st.n)return;const n=mode==='replay'?st.idx(RP.pt)+1:st.n;for(const s of SENS){const a=st.c[s.k];let lo=Infinity,hi=-Infinity;for(let i=0;i<n;i++){const v=a[i];if(v<lo)lo=v;if(v>hi)hi=v}if(fin(lo))mm[s.k]=[lo,hi]}}
function rSensores(){
 const f=cur||{};if(Date.now()-mmAt>1500){calcMM();mmAt=Date.now()}
 for(const k in mm){const v=f[k];if(fin(v)){if(v<mm[k][0])mm[k][0]=v;if(v>mm[k][1])mm[k][1]=v}}
 for(const s of SENS){const R=sRefs[s.k];if(!R)continue;const v=f[s.k];R.v.textContent=valTxt(s.k,v);
  const bad=s.ok&&fin(v)&&(v<s.ok[0]||v>s.ok[1])&&!(s.k==='batt'&&f.rpm<400);R.r.classList.toggle('bad',!!bad);
  if(R.mk&&fin(v))R.mk.style.left=pct(s,v)+'%';
  if(R.mn&&mm[s.k]){R.mn.textContent='mín '+valTxt(s.k,mm[s.k][0]);R.mx.textContent='máx '+valTxt(s.k,mm[s.k][1])}}
}
function sensSheet(k){
 const s=SD[k];
 sheet(`<div class="row"><span class="tag" style="padding:2px 8px">${s.n?'#'+s.n:'calculado'}</span><span class="sp"></span><button class="sm" data-close>Cerrar</button></div><h3 style="font-size:30px;margin:8px 0 2px">${esc(sName(k))}</h3><div class="big" id="shV">—</div><p>${esc(s.h)}</p>${s.ok?`<p class="mut small">Rango normal: ${valTxt(k,s.ok[0])} a ${valTxt(k,s.ok[1])} ${esc(s.u)}</p>`:''}<p class="mut small" style="margin-bottom:4px">Últimos 2 minutos</p><canvas class="cvs" id="shC"></canvas><div class="row" style="margin-top:12px"><button class="pri" id="shG">Ver en gráficos</button></div>`,b=>{
  b.querySelector('#shG').onclick=()=>{if(!cfg.gkeys.includes(k)){cfg.gkeys.push(k);if(cfg.gkeys.length>6)cfg.gkeys.shift();saveCfg()}closeSheet();location.hash='graficos'}});
 SHT=()=>{const st=S(),f=cur||{};const el=$('#shV');if(!el)return;el.innerHTML=`${valTxt(k,f[k])}<small>${esc(s.u)}</small>`;if(st&&st.n){const t1=mode==='replay'?RP.pt:st.t1;spark($('#shC'),st,[k],t1-120000,t1)}};SHT();
}
function spark(cv,st,keys,t0,t1,lim){
 const{c,w,h}=fit(cv);c.clearRect(0,0,w,h);if(!st||st.n<2)return;
 const i0=Math.max(0,st.idx(t0)),i1=st.idx(t1),span=Math.max(1,t1-t0);
 keys.forEach((k,j)=>{const a=st.c[k];let lo=Infinity,hi=-Infinity;for(let i=i0;i<=i1;i++){const v=a[i];if(v<lo)lo=v;if(v>hi)hi=v}
  if(lim&&lim[j]){lo=lim[j][0];hi=lim[j][1]}if(!fin(lo))return;if(hi-lo<1e-6){lo-=1;hi+=1}
  c.strokeStyle=COL[k]||'#fff';c.lineWidth=1.8;c.beginPath();const step=Math.max(1,Math.floor((i1-i0)/(w*1.5)));let first=true;
  for(let i=i0;i<=i1;i+=step){const v=a[i];if(!fin(v))continue;const x=(st.t[i]-t0)/span*w,y=h-4-(clamp(v,lo,hi)-lo)/(hi-lo)*(h-8);if(first){c.moveTo(x,y);first=false}else c.lineTo(x,y)}c.stroke();
  if(!lim){c.fillStyle='#5f6d88';c.font='12px Barlow,sans-serif';c.textAlign='right';c.fillText(valTxt(k,hi),w-4,12);c.fillText(valTxt(k,lo),w-4,h-4)}});
}

// ---------------- fallas ----------------
function rFallas(){
 const f=cur||{},st=S();
 const conf=cur?confFaults(f):[],unc=cur?uncFaults(f):[],lamp=((f.out|0)&0x80);
 setHTML($('#fSum'),!cur?'<div class="banner info"><b>Esperando datos de la ECU</b>Dá contacto con el equipo enchufado.</div>':conf.length?`<div class="banner bad"><b>${conf.length===1?'1 falla presente':conf.length+' fallas presentes'}</b>${lamp?'El testigo de falla del tablero está encendido.':'La ECU la detecta aunque el testigo no esté encendido.'}</div>`:`<div class="banner ok"><b>Sin fallas confirmadas</b>La ECU no reporta problemas en los sensores que vigila.${lamp?' Ojo: la salida del testigo está activa.':''}</div>`);
 setHTML($('#fAct'),conf.length?conf.map(x=>`<div class="fc bad">${svgI(ICON.fallas).replace('<svg','<svg class="ic"')}<b>${esc(fName(x))}</b><p>${esc(x.h)}</p></div>`).join(''):'<p class="mut">Ninguna.</p>');
 const H=new Map();if(st)for(const e of st.ev){if(e.k!=='fault')continue;const z=FAULTS.find(q=>q.id===e.id);if(!z)continue;const o=H.get(e.id)||{z,n:0,first:e.t,last:e.t};if(!e.gone)o.n++;o.last=e.t;H.set(e.id,o)}
 const t0=st&&st.n?st.t0:0;
 setHTML($('#fHist'),H.size?[...H.values()].map(o=>`<div class="fc"><span class="led ${conf.find(x=>x.id===o.z.id)?'bad':'warn'}" style="margin-top:5px"></span><b>${esc(fName(o.z))}</b><p class="small mut">Apareció ${o.n} ${o.n===1?'vez':'veces'} · primera a los ${hms((o.first-t0)/1000)} · última a los ${hms((o.last-t0)/1000)}${mode==='replay'?` · <a href="#" data-goto="${o.first}">ir al momento</a>`:''}</p></div>`).join(''):'<p class="mut">Ninguna falla en este recorrido.</p>');
 setHTML($('#fIO'),IO.map(x=>{const on=((f[x.g]|0)&x.m);return`<div class="iol"><span class="led ${on?(x.bad?'bad':'on'):''}"></span>${esc(cfg.lang==='en'?x.en:x.es)}</div>`}).join('')+`<div class="iol"><span class="led ${f.inj===0&&f.rpm>1200?'on':''}"></span>Corte de inyección en desaceleración</div>`);
 if($('#fCatD').open)setHTML($('#fCat'),FAULTS.map(x=>{const on=((f[x.g]|0)&x.m);return`<div class="iol"><span class="led ${on?(x.u?'warn':'bad'):''}"></span><span>${esc(fName(x))}${x.u?' <span class="mut small">(sin confirmar)</span>':''}</span></div>`}).join(''));
 setHTML($('#fUnc'),`<p class="small">Estos bits no están confirmados en la Williams. En tus logs reales el grupo 2 aparece fijo en 85 desde el arranque, así que probablemente no sean fallas: se muestran aparte para no asustar.</p>${unc.length?unc.map(x=>`<div class="iol" style="margin-bottom:6px"><span class="led warn"></span>${esc(fName(x))} · byte ${x.g} = ${hx(f[x.g])}</div>`).join(''):'<p class="mut small">Ninguno activo ahora.</p>'}<p class="small">Byte de fallas intermitentes: <b class="num">${cur?hx(f.fug):'—'}</b> (decodificación pendiente).</p>`);
}
$('#fHist').addEventListener('click',e=>{const a=e.target.closest('[data-goto]');if(a){e.preventDefault();RP.pt=+a.dataset.goto;RP.play=false}});

// ---------------- gráficos ----------------
const PRE=[['Mezcla',['rpm','tps','lambda','inj']],['Encendido',['rpm','adv','knock','map']],['Temperaturas',['agua','aire','idle','batt']],['Ralentí',['rpm','idle','tps','batt']],['Cuentavueltas',['rpm','tach','spd']],['Consumo',['spd','gear','l100','duty']]];
const GCH=SENS.filter(s=>!s.hex).map(s=>s.k);
const G={follow:true,end:0,cur:null,drag:null};
function gUI(){
 $('#gPre').innerHTML=PRE.map(([n])=>`<button class="chip" data-p="${esc(n)}">${esc(n)}</button>`).join('');
 setHTML($('#gCh'),GCH.map(k=>`<button class="chip ${cfg.gkeys.includes(k)?'on':''}" data-k="${k}"><i style="background:${COL[k]||'#fff'}"></i>${esc(sName(k))}</button>`).join(''));
 $$('#gWin button').forEach(b=>b.classList.toggle('on',String(cfg.gwin)===b.dataset.w));
 $('#gFollow').textContent=G.follow?'Pausar':'Seguir en vivo';
}
$('#gPre').onclick=e=>{const b=e.target.closest('button');if(!b)return;cfg.gkeys=PRE.find(p=>p[0]===b.dataset.p)[1].slice();saveCfg();gUI();drawGraph()};
$('#gCh').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,i=cfg.gkeys.indexOf(k);if(i>=0){if(cfg.gkeys.length>1)cfg.gkeys.splice(i,1)}else{cfg.gkeys.push(k);if(cfg.gkeys.length>6)cfg.gkeys.shift()}saveCfg();gUI();drawGraph()};
$('#gWin').onclick=e=>{const b=e.target.closest('button');if(!b)return;cfg.gwin=b.dataset.w==='all'?'all':+b.dataset.w;saveCfg();gUI();drawGraph()};
function gZoom(fz){const st=S();let w=cfg.gwin==='all'?(st&&st.n?(st.t1-st.t0)/1000:120):cfg.gwin;cfg.gwin=clamp(Math.round(w*fz),5,36000);saveCfg();gUI();drawGraph()}
$('#gZi').onclick=()=>gZoom(0.6);$('#gZo').onclick=()=>gZoom(1.6);
$('#gFollow').onclick=()=>{const st=S();if(G.follow){G.follow=false;G.end=mode==='replay'?RP.pt:(st?st.t1:0)}else G.follow=true;gUI();drawGraph()};
function gRange(st){if(cfg.gwin==='all')return[st.t0,Math.max(st.t1,st.t0+1000)];const span=cfg.gwin*1000,t1=G.follow?(mode==='replay'?RP.pt:st.t1):G.end;return[t1-span,t1]}
function niceStep(s){return[1,2,5,10,15,30,60,120,300,600,900,1800,3600,7200].find(x=>x>=s)||14400}
function drawGraph(){
 const cv=$('#gcv'),{c,w,h}=fit(cv);c.clearRect(0,0,w,h);const st=S();c.font='14px Barlow,sans-serif';
 if(!st||st.n<2){c.fillStyle='#93a0b9';c.fillText('Esperando datos…',16,28);return}
 const[t0,t1]=gRange(st),span=Math.max(1000,t1-t0),keys=cfg.gkeys,L=Math.max(1,keys.length),AX=24,lh=(h-AX)/L,X=t=>(t-t0)/span*w;
 const i0=Math.max(0,st.idx(t0)),i1=Math.max(0,st.idx(t1));
 const tk=niceStep(span/1000/6);c.lineWidth=1;c.textAlign='center';
 for(let s=Math.max(0,Math.ceil((t0-st.t0)/1000/tk)*tk);st.t0+s*1000<=t1;s+=tk){const x=X(st.t0+s*1000);c.strokeStyle='#131e35';c.beginPath();c.moveTo(x,0);c.lineTo(x,h-AX);c.stroke();c.fillStyle='#6f7d99';c.font='12px Barlow,sans-serif';c.fillText(hms(s),x,h-8)}
 for(const e of st.ev){if(e.t<t0||e.t>t1)continue;const x=X(e.t);c.strokeStyle=e.k==='mark'?'#e3b64c':e.l==='bad'?'#ff5252':'#ffae21';c.setLineDash([4,4]);c.beginPath();c.moveTo(x,0);c.lineTo(x,h-AX);c.stroke();c.setLineDash([])}
 const ci=G.cur!=null?st.idx(G.cur):(mode==='replay'?st.idx(RP.pt):i1);
 keys.forEach((k,j)=>{
  const s=SD[k]||{min:0,max:1,d:0,u:''},y0=j*lh,top=y0+24,bot=y0+lh-6,a=st.c[k];
  if(j){c.strokeStyle='#1e2d48';c.beginPath();c.moveTo(0,y0);c.lineTo(w,y0);c.stroke()}
  let mn=Infinity,mx=-Infinity;for(let i=i0;i<=i1;i++){const v=a[i];if(v<mn)mn=v;if(v>mx)mx=v}
  let lo=0,hi=1;if(fin(mn)){const pad=(mx-mn)*0.12||Math.max(1,Math.abs(mx)*0.05);lo=mn-pad;hi=mx+pad;if(s.min!=null)lo=Math.max(lo,s.min);if(s.max!=null)hi=Math.min(hi,s.max);if(hi-lo<1e-6){lo-=1;hi+=1}}
  const Y=v=>bot-(clamp(v,lo,hi)-lo)/(hi-lo)*(bot-top);
  c.strokeStyle=COL[k]||'#fff';c.lineWidth=1.8;c.beginPath();
  const n=i1-i0+1,step=n>w*2?Math.ceil(n/(w*2)):1;let first=true;
  for(let i=i0;i<=i1;i+=step){
   if(step>1){let bmn=Infinity,bmx=-Infinity;for(let q=i;q<Math.min(i+step,i1+1);q++){const u=a[q];if(u<bmn)bmn=u;if(u>bmx)bmx=u}if(!fin(bmn)){first=true;continue}const x=X(st.t[i]);if(first){c.moveTo(x,Y(bmn));first=false}else c.lineTo(x,Y(bmn));c.lineTo(x,Y(bmx));continue}
   const v=a[i];if(!fin(v)){first=true;continue}const x=X(st.t[i]),y=Y(v);if(first){c.moveTo(x,y);first=false}else c.lineTo(x,y)}
  c.stroke();
  c.textAlign='left';c.fillStyle=COL[k]||'#fff';c.font='600 15px Barlow,sans-serif';c.fillText(`${sName(k)}   ${valTxt(k,a[ci])} ${s.u||''}`,8,y0+17);
  c.textAlign='right';c.fillStyle='#5f6d88';c.font='12px Barlow,sans-serif';c.fillText(valTxt(k,hi),w-6,top+4);c.fillText(valTxt(k,lo),w-6,bot-2);
  if(G.cur!=null&&fin(a[ci])){c.fillStyle=COL[k]||'#fff';c.beginPath();c.arc(X(st.t[ci]),Y(a[ci]),4,0,7);c.fill()}
 });
 if(G.cur!=null){const x=X(st.t[ci]);c.strokeStyle='#eef3fb99';c.lineWidth=1;c.beginPath();c.moveTo(x,0);c.lineTo(x,h-AX);c.stroke();c.fillStyle='#eef3fb';c.textAlign='center';c.font='600 12px Barlow,sans-serif';c.fillText(hms((st.t[ci]-st.t0)/1000),clamp(x,24,w-24),h-8)}
 if(mode==='replay'){const x=X(RP.pt);c.strokeStyle='#e3b64c';c.lineWidth=2;c.beginPath();c.moveTo(x,0);c.lineTo(x,h-AX);c.stroke()}
}
(()=>{const cv=$('#gcv');
 cv.addEventListener('pointermove',e=>{const st=S();if(!st||st.n<2)return;const r=cv.getBoundingClientRect(),[t0,t1]=gRange(st);
  if(G.drag){const dx=e.clientX-G.drag.x;G.end=G.drag.end-dx/r.width*(t1-t0);G.end=clamp(G.end,st.t0+1000,st.t1);G.cur=null}else G.cur=t0+(e.clientX-r.left)/r.width*(t1-t0);drawGraph()});
 cv.addEventListener('pointerdown',e=>{const st=S();if(!st||cfg.gwin==='all'||e.pointerType==='touch')return;if(G.follow){G.follow=false;G.end=mode==='replay'?RP.pt:st.t1;gUI()}G.drag={x:e.clientX,end:G.end};cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointerup',()=>{G.drag=null});
 cv.addEventListener('pointerleave',()=>{G.cur=null;G.drag=null;drawGraph()});
 cv.addEventListener('wheel',e=>{e.preventDefault();gZoom(e.deltaY>0?1.25:0.8)},{passive:false});
})();

// ---------------- mapas 3D ----------------
const NR=16,NM=17,MR={inj:[0,12,'ms',2],adv:[0,45,'°',0],lambda:[0,1000,'mV',0]};
let ROT={y:-0.65,p:0.62},mCache={key:'',g:null,n:null,at:0};
function mapGrid(){
 const warm=$('#mWarm').checked,key=cfg.mkey,list=cfg.msrc==='one'?[S()].filter(Boolean):allStores(),sig=key+warm+cfg.msrc+list.reduce((a,x)=>a+x.n,0)+mode;
 if(mCache.key===sig||(mCache.g&&Date.now()-mCache.at<1500&&mCache.key.startsWith(key+warm+cfg.msrc)&&mode!=='replay'))return mCache;
 const s=new Float64Array(NR*NM),n=new Uint32Array(NR*NM),g=new Float32Array(NR*NM);
 for(const st of list){const R=st.c.rpm,M=st.c.map,V=st.c[key],A=st.c.agua,I=st.c.inj;
  for(let i=0;i<st.n;i++){const r=R[i],m=M[i],v=V[i];if(!(r>=600&&r<7000&&m>=200&&m<1050)||!fin(v))continue;if(warm&&A[i]<70)continue;if(key!=='lambda'&&I[i]<=0)continue;const k=Math.floor((r-600)/400)*NM+Math.floor((m-200)/50);s[k]+=v;n[k]++}}
 for(let k=0;k<g.length;k++)g[k]=n[k]>=2?s[k]/n[k]:NaN;
 mCache={key:sig,g,n,at:Date.now()};return mCache;
}
const RAMP=[[0,[28,59,143]],[0.35,[58,108,244]],[0.6,[79,214,224]],[0.8,[227,182,76]],[1,[255,82,82]]];
function ramp(t,a){t=clamp(t,0,1);for(let i=1;i<RAMP.length;i++)if(t<=RAMP[i][0]){const[p0,c0]=RAMP[i-1],[p1,c1]=RAMP[i],u=(t-p0)/(p1-p0);return`rgba(${c0.map((v,j)=>Math.round(v+(c1[j]-v)*u)).join(',')},${a==null?1:a})`}return'rgb(255,82,82)'}
function mUI(){$$('#mSrc button').forEach(b=>b.classList.toggle('on',b.dataset.s===cfg.msrc));$$('#mKey button').forEach(b=>b.classList.toggle('on',b.dataset.k===cfg.mkey));$$('#mMode button').forEach(b=>b.classList.toggle('on',b.dataset.m===cfg.mmode));$('#mcv').style.display=cfg.mmode==='3d'?'block':'none';$('#mTab').style.display=cfg.mmode==='tab'?'block':'none'}
$('#mKey').onclick=e=>{const b=e.target.closest('button');if(!b)return;cfg.mkey=b.dataset.k;saveCfg();mCache.key='';mUI();rMapas()};
$('#mMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;cfg.mmode=b.dataset.m;saveCfg();mUI();rMapas()};
$('#mSrc').onclick=e=>{const b=e.target.closest('button');if(!b)return;cfg.msrc=b.dataset.s;saveCfg();mCache.key='';mUI();rMapas()};
$('#mWarm').onchange=()=>{mCache.key='';rMapas()};
function drawMap(){
 const cv=$('#mcv'),{c,w,h}=fit(cv);c.clearRect(0,0,w,h);const{g}=mapGrid(),[vlo,vhi,u,dd]=MR[cfg.mkey];
 const sc=Math.min(w*0.66,h*0.82),ox=w/2,oy=h*0.66,cy=Math.cos(ROT.y),sy=Math.sin(ROT.y),cp=Math.cos(ROT.p),sp=Math.sin(ROT.p);
 const P=(x,y,z)=>{const X=x*cy-y*sy,Y=x*sy+y*cy,Z=z*0.5;return[ox+X*sc,oy-(Y*sp+Z*cp)*sc,Y*cp-Z*sp]};
 const gx=i=>i/(NR-1)-0.5,gy=j=>j/(NM-1)-0.5,gz=v=>clamp((v-vlo)/(vhi-vlo),0,1);
 c.lineWidth=1;c.strokeStyle='#22355e';
 for(let i=0;i<NR;i+=3){const a=P(gx(i),-0.5,0),b=P(gx(i),0.5,0);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
 for(let j=0;j<NM;j+=4){const a=P(-0.5,gy(j),0),b=P(0.5,gy(j),0);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
 const zx=-0.5,zy=0.5;for(let q=0;q<=4;q++){const z=q/4,a=P(zx,zy,z);c.strokeStyle='#22355e';const b=P(0.5,zy,z);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();c.fillStyle='#93a0b9';c.font='12px Barlow,sans-serif';c.textAlign='right';c.fillText(fmt(vlo+(vhi-vlo)*z,dd)+' '+u,a[0]-6,a[1]+4)}
 const Q=[];
 for(let i=0;i<NR-1;i++)for(let j=0;j<NM-1;j++){const v=[g[i*NM+j],g[(i+1)*NM+j],g[(i+1)*NM+j+1],g[i*NM+j+1]];if(!v.every(fin))continue;
  const p=[P(gx(i),gy(j),gz(v[0])),P(gx(i+1),gy(j),gz(v[1])),P(gx(i+1),gy(j+1),gz(v[2])),P(gx(i),gy(j+1),gz(v[3]))];const avg=(v[0]+v[1]+v[2]+v[3])/4;
  const sl=clamp(0.55+((v[0]+v[3])-(v[1]+v[2]))/(vhi-vlo)*1.2,0.35,1);Q.push({p,d:(p[0][2]+p[1][2]+p[2][2]+p[3][2])/4,col:ramp(gz(avg),0.55+sl*0.45)})}
 Q.sort((a,b)=>b.d-a.d);
 for(const q of Q){c.fillStyle=q.col;c.strokeStyle='rgba(4,8,16,.55)';c.beginPath();c.moveTo(q.p[0][0],q.p[0][1]);for(let k=1;k<4;k++)c.lineTo(q.p[k][0],q.p[k][1]);c.closePath();c.fill();c.stroke()}
 c.fillStyle='#eef3fb';c.font='600 13px Barlow,sans-serif';c.textAlign='center';
 for(let i=0;i<NR;i+=3){const a=P(gx(i),-0.56,0);c.fillText(String(800+i*400),a[0],a[1]+12)}
 const ar=P(0,-0.68,0);c.fillStyle='#e3b64c';c.fillText('rpm',ar[0],ar[1]+16);
 for(let j=0;j<NM;j+=4){const a=P(0.56,gy(j),0);c.fillStyle='#eef3fb';c.textAlign='left';c.fillText(String(225+j*50),a[0]+4,a[1]+4)}
 const am=P(0.68,0,0);c.fillStyle='#e3b64c';c.textAlign='left';c.fillText('MAP mbar',am[0]+6,am[1]+4);
 const st=S(),f=cur;
 if(st&&f&&f.rpm>=600&&f.map>=200){const n1=mode==='replay'?st.idx(RP.pt):st.n-1,K=cfg.mkey;c.strokeStyle='rgba(227,182,76,.55)';c.lineWidth=2;c.beginPath();let first=true;
  for(let i=Math.max(0,n1-60);i<=n1;i++){const r=st.c.rpm[i],m=st.c.map[i],v=st.c[K][i];if(!(r>=600&&m>=200&&fin(v))){first=true;continue}const p=P(((r-800)/400)/(NR-1)-0.5,((m-225)/50)/(NM-1)-0.5,gz(v));if(first){c.moveTo(p[0],p[1]);first=false}else c.lineTo(p[0],p[1])}c.stroke();
  const x=((f.rpm-800)/400)/(NR-1)-0.5,y=((f.map-225)/50)/(NM-1)-0.5,p=P(clamp(x,-0.5,0.5),clamp(y,-0.5,0.5),gz(f[K])),b=P(clamp(x,-0.5,0.5),clamp(y,-0.5,0.5),0);
  c.strokeStyle='#e3b64c';c.setLineDash([3,3]);c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(p[0],p[1]);c.stroke();c.setLineDash([]);
  c.save();c.shadowColor='#e3b64c';c.shadowBlur=14;c.fillStyle='#ffd77a';c.beginPath();c.arc(p[0],p[1],6,0,7);c.fill();c.restore();
  c.fillStyle='#eef3fb';c.font='700 14px Barlow,sans-serif';c.textAlign='left';c.fillText(`${valTxt(K,f[K])} ${u}`,p[0]+10,p[1]-8)}
 if(!Q.length){c.fillStyle='#93a0b9';c.font='16px Barlow,sans-serif';c.textAlign='center';c.fillText('Todavía no hay datos suficientes: andá un rato para llenar el mapa.',w/2,30)}
}
function tabMap(){
 const{g,n}=mapGrid(),[vlo,vhi,u,dd]=MR[cfg.mkey],f=cur||{};const ri=Math.floor((f.rpm-600)/400),mi=Math.floor((f.map-200)/50);
 let h=`<table class="mt"><tr><th>MAP \\ rpm</th>${Array.from({length:NR},(_,i)=>`<th>${800+i*400}</th>`).join('')}</tr>`;
 for(let j=NM-1;j>=0;j--){h+=`<tr><th>${225+j*50}</th>`;for(let i=0;i<NR;i++){const v=g[i*NM+j];h+=`<td class="${i===ri&&j===mi?'cur':''}" style="background:${fin(v)?ramp((v-vlo)/(vhi-vlo),0.75):'transparent'}">${fin(v)?fmt(v,dd):''}</td>`}h+='</tr>'}
 setHTML($('#mTab'),h+'</table>');
}
function rMapas(){
 const{g,n}=mapGrid();let filled=0,samples=0;for(let k=0;k<g.length;k++){if(fin(g[k]))filled++;samples+=n[k]}
 $('#mCov').textContent=`${Math.round(filled/g.length*100)} % del mapa cubierto · ${samples} muestras`;
 $('#mInfo').textContent=cfg.mkey==='inj'?'Inyección en milisegundos por vuelta, sin contar el corte por desaceleración. Arrastrá para girar el mapa.':cfg.mkey==='adv'?'Avance de encendido en grados. Si en una zona aparece más bajo que alrededor, puede ser retardo por picado.':'Tensión promedio de la sonda. En regulación (crucero) tiene que dar cerca de 450 mV; a plena carga, rica (arriba de 750).';
 if(cfg.mmode==='3d')drawMap();else tabMap();
}
(()=>{const cv=$('#mcv');let d=null;
 cv.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY,r:{...ROT}};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
 cv.addEventListener('pointermove',e=>{if(!d)return;ROT.y=d.r.y+(e.clientX-d.x)*0.008;ROT.p=clamp(d.r.p-(e.clientY-d.y)*0.006,0.12,1.45);drawMap()});
 cv.addEventListener('pointerup',()=>{d=null;cv.style.cursor='grab'});
})();
$('#mCopy').onclick=()=>{const{g}=mapGrid(),dd=MR[cfg.mkey][3];const L=['MAP/rpm,'+Array.from({length:NR},(_,i)=>800+i*400).join(',')];for(let j=NM-1;j>=0;j--)L.push((225+j*50)+','+Array.from({length:NR},(_,i)=>fin(g[i*NM+j])?g[i*NM+j].toFixed(dd):'').join(','));navigator.clipboard.writeText(L.join('\n')).then(()=>toast('Tabla copiada')).catch(()=>toast('No se pudo copiar','bad'))};

// ---------------- histogramas ----------------
const HCH={rpm:[0,7000,500],map:[200,1050,50],tps:[0,100,10],inj:[0,14,1],adv:[0,45,5],agua:[20,110,10],spd:[0,180,20],knock:[0,200,20],lambda:[0,1000,100]};
function histOf(st,k,warm,run){const[lo,hi,stp]=HCH[k],nb=Math.ceil((hi-lo)/stp),cnt=new Float64Array(nb);let tot=0;if(!st||st.n<2)return{cnt,tot};
 const a=st.c[k],A=st.c.agua,R=st.c.rpm,T=st.t;for(let i=1;i<st.n;i++){const dt=clamp((T[i]-T[i-1])/1000,0,2),v=a[i];if(!fin(v)||(warm&&A[i]<70)||(run&&R[i]<400))continue;cnt[clamp(Math.floor((v-lo)/stp),0,nb-1)]+=dt;tot+=dt}return{cnt,tot}}
let hAll={sig:'',r:null};
function rHist(){
 setHTML($('#hCh'),Object.keys(HCH).map(k=>`<button class="chip ${cfg.hkey===k?'on':''}" data-k="${k}"><i style="background:${COL[k]}"></i>${esc(sName(k))}</button>`).join(''));
 const k=cfg.hkey,warm=$('#hWarm').checked,run=$('#hRun').checked,[lo,,stp]=HCH[k],s=SD[k];
 const A=histOf(S(),k,warm,run);
 const stores=allStores();
 const sig=k+warm+run+stores.length+'|'+(Date.now()/5000|0);
 if(hAll.sig!==sig){const nb=A.cnt.length,cnt=new Float64Array(nb);let tot=0;for(const st of stores){const r=histOf(st,k,warm,run);r.cnt.forEach((v,i)=>cnt[i]+=v);tot+=r.tot}hAll={sig,r:{cnt,tot}}}
 const B=hAll.r,pa=[...A.cnt].map(v=>A.tot?v/A.tot:0),pb=[...B.cnt].map(v=>B.tot?v/B.tot:0),mx=Math.max(0.0001,...pa,...pb);
 const lbl=mode==='replay'&&RP.trip?tripName(RP.trip):(BASE==='demo'?'Recorrido actual (demo)':'Sesión actual');
 setHTML($('#hOut'),`<div class="row small" style="margin-bottom:10px"><span><i class="hb b2" style="display:inline-block;width:18px;margin:0 6px 0 0"></i>${esc(lbl)}: ${hms(A.tot)}</span><span><i class="hb" style="display:inline-block;width:18px;height:10px;margin:0 6px 0 0"></i>Todas las grabaciones: ${hms(B.tot)}</span></div>`+
  pa.map((p,i)=>`<div class="hr"><span class="num">${fmt(lo+i*stp,s.d)}–${fmt(lo+(i+1)*stp,s.d)}</span><div><div class="hb" style="width:${pb[i]/mx*100}%"></div><div class="hb b2" style="width:${p/mx*100}%"></div></div><span class="r">${Math.round(p*100)} % · ${hms(A.cnt[i])}</span></div>`).join('')+`<p class="note">${esc(sName(k))}${s.u?' en '+esc(s.u):''}. La barra azul muestra cómo usás el auto en general; la dorada, en el recorrido abierto.</p>`);
}
$('#hCh').onclick=e=>{const b=e.target.closest('button');if(b){cfg.hkey=b.dataset.k;saveCfg();rHist()}};
$('#hWarm').onchange=$('#hRun').onchange=()=>{hAll.sig='';rHist()};
