"use strict";
/* ================= La Jaula · aprender a jugar: lecciones en el campo, guía en vivo y por qué salió mal ================= */
(function(){
const lee=(k,d)=>{try{const v=localStorage.getItem('gaffer.jaula.'+k);return v==null?d:v;}catch(e){return d;}},pon=(k,v)=>{try{localStorage.setItem('gaffer.jaula.'+k,v);}catch(e){}};
/* ritmo del juego: 0 tranquilo, 1 normal, 2 rápido */
LJ.PREF={ritmo:+lee('ritmo','0')||0,guia:lee('guia','1')!=='0',lec:new Set(lee('lec','').split(',').filter(Boolean))};
LJ.RITMO=['Tranquilo','Normal','Rápido'];
LJ.ponPref=(k,v)=>{LJ.PREF[k]=v;pon(k,k==='guia'?(v?'1':'0'):v);};
LJ.hecha=id=>{LJ.PREF.lec.add(id);pon('lec',[...LJ.PREF.lec].join(','));};
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),GX=20;
LJ.velocidad=S=>{const r=LJ.PREF.ritmo,parado=r===0&&S.modo==='ataque'&&S.b&&S.b.d===S.yo&&!S.ruta.length&&!S.dedo&&!S.tiroA&&!S.fin;return [.8,.92,1.05][r]*(parado?.2:1);};

/* ---------- guía: una frase según lo que está pasando ---------- */
LJ.tiroDesde=S=>{const q=S.calidad(S.yo);return q>.42?['Tiro claro','b']:q>.24?['Tiro posible','m']:['Tiro difícil','n'];};
LJ.guia=function(S){
  if(S.fin)return '';
  if(S.modo==='arco'){if(S.sal)return 'Ya volaste.';if(S.esp>0)return S.esp<.75?'La flecha dice hacia dónde mira. A veces engaña.':'Espera. Todavía no dispara.';return '¡Toca la portería donde va el balón!';}
  const y=S.yo,b=S.b;if(S.tiroA)return '';
  if(S.modo==='defensa'){const c=b.d;if(!c)return 'El balón va suelto: corta el pase.';const d=D(y,c);
    if(y.caido>0)return 'Estás en el suelo. Levántate…';if(y.y>c.y+.5)return 'Te ha pasado. Corre hacia tu portería.';if(d<1.9)return '¡Encima! Sigue pegado a él.';if(d<4.3)return 'Está a tiro: toca ENTRADA o choca con él.';return 'Arrastra para ponerte entre él y tu portería.';}
  if(S.ptr9==='tiro')return b.d===y?'Suelta cuando la raya esté en lo amarillo.':'Suelta en lo amarillo y remata al llegar el balón.';
  if(b.d===y){const q=S.calidad(y),r=S.D.filter(p=>!(p.caido>0)).sort((p,o)=>D(p,y)-D(o,y))[0],cerca=r?D(r,y):9;
    if(q>.42)return 'Buen sitio: mantén TIRAR.';if(cerca<3.6&&r.y<y.y+1)return S.A.length>1?'Te cierran: arrastra hacia un lado o toca PASAR.':'Te cierran: arrastra hacia un lado.';if(q>.24)return 'Puedes TIRAR o acercarte más.';return 'Arrastra tu jugador hacia la portería.';}
  if(!b.d)return b.para===y?(S.calidad(y)>.3?'Va para ti. Mantén TIRAR si quieres rematar.':'Va para ti: espérala en el círculo.'):b.para&&b.para.eq==='A'?'Tu pase va en camino. Muévete.':'¡Balón suelto! Arrastra hacia él.';
  return 'La tiene un compañero: busca hueco y toca PEDIR.';
};
/* ---------- por qué no salió ---------- */
LJ.porque=function(S){
  const f=S.fin;if(!f)return '';
  if(S.modo==='arco'){if(f.r!=='encajado')return '';if(!S.sal)return 'No volaste. Toca la portería en cuanto dispare.';if(Math.sign(S.sal.x)!==Math.sign(S.tx)&&Math.abs(S.sal.x)>.4)return 'Volaste al lado contrario. Mira el balón, no solo la flecha.';return S.sal.t<.2?'Volaste tarde.':'Te quedaste lejos del balón. Toca más cerca de donde va.';}
  const T=S.ulT,r=f.r;
  if(S.modo==='defensa')return r!=='encajado'?'':S.yo.caido>0?'La entrada falló y te quedaste en el suelo. Acércate más antes de tirarte.':'Le dejaste espacio para tirar. Ponte entre el balón y tu portería.';
  if(r==='robo')return f.corte?'Cortaron el pase: había un rival en la línea. Busca las líneas verdes.':'Te la quitó de frente. Cambia de dirección justo antes de chocar, o pásala.';
  if(r==='parada'&&T)return T.yo?(!T.bien?'Soltaste fuera de la franja amarilla: salió sin fuerza o sin control.':T.d>18?'Buen golpe, pero de lejos el portero llega. Acércate.':'Buen golpe. Esta vez el portero estuvo mejor.'):'Tu compañero tiró y la pararon.';
  if((r==='fuera'||r==='palo')&&T)return T.yo?(T.pot>1.02?'Demasiada fuerza: suelta antes, en la franja amarilla.':!T.bien?'Soltaste fuera de la franja amarilla.':T.d>17?'Desde tan lejos es fácil que se desvíe.':r==='palo'?'Por centímetros.':'Tiraste con prisa o con rivales encima.'):'La falló tu compañero.';
  if(r==='fuera')return 'El balón salió del campo.';if(r==='bloqueo')return 'Había un rival entre tú y la portería. Muévete a un lado antes de tirar.';if(r==='tiempo')return 'Se acabó el tiempo: es la barra amarilla de abajo del campo.';return '';
};

/* ---------- lecciones ---------- */
const AT={vel:70,reg:72,tir:82,pas:88,def:84,men:70,ref:78},base=(modo,e,o)=>Object.assign({modo,esc:'frontal',e:Object.assign({n:'',d:''},e),fijo:1,yo:{at:AT,num:9},mios:[{num:7,n:'Nando',niv:60},{num:10,n:'Iker',niv:60}],riv:[{num:4,niv:58},{num:5,niv:58}],niv:58,gk:22,gkm:60,dif:1,reloj:999},o||{});
const LADO=S=>S.yo.x>GX?-1:1;
LJ.LEC={
 ataque:{n:'Con el balón',l:[
  {id:'a1',n:'Correr',t:'Tú eres el círculo amarillo. Pon el dedo en el campo y arrastra hasta el círculo blanco.',c:()=>base('ataque',{yo:[20,34],m:[],r:[]}),marca:{x:11,y:20},meta:(S,m)=>D(S.yo,m)<1.7,mano:(S,m)=>[S.yo,m],mal:'Arrastra hasta el círculo blanco.'},
  {id:'a2',n:'Regatear',t:'Los rojos te la quitan si chocas de frente. Ve hacia él y, cuando esté cerca, gira hacia un lado.',c:()=>base('ataque',{yo:[20,36],m:[],r:[[20,22]]}),meta:S=>S.b.d===S.yo&&(S.regs>0||S.yo.y<S.D[0].y-2.5),mano:S=>[S.yo,{x:S.yo.x+LADO(S)*7,y:S.yo.y-9}],mal:'Te la quitó porque ibas recto. Gira antes de chocar.'},
  {id:'a3',n:'Pasar',t:'Línea verde: pase libre. Línea roja: lo cortan. Toca PASAR y va al mejor colocado, o toca tú a un compañero.',c:()=>base('ataque',{yo:[20,30],m:[[9,18],[31,18]],r:[[25.5,24]]}),meta:S=>!!(S.b.d&&S.b.d!==S.yo&&S.b.d.eq==='A'&&S.pases),boton:'bpase',mal:'Ese pase lo cortaron. Busca la línea verde.'},
  {id:'a4',n:'Pedirla',t:'Ahora la tiene tu compañero. Toca PEDIR para que te la dé.',c:()=>base('ataque',{yo:[24,24],b:1,m:[[13,30]],r:[]},{espera:1}),meta:S=>S.b.d===S.yo,boton:'bpase',mal:'Toca PEDIR.'},
  {id:'a5',n:'Tirar',t:'Mantén el dedo en TIRAR. Una raya sube por la barra: suelta cuando esté en lo amarillo. Si mueves el dedo a los lados, apuntas.',c:()=>base('ataque',{yo:[23,14],m:[],r:[]}),ok:f=>f.r==='gol'||(f.r==='parada'&&f.tags.includes('limpio')),boton:'btiro',mal:'Suelta justo cuando la raya esté en lo amarillo.'},
  {id:'a6',n:'Todo junto',t:'Supera al rojo y marca. O pásala, si lo ves mejor.',c:()=>base('ataque',{yo:[20,36],m:[[31,28,30,13]],r:[[20,23]]},{niv:45,riv:[{num:4,niv:46}]}),ok:f=>['gol','asistencia','golmio'].includes(f.r),mal:'Casi. Otra vez.'}]},
 defensa:{n:'Defendiendo',l:[
  {id:'d1',n:'Colocarte',t:'La portería de arriba ahora es la tuya. Arrastra hasta el círculo, entre el rojo y tu portería.',c:()=>base('defensa',{yo:[32,14],bal:[17,31],r:[],m:[]},{espera:1}),marca:{x:18.5,y:17},meta:(S,m)=>D(S.yo,m)<1.7,mano:(S,m)=>[S.yo,m],mal:'Ponte en el círculo.'},
  {id:'d2',n:'Quitarla',t:'El rojo viene hacia tu portería. Arrastra hasta él y choca de frente para quitársela.',c:()=>base('defensa',{yo:[20,15],bal:[20,34],r:[],m:[]},{niv:42,riv:[{num:9,niv:40}],dif:1.5}),ok:f=>f.r==='corteyo'||f.r==='corte',mano:S=>S.b.d?[S.yo,S.b.d]:null,mal:'Se te fue. Acércate de frente, no desde un lado.'},
  {id:'d3',n:'Entrada',t:'Si está cerca, toca ENTRADA y te lanzas al suelo. Si estás lejos, fallas. Acércate primero.',c:()=>base('defensa',{yo:[20,18],bal:[20,29],r:[],m:[]},{espera:1,niv:40,riv:[{num:9,niv:36}]}),ok:f=>f.r==='corteyo'||f.r==='corte',boton:'bentra',mal:'Estabas lejos. Acércate y vuelve a probar.'}]},
 arco:{n:'De portero',l:[
  {id:'p1',n:'Volar',t:'Cuando dispare, toca el punto de la portería adonde va el balón. Solo puedes volar una vez.',c:()=>({modo:'arco',esc:'lejano',yo:{at:AT,num:1},riv:[{num:9,niv:30}],niv:15}),ok:f=>f.r==='parada',mal:'Espera al disparo y toca donde veas el balón.'},
  {id:'p2',n:'Más cerca',t:'Ahora está encima. La flecha amarilla avisa hacia dónde mira, pero puede mentir.',c:()=>({modo:'arco',esc:'cruzado',yo:{at:AT,num:1},riv:[{num:11,niv:45}],niv:30}),ok:f=>f.r==='parada',mal:'Mira el balón, no solo la flecha.'}]}
};
LJ.quedan=m=>LJ.LEC[m].l.filter(x=>!LJ.PREF.lec.has(x.id)).length;
})();
