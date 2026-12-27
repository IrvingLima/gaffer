"use strict";
/* ================= nombres reales de 1ª división (mismo orden que T1) y escudos cargados por el usuario ================= */
const REAL={
ES:'Real Madrid|RMA,FC Barcelona|BAR,Atlético de Madrid|ATM,Sevilla FC|SEV,Valencia CF|VAL,Athletic Club|ATH,Real Sociedad|RSO,Villarreal CF|VIL,Real Betis|BET,Celta de Vigo|CEL,CA Osasuna|OSA,Girona FC|GIR,RCD Mallorca|MLL,Deportivo Alavés|ALA,Elche CF|ELC,UD Almería|ALM,Cádiz CF|CAD,Granada CF|GRA,UD Las Palmas|LPA,Rayo Vallecano|RAY',
EN:'Manchester United|MUN,Manchester City|MCI,Liverpool|LIV,Arsenal|ARS,Chelsea|CHE,Tottenham Hotspur|TOT,Newcastle United|NEW,Aston Villa|AVL,Brighton|BHA,West Ham United|WHU,Everton|EVE,Leicester City|LEI,Nottingham Forest|NFO,Southampton|SOU,Wolverhampton|WOL,Bournemouth|BOU,Crystal Palace|CRY,Leeds United|LEE,Burnley|BUR,Sheffield United|SHU',
DE:'Bayern München|FCB,Borussia Dortmund|BVB,Bayer Leverkusen|B04,RB Leipzig|RBL,Eintracht Frankfurt|SGE,VfB Stuttgart|VFB,VfL Wolfsburg|WOB,Borussia Mönchengladbach|BMG,Union Berlin|FCU,Hamburger SV|HSV,SC Freiburg|SCF,Werder Bremen|SVW,1. FC Köln|KOE,Mainz 05|M05,FC Augsburg|FCA,TSG Hoffenheim|TSG,VfL Bochum|BOC,1. FC Heidenheim|HDH',
IT:'AC Milan|MIL,Inter|INT,Juventus|JUV,AS Roma|ROM,Lazio|LAZ,Napoli|NAP,Fiorentina|FIO,Atalanta|ATA,Genoa|GEN,Bologna|BOL,Torino|TOR,Hellas Verona|VER,Udinese|UDI,Cagliari|CAG,Lecce|LEC,Empoli|EMP,Sassuolo|SAS,Parma|PAR,Sampdoria|SAM,Monza|MON',
FR:'Paris Saint-Germain|PSG,Olympique de Marseille|OM,Olympique Lyonnais|OL,AS Monaco|ASM,Lille OSC|LIL,OGC Nice|NIC,Stade Rennais|REN,RC Lens|LEN,FC Nantes|NAN,Girondins de Bordeaux|BOR,Toulouse FC|TFC,Montpellier HSC|MHS,RC Strasbourg|RCS,Stade de Reims|REI,Stade Brestois|BRE,FC Lorient|LOR,FC Metz|MET,Clermont Foot|CLE,Le Havre AC|HAC,Angers SCO|SCO',
PT:'Benfica|SLB,Sporting CP|SCP,FC Porto|FCP,SC Braga|SCB,Vitória de Guimarães|VSC,Rio Ave|RAV,Vitória de Setúbal|VFC,Académica de Coimbra|AAC,Marítimo|MAR,SC Farense|FAR,Famalicão|FAM,Moreirense|MOR,Estoril Praia|EST,FC Arouca|ARO,Boavista|BOA,Portimonense|PTM,Desportivo de Chaves|CHV,Gil Vicente|GIL',
RU:'Spartak Moscú|SPA,CSKA Moscú|CSK,Zenit|ZEN,Lokomotiv Moscú|LOK,FC Krasnodar|KRA,PFC Sochi|SOC,Krylia Sovetov|KSO,Rubin Kazán|RUB,FC Rostov|ROS,Akhmat Grozni|AKH,Ural|URA,Pari NN|PNN,Dynamo Majachkalá|DYM,Amkar Perm|AMK,FC Ufa|UFA,FC Novosibirsk|NOV',
NL:'Ajax|AJA,Feyenoord|FEY,PSV Eindhoven|PSV,AZ Alkmaar|AZ,FC Twente|TWE,FC Utrecht|UTR,FC Groningen|GRO,Vitesse|VIT,Willem II|WIL,SC Heerenveen|HEE,ADO Den Haag|ADO,PEC Zwolle|PEC,Fortuna Sittard|FOR,NAC Breda|NAC,RKC Waalwijk|RKC,VVV-Venlo|VVV,NEC Nijmegen|NEC,FC Emmen|EMM',
TR:'Galatasaray|GS,Fenerbahçe|FB,Beşiktaş|BJK,Trabzonspor|TS,Ankaragücü|ANK,Başakşehir|IBFK,Bursaspor|BUR,Göztepe|GOZ,Konyaspor|KON,Antalyaspor|ANT,Adana Demirspor|ADS,Kayserispor|KAY,Gaziantep FK|GFK,Samsunspor|SAM,Çaykur Rizespor|RIZ,Alanyaspor|ALN,Hatayspor|HTY,Sivasspor|SIV',
BE:'Anderlecht|AND,Club Brugge|CLU,Royal Antwerp|ANT,KAA Gent|GNT,Standard de Lieja|STA,KRC Genk|GNK,KV Mechelen|MEC,Charleroi|CHA,OH Leuven|OHL,KV Kortrijk|KVK,Sint-Truiden|STV,Westerlo|WES,AS Eupen|EUP,KV Oostende|KVO,UR Namur|NAM,RAEC Mons|MNS',
SC:'Celtic|CEL,Rangers|RAN,Heart of Midlothian|HEA,Hibernian|HIB,Aberdeen|ABE,Dundee FC|DUN,Dundee United|DUU,Inverness CT|INV,St Mirren|STM,Kilmarnock|KIL,Motherwell|MOT,Livingston|LIV',
AT:'Austria Wien|FAK,Rapid Wien|RAP,RB Salzburg|RBS,Sturm Graz|STU,Grazer AK|GAK,LASK|LSK,Austria Klagenfurt|AKL,Wacker Innsbruck|WAC,Wolfsberger AC|WOL,SCR Altach|ALT,SV Ried|RIE,TSV Hartberg|HAR',
CH:'FC Basel|FCB,Young Boys|YB,FC Zürich|FCZ,Grasshoppers|GC,Servette|SER,FC Lugano|LUG,FC Luzern|FCL,St. Gallen|FCSG,FC Sion|SIO,Lausanne-Sport|LS,Winterthur|WIN,Yverdon Sport|YVE',
DK:'FC København|FCK,B.93|B93,Brøndby|BIF,FC Midtjylland|FCM,AGF Aarhus|AGF,AaB|AAB,Odense BK|OB,Silkeborg|SIF,Randers FC|RFC,Viborg FF|VFF,Lyngby|LBK,Esbjerg|EFB',
PL:'Legia Warszawa|LEG,Polonia Warszawa|POL,Lech Poznań|LPO,Wisła Kraków|WIS,Cracovia|CRA,Śląsk Wrocław|SLA,Lechia Gdańsk|LGD,Arka Gdynia|ARK,Widzew Łódź|WID,Ruch Chorzów|RCH,Górnik Zabrze|GOR,GKS Katowice|GKS,Pogoń Szczecin|POG,Motor Lublin|MOT,Jagiellonia|JAG,Korona Kielce|KOR,Stal Mielec|STM,Wisła Płock|WPL',
GR:'Panathinaikos|PAO,Olympiacos|OLY,AEK Atenas|AEK,PAOK|PAOK,Aris|ARI,Panachaiki|PNA,Volos|VOL,OFI Creta|OFI,AE Larisa|AEL,PAS Giannina|PAS,PAS Lamia|LAM,Asteras Tripolis|AST,Panetolikos|PNE,Kalamata|KAL',
BR:'São Paulo FC|SAO,Palmeiras|PAL,Corinthians|COR,Flamengo|FLA,Vasco da Gama|VAS,Botafogo|BOT,Fluminense|FLU,Atlético Mineiro|CAM,Cruzeiro|CRU,Grêmio|GRE,Internacional|INT,Athletico Paranaense|CAP,EC Bahia|BAH,Sport Recife|SPT,Fortaleza EC|FOR,Goiás|GOI,Santos FC|SAN,Guarani|GUA,Paysandu|PAY,Cuiabá|CUI',
AR:'Boca Juniors|BOC,River Plate|RIV,Independiente|IND,Racing Club|RAC,San Lorenzo|SLO,Ferro Carril Oeste|FER,Gimnasia LP|GEL,Estudiantes LP|EDL,Newell\'s Old Boys|NOB,Rosario Central|CEN,Belgrano|BEL,Talleres|TAL,Godoy Cruz|GOD,Atlético Tucumán|TUC,Unión de Santa Fe|UNI,Aldosivi|ALD,Central Norte|CNO,Lanús|LAN,Quilmes|QUI,Banfield|BAN',
MX:'Club América|AME,Pumas UNAM|PUM,Cruz Azul|CAZ,Chivas Guadalajara|GUA,Atlas|ATL,CF Monterrey|MTY,Tigres UANL|TIG,Puebla|PUE,Deportivo Toluca|TOL,Club León|LEO,Pachuca|PAC,Club Tijuana|TIJ,Querétaro FC|QRO,Atlético San Luis|ASL,Santos Laguna|SLA,Venados FC|VEN,Tiburones Rojos|VER,Atlante|ATE',
US:'New York City FC|NYC,New York Red Bulls|RBNY,LA Galaxy|LAG,Los Angeles FC|LAFC,Atlanta United|ATL,Seattle Sounders|SEA,Portland Timbers|POR,Inter Miami|MIA,Orlando City|ORL,Chicago Fire|CHI,Houston Dynamo|HOU,FC Dallas|DAL,Philadelphia Union|PHI,D.C. United|DC,New England Revolution|NE,Columbus Crew|CLB,Sporting Kansas City|SKC,Real Salt Lake|RSL,San Diego FC|SD,Nashville SC|NSH',
JP:'Tokyo Verdy|VER,FC Tokyo|TOK,Yokohama F. Marinos|YFM,Kawasaki Frontale|KAW,Urawa Reds|URA,Kashima Antlers|KAS,Kashiwa Reysol|REY,Nagoya Grampus|NAG,Gamba Osaka|GAM,Cerezo Osaka|CER,Vissel Kobe|KOB,Sanfrecce Hiroshima|HIR,Consadole Sapporo|SAP,Vegalta Sendai|SEN,Albirex Niigata|NII,Shimizu S-Pulse|SHI,Avispa Fukuoka|FUK,Kyoto Sanga|KYO,Machida Zelvia|MAC,Fagiano Okayama|OKA',
SA:'Al Hilal|HIL,Al Nassr|NAS,Al Ittihad|ITT,Al Ahli|AHL,Al Shabab|SHB,Al Ettifaq|ETT,Al Raed|RAE,Al Taawoun|TAA,Al Fateh|FAT,Abha Club|ABH,Al Qadsiah|QAD,Al Khaleej|KHA,Al Okhdood|OKH,Damac|DAM,Al Fayha|FAY,Al Wehda|WEH,Al Ansar|ANS,Al Hazem|HAZ',
QA:'Al Sadd|SAD,Al Duhail|DUH,Al Arabi|ARA,Al Rayyan|RAY,Qatar SC|QSC,Al Gharafa|GHA,Al Wakrah|WAK,Umm Salal|UMM,Al Khor|KHO,Al Shamal|SHA,Al Ahli Doha|AHD,Mesaieed|MES'};
/* categorías inferiores: por ciudad (los clubes que no estén aquí conservan su nombre) */
const REAL_CITY={
ES:{'Santander':'Racing de Santander','Zaragoza':'Real Zaragoza','Oviedo':'Real Oviedo','Gijón':'Sporting de Gijón','Valladolid':'Real Valladolid','Albacete':'Albacete Balompié','Tenerife':'CD Tenerife','Córdoba':'Córdoba CF','Málaga':'Málaga CF','Alicante':'Hércules CF','Huesca':'SD Huesca','Lugo':'CD Lugo','Ferrol':'Racing de Ferrol','Burgos':'Burgos CF','Ponferrada':'SD Ponferradina','Eibar':'SD Eibar','Leganés':'CD Leganés','Cartagena':'FC Cartagena','Murcia':'Real Murcia','Badajoz':'CD Badajoz','Logroño':'UD Logroñés','Castellón':'CD Castellón','Tarragona':'Gimnàstic','Jaén':'Real Jaén','La Coruña':'Deportivo de La Coruña','Salamanca':'Unionistas','Sabadell':'CE Sabadell','Alcorcón':'AD Alcorcón','Huelva':'Recreativo de Huelva','Jerez':'Xerez CD','Ceuta':'AD Ceuta','Pontevedra':'Pontevedra CF','Mérida':'AD Mérida','Fuenlabrada':'CF Fuenlabrada','Algeciras':'Algeciras CF','Ibiza':'UD Ibiza','Toledo':'CD Toledo','Marbella':'Marbella FC'},
EN:{'Bristol':'Bristol City','Cardiff':'Cardiff City','Swansea':'Swansea City','Norwich':'Norwich City','Ipswich':'Ipswich Town','Reading':'Reading FC','Derby':'Derby County','Coventry':'Coventry City','Stoke':'Stoke City','Hull':'Hull City','Preston':'Preston North End','Blackburn':'Blackburn Rovers','Middlesbrough':'Middlesbrough','Sunderland':'Sunderland','Watford':'Watford','Millwall':'Millwall','Luton':'Luton Town','Plymouth':'Plymouth Argyle','Oxford':'Oxford United','Cambridge':'Cambridge United','Blackpool':'Blackpool','Huddersfield':'Huddersfield Town','Rotherham':'Rotherham United','Barnsley':'Barnsley','Wigan':'Wigan Athletic','Bolton':'Bolton Wanderers','Bradford':'Bradford City','Charlton':'Charlton Athletic','Wrexham':'Wrexham AFC','Lincoln':'Lincoln City','Peterborough':'Peterborough United','Wycombe':'Wycombe Wanderers','York':'York City','Mansfield':'Mansfield Town'},
DE:{'Hannover':'Hannover 96','Nürnberg':'1. FC Nürnberg','Düsseldorf':'Fortuna Düsseldorf','Karlsruhe':'Karlsruher SC','Kiel':'Holstein Kiel','Paderborn':'SC Paderborn','Magdeburg':'1. FC Magdeburg','Darmstadt':'SV Darmstadt 98','Fürth':'Greuther Fürth','Rostock':'Hansa Rostock','Dresden':'Dynamo Dresden','Braunschweig':'Eintracht Braunschweig','Bielefeld':'Arminia Bielefeld','Münster':'Preußen Münster','Essen':'Rot-Weiss Essen','Duisburg':'MSV Duisburg','Aachen':'Alemannia Aachen'},
IT:{'Palermo':'Palermo FC','Bari':'SSC Bari','Catania':'Catania FC','Brescia':'Brescia','Cremona':'Cremonese','Pisa':'Pisa SC','Perugia':'Perugia','Cosenza':'Cosenza','Salerno':'Salernitana','Venezia':'Venezia FC','Modena':'Modena FC','Spezia':'Spezia','Como':'Como 1907','Pescara':'Pescara','Vicenza':'LR Vicenza','Padova':'Padova','Avellino':'Avellino'},
FR:{'Amiens':'Amiens SC','Caen':'SM Caen','Dijon':'Dijon FCO','Grenoble':'Grenoble Foot','Guingamp':'EA Guingamp','Auxerre':'AJ Auxerre','Ajaccio':'AC Ajaccio','Bastia':'SC Bastia','Sochaux':'FC Sochaux','Troyes':'ESTAC Troyes','Nancy':'AS Nancy','Saint-Étienne':'AS Saint-Étienne','Rodez':'Rodez AF','Laval':'Stade Lavallois'},
MX:{'Morelia':'Atlético Morelia','Culiacán':'Dorados de Sinaloa','Hermosillo':'Cimarrones','Oaxaca':'Alebrijes','Zacatecas':'Mineros de Zacatecas','Tampico':'Jaiba Brava','Ciudad Juárez':'FC Juárez','Mazatlán':'Mazatlán FC','Aguascalientes':'Necaxa','Celaya':'Celaya FC','Tepic':'Coras de Tepic','Tlaxcala':'Tlaxcala FC','Durango':'Alacranes de Durango','Saltillo':'Saltillo FC'}};
const REAL_SET=new Set();
Object.values(REAL).forEach(s=>s.split(',').forEach(x=>REAL_SET.add(x.split('|')[0])));
Object.values(REAL_CITY).forEach(o=>Object.values(o).forEach(x=>REAL_SET.add(x)));
function applyRealNames(){
  if(!S||!S.clubs||S.realNames)return;
  const slots=identSlots(),count={},seen={};
  S.clubs.forEach(c=>{
    const sl=slots[c.id];if(!sl||c.custom||c.cc!==sl[0]){seen[c.short]=1;return;}
    const [cc,ti,i]=sl;let name,short;
    if(ti===0){const r=(REAL[cc]||'').split(',')[i];if(r)[name,short]=r.split('|');}
    else{name=(REAL_CITY[cc]||{})[c.city];if(name&&count[cc+name])name=null;}
    if(!name){seen[c.short]=1;return;}
    count[cc+name]=1;const old=c.suf;
    if(c.stad&&old&&c.stad.includes(old))c.stad='Estadio de '+c.city;
    c.suf=c.name=name;
    if(!c.shortCustom)c.short=short&&!seen[short]?short:shortFor(c.city,name.replace(/^(FC|CD|UD|AD|SD|SC|AC|AS|CA) /,''),seen);
    seen[c.short]=1;
  });
  S.realNames=1;
}
/* ---------- escudos propios: imágenes que carga el usuario, guardadas solo en su dispositivo ---------- */
var CREST_KEY='gaffer.crests';
var CRESTS={};
try{CRESTS=JSON.parse(localStorage.getItem(CREST_KEY))||{};}catch(e){}
const crestNorm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(fc|cf|cd|ud|sc|ac|as|club|de|real)\b/g,'').replace(/[^a-z0-9]/g,'');
function crestSave(){try{localStorage.setItem(CREST_KEY,JSON.stringify(CRESTS));return true;}catch(e){return false;}}
function crestFile(file,name){
  return new Promise(res=>{const url=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{const k=Math.min(1,96/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.width*k));cv.height=Math.max(1,Math.round(im.height*k));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(url);CRESTS[name]=cv.toDataURL('image/png');res(true);};
    im.onerror=()=>{URL.revokeObjectURL(url);res(false);};im.src=url;});
}
/* cada archivo se asigna al club cuyo nombre coincide con el nombre del archivo */
async function crestBulk(files){
  const by=[];S.clubs.forEach(c=>{const full=String(c.name).toLowerCase().replace(/[^a-z0-9]/g,'');by.push([full,c.name],[crestNorm(c.name),c.name]);});
  let ok=0;const miss=[];
  for(const f of files){const base=f.name.replace(/\.[^.]+$/,''),full=base.toLowerCase().replace(/[^a-z0-9]/g,''),n=crestNorm(base);
    const hit=by.find(x=>x[0]===full)||by.find(x=>x[0]&&x[0]===n);
    if(hit&&await crestFile(f,hit[1]))ok++;else miss.push(f.name);}
  return {ok,miss,saved:crestSave()};
}
function crestInit(){
  if(typeof crest!=='function'||crest._v6)return;
  const _cr=crest;crest=function(c,size){size=size||40;const img=c&&(CRESTS[c.ck||c.name]||CRESTS[c.name]);return img?`<img src="${img}" alt="Escudo ${esc(c.name)}" width="${size}" height="${Math.round(size*1.1)}" style="object-fit:contain;flex:none">`:_cr(c,size);};crest._v6=1;
}
function crestPanel(){
  const c=userClub();
  return `<div class="panel"><div class="hd"><h2>Escudos con tus imágenes</h2><span class="sub">${Object.keys(CRESTS).length} cargados</span></div>
  <p class="sub">Se guardan solo en este dispositivo. En «Varios a la vez», nombra cada archivo como el club (por ejemplo, <b>Club América.png</b>).</p>
  <div class="field"><label for="cr_one">Escudo de ${esc(c.name)}</label><input id="cr_one" type="file" accept="image/*"></div>
  <div class="field"><label for="cr_many">Varios a la vez</label><input id="cr_many" type="file" accept="image/*" multiple></div>
  <button class="btn sm" data-act="crclear">Quitar los cargados a mano</button></div>`;
}
if(typeof document!=='undefined'){
  document.addEventListener('change',async e=>{const t=e.target;if(!t||!S||!t.files||!t.files.length)return;
    if(t.id==='cr_one'){const ok=await crestFile(t.files[0],userClub().name);toast(ok&&crestSave()?'Escudo cargado.':'No se pudo cargar la imagen.');render();}
    else if(t.id==='cr_many'){const r=await crestBulk([...t.files]);toast(`${r.ok} escudos cargados${r.miss.length?`; sin coincidencia: ${r.miss.slice(0,4).join(', ')}`:''}${r.saved?'':'. No hay espacio para guardarlos'}.`);render();}
  });
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="crclear"]');if(b){CRESTS={};crestSave();render();}});
}
