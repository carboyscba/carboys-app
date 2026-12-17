// ---------------- ajustes: ralentí y mariposa ----------------
const SW={on:false,t0:0,data:[],res:null,syn:null};
function swStart(){SW.on=true;SW.t0=Date.now();SW.data=[];SW.res=null;SW.syn=null;
 if(BASE==='demo'||mode==='replay'){const r=mulberry32(99),d=[];for(let i=0;i<=80;i++){const t=i/10;let v=t<1?0:t<6?(t-1)/5*100:t<7?100:Math.max(0,100-(t-7)*300);v+= (r()-0.5)*0.8;if(v>62&&v<65&&t<6)v-=9;v=clamp(v,0,100);d.push({t:SW.t0+i*100,tps:v,in:(v<1.5?8:0)|(v>95?0x20:0)})}SW.syn=d}
 rAjustes()}
function swTick(){const el=Date.now()-SW.t0;if(SW.syn)SW.data=SW.syn.filter(x=>x.t-SW.t0<=el);if(el>=8000){SW.on=false;SW.res=swAnalyze(SW.data)}}
function swAnalyze(d){
 if(d.length<10)return[['bad','No llegaron datos durante el barrido. Revisá la conexión con la ECU.']];
 const v=d.map(x=>x.tps),mn=Math.min(...v),mx=Math.max(...v),im=v.indexOf(mx),closed=d.some(x=>x.in&8),full=d.some(x=>x.in&0x20),r=[];
 r.push([closed?'ok':'bad',closed?'Pie levantado reconocido por la ECU.':'La ECU nunca vio la mariposa cerrada: revisá el tope y el ajuste del potenciómetro.']);
 r.push([mn<=3?'ok':'warn',`Mínimo ${fmt(mn,1)} %`+(mn<=3?'.':': con el pie levantado debería quedar cerca de 0 %.')]);
 r.push([mx>=90&&full?'ok':'bad',mx>=90?(full?`Máximo ${fmt(mx,1)} % y "a fondo" reconocido.`:`Llega a ${fmt(mx,1)} % pero la ECU no reconoció "a fondo".`):`Solo llegó a ${fmt(mx,1)} %: revisá que el pedal abra la mariposa completa (cable del acelerador flojo).`]);
 let peak=-1,gl=null;for(let i=1;i<=im;i++){if(v[i]>peak)peak=v[i];const drop=peak-v[i],jump=v[i]-v[i-1];if(!gl&&drop>3)gl=['una caída',peak,drop];else if(!gl&&jump>20)gl=['un salto',v[i-1],jump]}
 r.push(gl?['bad',`Hay ${gl[0]} de ${fmt(gl[2],0)} % cerca de ${fmt(gl[1],0)} %: la pista del potenciómetro está gastada en esa zona. Es justo lo que hace que la ECU lo marque como falla o pase a modo sustituto.`]:['ok','Recorrido parejo, sin saltos ni caídas.']);
 return r;
}
const chk=(ok,t)=>`<div class="chk"><span class="led ${ok?'on':''}"></span>${t}</div>`;
function bandBar(v,lo,hi,a,b){const p=x=>clamp((x-a)/(b-a)*100,0,100);return`<div class="band"><i class="z" style="left:${p(lo)}%;width:${p(hi)-p(lo)}%"></i>${fin(v)?`<i class="m" style="left:${p(v)}%"></i>`:''}</div><div class="row small mut"><span>${fmt(a)}</span><span class="sp"></span><span>zona correcta ${fmt(lo)} a ${fmt(hi)}</span><span class="sp"></span><span>${fmt(b)}</span></div>`}
function rAjustes(){
 const f=cur||{},hot=f.agua>=80,ac=!((f.in|0)&2),closed=!!((f.in|0)&8),reg=!!((f.out|0)&2),still=f.spd===0&&f.rpm>400;
 const rl=cfg.idle_rpm-cfg.idle_tol,rh=cfg.idle_rpm+cfg.idle_tol,pre=hot&&ac&&closed&&still;
 let vd;
 if(!cur)vd=['info','Esperando datos.'];
 else if(!pre)vd=['info','Esperá a que se cumplan las condiciones de arriba.'];
 else if(f.idle>cfg.idle_hi)vd=['warn',`La válvula está muy abierta (${fmt(f.idle)} %): el motor pide más aire del que entra por el tornillo de bypass. Abrí el tornillo de a 1/4 de vuelta y esperá 20 segundos: la válvula tiene que bajar hacia la zona verde.`];
 else if(f.idle<cfg.idle_lo)vd=['warn',`La válvula está casi cerrada (${fmt(f.idle)} %): entra demasiado aire por el tornillo. Cerralo de a 1/4 de vuelta y esperá 20 segundos.`];
 else if(f.rpm<rl||f.rpm>rh)vd=['warn','La válvula está en zona pero las vueltas no: revisá entradas de aire, el encendido o que la mariposa cierre del todo.'];
 else vd=['ok','Ralentí bien ajustado: vueltas y válvula en zona.'];
 setHTML($('#aIdle'),`<h3>Ralentí y tornillo de bypass</h3>${chk(hot,`Motor caliente (agua ${fmt(f.agua)} °C, mínimo 80)`)}${chk(ac,'Aire acondicionado apagado')}${chk(closed,'Pie levantado (la ECU ve la mariposa cerrada)')}${chk(still,'Auto detenido y motor en marcha')}${chk(reg,'Regulación de ralentí activa')}
  <div class="two" style="margin-top:10px"><div><div class="mut small">Vueltas</div><div class="big">${fmt(f.rpm)}<small>rpm</small></div>${bandBar(f.rpm,rl,rh,500,1500)}</div><div><div class="mut small">#12 Válvula de ralentí</div><div class="big">${fmt(f.idle)}<small>%</small></div>${bandBar(f.idle,cfg.idle_lo,cfg.idle_hi,0,80)}</div></div>
  <canvas class="cvs" id="aIdC" style="margin-top:10px"></canvas><div class="banner ${vd[0]}" style="margin:10px 0 0">${esc(vd[1])}</div><p class="note">Zonas de referencia típicas: confirmalas con el manual de taller de tu motor y cambialas en Configuración.</p>`);
 const st=S();if(st&&st.n){const t1=mode==='replay'?RP.pt:st.t1;spark($('#aIdC'),st,['rpm','idle'],t1-30000,t1,[[500,1500],[0,80]])}
 const raw=fin(f.tps)?Math.round(f.tps*2.55):NaN;
 let sw='';
 if(SW.on){const el=(Date.now()-SW.t0)/1000;sw=`<div class="banner info"><b>Barrido en curso · ${fmt(8-el,0)} s</b>Pisá el acelerador despacio y parejo hasta el fondo en unos 5 segundos y soltá.</div>`}
 else if(SW.res)sw=SW.res.map(([l,t])=>`<div class="chk"><span class="led ${l==='ok'?'on':l==='bad'?'bad':'warn'}"></span>${esc(t)}</div>`).join('')+(SW.syn?'<p class="note">En la demo el barrido es simulado, con una zona gastada a propósito.</p>':'');
 setHTML($('#aTps'),`<h3>Mariposa (TPS)</h3><div class="two"><div><div class="mut small">#17 Apertura</div><div class="big">${fmt(f.tps,1)}<small>%</small></div><div class="mut small num">valor crudo ${fin(raw)?raw:'—'} de 255</div></div><div>${chk((f.in|0)&8,'Mariposa cerrada')}${chk((f.in|0)&0x20,'Mariposa a fondo')}</div></div>
  <p class="small" style="margin:12px 0 8px">Prueba de barrido: detecta pistas gastadas en el potenciómetro, que es lo que hace que la ECU lo dé por fallado. Contacto dado y motor parado.</p>
  <div class="row"><button class="pri" id="swB" ${SW.on?'disabled':''}>${SW.res?'Repetir barrido':'Empezar barrido (8 s)'}</button></div><canvas class="cvs" id="swC" style="margin-top:10px"></canvas><div style="margin-top:8px">${sw}</div>`);
 const b=$('#swB');if(b)b.onclick=swStart;
 const cv=$('#swC');if(cv){const{c,w,h}=fit(cv);c.clearRect(0,0,w,h);c.strokeStyle='#1e2d48';for(let q=0;q<=4;q++){const y=4+(h-8)*q/4;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  if(SW.data.length>1){c.strokeStyle='#31d483';c.lineWidth=2;c.beginPath();SW.data.forEach((p,i)=>{const x=(p.t-SW.t0)/8000*w,y=h-4-p.tps/100*(h-8);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}
  else{c.fillStyle='#5f6d88';c.font='14px Barlow';c.fillText('El recorrido de la mariposa aparece acá',12,h/2)}}
}

// ---------------- pruebas ----------------
const T_BANDS=[[700,2000],[2000,3000],[3000,3500],[3500,4500],[4500,8000]];
function winIdx(st,sec){const t1=mode==='replay'?RP.pt:st.t1;return[Math.max(0,st.idx(t1-sec*1000)),st.idx(t1)]}
function rPruebas(){
 const st=S(),f=cur||{};if(!st||!st.n){['#tTach','#tKnock','#tLam','#tBat'].forEach(id=>setHTML($(id),'<h3>Esperando datos</h3>'));return}
 // cuentavueltas
 const[i0,i1]=winIdx(st,600),R=st.c.rpm,Tc=st.c.tach;let rows='',worst=null,seen=0,run=0;
 for(const[a,b]of T_BANDS){let n=0,e=0,z=0;for(let i=i0;i<=i1;i++){const r=R[i];if(r<a||r>=b)continue;n++;if(Tc[i]>0){e+=Math.abs(Tc[i]-r)/r}else z++}const ok=n-z,err=ok?e/ok*100:NaN;run+=n;seen+=ok;
  if(n&&(z>n*0.5||err>10)&&!worst)worst=[a,b,z>n*0.5?'sin pulsos':fmt(err,0)+' %'];
  rows+=`<tr><td>${a}–${b===8000?'+':b}</td><td class="num">${n?hms(n/st.rate()):'—'}</td><td class="num ${err>10?'bad':err>=0?'ok':''}">${n?(ok?fmt(err,1)+' %':'sin pulsos'):'—'}</td></tr>`}
 const dif=f.rpm>0&&f.tach>0?(f.tach-f.rpm)/f.rpm*100:NaN;
 const tv=!run?['info','Andá con el motor en marcha para comparar.']:!seen?['bad','La sonda no ve pulsos: revisá la conexión al cable rosa (pin 8 del tablero) y la masa.']:worst?['bad',`El cable del cuentavueltas no acompaña entre ${worst[0]} y ${worst[1]} rpm (${worst[2]}): el problema está antes del tablero (módulo o cableado).`]:['ok','La señal del cable coincide con la ECU en todas las bandas. Si la aguja igual no sube, la falla está en el tablero.'];
 setHTML($('#tTach'),`<h3>Cuentavueltas</h3><div class="two"><div><div class="mut small">ECU</div><div class="big">${fmt(f.rpm)}<small>rpm</small></div></div><div><div class="mut small">Cable (sonda)</div><div class="big">${fmt(f.tach)}<small>rpm</small></div></div></div><p class="small">Diferencia ahora: <b class="num ${Math.abs(dif)>10?'bad':'ok'}">${fin(dif)?fmt(dif,1)+' %':'—'}</b></p><table><tr><th>Banda rpm</th><th>Tiempo</th><th>Error medio</th></tr>${rows}</table><div class="banner ${tv[0]}" style="margin:10px 0 0">${tv[1]}</div>`);
 // picado
 let pk=0,pkt=0;const K=st.c.knock,[k0,k1]=winIdx(st,900);for(let i=k0;i<=k1;i++)if(K[i]>pk){pk=K[i];pkt=st.t[i]}
 const kev=st.ev.filter(e=>e.k==='alert'&&/picado/i.test(e.x)).length;
 let sx=0,sy=0,sxx=0,sxy=0,nn=0;for(let i=k0;i<=k1;i+=3){if(R[i]<800)continue;sx+=R[i];sy+=K[i];sxx+=R[i]*R[i];sxy+=R[i]*K[i];nn++}
 const slope=nn>10?(nn*sxy-sx*sy)/(nn*sxx-sx*sx):NaN;
 const kv=nn<10?['info','Hace falta andar a distintas rpm para evaluar el sensor.']:!(pk>0)?['bad','El sensor no da señal: revisá su ficha y el cable blindado.']:slope>0.002?['ok','La señal está presente y sube con las rpm: el sensor responde.']:['warn','La señal no sube con las rpm: el sensor puede estar flojo (torque de montaje) o con el cable dañado.'];
 setHTML($('#tKnock'),`<h3>Sensor de picado</h3><canvas class="cvs" id="kC" style="height:180px"></canvas><div class="row small" style="margin-top:8px"><span>Pico de los últimos 15 min: <b class="num">${fmt(pk)}</b>${pkt?` a los ${hms((pkt-st.t0)/1000)}`:''}</span><span class="sp"></span><span>Avisos de picado: <b>${kev}</b></span></div><div class="banner ${kv[0]}" style="margin:10px 0 0">${kv[1]}</div>`);
 {const{c,w,h}=fit($('#kC'));c.clearRect(0,0,w,h);c.fillStyle='rgba(255,122,184,.45)';for(let i=k0;i<=k1;i+=2){const x=R[i]/7000*w,y=h-4-K[i]/255*(h-8);c.fillRect(x-1,y-1,2.5,2.5)}c.fillStyle='#5f6d88';c.font='12px Barlow';c.fillText('señal',4,12);c.textAlign='right';c.fillText('rpm →',w-4,h-6)}
 // sonda lambda
 const[l0,l1]=winIdx(st,30),Lm=st.c.lambda,O=st.c.out;let lmn=1e9,lmx=-1,ln=0,lr=0;for(let i=l0;i<=l1;i++){if(!(O[i]&8))continue;ln++;const v=Lm[i];if(v<lmn)lmn=v;if(v>lmx)lmx=v;if(v>450)lr++}
 const hz=f.lsw,lv=ln<20?['info','Esperando la regulación lambda: motor caliente, en ralentí o a velocidad constante.']:lmx<700||lmn>200?['bad',`La sonda no recorre todo el rango (${fmt(lmn)} a ${fmt(lmx)} mV): está vieja o contaminada.`]:hz<0.5?['warn',`Conmuta lento (${fmt(hz,1)} por segundo): la sonda está cansada.`]:['ok',`Sonda sana: oscila entre ${fmt(lmn)} y ${fmt(lmx)} mV, ${fmt(hz,1)} veces por segundo.`];
 setHTML($('#tLam'),`<h3>Sonda lambda</h3><canvas class="cvs" id="lC"></canvas><div class="kv" style="margin-top:8px"><div class="tile"><div class="l">Mínimo</div><div class="v">${ln?fmt(lmn):'—'}<small>mV</small></div></div><div class="tile"><div class="l">Máximo</div><div class="v">${ln?fmt(lmx):'—'}<small>mV</small></div></div><div class="tile"><div class="l">Conmutaciones</div><div class="v">${fmt(hz,1)}<small>por s</small></div></div><div class="tile"><div class="l">Tiempo rica</div><div class="v">${ln?Math.round(lr/ln*100):'—'}<small>%</small></div></div></div><div class="banner ${lv[0]}" style="margin:10px 0 0">${lv[1]}</div>`);
 spark($('#lC'),st,['lambda'],st.t[l1]-30000,st.t[l1],[[0,1000]]);
 // batería
 const[b0,b1]=winIdx(st,1200),Bt=st.c.batt;const av=(c)=>{let s=0,n=0;for(let i=b0;i<=b1;i++)if(c(R[i])){s+=Bt[i];n++}return n?s/n:NaN};
 const off=av(r=>r<400),idl=av(r=>r>=600&&r<1300),hi=av(r=>r>=2000);
 const bv=!fin(idl)&&!fin(hi)?['info','Arrancá el motor para medir la carga.']:(fin(hi)&&(hi<13.6||hi>14.9))?['bad',`A más de 2000 rpm da ${fmt(hi,2)} V: ${hi<13.6?'el alternador carga poco (regulador, escobillas o correa)':'sobrecarga: revisá el regulador del alternador'}.`]:(fin(idl)&&idl<13.2)?['warn',`En ralentí baja a ${fmt(idl,2)} V: normal con muchos consumos prendidos; si no, revisá la correa.`]:['ok','Carga correcta.'];
 setHTML($('#tBat'),`<h3>Batería y carga</h3><div class="kv"><div class="tile"><div class="l">Motor parado</div><div class="v">${fmt(off,2)}<small>V</small></div></div><div class="tile"><div class="l">Ralentí</div><div class="v">${fmt(idl,2)}<small>V</small></div></div><div class="tile"><div class="l">Más de 2000 rpm</div><div class="v">${fmt(hi,2)}<small>V</small></div></div></div><p class="note">Normal: 12,4 a 12,7 V parado y 13,8 a 14,6 V andando.</p><div class="banner ${bv[0]}" style="margin:10px 0 0">${bv[1]}</div>`);
}

// ---------------- grabaciones ----------------
let TF={f:'all',q:''};
const CAP=13e6,BPS=60;
function rGrab(){
 const dev=BASE==='live'&&lastJ&&lastJ.total,hz=CFGDEV.hz||5,rate=dev?230*hz:BPS;
 let tot,used,prot,oldest;
 if(dev){tot=lastJ.total;used=tot-lastJ.free;const dt=trips.filter(t=>t.src==='dev');prot=dt.filter(t=>t.prot).reduce((s,t)=>s+(t.size||0),0);oldest=dt.filter(t=>!t.prot&&!t.rec).sort((a,b)=>(a.n||0)-(b.n||0)||(a.file<b.file?-1:1))[0]}
 else{tot=CAP;used=trips.reduce((s,t)=>s+(t.dur||0)*BPS,0)+(BASE==='demo'?(Date.now()-sessionStart)/1000*BPS:0);prot=trips.filter(t=>t.prot).reduce((s,t)=>s+(t.dur||0)*BPS,0);oldest=trips.filter(t=>!t.prot&&t.src==='bb').sort((a,b)=>a.start-b.start)[0]}
 const hLeft=Math.max(0,tot-prot-32768)/rate/3600,hTxt=hLeft>=2?'unas '+fmt(hLeft,0)+' h':'unos '+fmt(hLeft*60,0)+' min';
 setHTML($('#gStore'),`<h3>Caja negra del equipo</h3><div class="meter"><i style="width:${prot/tot*100}%;background:var(--gold)"></i><i style="width:${Math.max(0,used-prot)/tot*100}%;background:var(--blue)"></i></div>
  <div class="row small mut" style="margin-top:6px"><span>${MB(used)} usados de ${MB(tot)}${prot?' · '+MB(prot)+' protegidos':''}</span><span class="sp"></span><span>entran ${hTxt} de grabación</span></div>
  <p class="small">Graba sola cuando la ECU empieza a transmitir y corta un minuto después de sacar el contacto. Guarda ${hz} muestras por segundo con la trama completa${dev?` (unos ${fmt(rate*60/1024,0)} KB por minuto)`:''}. Con la memoria llena borra la grabación más vieja que no esté protegida${oldest?`: ahora sería <b>${esc(tripName(oldest))}</b>`:''}. Las marcas quedan escritas dentro de la grabación.</p>
  <label class="row small"><input type="checkbox" id="gAuto" ${cfg.auto_phone?'checked':''}> Copiar cada recorrido a este celular cuando se conecta</label>`);
 const g=$('#gAuto');if(g)g.onchange=()=>{cfg.auto_phone=g.checked;saveCfg()};
 const L=live,f=L.n?L.get(L.n-1):{};
 setHTML($('#gCur'),`<h3>${BASE==='demo'?'Recorrido actual (demo)':'Sesión actual'}</h3><div class="kv"><div class="tile"><div class="l">Duración</div><div class="v">${L.n?hms((L.t1-L.t0)/1000):'—'}</div></div><div class="tile"><div class="l">Distancia</div><div class="v">${fmt(f.km,1)}<small>km</small></div></div><div class="tile"><div class="l">Eventos</div><div class="v">${L.ev.length}</div></div></div>
  <div class="row" style="margin-top:10px">${BASE==='live'&&lastJ?(lastJ.rec?`<button class="sm bad" id="cRec" data-r="stop">Detener grabación</button>`:`<button class="sm pri" id="cRec" data-r="start" ${lastJ.sync?'':'disabled'}>● Grabar ahora</button>`):''}<button class="sm" id="cExp">Exportar CSV</button><button class="sm" id="cPh">Guardar en el celular</button>${mode==='replay'?'<button class="sm pri" id="cBack">Volver al vivo</button>':''}</div>`);
 const cr=$('#cRec');if(cr)cr.onclick=async()=>{try{const r=await fetch('/rec?'+cr.dataset.r+'=1');const o=await r.json();lastJ.rec=o.on;toast(o.on?'Grabando en el equipo':'Grabación cerrada');await loadDevTrips();rGrab()}catch(x){toast('El equipo no respondió','bad')}};
 $('#cExp').onclick=()=>download('sesion_'+new Date(sessionStart).toISOString().slice(0,16).replace(/[:T]/g,'-')+'.csv',toCsv(live));
 $('#cPh').onclick=()=>toPhone({id:'s'+sessionStart,name:'Sesión del '+dstr(sessionStart),start:sessionStart,st:live});
 const cb=$('#cBack');if(cb)cb.onclick=closeReplay;
 $$('#tFil button').forEach(b=>b.classList.toggle('on',b.dataset.f===TF.f));
 const q=TF.q.toLowerCase();
 const list=trips.filter(t=>(TF.f==='all'||(TF.f==='prot'&&t.prot)||(TF.f==='fault'&&t.nf)||(TF.f==='mark'&&t.nm))&&(!q||(tripName(t)+' '+(t.note||'')).toLowerCase().includes(q))).sort((a,b)=>b.start-a.start);
 const SRC={bb:'en el equipo',dev:'en el equipo',phone:'solo en el celular',file:'archivo abierto'};
 const html=(PREVIEW?'<p class="note" style="margin:0 0 10px">Grabaciones de ejemplo, generadas con el simulador.</p>':'')+(list.length?list.map(t=>{const on=RP.trip===t;const evs=t.st?t.st.ev:[];
  return`<div class="trip" data-id="${esc(t.id)}" style="${on?'border-color:#3a6cf4':''}"><div><h4>${esc(tripName(t))}${t.prot?' <span class="badge gd">protegida</span>':''}</h4><div class="mut small">${t.nodate?(t.rec?'grabando ahora':'sin fecha'):dstr(t.start)} · ${SRC[t.src]||''}${t.phone&&t.src!=='phone'?' · copia en el celular':''}</div></div>
   <div class="row" style="justify-content:flex-end">${t.nf?`<span class="badge bad">${t.nf} falla${t.nf>1?'s':''}</span>`:''}${t.nm?`<span class="badge gd">${t.nm} marca${t.nm>1?'s':''}</span>`:''}${t.na?`<span class="badge">${t.na} aviso${t.na>1?'s':''}</span>`:''}</div>
   <div class="st">${t.dur!=null?`<span>Duración <b>${hms(t.dur)}</b></span><span>Distancia <b>${fmt(t.km,1)} km</b></span><span>Vel. máx <b>${fmt(t.vmax)} km/h</b></span><span>RPM máx <b>${fmt(t.rmax)}</b></span><span>Agua máx <b>${fmt(t.amax)} °C</b></span>${t.km>1?`<span>Consumo <b>${fmt(t.fuel/t.km*100,1)} l/100</b></span>`:''}`:`<span>${t.size?fmt(t.size/1024,0)+' KB':''} · se lee al abrirla</span>`}</div>
   ${t.st?`<canvas data-sp="${esc(t.id)}"></canvas>`:''}${t.note?`<p class="small" style="grid-column:1/-1;margin:0">${esc(t.note)}</p>`:''}
   ${evs.length?`<details style="grid-column:1/-1"><summary>Eventos (${evs.length})</summary>${evs.slice(0,40).map(e=>`<div class="evl"><span class="num mut">${hms((e.t-t.st.t0)/1000)}</span><span class="led ${e.k==='mark'?'warn':e.l==='bad'?'bad':'on'}" style="${e.k==='alert'?'background:var(--amb)':''}"></span><span>${esc(e.x)} <a href="#" data-at="${e.t}" data-id="${esc(t.id)}">ver</a></span></div>`).join('')}</details>`:''}
   <div class="acts"><button class="pri sm" data-a="open">${on?'Reproduciendo':'Reproducir'}</button><button class="sm" data-a="csv">CSV</button><button class="sm" data-a="ren">Nombre y nota</button><button class="sm" data-a="prot">${t.prot?'Desproteger':'Proteger'}</button><button class="sm" data-a="ph">${t.phone?'En el celular ✓':'Al celular'}</button><button class="sm bad" data-a="del">Borrar</button></div></div>`}).join(''):'<p class="mut">No hay grabaciones con ese filtro.</p>');
 if($('#tList')._h!==html){setHTML($('#tList'),html);$$('#tList canvas[data-sp]').forEach(cv=>{const t=trips.find(x=>x.id===cv.dataset.sp);if(t&&t.st)spark(cv,t.st,['spd','rpm'],t.st.t0,t.st.t1,[[0,180],[0,9000]])})}
}
$('#tFil').onclick=e=>{const b=e.target.closest('button');if(b){TF.f=b.dataset.f;rGrab()}};
$('#tQ').oninput=e=>{TF.q=e.target.value;rGrab()};
$('#tFile').onchange=async e=>{const fl=e.target.files[0];if(!fl)return;const text=await fl.text();const st=parseCsv(text,fl.lastModified-0);if(!st){toast('El archivo no parece una grabación del scanner','bad');return}
 const m={id:'file:'+fl.name+fl.size,name:fl.name.replace(/\.csv$/i,''),note:'',start:st.t0,st,src:'file',prot:false,phone:false};tripStats(m);trips=trips.filter(t=>t.id!==m.id);trips.push(m);e.target.value='';openTrip(m)};
$('#tList').addEventListener('click',async e=>{
 const a=e.target.closest('[data-at]');if(a){e.preventDefault();const t=trips.find(x=>x.id===a.dataset.id);if(t)openTrip(t,+a.dataset.at-5000);return}
 const b=e.target.closest('button[data-a]');if(!b)return;const t=trips.find(x=>x.id===b.closest('.trip').dataset.id);if(!t)return;const act=b.dataset.a;
 if(act==='open')openTrip(t);
 else if(act==='csv'){const st=await loadTrip(t);if(st)download(tripName(t).replace(/[^\w-]+/g,'_')+'.csv',toCsv(st))}
 else if(act==='prot'){t.prot=!t.prot;if(t.phone)toPhone(t,true);if(t.src==='dev')fetch('/logs/protect?f='+encodeURIComponent(t.file)+'&on='+(t.prot?1:0)).catch(()=>{});rGrab()}
 else if(act==='ph'){await toPhone(t);rGrab()}
 else if(act==='ren')sheet(`<h3 style="font-size:26px">Nombre y nota</h3><label class="small mut" for="rnN">Nombre</label><input id="rnN" value="${esc(t.name||'')}" placeholder="${esc(tripName(t))}" maxlength="60"><label class="small mut" for="rnO" style="display:block;margin-top:10px">Nota</label><textarea id="rnO" rows="3" maxlength="400">${esc(t.note||'')}</textarea><div class="row" style="margin-top:12px"><button class="pri" id="rnOk">Guardar</button><span class="sp"></span><button data-close>Cancelar</button></div>`,bx=>{bx.querySelector('#rnOk').onclick=()=>{t.name=bx.querySelector('#rnN').value.trim();t.note=bx.querySelector('#rnO').value.trim();if(t.phone)toPhone(t,true);closeSheet();rGrab()}});
 else if(act==='del'){if(t.prot){toast('Está protegida: desprotegela primero','warn');return}
  sheet(`<h3 style="font-size:26px">¿Borrar "${esc(tripName(t))}"?</h3><p class="mut">${t.src==='dev'?'Se borra del equipo.':''}${t.phone?' También se borra la copia del celular.':''} No se puede deshacer.</p><div class="row"><button class="bad" id="dOk">Borrar</button><span class="sp"></span><button data-close>Cancelar</button></div>`,bx=>{bx.querySelector('#dOk').onclick=async()=>{if(t.src==='dev')fetch('/logs/delete?f='+encodeURIComponent(t.file)).catch(()=>{});if(t.phone)await IDB.del(t.id);if(RP.trip===t)closeReplay();trips=trips.filter(x=>x!==t);closeSheet();toast('Grabación borrada');rGrab()}})}
});

// ---------------- experto ----------------
let xSel=6,xPrev=null;
function rExperto(){
 const j=lastJ||{},demo=BASE==='demo',st=S();
 const K=[['Tramas buenas por s',demo?'10':fmt(j.ok??j.fps)],['Descartadas por s',demo?'0':fmt(j.bad)],['Largo de trama',raw?raw.length+' bytes':'—'],['Errores de sincronismo',demo?'0':fmt(j.errs)],['Rechazadas (total)',demo?'0':fmt(j.rejected)],['Bytes por s',demo?'390':fmt(j.bps)],['Muestras en memoria',st?fmt(st.n):'—'],['Firmware',demo?'vista previa':esc(CFGDEV.fw||'—')]];
 setHTML($('#xStats'),K.map(([l,v])=>`<div class="tile"><div class="l">${l}</div><div class="v" style="font-size:26px">${v}</div></div>`).join(''));
 const b=mode==='replay'?null:raw;
 if(b){$('#xHex').innerHTML=b.map((v,i)=>`<div class="hx ${xPrev&&xPrev[i]!==v?'ch':''} ${i===xSel?'sel':''}" data-i="${i}"><i>b${i}</i>${hx(v)}</div>`).join('');xPrev=b.slice()}
 else setHTML($('#xHex'),'<p class="mut">La trama cruda se ve en vivo (en la reproducción solo están los valores decodificados).</p>');
 const doc=MAP_DOC[xSel]||'Sin identificar todavía';const hist=rawHist.map(r=>r.b[xSel]).filter(v=>v!=null);
 setHTML($('#xByteHd'),'');
 $('#xByte').innerHTML=`<div class="row"><h3 style="margin:0">Byte ${xSel}</h3><span class="sp"></span><span class="mut small">${esc(doc)}</span></div><div class="row small" style="margin:6px 0"><span>Ahora <b class="num">${b&&b[xSel]!=null?hx(b[xSel])+' · '+b[xSel]:'—'}</b></span><span>Mín <b class="num">${hist.length?Math.min(...hist):'—'}</b></span><span>Máx <b class="num">${hist.length?Math.max(...hist):'—'}</b></span><span class="mut">últimos ${hist.length} valores</span></div><canvas class="cvs" id="xC"></canvas>`;
 const{c,w,h}=fit($('#xC'));c.clearRect(0,0,w,h);if(hist.length>1){c.strokeStyle='#e3b64c';c.lineWidth=1.8;c.beginPath();hist.forEach((v,i)=>{const x=i/(hist.length-1)*w,y=h-4-v/255*(h-8);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}
}
$('#xHex').addEventListener('click',e=>{const d=e.target.closest('[data-i]');if(d){xSel=+d.dataset.i;rExperto()}});
$('#xCopy').onclick=()=>{if(!raw)return;navigator.clipboard.writeText(raw.map(hx).join(' ')).then(()=>toast('Trama copiada')).catch(()=>toast('No se pudo copiar','bad'))};
$('#xPulse').innerHTML=`<h3>Generador de pulsos para banco</h3><p class="small">Saca por un pin del equipo una señal de volante a las rpm que elijas, para hacer andar la ECU en la mesa sin motor. Llega con el firmware 0.5.</p><label class="small mut" for="pgR">RPM simuladas: <b id="pgV">900</b></label><input type="range" id="pgR" min="300" max="7000" step="50" value="900" disabled><div class="row" style="margin-top:8px"><button class="sm" disabled>Encender generador</button><span class="mut small">necesita firmware 0.5</span></div>`;
const CFGDEV={};

// ---------------- configuración ----------------
// ECUs reconocidas por sus bytes de identificación (programa · calibración)
const KNOWN_ECU={'78·73':'f7r'};
function ecuId(){const f=cur;if(!f||!fin(f.prog)||!fin(f.calib))return null;const id=hx(f.prog)+'·'+hx(f.calib),k=KNOWN_ECU[id],p=k&&PROFILES.find(x=>x[0]===k);return{id,known:!!p,name:p?p[1]:''}}
const profName=()=>(PROFILES.find(x=>x[0]===cfg.veh)||PROFILES[0])[1];
const PROFILES=[['f7r','Clio Williams 2.0 · F7R','verificado con tu auto'],['f7p','Clio 16V / R19 16V 1.8 · F7P','sin verificar'],['f3p','Clio RSi / R19 1.8 · F3P','sin verificar'],['f3n','R5 GTE / R19 1.7 · F3N','sin verificar'],['j7r','R21 2.0 / Turbo · J7R','sin verificar'],['j7t','R21 / Espace / Safrane 2.2 · J7T','sin verificar'],['z7u','R25 / Alpine GTA V6 Turbo · Z7U','sin verificar']];
function buildCfg(){
 const F=(k,l,u,st,help)=>`<div class="fr"><label for="c_${k}">${l}${u?` <span class="mut">(${u})</span>`:''}</label><input id="c_${k}" type="number" step="${st||1}" data-c="${k}" value="${cfg[k]}" inputmode="decimal">${help?`<div class="mut">${help}</div>`:''}</div>`;
 $('#cfgGrid').innerHTML=`
 <div class="pan"><h3>Vehículo</h3><div class="banner info" id="ecuBox" style="margin-bottom:10px"></div>${PROFILES.map(p=>`<div class="veh ${cfg.veh===p[0]?'on':''}" data-veh="${p[0]}" role="button" tabindex="0"><span class="led ${p[2].startsWith('verif')?'on':''}"></span><div><b>${p[1]}</b><div class="mut small">${p[2]}</div></div></div>`).join('')}<p class="note">Todos usan la misma trama base. Para verificar otro modelo, grabá un recorrido con ese auto y revisamos los bytes con el explorador del modo experto.</p></div>
 <div class="pan"><h3>Idioma y unidades</h3><div class="fr"><label for="c_lang">Idioma</label><select id="c_lang"><option value="es">Español</option><option value="en">English</option></select></div><p class="note">El inglés cubre menús, sensores y fallas; las explicaciones siguen en castellano.</p>
  <h3 style="margin-top:16px">Alertas</h3>${F('a_agua','Agua máxima','°C')}${F('a_batt','Batería mínima andando','V',0.1)}${F('a_rpm','RPM máximas','rpm',50)}${F('a_knock','Nivel de picado','0 a 255')}</div>
 <div class="pan"><h3>Consumo</h3>${F('inj_cc','Caudal de cada inyector','cc/min')}${F('inj_dead','Tiempo muerto del inyector','ms',0.05)}${F('cons_k','Factor de corrección','',0.01,'Llená el tanque, andá y volvé a llenar: si cargaste 10 % más de lo que calculó, poné 1,10.')}</div>
 <div class="pan"><h3>Marchas</h3><p class="small mut" style="margin-top:0">Km/h cada 1000 rpm en cada marcha. Para calibrar: andá parejo en una marcha y tocá "Tomar".</p>${cfg.gears.map((g,i)=>`<div class="fr" style="grid-template-columns:minmax(0,1fr) 110px 80px"><label for="c_g${i}">${i+1}ª</label><input id="c_g${i}" type="number" step="0.1" data-g="${i}" value="${g}"><button class="sm" data-tk="${i}">Tomar</button></div>`).join('')}</div>
 <div class="pan"><h3>Ralentí (referencias)</h3>${F('idle_rpm','RPM objetivo','rpm',10)}${F('idle_tol','Tolerancia','± rpm',5)}${F('idle_lo','Válvula mínima','%')}${F('idle_hi','Válvula máxima','%')}<h3 style="margin-top:16px">Cuentavueltas</h3>${F('tppr','Chispas por vuelta','',1,'Motor de 4 cilindros con distribuidor: 2.')}</div>
 <div class="pan"><h3>Equipo</h3><div id="devBox"></div>${PREVIEW?'':`<div id="devCtl" style="margin-top:10px"><label class="small" style="display:flex;gap:10px;align-items:center;margin:6px 0"><input type="checkbox" data-dv="autorec" style="flex:none"><span>Grabar solo cuando la ECU transmite (caja negra)</span></label><label class="small" style="display:flex;gap:10px;align-items:center;margin:6px 0"><input type="checkbox" data-dv="invert" style="flex:none"><span>Invertir la polaridad de la señal <span class="mut">(si llegan bytes pero no sincroniza)</span></span></label><div class="fr"><label for="c_hz">Muestras por segundo en la grabación</label><select id="c_hz" data-dv="hz"><option>1</option><option>2</option><option>5</option><option>10</option><option>20</option></select><div class="mut">Más muestras = más detalle y menos horas en la memoria.</div></div></div>`}<div class="row" style="margin-top:12px"><button class="sm" id="cOta" ${PREVIEW?'disabled':''}>Actualizar firmware por WiFi</button><input type="file" id="cOtaF" accept=".bin" hidden><span class="mut small" id="cOtaS">${PREVIEW?'solo con el equipo conectado':'archivo .bin de FENIXOBD'}</span></div><div class="meter" id="cOtaM" style="display:none;margin-top:8px"><i style="width:0%;background:var(--blue)"></i></div><div class="row" style="margin-top:12px"><button class="sm bad" id="cReset">Volver a los valores de fábrica</button></div></div>`;
 $('#c_lang').value=cfg.lang;rCfgLive();
 const ob=$('#cOta'),of=$('#cOtaF');if(ob)ob.onclick=()=>of.click();if(of)of.onchange=()=>{const f=of.files[0];of.value='';if(f)otaUpload(f)};
}
function rCfgLive(){rEcuBox();rDevBox();syncDevCtl()}
function syncDevCtl(){const c=$('#devCtl');if(!c||!CFGDEV.fw||c._ok)return;c._ok=1;
 c.querySelectorAll('[data-dv]').forEach(el=>{const k=el.dataset.dv;if(el.type==='checkbox')el.checked=!!+CFGDEV[k];else el.value=String(CFGDEV[k])});
 c.onchange=async e=>{const el=e.target,k=el.dataset.dv;if(!k)return;const v=el.type==='checkbox'?(el.checked?1:0):el.value;
  try{const r=await fetch(`/config?${k}=${v}`);Object.assign(CFGDEV,await r.json());toast(k==='invert'?'Polaridad cambiada: fijate si sincroniza':'Guardado en el equipo')}catch(x){toast('No se pudo guardar en el equipo','bad')}}}
const MB=b=>fmt(b/1048576,b<10485760?1:0)+' MB';
function rDevBox(){const b=$('#devBox');if(!b)return;
 if(PREVIEW){setHTML(b,'<p class="small">Vista previa: no hay equipo conectado.</p>');return}
 const d=CFGDEV;if(!d.fw){setHTML(b,`<p class="small">Conectado a ${esc(location.host)}. Leyendo datos del equipo…</p>`);return}
 const j=lastJ||{};
 setHTML(b,`<div class="kv"><div class="tile"><div class="l">Firmware</div><div class="v" style="font-size:22px">${esc(d.fw)}</div></div><div class="tile"><div class="l">Placa</div><div class="v" style="font-size:22px">${esc(d.board&&d.board.startsWith('FENIXOBD')?d.board:(d.chip||'ESP32'))}</div></div><div class="tile"><div class="l">Flash</div><div class="v" style="font-size:22px">${d.flash?MB(d.flash):'—'}</div></div>${d.board&&d.board.startsWith('FENIXOBD')?`<div class="tile"><div class="l">Batería (pin 6)</div><div class="v" style="font-size:22px">${j.vin>1?j.vin.toFixed(1)+' V':'—'}</div></div><div class="tile"><div class="l">Pin 8</div><div class="v" style="font-size:22px">${j.p8!=null?j.p8.toFixed(1)+' V':'—'}</div></div>`:''}</div>
 <p class="small mut" style="margin-bottom:0">Red ${esc(d.ssid||'')} · ${esc(d.ip||location.host)} · ECU en GPIO${d.rxpin} a ${d.baud} baudios · graba ${d.hz} muestras por segundo${j.total?` · memoria ${MB(j.total-j.free)} usados de ${MB(j.total)}`:''}</p>`)}
function otaUpload(f){
 if(!/\.bin$/i.test(f.name)){toast('Elegí el archivo .bin del firmware','warn');return}
 if(/merged|full|completo/i.test(f.name)){toast('Ese es el archivo para cable USB. Por WiFi va el .bin sin "merged"','warn');return}
 if(CFGDEV.app_max&&f.size>CFGDEV.app_max){toast('El archivo es más grande que el lugar libre del equipo','bad');return}
 const m=$('#cOtaM'),s=$('#cOtaS'),bar=m.querySelector('i');m.style.display='';s.textContent='Subiendo '+f.name+'…';$('#cOta').disabled=true;
 const fd=new FormData();fd.append('firmware',f,f.name);const x=new XMLHttpRequest();
 x.upload.onprogress=e=>{if(e.lengthComputable){bar.style.width=(e.loaded/e.total*100)+'%';s.textContent='Subiendo… '+Math.round(e.loaded/e.total*100)+' %'}};
 const fin_=(ok,msg)=>{s.textContent=msg;$('#cOta').disabled=false;toast(msg,ok?'ok':'bad');if(ok)setTimeout(()=>location.reload(),9000)};
 x.onload=()=>{let r={};try{r=JSON.parse(x.responseText)}catch(e){}x.status===200&&r.ok?fin_(true,'Listo: el equipo se reinicia con el firmware nuevo'):fin_(false,'No se pudo actualizar'+(r.err?': '+r.err:''))};
 x.onerror=()=>fin_(false,'Se cortó la conexión durante la subida');
 x.open('POST','/update');x.send(fd)}
function rEcuBox(){const b=$('#ecuBox');if(!b)return;const e=ecuId();setHTML(b,!e?'<b>Sin datos de la ECU</b>Dá contacto con el equipo enchufado.':e.known?`<b>ECU detectada: ${e.id}</b>Programa y calibración de una ${esc(e.name)}. Mapa de bytes verificado.`:`<b>ECU ${e.id}: no la conocemos todavía</b>El protocolo es el mismo, pero hay que verificar los bytes con un recorrido grabado. Mientras, elegí el modelo más parecido.`)}
$('#cfgGrid').addEventListener('change',e=>{const el=e.target;
 if(el.id==='c_lang'){cfg.lang=el.value;saveCfg();applyLang();return}
 if(el.dataset.c){const v=parseFloat(String(el.value).replace(',','.'));if(isNaN(v))return;cfg[el.dataset.c]=v;saveCfg();if(el.dataset.c==='tppr'&&BASE==='live')fetch('/config?tppr='+v).catch(()=>{});toast('Guardado')}
 if(el.dataset.g!=null){const v=parseFloat(String(el.value).replace(',','.'));if(v>0){cfg.gears[+el.dataset.g]=v;saveCfg();toast('Guardado')}}});
$('#cfgGrid').addEventListener('click',e=>{const v=e.target.closest('[data-veh]');if(v){cfg.veh=v.dataset.veh;saveCfg();buildCfg();rHeader();return}
 const tk=e.target.closest('[data-tk]');if(tk){const f=cur||{};if(!(f.spd>10&&f.rpm>800)){toast('Andá parejo en esa marcha, a más de 10 km/h','warn');return}cfg.gears[+tk.dataset.tk]=Math.round(f.spd/(f.rpm/1000)*10)/10;saveCfg();buildCfg();toast('Marcha calibrada')}
 if(e.target.id==='cReset'){const keep=cfg.lang;cfg=JSON.parse(JSON.stringify(DEF));cfg.lang=keep;saveCfg();buildCfg();toast('Valores de fábrica restaurados')}});

// ---------------- barra de reproducción ----------------
function rReplay(){
 if(mode!=='replay'||!tripSt)return;const st=tripSt;
 $('#rPlay').textContent=RP.play?'II':'▶';$$('#rSpd button').forEach(b=>b.classList.toggle('on',+b.dataset.s===RP.spd));
 $('#rTime').textContent=`${hms((RP.pt-st.t0)/1000)} / ${hms((st.t1-st.t0)/1000)}`;$('#rName').textContent=tripName(RP.trip);
 const{c,w,h}=fit($('#rtl'));c.clearRect(0,0,w,h);c.fillStyle='#0a1120';c.fillRect(0,0,w,h);
 const X=t=>(t-st.t0)/Math.max(1,st.t1-st.t0)*w,step=Math.max(1,Math.floor(st.n/w));
 c.fillStyle='#1c3b8f';for(let i=0;i<st.n;i+=step){const v=st.c.spd[i]||0;c.fillRect(X(st.t[i]),h-3-v/180*(h-10),Math.max(1,w/st.n*step),v/180*(h-10)+3)}
 for(const e of st.ev){c.fillStyle=e.k==='mark'?'#e3b64c':e.l==='bad'?'#ff5252':'#ffae21';c.fillRect(X(e.t)-1.5,0,3,10)}
 c.fillStyle='#eef3fb';c.fillRect(X(RP.pt)-1.5,0,3,h);
}
$('#rPlay').onclick=()=>{if(!tripSt)return;if(!RP.play&&RP.pt>=tripSt.t1)RP.pt=tripSt.t0;RP.play=!RP.play;rReplay()};
$('#rSpd').onclick=e=>{const b=e.target.closest('button');if(b){RP.spd=+b.dataset.s;rReplay()}};
$('#rClose').onclick=closeReplay;
(()=>{const cv=$('#rtl');let d=false;const seek=e=>{if(!tripSt)return;const r=cv.getBoundingClientRect();RP.pt=tripSt.t0+clamp((e.clientX-r.left)/r.width,0,1)*(tripSt.t1-tripSt.t0);cur=tripSt.get(tripSt.idx(RP.pt));renderNow()};
 cv.addEventListener('pointerdown',e=>{d=true;cv.setPointerCapture(e.pointerId);seek(e)});cv.addEventListener('pointermove',e=>{if(d)seek(e)});cv.addEventListener('pointerup',()=>d=false)})();

// ---------------- bucle de dibujo ----------------
const R={tablero:rTablero,sensores:rSensores,fallas:rFallas,graficos:drawGraph,mapas:rMapas,hist:rHist,ajustes:rAjustes,pruebas:rPruebas,grab:rGrab,experto:rExperto,config:rCfgLive};
const EVERY={tablero:0,graficos:80,sensores:200,fallas:300,mapas:400,hist:1500,ajustes:250,pruebas:700,grab:1000,experto:250,config:1000};
let lastR=0,lastH=0;
function renderNow(){lastR=0;try{R[view]&&R[view]()}catch(e){console.error(e)}rHeader();rReplay();lastR=performance.now()}
function loop(now){
 if(now-lastR>=EVERY[view]){try{R[view]()}catch(e){console.error(e)}lastR=now}
 if(now-lastH>250){rHeader();rReplay();if(SHT)try{SHT()}catch(e){}lastH=now}
 requestAnimationFrame(loop);
}
// guardado automático de la sesión en el celular (en vivo)
setInterval(()=>{if(BASE==='live'&&cfg.auto_phone&&live.n>100&&IDB.db)IDB.put({id:'s'+sessionStart,meta:{id:'s'+sessionStart,name:'Sesión del '+dstr(sessionStart),start:sessionStart,dur:(live.t1-live.t0)/1000},csv:toCsv(live)})},60000);

// ---------------- arranque ----------------
$('#pvNote').innerHTML=PREVIEW?'<span class="pv">Vista previa con un recorrido simulado: en el auto lee la ECU de verdad</span>':'';
buildSens();buildCfg();gUI();mUI();
go(location.hash.slice(1)||'tablero');
if(BASE==='demo')for(let i=0;i<4800;i++){const f=sim.step(0.1);f.t=Date.now()-(4800-i)*100;pushRaw(rawFrom(f),f.t);derive(f,liveCtx);live.push(f);checkEvents(f,live,liveCtx,true);cur=live.get(live.n-1)}
setInterval(tick,100);
requestAnimationFrame(loop);
setTimeout(async()=>{if(PREVIEW)genTrips();await loadPhoneTrips();if(BASE==='live'){await loadDevTrips();try{const r=await fetch('/config');Object.assign(CFGDEV,await r.json())}catch(e){}}if(view==='grab'||view==='hist')renderNow()},60);
// en vivo: mandar la hora del celular (nombra las grabaciones) y refrescar la lista del equipo
const p2=n=>String(n).padStart(2,'0');
function sendTime(){const d=new Date();fetch(`/time?t=${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}_${p2(d.getHours())}${p2(d.getMinutes())}`).catch(()=>{})}
if(BASE==='live'){sendTime();setInterval(sendTime,30000);setInterval(async()=>{await loadDevTrips();if(view==='grab')renderNow()},20000)}
