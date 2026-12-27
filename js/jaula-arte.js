"use strict";
/* La Jaula · gráficos (SVG) y minijuegos de las pruebas. */
const ICO={Tiro:'M12 4a8 8 0 100 16 8 8 0 000-16zm0 4a4 4 0 110 8 4 4 0 010-8zm0 3a1 1 0 100 2 1 1 0 000-2zM12 1v4M12 19v4M1 12h4M19 12h4',
  Pase:'M3 8h13l-4-4M21 16H8l4 4',Regate:'M4 19c6 0 2-7 8-7s2-7 8-7M16 2l4 3-3 4',Defensa:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  'Físico':'M13 2L5 14h6l-1 8 9-13h-6z',Mente:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10-3a3 3 0 100 6 3 3 0 000-6z','Portería':'M3 20V5h18v15M3 10h18M8 5v15M16 5v15M3 15h18',
  dado:'M4 4h16v16H4zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01',candado:'M6 11h12v10H6zM8 11V8a4 4 0 018 0v3'};
const icono=(k,t)=>`<svg class="ic" width="${t||20}" height="${t||20}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]}"/></svg>`;
const TCOL=[['#e7b18a','#8a4f2a'],['#eef3f5','#7f919b'],['#ffe9a0','#b3871b']];
/* insignia hexagonal; tier -1 = bloqueada */
function insignia(h,tier,t){
  const [a,b]=tier<0?['#3b5258','#1d2f33']:TCOL[tier],id='g'+(tier+1);
  return `<svg class="hex" width="${t||52}" height="${t||52}" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <path d="M24 2l19 11v22L24 46 5 35V13z" fill="url(#${id})"/><path d="M24 7l14.500 8.500v17L24 41 9.500 32.500v-17z" fill="#0a1d21" opacity=".82"/><g transform="translate(12 12)"><path d="${ICO[tier<0?'candado':h.cat]}" fill="none" stroke="${a}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
}
/* radar de los seis atributos */
function radarSVG(l){
  const P=(i,r)=>{const a=-Math.PI/2+i*Math.PI/3;return `${(100+Math.cos(a)*r).toFixed(1)},${(84+Math.sin(a)*r).toFixed(1)}`;},R=58;
  const an=[[100,14,'middle'],[162,52,'start'],[162,122,'start'],[100,160,'middle'],[38,122,'end'],[38,52,'end']];
  return `<svg class="radar" viewBox="-28 0 256 168" role="img" aria-label="${l.map(x=>x.n+' '+x.v).join(', ')}">${[1,.66,.33].map(k=>`<polygon points="${l.map((_,i)=>P(i,R*k)).join(' ')}" class="red"/>`).join('')}
  <polygon points="${l.map((x,i)=>P(i,R*Math.max(.08,(x.v-25)/70))).join(' ')}" class="val"/>${l.map((x,i)=>`<text x="${an[i][0]}" y="${an[i][1]}" text-anchor="${an[i][2]}">${x.k} <tspan>${x.v}</tspan></text>`).join('')}</svg>`;
}

/* ---------- la cancha ---------- */
const cesped=(y0,h)=>{let s=`<rect x="0" y="0" width="100" height="140" fill="#0f5a41"/>`;for(let i=0;i<10;i++)s+=`<rect x="0" y="${i*14}" width="100" height="7" fill="#12684a"/>`;
  return s+`<g fill="none" stroke="#e9f6ee" stroke-opacity=".55" stroke-width=".55"><rect x="3" y="4" width="94" height="132"/><path d="M3 70h94"/><circle cx="50" cy="70" r="11"/><rect x="24" y="4" width="52" height="20"/><rect x="38" y="4" width="24" height="7"/><path d="M39 24q11 8 22 0"/><rect x="24" y="116" width="52" height="20"/><rect x="38" y="129" width="24" height="7"/><path d="M39 116q11-8 22 0"/><rect x="42" y="1" width="16" height="3"/><rect x="42" y="136" width="16" height="3"/></g>`;};
const ficha_=(x,y,cls,txt)=>`<g class="pz ${cls}" transform="translate(${x} ${y})"><ellipse cy="3.6" rx="3.8" ry="1.3" fill="#000" opacity=".35"/><circle r="4"/>${txt!==undefined?`<text y="1.5" text-anchor="middle">${txt}</text>`:''}</g>`;
/* dónde pasa la jugada según el tipo, y hacia dónde va cada opción */
function escena(g,s){
  const rol=JA.rol(g),tipo=s[5],lado=rol.xy[0]<35?18:rol.xy[0]>65?82:50,def=['atajada','alto','despeje','aereo','duelo','robo','corte','recuperacion'].includes(tipo)||s[1]==='defensa';
  let x=lado,y;
  if(tipo==='atajada'||tipo==='alto'){x=50;y=129;}else if(tipo==='saque'){x=50;y=122;}
  else if(tipo==='despeje'||tipo==='aereo')y=112;else if(def)y=96;else if(tipo==='gol'){y=25;x=50+(lado-50)*.4;}
  else if(tipo==='centro'){y=22;x=lado>50?86:14;}else if(tipo==='asistencia')y=34;else if(tipo==='salida')y=104;else y=g.pos==='DFC'?100:g.pos==='LAT'||g.pos==='MCD'?82:g.pos==='EXT'?36:58;
  const d=x>50?-1:1,c=(a,b)=>[JA.clamp(a,7,93),JA.clamp(b,6,134)];
  let dest;
  if(tipo==='atajada')dest=[c(x,y-9),c(x-13,y+3),c(x+14,y-14)];
  else if(def)dest=[c(x+d*6,y+9),c(x-d*9,y-12),c(x+d*14,y-22)];
  else if(tipo==='gol')dest=[c(x+d*24,y+10),c(x>50?62:38,6),c(x>50?38:62,6)];
  else dest=[c(x+d*20,y+10),c(x+d*26,y-13),c(50,Math.max(8,y-34))];
  const rivales=def?[c(x+d*3,y-11),c(x-d*24,y-16),c(x+d*22,y-4)]:[c(x+d*5,y-10),c(x-d*16,y-18),c(x+d*26,y-22)];
  if(tipo==='gol'||tipo==='centro')rivales[2]=[50,10];
  if(tipo==='gol'){rivales[0]=c(x+d*9,y-9);rivales[1]=c(x-d*18,y-9);}
  const mates=[c(x+d*31,y+19),c(x-d*27,y+13)];
  return {x,y,def,dest,rivales,mates,balon:def||tipo==='alto'?[rivales[0][0]+1,rivales[0][1]+4]:[x+3.500,y-3],vista:JA.clamp(y-46,0,62)};
}
const COL=['#8fe0b0','var(--acc)','#ff7d6d'],LET=['A','B','C'];
function cancha(g,s,pista){
  const e=escena(g,s),ops=['s','a','e'];
  const flechas=e.dest.map(([tx,ty],i)=>{const mx=(e.x+tx)/2+(i-1)*5,my=(e.y+ty)/2,clase=pista&&pista[0]===ops[i]?' hueco':'';
    return `<g class="fl${clase}" data-op="${ops[i]}"><path id="p_${ops[i]}" d="M${e.x} ${e.y}Q${mx} ${my} ${tx} ${ty}" fill="none" stroke="${COL[i]}" stroke-width="1.1" stroke-dasharray="3 2"/><circle cx="${tx}" cy="${ty}" r="3.6" fill="#0a1d21" stroke="${COL[i]}" stroke-width=".9"/><text x="${tx}" y="${ty+1.6}" text-anchor="middle" fill="#fff">${LET[i]}</text></g>`;}).join('');
  return `<svg class="cancha" viewBox="0 ${e.vista} 100 78" role="img" aria-label="Posición de la jugada">${cesped()}${e.mates.map(([a,b])=>ficha_(a,b,'mate')).join('')}${e.rivales.map(([a,b])=>ficha_(a,b,'riv')).join('')}${flechas}${ficha_(e.x,e.y,'yo',g.num)}<circle id="balon" cx="${e.balon[0]}" cy="${e.balon[1]}" r="1.900" fill="#fff" stroke="#111" stroke-width=".5"/></svg>`;
}
/* el balón viaja por la flecha elegida antes de mostrar el resultado */
function lanzar(op,fin){
  const p=document.getElementById('p_'+op),b=document.getElementById('balon');
  if(!p||!b||matchMedia('(prefers-reduced-motion: reduce)').matches)return fin();
  const L=p.getTotalLength();let t0;document.querySelectorAll('.fl').forEach(f=>{if(f.dataset.op!==op)f.style.opacity=.15;});
  const paso=t=>{t0=t0||t;const k=Math.min(1,(t-t0)/520),q=p.getPointAtLength(L*k);b.setAttribute('cx',q.x);b.setAttribute('cy',q.y);if(k<1)requestAnimationFrame(paso);else setTimeout(fin,140);};
  requestAnimationFrame(paso);
}
/* cancha con las 15 posiciones para elegir */
function canchaPosiciones(sel,sec){
  return `<div class="pitchsel"><svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${cesped()}</svg>${Object.entries(JA.ROLES).map(([k,r])=>`<button type="button" class="${k===sel?'on':k===sec?'sec':''}" style="left:${r.xy[0]}%;top:${r.xy[1]}%" data-a="frol" data-v="${k}" aria-pressed="${k===sel}" aria-label="${r.n}">${k}</button>`).join('')}</div>`;
}

/* ---------- minijuegos ---------- */
const MJ={t:[],raf:0};
function mjParar(){MJ.t.forEach(clearTimeout);MJ.t=[];cancelAnimationFrame(MJ.raf);}
/* escenario común: cielo de noche, focos y grada */
const estadio=()=>{let g='';for(let f=0;f<4;f++)for(let i=0;i<46;i++)g+=`<circle cx="${4+i*7.8+(f%2)*3.5}" cy="${40+f*8}" r="2.3" fill="${['#e9f6ee','#f0ae45','#2fbf84','#ff7d6d','#7fa7b5'][(i*7+f*3)%5]}" opacity="${.22+((i+f)%3)*.12}"/>`;
  const foco=x=>`<path d="M${x} 16l-34 118h68z" fill="url(#haz)"/><path d="M${x} 34V16" stroke="#3b5258" stroke-width="3"/><rect x="${x-17}" y="6" width="34" height="13" rx="3" fill="#24424a"/>${[0,1,2,3].map(i=>`<circle cx="${x-12+i*8}" cy="12.5" r="2.8" fill="#fff6d6"/>`).join('')}`;
  return `<defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03101a"/><stop offset="1" stop-color="#123a44"/></linearGradient><linearGradient id="haz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d6" stop-opacity=".22"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></linearGradient></defs><rect width="360" height="220" fill="url(#cielo)"/><rect y="34" width="360" height="38" fill="#0a2229"/>${g}<rect y="72" width="360" height="9" fill="var(--acc)"/><text x="180" y="79" text-anchor="middle" class="valla">LA JAULA · PRUEBAS GLOBALES · LA JAULA</text>${foco(30)}${foco(330)}`;};
const hierba=()=>{let s='<rect y="81" width="360" height="139" fill="#12684a"/>';[[81,7],[95,11],[117,17],[151,24],[199,21]].forEach(([y,h])=>s+=`<rect y="${y}" width="360" height="${h}" fill="#0f5a41"/>`);return s;};
/* jugador visto de frente: camiseta con dorsal, sin rasgos */
const jugador=(id,x,y,k,col,num,extra)=>`<g id="${id}"><g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="2" rx="17" ry="4" fill="#000" opacity=".35"/><path d="M-7-20L-10 0M7-20L10 0" stroke="#f3ecda" stroke-width="6" stroke-linecap="round"/><path d="M-10 0h-6M10 0h6" stroke="#0a1d21" stroke-width="5" stroke-linecap="round"/><path d="M-11-27h22v10h-9l-2-4-2 4h-9z" fill="#0a1d21"/><path d="M-11-49l-9 6 4 8 5-3v12h22v-12l5 3 4-8-9-6q-11 6-22 0z" fill="${col}" stroke="#fff" stroke-opacity=".7"/><circle cy="-57" r="7.500" fill="#f3ecda"/>${num!==undefined?`<text y="-32" text-anchor="middle" class="dor">${num}</text>`:''}${extra||''}</g></g>`;
const balon=(x,y,r)=>`<g id="mjbal"><ellipse cx="${x}" cy="${y+r}" rx="${r}" ry="${r/3}" fill="#000" opacity=".3"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#0a1d21"/><path d="M${x} ${y-r*.45}l${r*.43} ${r*.31}-${r*.16} ${r*.5}h-${r*.54}l-${r*.16}-${r*.5}z" fill="#0a1d21"/></g>`;
const lienzo=(alt,h)=>`<svg class="mjart" viewBox="0 0 360 220" role="img" aria-label="${alt}">${estadio()}${h}</svg>`;
const porteriaSVG=g=>lienzo('Portería, portero y balón',hierba()+`<g stroke="#f3ecda" stroke-opacity=".28" fill="none">${Array.from({length:17},(_,i)=>`<path d="M${62+i*14.750} 54L${80+i*12.500} 146"/>`).join('')}${Array.from({length:7},(_,i)=>`<path d="M${64+i*2.500} ${64+i*14}H${296-i*2.500}"/>`).join('')}</g><path d="M62 160V54h236v106" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M20 160h320M95 160l-22 34h214l-22-34" fill="none" stroke="#e9f6ee" stroke-opacity=".6" stroke-width="2"/>`
  +jugador('mjpor',180,158,1.150,'#f0ae45',1,'<path d="M-19-42l-12-8M19-42l12-8" stroke="#f0ae45" stroke-width="6" stroke-linecap="round"/><circle cx="-33" cy="-52" r="5" fill="#63d98f"/><circle cx="33" cy="-52" r="5" fill="#63d98f"/>')+balon(180,204,9));
const conosSVG=g=>lienzo('Circuito de técnica con rival encima',hierba()+`<path d="M58 196q70-52 122-34t110-44" fill="none" stroke="#f3ecda" stroke-width="2" stroke-dasharray="7 6" opacity=".6"/>${[[112,168,1],[150,188,1.200],[214,142,.9],[246,160,1]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="10" ry="3" fill="#000" opacity=".3"/><path d="M-8 0L-2-20h4L8 0z" fill="#f0ae45"/><path d="M-5-8h10" stroke="#fff" stroke-width="3"/></g>`).join('')}`
  +jugador('mjmate',296,132,.95,'#2e7d5b',7)+jugador('mjriv',188,150,1.150,'#d8463c',4)+jugador('mjyo',66,196,1.350,'var(--acc)',g.num)+balon(96,194,9));
const pistaSVG=g=>lienzo('Pista de velocidad con semáforo',`<rect y="81" width="360" height="139" fill="#8d3b2b"/><g stroke="#f3ecda" stroke-opacity=".7" stroke-width="2"><path d="M0 92h360M0 148h360M0 214h360"/></g><path d="M318 92l12 122" stroke="#fff" stroke-width="8" stroke-dasharray="9 7"/><text x="338" y="108" class="dor">30m</text>`
  +jugador('mjriv',46,140,.9,'#d8463c',4)+jugador('mjyo',46,204,1,'var(--acc)',g.num)+`<rect x="164" y="88" width="32" height="70" rx="8" fill="#0a1d21" stroke="#3b5258" stroke-width="2"/><circle id="mjluz" cx="180" cy="106" r="11" fill="#ff5a4a"/><circle id="mjluz2" cx="180" cy="138" r="11" fill="#1d3b30"/>`);
const mover=(id,x,y,ms)=>{const e=document.getElementById(id);if(!e)return;e.style.transition=`transform ${ms}ms ease-out`;e.style.transform=`translate(${x}px,${y}px)`;};
/* monta el minijuego en #mj; al terminar llama fin(resultados) */
function minijuego(g,i,fin){
  mjParar();const caja=document.getElementById('mj');if(!caja)return;
  const l=JA.intentos(g,i),res=[],reac=i===0;let k=0;
  const marcas=()=>`<div class="dots">${l.map((_,n)=>`<i class="${res[n]?res[n].p>=75?'si':res[n].p?'med':'no':n===k?'now':''}"></i>`).join('')}</div>`;
  function ronda(){
    if(!document.body.contains(caja))return mjParar();
    const [a,txt]=l[k];
    caja.innerHTML=`${marcas()}<p class="sit">${esc(txt)}</p><p class="sub">Pone a prueba tu <b>${JA.ATRN[a].toLowerCase()}</b> (${g.atr[a]})</p>${reac?pistaSVG(g):/tiro|porteria|salto/.test(a)?porteriaSVG(g):conosSVG(g)}`
      +(reac?`<button type="button" class="btn pri lg wide" id="mjb">Preparado…</button>`:`<div class="meter"><span class="zona" id="mjz"></span><span class="aguja" id="mja"></span></div><button type="button" class="btn pri lg wide" id="mjb">¡Ahora!</button>`)+`<p class="mjres" id="mjr" aria-live="assertive">&nbsp;</p>`;
    const b=document.getElementById('mjb');
    if(reac){
      let verde=0;const luz=document.getElementById('mjluz');
      MJ.t.push(setTimeout(()=>{verde=performance.now();luz.setAttribute('fill','#3a1714');document.getElementById('mjluz2').setAttribute('fill','#63d98f');b.textContent='¡YA!';b.classList.add('go');},900+Math.random()*1700));
      b.addEventListener('pointerdown',ev=>{ev.preventDefault();const ms=verde?performance.now()-verde:-1;mjParar();const p=JA.puntosReaccion(g,a,ms);
        mover('mjyo',90+p*1.9,0,800);mover('mjriv',215,0,800);cierre(a,p,ms<0?'Salida en falso':`${Math.round(ms)} ms`);},{once:true});
    }else{
      const ancho=JA.anchoZona(g,a),centro=25+Math.random()*50,z=document.getElementById('mjz'),ag=document.getElementById('mja'),periodo=Math.max(850,1500-k*130-(i===3?150:0));
      z.style.left=(centro-ancho/2)+'%';z.style.width=ancho+'%';
      let t0,pos=0;const anda=t=>{t0=t0||t;const f=((t-t0)%periodo)/periodo;pos=f<.5?f*200:200-f*200;ag.style.left=pos+'%';MJ.raf=requestAnimationFrame(anda);};MJ.raf=requestAnimationFrame(anda);
      b.addEventListener('pointerdown',ev=>{ev.preventDefault();mjParar();const p=JA.puntosBarra(pos,centro,ancho);
        if(/tiro|porteria|salto/.test(a)){
          if(a==='porteria'){const x=Math.random()<.5?-80:80;mover('mjbal',x,p?-105:-130,450);mover('mjpor',p>=75?x:p?x*.55:-x*.6,p?-20:0,400);}
          else{const x=p>=75?(Math.random()<.5?-92:92):p?22:165;mover('mjbal',x,p?-122:-170,500);mover('mjpor',p>=75?-x*.35:x*2,0,450);}
        }else{mover('mjbal',p>=75?192:p?104:80,p>=75?-84:p?-38:-20,600);mover('mjyo',p?46:10,p?-18:0,500);mover('mjriv',p>=75?26:p?0:-72,p?0:14,500);}
        cierre(a,p,['Fallado','Justo','Bien','Perfecto'][p>=100?3:p>=75?2:p?1:0]);},{once:true});
    }
    b.addEventListener('click',ev=>{if(ev.detail===0&&!b.disabled)b.dispatchEvent(new PointerEvent('pointerdown'));});
  }
  function cierre(a,p,txt){
    res.push({a,p});const b=document.getElementById('mjb'),r=document.getElementById('mjr');b.disabled=true;
    r.textContent=`${txt} · ${p} puntos`;r.className='mjres '+(p>=75?'good':p?'warn':'bad');if(navigator.vibrate)navigator.vibrate(p>=75?40:15);
    MJ.t.push(setTimeout(()=>{k++;if(k<l.length)ronda();else fin(res);},1100));
  }
  ronda();
}
