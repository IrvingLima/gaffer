"use strict";
/* ================= importación de escudos en lote (zip) · se guardan solo en este dispositivo ================= */
/* Los importados van en su propia base (no toca partidas). Los cargados a mano (CRESTS) tienen prioridad. */
const ZC={urls:{},busy:false,report:null};
/* escudos incluidos en el juego (escudos/<slug>.png). Prioridad: a mano > importado > incluido > generado */
const ZC_INC=new Set("aab aabenraa-hajer abakan-cosacos aberdeen abha-club abu-hamour-condores academica-de-coimbra acapulco-zorros ad-alcorcon ad-ceuta ad-merida agf-aarhus ahad-trovadores ain-khaled-zorros airdrie-stags ajuda-panteras akhmat-grozni al-ahli al-ahli-doha al-ansar al-arabi al-aziziyah-vikingos al-baha-piratas al-daayen-truenos al-duhail al-duhail-norte-condores al-ettifaq al-fateh al-fayha al-gharafa al-gharrafa-norte-caimanes al-hazem al-hilal al-hilal-zorros al-ittihad al-khaleej al-kharaitiyat-condores al-khor al-mamoura-cometas al-messila-zorros al-nasr-zorros al-nassr al-okhdood al-qadsiah al-raed al-rayyan al-sadd al-sailiya-caimanes al-shabab al-shahaniya-truenos al-shamal al-taawoun al-thumama-bisontes al-ula-truenos al-waab-trovadores al-wakrah al-wehda al-wukair-centellas alacranes-de-durango albacete-balompie albion-ramblers alcains-tubaroes alcala-condores alcoy-leones aldosivi alebrijes algeciras-cf alloa-owls almendralejo-tiburones alverca-cometas amarante-panteras amkar-perm amora-corsarios anadia-golfinhos anapa-linces angarsk-renos annan-thunder antequera-trovadores aranda-cometas arar-trovadores arbroath-miners arka-gdynia armavir-cometas arzamas-halcones astorga-piratas astracan-halcones athletic-club atlante atlas atletico-de-madrid atletico-morelia atletico-san-luis atletico-tucuman atlixco-molineros aveiro-falcoes aves-tubaroes avila-zorros ayr-anchors azul-halcones b-93 badalona-panteras badr-lobos bahia-blanca-aurinegros balcarce-vikingos banfield barnaul-cometas barreirense-cavaleiros baza-tiburones beira-mar-gavioes beja-cometas belgorod-cometas belgrano benfica berazategui-vikingos berwick-miners betanzos-centellas bielsko-rysie bin-mahmoud-tiburones birobidzhan-cometas bisha-lobos boavista boca-juniors brabrand-ravne braganca-panteras bratsk-halcones brechin-miners briansk-cosacos brondby burgos-cf bydgoszcz-pioruny bytom-pioruny ca-osasuna caceres-corsarios cadiz-cf calahorra-gallos caldas-golfinhos campana-tiburones campeche-cometas canuelas-condores catamarca-toros cd-badajoz cd-castellon cd-leganes cd-lugo cd-tenerife celaya-fc celaya-sur-vikingos celta-de-vigo celtic central-norte ceres-zorros cf-fuenlabrada cf-monterrey cheboksary-bisontes cheliabinsk-halcones chelm-rysie chihuahua-mapaches chilpancingo-vikingos chita-aguilas chivas-guadalajara chivilcoy-halcones cieza-condores cimarrones cinfaes-panteras club-america club-leon club-tijuana clyde-norte-hares coatzacoalcos-caimanes colima-leones comitan-condores concordia-molineros coras-de-tepic cordoba-califas cordoba-cf corrientes-lobos cove-owls covilha-golfinhos cowdenbeath-foxes cracovia cruz-azul cska-moscu cuenca-colgados cuernavaca-vikingos czestochowa-jelenie damac dawadmi-dragones dawmat-condores deportivo-alaves deportivo-de-la-coruna deportivo-toluca desportivo-de-chaves dorados-de-sinaloa dos-hermanas-jabalies dukhan-truenos dumbarton-beavers dundee-fc dundee-united dunfermline-falcons dynamo-majachkala east-fife-bisons ecija-condores edimburgo-sur-stags elblag-kruki elche-cf elgin-bisons elista-cohetes ensenada-toros esbjerg escobar-linces esperanza-bisontes esposende-javalis estoril-praia estudiantes-lp evora-relampagos ezeiza-mapaches fafe-cometas falkirk-comets famalicao fc-arouca fc-barcelona fc-cartagena fc-juarez fc-kobenhavn fc-krasnodar fc-midtjylland fc-novosibirsk fc-porto fc-rostov fc-ufa felgueiras-tubaroes ferro-carril-oeste florencio-varela-truenos forfar-thunder fraserburgh-owls fredericia-saeler frederikshavn-raeve gandia-linces gelendzhik-osos getxo-gallos gil-vicente gimnasia-lp girona-fc gks-katowice gliwice-zubry glogow-sokoly godoy-cruz gondomar-lobos gornik-zabrze gorzow-jelenie granada-cf greenock-pikes gretna-hares greve-ulve grudziadz-rycerze guadalajara-zorros gualeguaychu-condores haderslev-vikinger hafar-condores hail-linces hamilton-beavers haro-condores heart-of-midlothian helsingor-ravne hercules-cf herlev-raeve hibernian hillerod-ravne hjorring-saeler hobro-ravne holbaek-falke horsens-raeve hvidovre-tyre iguala-centellas ikast-orne independiente inverness-ct irapuato-centellas irkutsk-linces ituzaingo-caimanes ivanovo-cometas jabarovsk-bisontes jagiellonia jaiba-brava jastrzebie-sokoly jelenia-gora-sokoly jizan-corsarios jubail-jabalies jujuy-lobos-jujenos junin-turf kaliningrado-aguilas kalisz-rycerze kaluga-aguilas keith-falcons kemerovo-cosacos khafji-zorros kilmarnock kirov-halcones koge-hajer kolding-ravne kolobrzeg-pioruny komsomolsk-osos konin-sokoly korona-kielce korsor-lover kostroma-cohetes koszalin-pioruny krasnoyarsk-cohetes krosno-zubry krylia-sovetov kurgan-tigres kursk-tigres la-linea-bisontes la-paz-zorros la-rioja-piratas lamego-dragoes lanus layla-dragones lech-poznan lechia-gdansk leczna-rycerze legia-warszawa legnica-pioruny leiria-cometas leixoes-panteras lemvig-vikinger leszno-sokoly linares-corsarios lipetsk-cohetes livingston llerena-zorros lobos-tiburones lokomotiv-moscu lomza-orly lorca-lobos los-mochis-condores lourinha-javalis lubin-smoki lujan-halcones lusail-centellas lusitania-linces lyngby machico-raposas madalena-galos madinat-khalifa-bisontes mafra-oncas magnitogorsk-linces malaga-cf manzanillo-centellas maritimo matamoros-corsarios mazatlan-fc melilla-faros mercedes-mapaches merlo-buhos mesaieed mexicali-mapaches middelfart-orne minatitlan-bisontes mineros-de-zacatecas mirandela-tubaroes montijo-gavioes montrose-miners moreirense moron-gallitos motherwell motor-lublin muaither-molineros muhayil-halcones murmansk-cohetes myslowice-jelenie naestved-vikinger najran-linces nalchik-cometas necaxa necochea-caimanes neuquen-panteras newell-s-old-boys nibe-vikinger nizhnekamsk-bisontes novorosiisk-cohetes nowy-sacz-rycerze nuevo-laredo-molineros nyborg-ulve nykobing-ravne nysa-niedzwiedzie odemira-lobos odense-bk odivelas-galos olavarria-tiburones old-airport-toros oliveira-de-azemeis-corsarios oliveira-do-bairro-relampagos olstykke-hjorte olsztyn-kruki omsk-cosacos opole-pioruny orel-truenos orenburgo-renos oriental-touros orihuela-jabalies orizaba-zorros ostroleka-rycerze ostrow-smoki pachuca pachuca-sur-trovadores pacos-corsarios parana-condores pari-nn partick-kestrels pedras-rubras-leoes penafiel-gavioes penza-cosacos pergamino-gallos peterhead-beavers petrozavodsk-cohetes pevidem-golfinhos pfc-sochi pila-orly pilar-jabalies pinhal-novo-javalis plonsk-wilki pogon-szczecin polonia-warszawa ponta-delgada-falcoes portimonense posadas-corsarios poza-rica-linces praiense-galos przemysl-smoki pskov-renos puebla puerto-vallarta-dragones pumas-unam qatar-sc qatif-mapaches queretaro-fc quilmes qunfudhah-corsarios qurayyat-bisontes rabigh-caimanes raciborz-lwy racing-club racing-de-ferrol racing-de-santander radom-rysie rafaela-dragones rafha-vikingos raith-anchors randers-fc rangers ras-tanura-jabalies rayo-vallecano rcd-mallorca real-betis real-madrid real-murcia real-oviedo real-sociedad real-valladolid real-zaragoza reconquista-lobos recreativo-de-huelva resistencia-mapaches reynosa-panteras riazan-osos ribe-falke ringsted-orne rio-ave rio-cuarto-piratas rio-gallegos-lobos river-plate rosario-central roskilde-hjorte rubin-kazan ruch-chorzow rybnik-sokoly rzeszow-zubry sabya-corsarios sacavem-gavioes sakaka-trovadores salina-cruz-zorros saltillo-fc san-juan-verdinegros san-lorenzo san-luis-condores san-nicolas-leones san-rafael-vikingos sanok-jelenie santa-comba-oncas santana-raposas santarem-tubaroes santiago-del-estero-vikingos santos-laguna saransk-aguilas saratov-cosacos sc-braga sc-farense sd-eibar sd-huesca sd-ponferradina seixal-leoes serta-relampagos sevilla-fc shaqra-linces sharurah-leones siedlce-kruki sieradz-zubry silkeborg skagen-tyre skierniewice-zubry skive-ravne slagelse-saeler slask-wroclaw slupsk-lwy smolensk-truenos soro-vikinger sosnowiec-orly spartak-moscu sporting-cp sporting-de-gijon st-mirren stal-mielec stargard-rycerze stavropol-lobos stenhousemuir-vikings stirling-foxes stranraer-kestrels struer-bjorne sunchales-piratas suwalki-jelenie svendborg-ravne swinoujscie-rycerze syktyvkar-lobos taastrup-falke tabuk-zorros taganrog-halcones taif-panteras talleres tambov-osos tandil-serranos tapachula-linces tarnow-pioruny tathlith-trovadores taxco-buhos tehuacan-trovadores temperley-leones the-pearl-zorros thisted-hjorte tiburones-rojos tigre-matadores tigres-uanl tirsense-dragoes tiumen-truenos tlaxcala-fc tomaszow-lwy tomsk-cohetes tondela-panteras tonder-tyre torres-vedras-cavaleiros torun-smoki trenque-lauquen-leones trofa-touros tula-tigres turaif-lobos tuxpan-molineros tuxtla-jabalies tver-halcones tychy-niedzwiedzie ud-almeria ud-ibiza ud-las-palmas ud-logrones ulan-ude-linces umm-lekhba-leones umm-salal unaiza-toros union-de-santa-fe ural uruapan-cometas ushuaia-mapaches valadares-corujas valencia-cf varde-saeler vejgaard-vikinger vejle-falke veliky-novgorod-cohetes venado-tuerto-jabalies venados-fc viborg-ff vilagarcia-caimanes vilaverdense-golfinhos villa-gesell-caimanes villa-maria-dragones villahermosa-corsarios villarreal-cf viseu-leoes vitoria-de-guimaraes vitoria-de-setubal vizela-bisontes vladikavkaz-tigres vladimir-cometas vladivostok-tigres vologda-tigres voronezh-halcones wadi-ad-dawasir-buhos walbrzych-orly widzew-lodz wieliczka-pioruny wisla-krakow wisla-plock xerez-cd yanbu-dragones yaroslavl-osos yazan-piratas zacatepec-gallos zamora-lobos zamosc-kruki zarate-trovadores zawiercie-kruki zenit zielona-gora-pioruny".split(' '));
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
