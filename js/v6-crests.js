"use strict";
/* ================= importación de escudos en lote (zip) · se guardan solo en este dispositivo ================= */
/* Los importados van en su propia base (no toca partidas). Los cargados a mano (CRESTS) tienen prioridad. */
const ZC={urls:{},busy:false,report:null};
/* escudos incluidos en el juego (escudos/<slug>.png). Prioridad: a mano > importado > incluido > generado */
const ZC_INC=new Set("abu-hamour-condores academica-de-coimbra acapulco-zorros ad-alcorcon ad-ceuta ad-merida ain-khaled-zorros ajuda-panteras al-ahli-doha al-arabi al-aziziyah-vikingos al-daayen-truenos al-duhail al-duhail-norte-condores al-gharafa al-gharrafa-norte-caimanes al-hilal-zorros al-kharaitiyat-condores al-khor al-mamoura-cometas al-messila-zorros al-nasr-zorros al-rayyan al-sadd al-sailiya-caimanes al-shahaniya-truenos al-shamal al-thumama-bisontes al-waab-trovadores al-wakrah al-wukair-centellas alacranes-de-durango albacete-balompie alcains-tubaroes alcala-condores alcoy-leones aldosivi alebrijes algeciras-cf almendralejo-tiburones alverca-cometas amarante-panteras amora-corsarios anadia-golfinhos antequera-trovadores aranda-cometas arka-gdynia astorga-piratas athletic-club atlante atlas atletico-de-madrid atletico-morelia atletico-san-luis atletico-tucuman atlixco-molineros aveiro-falcoes aves-tubaroes avila-zorros azul-halcones badalona-panteras bahia-blanca-aurinegros balcarce-vikingos banfield barreirense-cavaleiros baza-tiburones beira-mar-gavioes beja-cometas belgrano benfica berazategui-vikingos betanzos-centellas bielsko-rysie bin-mahmoud-tiburones boavista boca-juniors braganca-panteras burgos-cf bydgoszcz-pioruny bytom-pioruny ca-osasuna caceres-corsarios cadiz-cf calahorra-gallos caldas-golfinhos campana-tiburones campeche-cometas canuelas-condores catamarca-toros cd-badajoz cd-castellon cd-leganes cd-lugo cd-tenerife celaya-fc celaya-sur-vikingos celta-de-vigo central-norte ceres-zorros cf-fuenlabrada cf-monterrey chelm-rysie chihuahua-mapaches chilpancingo-vikingos chivas-guadalajara chivilcoy-halcones cieza-condores cimarrones cinfaes-panteras club-america club-leon club-tijuana coatzacoalcos-caimanes colima-leones comitan-condores concordia-molineros coras-de-tepic cordoba-califas cordoba-cf corrientes-lobos covilha-golfinhos cracovia cruz-azul cuenca-colgados cuernavaca-vikingos czestochowa-jelenie deportivo-alaves deportivo-de-la-coruna deportivo-toluca desportivo-de-chaves dorados-de-sinaloa dos-hermanas-jabalies dukhan-truenos ecija-condores elblag-kruki elche-cf ensenada-toros escobar-linces esperanza-bisontes esposende-javalis estoril-praia estudiantes-lp evora-relampagos ezeiza-mapaches fafe-cometas famalicao fc-arouca fc-barcelona fc-cartagena fc-juarez fc-porto felgueiras-tubaroes ferro-carril-oeste florencio-varela-truenos gandia-linces getxo-gallos gil-vicente gimnasia-lp girona-fc gks-katowice gliwice-zubry glogow-sokoly godoy-cruz gondomar-lobos gornik-zabrze gorzow-jelenie granada-cf grudziadz-rycerze guadalajara-zorros gualeguaychu-condores haro-condores hercules-cf iguala-centellas independiente irapuato-centellas ituzaingo-caimanes jagiellonia jaiba-brava jastrzebie-sokoly jelenia-gora-sokoly jujuy-lobos-jujenos junin-turf kalisz-rycerze kolobrzeg-pioruny konin-sokoly korona-kielce koszalin-pioruny krosno-zubry la-linea-bisontes la-paz-zorros la-rioja-piratas lamego-dragoes lanus lech-poznan lechia-gdansk leczna-rycerze legia-warszawa legnica-pioruny leiria-cometas leixoes-panteras leszno-sokoly linares-corsarios llerena-zorros lobos-tiburones lomza-orly lorca-lobos los-mochis-condores lourinha-javalis lubin-smoki lujan-halcones lusail-centellas lusitania-linces machico-raposas madalena-galos madinat-khalifa-bisontes mafra-oncas malaga-cf manzanillo-centellas maritimo matamoros-corsarios mazatlan-fc melilla-faros mercedes-mapaches merlo-buhos mesaieed mexicali-mapaches minatitlan-bisontes mineros-de-zacatecas mirandela-tubaroes montijo-gavioes moreirense moron-gallitos motor-lublin muaither-molineros myslowice-jelenie necaxa necochea-caimanes neuquen-panteras newell-s-old-boys nowy-sacz-rycerze nuevo-laredo-molineros nysa-niedzwiedzie odemira-lobos odivelas-galos olavarria-tiburones old-airport-toros oliveira-de-azemeis-corsarios oliveira-do-bairro-relampagos olsztyn-kruki opole-pioruny oriental-touros orihuela-jabalies orizaba-zorros ostroleka-rycerze ostrow-smoki pachuca pachuca-sur-trovadores pacos-corsarios parana-condores pedras-rubras-leoes penafiel-gavioes pergamino-gallos pevidem-golfinhos pila-orly pilar-jabalies pinhal-novo-javalis plonsk-wilki pogon-szczecin polonia-warszawa ponta-delgada-falcoes portimonense posadas-corsarios poza-rica-linces praiense-galos przemysl-smoki puebla puerto-vallarta-dragones pumas-unam qatar-sc queretaro-fc quilmes raciborz-lwy racing-club racing-de-ferrol racing-de-santander radom-rysie rafaela-dragones rayo-vallecano rcd-mallorca real-betis real-madrid real-murcia real-oviedo real-sociedad real-valladolid real-zaragoza reconquista-lobos recreativo-de-huelva resistencia-mapaches reynosa-panteras rio-ave rio-cuarto-piratas rio-gallegos-lobos river-plate rosario-central ruch-chorzow rybnik-sokoly rzeszow-zubry sacavem-gavioes salina-cruz-zorros saltillo-fc san-juan-verdinegros san-lorenzo san-luis-condores san-nicolas-leones san-rafael-vikingos sanok-jelenie santa-comba-oncas santana-raposas santarem-tubaroes santiago-del-estero-vikingos santos-laguna sc-braga sc-farense sd-eibar sd-huesca sd-ponferradina seixal-leoes serta-relampagos sevilla-fc siedlce-kruki sieradz-zubry skierniewice-zubry slask-wroclaw slupsk-lwy sosnowiec-orly sporting-cp sporting-de-gijon stal-mielec stargard-rycerze sunchales-piratas suwalki-jelenie swinoujscie-rycerze talleres tandil-serranos tapachula-linces tarnow-pioruny taxco-buhos tehuacan-trovadores temperley-leones the-pearl-zorros tiburones-rojos tigre-matadores tigres-uanl tirsense-dragoes tlaxcala-fc tomaszow-lwy tondela-panteras torres-vedras-cavaleiros torun-smoki trenque-lauquen-leones trofa-touros tuxpan-molineros tuxtla-jabalies tychy-niedzwiedzie ud-almeria ud-ibiza ud-las-palmas ud-logrones umm-lekhba-leones umm-salal union-de-santa-fe uruapan-cometas ushuaia-mapaches valadares-corujas valencia-cf venado-tuerto-jabalies venados-fc vilagarcia-caimanes vilaverdense-golfinhos villa-gesell-caimanes villa-maria-dragones villahermosa-corsarios villarreal-cf viseu-leoes vitoria-de-guimaraes vitoria-de-setubal vizela-bisontes walbrzych-orly widzew-lodz wieliczka-pioruny wisla-krakow wisla-plock xerez-cd zacatepec-gallos zamora-lobos zamosc-kruki zarate-trovadores zawiercie-kruki zielona-gora-pioruny".split(' '));
const zcSrc=c=>{const s=crestSlug(c.name);return ZC.urls[s]||(ZC_INC.has(s)?'escudos/'+s+'.png':null);};
const crestSlug=s=>String(s).replace(/[łŁøØßæđı]/g,ch=>({'ł':'l','Ł':'L','ø':'o','Ø':'O','ß':'ss','æ':'ae','đ':'d','ı':'i'})[ch]).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
let _zdb=null;
function zcOpen(){return new Promise((res,rej)=>{if(_zdb)return res(_zdb);const r=indexedDB.open('gaffer-escudos',1);r.onupgradeneeded=()=>r.result.createObjectStore('png');r.onsuccess=()=>{_zdb=r.result;_zdb.onclose=()=>{_zdb=null;};res(_zdb);};r.onerror=()=>rej(r.error);});}
async function zcTx(mode,fn){const db=await zcOpen();return new Promise((res,rej)=>{const tx=db.transaction('png',mode),out=fn(tx.objectStore('png'));tx.oncomplete=()=>res(out);tx.onerror=tx.onabort=()=>rej(tx.error||new Error('no se pudo guardar'));});}
function zcUse(slug,blob){if(ZC.urls[slug])URL.revokeObjectURL(ZC.urls[slug]);ZC.urls[slug]=URL.createObjectURL(blob);}
async function zcLoad(){
  try{const all=await zcTx('readonly',s=>({k:s.getAllKeys(),v:s.getAll()}));all.k.result.forEach((k,i)=>zcUse(k,all.v.result[i]));
    if(all.k.result.length&&typeof S!=='undefined'&&S&&typeof render==='function')render();}catch(e){}
}
/* lector de zip: índice central + DecompressionStream; cada archivo se lee por separado */
async function zipEntries(file){
  const tail=new DataView(await file.slice(Math.max(0,file.size-65558)).arrayBuffer());
  let e=tail.byteLength-22;while(e>=0&&tail.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw new Error('el archivo no es un zip válido o está incompleto');
  const n=tail.getUint16(e+10,true),size=tail.getUint32(e+12,true),off=tail.getUint32(e+16,true);
  if(n===0xffff||off===0xffffffff)throw new Error('zip64 no está soportado');
  const buf=await file.slice(off,off+size).arrayBuffer(),d=new DataView(buf),out=[];
  for(let p=0,i=0;i<n;i++){
    if(d.getUint32(p,true)!==0x02014b50)throw new Error('índice del zip dañado');
    const len=d.getUint16(p+28,true),next=p+46+len+d.getUint16(p+30,true)+d.getUint16(p+32,true);
    out.push({name:new TextDecoder().decode(new Uint8Array(buf,p+46,len)),method:d.getUint16(p+10,true),flags:d.getUint16(p+8,true),csize:d.getUint32(p+20,true),off:d.getUint32(p+42,true)});
    p=next;
  }
  return out;
}
async function zipBlob(file,en){
  if(en.flags&1)throw new Error('cifrado');
  const h=new DataView(await file.slice(en.off,en.off+30).arrayBuffer());
  const start=en.off+30+h.getUint16(26,true)+h.getUint16(28,true),raw=file.slice(start,start+en.csize);
  if(en.method===0)return new Blob([await raw.arrayBuffer()],{type:'image/png'});
  if(en.method!==8)throw new Error('compresión no soportada');
  const ab=await new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  return new Blob([ab],{type:'image/png'});
}
/* reduce a 256 px como máximo, sin deformar */
function zcShrink(blob){
  return new Promise((res,rej)=>{const url=URL.createObjectURL(blob),im=new Image();
    im.onload=()=>{URL.revokeObjectURL(url);const k=Math.min(1,256/Math.max(im.width,im.height));if(k===1)return res(blob);
      const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.width*k));cv.height=Math.max(1,Math.round(im.height*k));
      cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cv.toBlob(b=>{cv.width=cv.height=0;b?res(b):rej(new Error('no se pudo redimensionar'));},'image/png');};
    im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('imagen dañada'));};im.src=url;});
}
function zcOverlay(html){
  let o=document.getElementById('zc_ov');
  if(!html){if(o)o.remove();return;}
  if(!o){o=document.createElement('div');o.id='zc_ov';o.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:16px';document.body.appendChild(o);}
  o.innerHTML=`<div class="panel" style="width:100%;max-width:420px;max-height:85vh;overflow:auto">${html}</div>`;
}
async function zcImport(file){
  if(ZC.busy)return;
  if(typeof DecompressionStream==='undefined'){toast('Tu navegador es muy antiguo para leer zip. Actualízalo (iOS 16.4 o posterior).');return;}
  ZC.busy=true;
  const r={ok:0,manual:[],noClub:[],missing:[],errors:[],ignored:0};
  try{
    zcOverlay('<p>Leyendo el zip…</p>');
    const clubs=new Map(S.clubs.map(c=>[crestSlug(c.name),c]));
    const all=await zipEntries(file),pngs=all.filter(e=>/\.png$/i.test(e.name)&&!/(^|\/)(__MACOSX\/|\._)/.test(e.name));
    r.ignored=all.filter(e=>!e.name.endsWith('/')).length-pngs.length;
    let batch=[];
    const flush=async()=>{if(!batch.length)return;const b=batch;batch=[];
      try{await zcTx('readwrite',s=>b.forEach(([k,v])=>s.put(v,k)));b.forEach(([k,v])=>{zcUse(k,v);r.ok++;});}
      catch(e){b.forEach(([k])=>r.errors.push(`${k}: ${e&&e.name==='QuotaExceededError'?'sin espacio en el dispositivo':'no se pudo guardar'}`));}};
    for(let i=0;i<pngs.length;i++){
      const en=pngs[i],base=en.name.split('/').pop().replace(/\.png$/i,''),slug=base.toLowerCase(),c=clubs.get(slug);
      if(!c)r.noClub.push(base+'.png');
      else if(CRESTS[c.name])r.manual.push(c.name);
      else{try{batch.push([slug,await zcShrink(await zipBlob(file,en))]);}catch(e){r.errors.push(`${base}.png: ${e.message}`);}}
      if(batch.length>=25)await flush();
      if(i%25===0){zcOverlay(`<h2>Importando escudos</h2><progress max="${pngs.length}" value="${i}" style="width:100%"></progress><p class="sub">${i} de ${pngs.length}. No cierres el juego.</p>`);await new Promise(q=>setTimeout(q,0));}
    }
    await flush();
    r.missing=S.clubs.filter(c=>!CRESTS[c.name]&&!zcSrc(c)).map(c=>c.name);
  }catch(e){r.errors.push(e&&e.message||'no se pudo leer el archivo');}
  ZC.busy=false;ZC.report=r;render();
  const list=(t,a)=>a.length?`<details><summary>${t}: ${a.length}</summary><p class="sub">${a.map(esc).join('<br>')}</p></details>`:`<p>${t}: 0</p>`;
  zcOverlay(`<h2>Reporte de importación</h2><p>Importados: <b>${r.ok}</b></p>${list('Saltados por escudo manual',r.manual)}${list('Archivos sin club',r.noClub)}${list('Clubes sin escudo',r.missing)}${list('Errores de lectura',r.errors)}<p class="sub">Otros archivos ignorados: ${r.ignored}</p><button class="btn" data-act="zcclose">Cerrar</button>`);
}
async function zcClear(){
  if(!confirm('¿Quitar los escudos importados? Los que cargaste a mano se quedan.'))return;
  try{await zcTx('readwrite',s=>s.clear());}catch(e){toast('No se pudieron quitar.');return;}
  Object.values(ZC.urls).forEach(u=>URL.revokeObjectURL(u));ZC.urls={};toast('Escudos importados eliminados.');render();
}
const _zcCrest=crest;
crest=function(c,size){
  if(c&&!CRESTS[c.name]){const u=zcSrc(c);if(u){size=size||40;return `<img src="${u}" alt="Escudo ${esc(c.name)}" width="${size}" height="${Math.round(size*1.1)}" style="object-fit:contain;flex:none">`;}}
  return _zcCrest.apply(this,arguments);
};
crest._v6=1;
const _zcPanel=crestPanel;
crestPanel=function(){
  const n=Object.keys(ZC.urls).length;
  return `<div class="panel"><div class="hd"><h2>Importar escudos (zip)</h2><span class="sub">${n} importados</span></div>
  <p class="sub">Un PNG por club, nombrado con su slug (por ejemplo, club-america.png). No sustituye los que cargaste a mano.</p>
  <div class="field"><label for="cr_zip">Archivo zip</label><input id="cr_zip" type="file" accept=".zip,application/zip,application/x-zip-compressed"></div>
  ${n?'<button class="btn sm" data-act="zcclear">Quitar escudos importados</button>':''}</div>`+_zcPanel.apply(this,arguments);
};
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='cr_zip'&&S&&t.files&&t.files[0]){const f=t.files[0];t.value='';zcImport(f);}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act^="zc"]');if(!b)return;if(b.dataset.act==='zcclose')zcOverlay('');else if(b.dataset.act==='zcclear')zcClear();});
zcLoad();
