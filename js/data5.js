"use strict";
/* ================= ampliación: Japón (año natural), Arabia Saudí y Catar (temporada agosto-mayo) =================
   Ventanas reales: J.League ene-mar y jul-ago; Arabia y Catar julio-septiembre y enero. */
(function(){
const mk=(cc,nm,names,sizes,rng,start,end,brk,win,ud,tv,cal)=>({cc,nm,cal:!!cal,t:sizes.map((n,i)=>[names[i],n,rng[i]]),start,end,brk,win,ud,tv});
LEAGUES.push(
 mk('JP','Japón',['J1 League','J2 League','J3 League','Liga Regional'],[20,20,14,14],[[60,74],[50,60],[40,50],[32,40]],[2,22],[12,6],[],[[1,9,3,31],[7,15,8,20]],3,0.8,true),
 mk('SA','Arabia Saudí',['Liga Profesional','Primera División','Segunda División','Tercera División'],[18,14,10,10],[[58,76],[46,58],[36,46],[28,36]],[8,25],[5,30],[],[[7,1,9,2],[1,1,2,2]],2,1.2),
 mk('QA','Catar',['Liga de las Estrellas','Segunda División','Tercera División','Cuarta División'],[12,8,8,8],[[52,68],[42,52],[34,42],[28,34]],[8,15],[5,15],[],[[7,1,9,1],[1,1,1,31]],2,0.9)
);
LEAGUES.forEach(L=>{LG_BY_CC[L.cc]=L;});LG_BY_CC.QA.spread=true; // 22 jornadas repartidas de agosto a mayo
Object.assign(T1,{
JP:[['Tokio','Verdes','#1f8a3c',W],['Tokio','Torre','#1a3a8c','#d4161d'],['Yokohama','Marineros','#1a3a8c',W],['Kawasaki','Frontera','#6cabdd',K],['Urawa','Rubíes','#d4161d',K],['Kashima','Astas','#7a1f3a',W],['Kashiwa','Girasoles','#f2c200',K],['Nagoya','Orcas','#d4161d','#f2c200'],['Osaka','Garra','#1a3a8c',K],['Osaka','Cerezos','#f26b1d','#d4161d'],['Kobe','Velas','#7a1f3a',K],['Hiroshima','Flechas','#5b2a86',W],['Sapporo','Nieves','#d4161d',K],['Sendai','Estrellas','#f2c200','#1a3a8c'],['Niigata','Cisnes','#f26b1d','#1a3a8c'],['Shizuoka','Pulso','#f26b1d',W],['Fukuoka','Avispas','#1a3a8c','#f2c200'],['Kioto','Púrpuras','#5b2a86',W],['Machida','Halcones','#1f8a3c','#1a3a8c'],['Okayama','Faisanes','#d4161d','#1f8a3c']],
SA:[['Riad','Media Luna','#1a3a8c',W],['Riad','Victoria','#f2c200','#1a3a8c'],['Yeda','Tigres','#f2c200','#1a3a8c'],['Yeda','Caballeros','#1f8a3c',W],['Riad','Juventud',W,'#1f8a3c'],['Dammam','Pacto','#1f8a3c',W],['Burayda','Pioneros','#d4161d',W],['Burayda','Cooperación','#f2c200',K],['Hofuf','Conquista','#1f8a3c','#f2c200'],['Abha','Cumbres','#d4161d',W],['Jobar','Dunas','#f2c200',K],['Saihat','Golfo','#1a3a8c','#f2c200'],['Nayran','Zanjas','#d4161d','#1f8a3c'],['Jamis','Dátiles','#7a1f3a',W],['Almajmaa','Palmeras','#f2c200','#1a3a8c'],['Meca','Unidad','#1f8a3c','#1a3a8c'],['Medina','Auxiliares','#f26b1d',K],['Rass','Firmeza','#d4161d','#f2c200']],
QA:[['Doha','Jefes','#d4161d',W],['Doha','Cometas','#7a1f3a',W],['Doha','Garzas','#1f8a3c',W],['Rayán','Perlas','#d4161d',K],['Doha','Árabes','#1a3a8c',W],['Doha','Nómadas','#f2c200','#7a1f3a'],['Wakrah','Pescadores','#6cabdd',W],['Umm Salal','Halcones','#1f8a3c','#f2c200'],['Jor','Faros','#f26b1d',W],['Shamal','Vientos','#1a3a8c','#6cabdd'],['Doha','Orgullo','#d4161d','#1a3a8c'],['Mesaieed','Petroleros','#141414','#f2c200']]
});
Object.assign(T2CITY,{
JP:'Chiba,Saitama,Tokushima,Matsumoto,Kofu,Shonan,Toyama,Kanazawa,Tochigi,Mito,Yamagata,Fukushima,Iwaki,Morioka,Kumamoto,Nagasaki,Oita,Kagoshima,Matsuyama,Takamatsu',
SA:'Taif,Tabuk,Hail,Yazan,Yanbu,Unaiza,Al Baha,Arar,Sakaka,Najran,Dawadmi,Khafji,Jubail,Qatif',
QA:'Lusail,Al Daayen,Dukhan,Al Shahaniya,Muaither,Madinat Khalifa,Al Thumama,Al Sailiya'});
Object.assign(T3CITY,{
JP:'Nagano,Gifu,Tottori,Matsue,Yamaguchi,Kochi,Miyazaki,Saga,Fujieda,Numazu,Nara,Akita,Aomori,Iwate',
SA:'Dawmat,Al Ula,Rafha,Turaif,Sharurah,Bisha,Layla,Ras Tanura,Hafar,Qurayyat',
QA:'Al Kharaitiyat,Old Airport,The Pearl,Al Mamoura,Al Aziziyah,Abu Hamour,Al Wukair,Al Nasr'});
Object.assign(T4CITY,{
JP:'Tsu,Otsu,Wakayama,Kitakyushu,Sasebo,Hachinohe,Sakata,Tsuruoka,Hakodate,Tomakomai,Kushiro,Obihiro,Oyama,Tsukuba',
SA:'Badr,Ahad,Rabigh,Qunfudhah,Jizan,Sabya,Muhayil,Tathlith,Wadi ad-Dawasir,Shaqra',
QA:'Al Messila,Al Waab,Bin Mahmoud,Al Gharrafa Norte,Ain Khaled,Al Hilal,Umm Lekhba,Al Duhail Norte'});
Object.assign(T2SUF,{
JP:['Atlético','Deportivo','Unión','FC','Sporting','Halcones','Samuráis','Dragones','Cerezos','Tigres'],
SA:['Al','Club','Unidos','Halcones','Dunas','Palmeras','Oasis','Sultanes','Caballeros','Estrellas'],
QA:['Al','Club','Unidos','Halcones','Perlas','Dunas','Oasis','Faros','Caballeros','Estrellas']});
Object.assign(CUP_NAMES,{JP:'Copa del Emperador',SA:'Copa del Rey Salmán',QA:'Copa del Emir'});
})();
