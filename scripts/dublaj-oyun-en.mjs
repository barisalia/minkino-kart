// Dublaj metinlerini uygulamanın kullandığı sözlüklerden çıkarır. Ağ erişimi yok.
import {buildSync} from 'esbuild';
import fs from 'node:fs';
import {runInNewContext} from 'node:vm';
const json=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const paketler=Object.fromEntries(fs.globSync('content/sorular/*/*.json').map(f=>[f,json(f)]));
function yukle(girdi,bolum){
  const kod=buildSync({stdin:{contents:girdi,resolveDir:process.cwd(),loader:'ts'},platform:'node',bundle:true,format:'cjs',write:false,
    define:{'import.meta.glob':'soruDosyalariOku'},logLevel:'silent'}).outputFiles[0].text;
  const m={exports:{}};
  runInNewContext(kod,{module:m,structuredClone,location:{pathname:'/'+bolum+'/'},localStorage:{getItem:k=>k==='minkino-dil'?'en':null},
    soruDosyalariOku:y=>typeof y==='string'&&y.includes('content/sorular')?paketler:{},console});
  return m.exports;
}
const {metinCevir:et}=yukle("export * from './src/dil';",'canlan');
const {metinCevir:oy}=yukle("export * from './src/dil';",'giysin');
const {okulKonusani,okulSozleri,defterSesMetinleri,doktorSozleri,doktorKonusani,pollySayiyor}=yukle("export * from './hazirlik/src/ingilizce-sozler'; export * from './deney/src/defter/sozler'; export * from './doktor/src/ingilizce-sozler';",'hazirlik');
const {KARTLAR,TEMALAR,kart,refCoz,tumIcerikDosyalari,MINO,minoCumle,kartSesi,seciliMetinler,metin,pazarCumleleri}=yukle("export * from './src/engine/katalog';export * from './src/audio/cumleler';export * from './src/audio/metin';export * from './pazar/src/istek';",'kartlar');
const tum={},eksik=[];
const norm=s=>s.replace(/\s+/g,' ').trim();
function ekle(alan,kim,s,id,karakter=''){
  if(!s)return;
  const metin=norm(s);
  if(/[çğıöşüİÇĞÖŞÜ{}]/.test(metin.replaceAll('Zıpzıp',''))){eksik.push({alan,id,metin});return}
  const raf=tum[alan]??=new Map();
  const kod=karakter+'|'+metin;
  if(raf.has(kod)){
    if(raf.get(kod).kim!==kim)throw Error('Farklı konuşanlar: '+alan+' '+id+' '+metin);
    return;
  }
  raf.set(kod,{kim,metin,yer:alan+'.'+id,karakter});
}
const tara=(v,cb,key='')=>{if(typeof v==='string')cb(v,key);else if(v&&typeof v==='object')for(const [k,s] of Object.entries(v))tara(s,cb,key?key+'.'+k:k)};
for(const [k,v] of Object.entries(json('content/canlan.json'))){
  if(['aciklama','puan','mod_ad','benim'].includes(k))continue;
  tara(v,(s,ad)=>ekle('canlan','ortak',et(k==='resimler'?(ad==='bulut'?'Cloud':s)+'!':s),k+'.'+ad));
}
for(const s of ['Dört!', 'Beş!', 'Altı!', 'Yedi!', 'Sekiz!', 'Dokuz!', 'On!', 'Kare!', 'Üçgen!'])
  ekle('canlan','ortak',et(s),'nokta.'+s);
for(const [ad,s] of Object.entries(okulSozleri)){
  if(!fs.existsSync('assets/hazirlik/ses/'+ad+'.mp3')||['kino_kikirdi','kres_gosteri_lokum'].includes(ad))continue;
  const kim=okulKonusani(ad);
  ekle('hazirlik',kim,s,ad,kim);
  if(['ritim_sende','kres_bando_kose','mino_beste_yap','mino_beste_degistir','kres_bando_ustune','mino_ritim_ipucu','ritim_yeniden'].includes(ad))
    ekle('muzik-odasi',kim,s,ad,kim);
}
for(const eser of ['siir','sahne'])for(const [i,s] of json('hazirlik/src/'+eser+'-en.json').entries())
  ekle('hazirlik',s.kim,s.metin,eser+'.'+(i+1),s.kim);
for(const f of fs.globSync('matematik/src/*sozler.json')){
  for (const [id,tr] of Object.entries(json(f)))if(tr)ekle('matematik','ogretmen',et(tr),f.split(/[\\/]/).pop()+'.'+id);
}
for(const n of Array.from({length:10},(_,i)=>i+1))ekle('matematik','ogretmen',String(n),'sayi.'+n);
// 11-20 rakamla okunur ('11'); dersteki 'Eleven!' kaydını paylaşır (dublaj-en.mjs, ayniKayit).
const onlar=['Eleven!','Twelve!','Thirteen!','Fourteen!','Fifteen!','Sixteen!','Seventeen!','Eighteen!','Nineteen!','Twenty!'];
onlar.forEach((s,i)=>ekle('matematik','ogretmen',String(i+11),'sayi.'+(i+11)));
for(const f of fs.globSync('deney/src/**/*sozler.json')){
  for(const [ad,tr] of Object.entries(json(f)))ekle('deney',ad.startsWith('k-')?'kino':'ogretmen',et(tr),ad);
}
for (const {id,kim,metin:t} of defterSesMetinleri())ekle('deney',kim==='ceren'?'ogretmen':kim,et(t),id);
for(const [k,v] of Object.entries(json('content/giysin.json')))if(['mino','kino','giysi'].includes(k))
  tara(v,(s,ad)=>ekle('giysin',k==='kino'?'kino':'ortak',oy(s),k+'.'+ad,k==='kino'?'kino':''));
ekle('giysin','kino','I’m going to build a snowman!','kar.giris','kino');
for(const [i,s] of ['Biggest first','Now the middle one','Smallest on top','Let’s decorate','Follow the pattern','Choose a hat','Who’s here?','Smile!','In your album!'].entries())
  ekle('giysin','ortak',s,'kar.'+i);
// Sesli Maceralar: herkes kendi sesiyle (src/audio/konusma.ts, MACERA_SESI). Anlatıcı Ceren kayıtlarda 'nehir', Mila
// 'lokumun-arkadasi' adıyla durur. Kodda cevir(tr, en) ile yazılan söz oradaki İngilizcesiyle, kalanlar sözlükten.
{
  const kod=['ates','ates-yanki','ates-yelken','posta','posta-plan','posta-tren','salincak','dogumgunu'].map(f=>fs.readFileSync('macera/src/'+f+'.ts','utf8'));
  const T=`'(?:[^'\\\\]|\\\\.)+'|"(?:[^"\\\\]|\\\\.)+"`,al=s=>s.slice(1,-1).replace(/\\(.)/g,'$1');
  const koddaki=new Map(),ham=new Set();
  for(const s of kod){
    for(const x of s.matchAll(new RegExp(`\\b(?:cevir|dilde)\\(\\s*(${T})\\s*,\\s*(${T})`,'g')))koddaki.set(al(x[1]),al(x[2]));
    for(const x of s.matchAll(new RegExp(`\\banlat\\((${T})\\)`,'g')))ham.add(al(x[1]));
  }
  // Doğum Günü: eski ad -> yeni ad (DG_TR_AD, DG_EN_AD)
  const harita=ad=>new Map([...kod.at(-1).split('const '+ad)[1].split('};')[0].matchAll(new RegExp(`(${T}):\\s*(${T}),`,'g'))].map(x=>[al(x[1]),al(x[2])]));
  const yeniTr=harita('DG_TR_AD'),yeniEn=harita('DG_EN_AD');
  if(yeniTr.size!==yeniEn.size||!yeniEn.size)throw Error('Doğum Günü sözleri okunamadı.');
  // 'İnek! Möö!' gibi birleşikler parça parça çevrilir.
  const cevrilen=s=>koddaki.get(s)??((p=>p&&p.every(x=>koddaki.has(x)||koddaki.has(x+'!'))?p.map(x=>koddaki.get(x+'!')??koddaki.get(x)+'!').join(' '):undefined)(/!/.test(s)&&s.split('!').map(x=>x.trim()).filter(Boolean)))??et(s);
  const mc=(kisi,kim,s,id)=>ekle('macera',kim,s,kisi+'.'+id,kisi);
  const an=json('content/macera-anlatici.json'),eg=json('content/macera-ege.json'),sl=json('content/macera-salincak.json'),
    ba=json('content/macera-banyo.json'),el=json('content/macera-elektrik.json'),dg=json('content/macera.json');
  const eskiAd=/\b(Ada|Can|Ege)\b/;
  for(const [ad,v] of Object.entries({banyo:ba.mino,elektrik:el.mino,ege:eg.mino,salincak:sl.mino,sayi:sl.sayilar,mirr:[sl.mirr],yeni:an.salincak_mino,evi:an.ege_mino}))
    tara(v,(s,k)=>{if(!eskiAd.test(s))mc('mino','mino',ad==='yeni'?koddaki.get(s):et(s),ad+'.'+k);});
  tara({ba:ba.kino,el:el.kino,sl:sl.kino,kuyruk:ba.mino.kuyrugum},(s,k)=>mc('kino','kino',et(s),k));
  tara(eg.anne,(s,k)=>mc('anne','anne',et(s),k));
  tara(dg.ada,(s,k)=>mc('lokumun-arkadasi','mila',et(s),k));
  tara(dg.dogumgunu,(s,k)=>mc('nehir','ogretmen',yeniEn.get(s)??et(s),'dogumgunu.'+k));
  tara({menu:an.menu,ates:an.ates,posta:an.posta},(s,k)=>{mc('nehir','ogretmen',cevrilen(s),k);if(ham.has(s))mc('nehir','ogretmen',et(s),k);});
}
for(const [k,v] of Object.entries(seciliMetinler)){
  if(['menu_bolumleri','yas_secildi','yas_sor','yukleniyor'].includes(k))continue;
  for (const s of [v].flat()){
    if(!s.includes('{'))ekle('kartlar','ortak',s,k);
    else if(s.includes('{tema}'))for(const t of TEMALAR)ekle('kartlar','ortak',metin(k,{tema:t.ad}),k);
    else if(k==='yildiz')for(const n of ['one','two','three'])ekle('kartlar','ortak',metin(k,{yildiz:n}).replace(/^./,c=>c.toUpperCase()),k);
  }
}
for(const k of KARTLAR)for(const s of kartSesi(k.id))ekle('kartlar','ortak',s,k.id);
for(const d of tumIcerikDosyalari())for(const s of d.sorular)for(const t of [s.soru_ses??s.soru_metni,s.ipucu])ekle('kartlar','ortak',t,d.tema);
for(const t of TEMALAR)ekle('kartlar','ortak',t.ad+'.',t.id);
for(const s of [...MINO.selam,...MINO.yanlis,...MINO.kutlama,MINO.esne,MINO.uyan,...Object.values(MINO.tepki).flat()])ekle('kartlar','ortak',s,'mino');
for(const id of [...MINO.yiyecekler,...MINO.digerleri])for(const template of [MINO.istek, MINO.yiyecekler.includes(id)?MINO.yedi_yiyecek:MINO.yedi_diger])ekle('kartlar','ortak',minoCumle(template,id),'mino.'+id);
for(let kalan=1;kalan<=Math.max(...TEMALAR.map(t=>t.acilis_kart));kalan++)
  ekle('kartlar','ortak',metin('tema_kilitli',{kalan}),'kilit.'+kalan);
for(const d of tumIcerikDosyalari())for(const s of d.sorular)if(s.tip==='HAFIZA')for(const g of s.kartlar){
  const r=refCoz(g),ad=r.yazi??kart(r.kart)?.ad;
  if(ad)ekle('kartlar','ortak',ad+'!','hafiza.'+ad);
}
for(const [i,s] of pazarCumleleri().entries())ekle('pazar','ortak',oy(s),i);
for(const [id,s] of Object.entries(doktorSozleri)){
  // m- eski web prototipidir. Telefon sürümü mn- ile açılır.
  if(id.startsWith('m-')||pollySayiyor(id)||['mn-tingir-canta','mn-tingir-canta-2','mn-boing','kd-cingirak-soru'].includes(id))continue;
  const kim=doktorKonusani(id);
  if(!kim){eksik.push({alan:'doktor',id,metin:s,kim});continue;}
  ekle('doktor',kim,s,id,kim);
}
// Restoranda aynı cümleyi farklı masalarda farklı konuklar söyleyebilir.
// Her konuşmacı ve replik çiftini özgün MP3 adından doğrula.
const sef=f=>json('sef/src/'+f+'.json');
const masalar=Object.fromEntries(Object.values(sef('masa-sesleri')).map(x=>[x.id,x.replik]));
const yemek=Object.assign({},...['atolye-replikler','corba-bitis-sesleri','makarna-sos-replikleri',
  'durum-replikleri','menemen-replikleri','sutlac-replikleri','sayili-pizza-replikleri','krep-siparisleri',
  'firin-izgara-siparisleri','tadim-kararlari','sebze-tercihleri'].map(sef),masalar);
const salon=sef('salon-replikleri'),menu=sef('restoran-replikleri'),servis=sef('servis-en');
const selam={selam:'Hello, chef!',bekle:'I can’t wait to try it!',son:'Thank you, chef!',
  'servis-yanlis':'Let’s check the order again.', 'servis-begendi':'Delicious! Thank you, chef!'};
const roller=['dede','baba','anne','babaanne','mino','lokum','kino','zipzip','bulut','seftali'];
for(const dir of ['salon','musteri-sesi']){
  for(const dosya of fs.readdirSync('assets/sef/'+dir).filter(f=>f.endsWith('.mp3'))){
    const id=dosya.slice(0,-4),ad=id.split('-')[0],k=id.slice(ad.length+1);
    // Dede'nin ve mutfak anlatıcısının (Tavşan'ı o okur) sesi şimdiki hesapta yok: onlar masadan sözsüz kalkar (sef/src/main.ts, kayitVar).
    if(k==='ayril'){if(!['dede','tavsan'].includes(ad))ekle('sef',ad==='seftali'?'mila':ad,'See you next time, chef!',id,ad);continue;}
    const tr=k.startsWith('restoran-')?menu[k.slice(9)]:dir==='salon'?salon[id]??servis[id]??selam[k]:yemek[k];
    // Tavşan konuşmuyor. Özgün kayıtta sipariş ve sonuçları anlatıcı okuyor.
    if(ad==='tavsan'&&tr){ekle('sef','mutfak',oy(tr),id,ad);continue;}
    if(!tr||!roller.includes(ad)){eksik.push({alan:'sef',id,metin:tr&&oy(tr),kim:ad});continue;}
    ekle('sef',ad==='seftali'?'mila':ad,oy(tr),id,ad);
  }
}
for (const [id,tr] of Object.entries(sef('replikler'))){
  const ad=id.split('-')[0];
  if(['lokum','mino','dede'].includes(ad))ekle('sef',ad,oy(tr),id,ad);
}
// Mutfak yönergeleri doğrudan anlatıcıyla, siparişler misafirin adıyla çağrılır.
const mutfak=new Map();
function rehber(id,tr){
  const metin=norm(oy(tr));
  if (!mutfak.has(metin))mutfak.set(metin,{alan:'sef',kim:'mutfak',id,metin});
}
for(const [klasor,sozler] of [
  ['ses',{...sef('replikler'),...sef('atolye-replikler')}],
  ...['tost','simit','manti','kumpir'].map(ad=>[ad,sef(ad+'-replikleri')])
]){
  for (const [id,tr] of Object.entries(sozler)){
    if(/^(lokum|mino|dede)-/.test(id)||!fs.existsSync('assets/sef/'+klasor+'/'+id+'.mp3'))continue;
    rehber(klasor+'/'+id,tr);
  }
}
for (const [dosya,ad] of [['sofra/cizim','sofraSozleri'],['sofra/siparis','ingilizceYardim'],['smoothie/tezgah','smoothieSozleri']]){
  const metin=fs.readFileSync('sef/src/'+dosya+'.ts','utf8');
  const deger=metin.split('const '+ad)[1].split('=')[1].split('}')[0]+'}';
  const sozler=yukle('export default '+deger,'sef').default;
  for (const [id,s] of Object.entries(sozler))rehber(dosya+'/'+id,s);
}
const {meyveler,renkAdi,renkSesi}=yukle("export * from './sef/src/smoothie/tarif';",'sef');
for (const a of meyveler)for (const b of meyveler)if(renkSesi([a,b]))rehber('smoothie/'+renkSesi([a,b]),renkAdi([a,b]));
for (const [,s] of fs.readFileSync('sef/src/misafir.ts','utf8').matchAll(/sesler\.set\('([^']+)',new URL/g))rehber('smoothie/yorum',s);
for(const {kim,metin,id} of mutfak.values())ekle('sef',kim,metin,id);
export const plan=Object.fromEntries(Object.entries(tum).map(([k,v])=>[k,[...v.values()]]));
export const bekleyen=eksik;
/** Yazısı farklı, sesi aynı sözler: rakam -> okunuşu. */
export const ayniKayit=Object.fromEntries(onlar.map((s,i)=>[String(i+11),s]));
if(process.argv[1]?.endsWith('dublaj-oyun-en.mjs')){
  for(const [alan,s] of Object.entries(plan))console.log(alan,s.length,s.reduce((a,x)=>a+x.metin.length,0));
  console.log('Doktor',Object.keys(doktorSozleri).length,Object.values(doktorSozleri).join('').length,'karakter. Denetlenecek',eksik.length,eksik.slice(0,4));
  fs.mkdirSync('output/dil-ses',{recursive:true});
  fs.writeFileSync('output/dil-ses/oyun-plani.json',JSON.stringify({plan,eksik},null,2));
}

