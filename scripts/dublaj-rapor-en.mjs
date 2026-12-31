/**
 * Güncel içerik, ses anahtarları ve paket dosyalarının çevrimdışı karşılaştırması.
 * node scripts/dublaj-rapor-en.mjs [public veya derlenmiş uygulama dizini]
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import {plan, bekleyen} from './dublaj-oyun-en.mjs';
import {menuSozleri} from './dublaj-menu-en.mjs';
import {satirAnahtari,kelimeYerleri} from '../kitap/src/ses-mantik.ts';

const args=process.argv.slice(2);
const teslim=args.includes('--teslim');
const paket=args.find(a=>!a.startsWith('--'));
const kok=path.join(paket||'public','ses');
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const genel=json(path.join(kok,'en/manifest.json'));
const kitaplar=json(path.join(kok,'kitap/en/manifest.json')).satirlar;
const raf=json('kitap/src/raf-en.json');
const dosyalar=new Set(), roller=new Map(), kalan=[], ozet={};
// Menüden kalkan oyunların kaydı pakete girmez (vite-paket-kucult.ts EN_KALKAN); kaydın kendisi public/ içinde denetlenir.
const KALKAN=new Set(['matematik','pazar','giysin']);
function mp3(dosya){
  const f=fs.readFileSync(dosya);
  assert.ok(f.length>512 && (f.toString('ascii',0,3)==='ID3'||(f.readUInt16BE(0)&0xffe0)===0xffe0),dosya);
}
function dogrula(alan,kim,metin,d,i,kitap=false){
  const klasor=kitap?'kitap/en':'en';
  assert.match(d,/^[a-z0-9_-]+\/[a-z0-9_-]+\.mp3$/i);
  const dosya=path.join(kok,klasor,d);
  if(!dosyalar.has(dosya)){
    mp3(paket&&!kitap&&KALKAN.has(alan)&&!fs.existsSync(dosya)?path.join('public/ses',klasor,d):dosya);
    dosyalar.add(dosya);
  }
  assert.ok(i,alan+' '+metin);
  const rol=klasor+'/'+kim;
  if(roller.has(rol))assert.equal(roller.get(rol),i,rol+' farklı profille kaydedilmiş '+metin);
  roller.set(rol,i);
}
for (const [alan,sozler] of Object.entries(plan)){
  let adet=0;
  for(const s of sozler){
    const grup=alan+(s.karakter?'/'+s.karakter:'');
    const l=genel.oyunlar?.[grup],d=l?.dosyalar[s.metin];
    if(!d){kalan.push({alan,...s});continue;}
    dogrula(alan,s.kim,s.metin,d,l.imzalar[s.metin]);
    adet++;
  }
  ozet[alan]={bagli:adet,plan:sozler.length};
}
let kelime=0,okuma=0;
for(const id of raf){
  const kitap=json('kitap/src/en/'+id+'.json');
  assert.ok(genel.dosyalar[kitap.baslik],kitap.baslik);
  for(const p of [kitap.kapak,...kitap.sayfalar])for(const {kim,metin} of p.satirlar){
    if(kim==='ses')continue;
    const r=kitaplar[satirAnahtari(kim,metin)];
    assert.ok(r,metin);
    dogrula(id,kim,metin,r.d,r.i,true);
    assert.equal(r.k.length,kelimeYerleri(metin).length);
    assert.ok(r.k.every((v,j)=>v>=0&&v<r.s&&(!j||v>=r.k[j-1])),metin);
    okuma++;kelime+=r.k.length;
  }
}
if(raf.includes('okul')){
  const m='[whispers] Shhh!',r=kitaplar[satirAnahtari('lokum',m)];
  dogrula('okul','lokum',m,r.d,r.i,true);
}
for(const [metin,d] of Object.entries(genel.dosyalar))dogrula('menu',d.split('/')[0],metin,d,genel.imzalar[metin]);
const oyun=Object.values(ozet).reduce((n,x)=>n+x.bagli,0);
const profil=Object.fromEntries(Object.entries(Object.groupBy(bekleyen,x=>x.kim)).map(([ad,v])=>[ad,v.length]));
const sayim={oyun,oyunEksik:kalan.length,profil,okuma,kelime,benzersizDosya:dosyalar.size};
console.table(ozet);console.log(sayim);
fs.mkdirSync('output/dil-ses',{recursive:true});
fs.writeFileSync('output/dil-ses/bekleyen-en.json',JSON.stringify({sayim,ozet,kalan,profilBekleyen:bekleyen},null,2)+'\n');

// Pırpır kendi ses motorunu kullanıyor. Arşivden alınan yedi replik ve
// İngilizce dersindeki beş ses yeni üretim olarak sayılmıyor.
function pirpirSesleri(){
  const kaynak='matematik/src/gol-anlati.ts';
  const ast=ts.createSourceFile(kaynak,fs.readFileSync(kaynak,'utf8'),ts.ScriptTarget.Latest);
  const yollar=new Map(), sesler=new Map();
  for(const satir of ast.statements){
    if(ts.isImportDeclaration(satir)&&satir.importClause?.name){
      const yol=satir.moduleSpecifier.text;
      if(yol.startsWith('../../assets/ingilizce/ses/en/')&&yol.endsWith('.mp3?url'))
        yollar.set(satir.importClause.name.text,path.join(path.dirname(kaynak),yol.split('?')[0]));
    }
    if(!ts.isVariableStatement(satir))continue;
    for(const d of satir.declarationList.declarations){
      if(d.name.getText(ast)!=='en'||!d.initializer||!ts.isObjectLiteralExpression(d.initializer))continue;
      for(const p of d.initializer.properties){
        if(!ts.isPropertyAssignment(p)||!ts.isObjectLiteralExpression(p.initializer))continue;
        const yol=p.initializer.properties.find(x=>x.name?.text==='yol')?.initializer;
        if(!yol)continue;
        const ad=p.name.text;
        if(ts.isStringLiteral(yol)){
          const dosya=yol.text.slice('../ses/en/'.length);
          assert.ok(yol.text.startsWith('../ses/en/')&&dosyalar.has(path.join(kok,'en',dosya)),yol.text);
          sesler.set(ad,{ortak:yol.text});
        }else{
          const dosya=yollar.get(yol.text);
          assert.ok(dosya,'Pırpır İngilizce kayıt yolu eksik: '+ad);
          mp3(dosya);
          sesler.set(ad,{dosya});
        }
      }
    }
  }
  const arsiv={
    giris:['giysin','Are you ready?'],
    yol:['canlan','Follow the path!'],
    dokun:['pazar','Tap the animals!'],
    taklit:['hazirlik/ogretmen','Music time! Mino goes first. Listen, then play the same sounds.'],
    parladi:['matematik','The lanterns lit up!'],
    zil:['sef','Ring the bell.'],
    son:['deney','Ding! We did it!'],
  };
  for(const [ad,[alan,soz]] of Object.entries(arsiv)){
    const d=genel.oyunlar[alan]?.dosyalar[soz];
    assert.ok(d,'Pırpır arşiv kaydı eksik: '+soz);
    assert.equal(sesler.get(ad)?.ortak,'../ses/en/'+d,'Pırpır İngilizce adımı eksik veya farklı: '+ad);
  }
  const ders={lamba:'g-ev-gece-lambasi-1',gece:'p-good-night',dinle:'g-listen',sira:'g-your-turn',tekrar:'g-listen-again'};
  for(const [ad,id] of Object.entries(ders))
    assert.equal(path.basename(sesler.get(ad)?.dosya??''),id+'.mp3','Pırpır ders sesi eksik veya farklı: '+ad);
  return sesler;
}

function ekMedya(){
  const sesler=pirpirSesleri();
  const dizin=paket&&path.join(paket,'assets');
  const adlar=dizin?fs.readdirSync(dizin):[];
  const kartlar=[]; // menüde İngilizceye özel kart videosu kalmadı (uygulama/src/kart-hareket.ts)
  for(const ad of kartlar){
    const video=fs.readFileSync('assets/uygulama/kart-hareket/'+ad+'.mp4');
    assert.equal(video.toString('ascii',4,8),'ftyp',ad);
    if(dizin)assert.ok(adlar.some(f=>f.startsWith(ad+'-')&&f.endsWith('.mp4')&&
      video.equals(fs.readFileSync(path.join(dizin,f)))),'İngilizce menü videosu eksik veya eski: '+ad);
  }
  if(dizin){
    // Aynı MP3'ler başka bir etkinlik için de paketlenebilir. Pırpır'ın
    // kendi kodunda da kullanılan dosya adlarını doğrula.
    const kod=adlar.filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(dizin,f),'utf8')).join('\n');
    // Göl masalı eski Matematik'le birlikte menüden kalktı: kodu pakette yoksa sesleri de aranmaz
    const golVar=[...sesler.values()].some(s=>s.ortak&&kod.includes(s.ortak));
    for(const [ad,{ortak,dosya}] of golVar?sesler:[]){
      if(ortak){
        assert.ok(kod.includes(ortak),'Pırpır paket bağlantısı eksik: '+ad);
        continue;
      }
      const onek=path.basename(dosya,'.mp3')+'-';
      // Vite'ın sekiz karakterlik dosya özeti öncesindeki adı tam eşleştir.
      // Örneğin g-listen-again, g-listen kaydını karşılamaz.
      const f=adlar.find(x=>x.startsWith(onek)&&/^[\w-]{8}\.mp3$/.test(x.slice(onek.length))&&kod.includes(x));
      assert.ok(f,'Pırpır paket sesi eksik: '+dosya);
      mp3(path.join(dizin,f));
    }
  }
  console.log('Pırpır İngilizce ses bağlantısı:',sesler.size,'İngilizce menü videosu:',kartlar.length);
}

// Denetim ücretli üretim yapmaz. Eksik dosya veya eşleşme varsa Capacitor
// eşitlemesinden önce durur. Üretilmiş pakette MP3'ler küçültülmüş olabilir.
if(teslim){
  assert.deepEqual(raf,['okul','kurabiye','ucurtma','doktor'],'İngilizce kitap seçimi değişmiş.');
  const menu=menuSozleri(raf.map(id=>json('kitap/src/en/'+id+'.json').baslik));
  for(const ad of menu)assert.ok(genel.dosyalar[ad],'İngilizce menü kaydı eksik: '+ad);
  // Kaydı bekleyen, bilinen sözler listede; listede olmayan yeni bir eksik paketi yine durdurur.
  const izinli=new Set(json('content/en-bekleyen-sesler.json').yerler),yeniEksik=kalan.filter(x=>!izinli.has(x.yer));
  if(kalan.length)console.log('Kaydı bekleyen İngilizce söz:',kalan.length);
  assert.equal(yeniEksik.length+bekleyen.length,0,'İngilizce eşleşmeleri inceleyin: output/dil-ses/bekleyen-en.json');
  const bolumler=['canlan','hazirlik','muzik-odasi','matematik','deney','giysin','macera','kartlar','pazar','doktor','sef'];
  ekMedya();
  for(const alan of bolumler)assert.ok(ozet[alan]?.bagli,'İngilizce ses listesi boş: '+alan);
  if(paket){
    // Pazar ve Kino Ne Giysin? menüden kalktı, pakete girmez
    for(const sayfa of ['',...bolumler.filter(b=>!['pazar','giysin','matematik'].includes(b)),'matematik/giris','pati','kitap']){
      const html=path.join(paket,sayfa,'index.html');
      assert.ok(fs.existsSync(html),'Uygulama sayfası eksik: '+html);
    }
    for(const f of ['en/manifest.json','kitap/en/manifest.json']){
      assert.ok(fs.readFileSync(path.join(kok,f)).equals(fs.readFileSync(path.join('public/ses',f))),
        'Paket ses listesi güncel değil: '+f);
    }
  }
  for(const ad of ['cebimdeki-tohum-en','kino-sahne-vokal-en']){
    const ses=fs.readFileSync('assets/hazirlik/gosteri-muzik/'+ad+'.flac');
    assert.equal(ses.toString('ascii',0,4),'fLaC',ad);
    if(!paket)continue;
    const klasor=path.join(paket,'assets');
    const aday=fs.readdirSync(klasor).filter(f=>f.startsWith(ad+'-')&&f.endsWith('.flac'));
    assert.ok(aday.some(f=>ses.equals(fs.readFileSync(path.join(klasor,f)))),'Gösteri sesi eksik: '+ad);
  }
  console.log('İngilizce teslim denetimi geçti.',menu.length,'menü kaydı,',raf.length,'kitap,',oyun,'oyun ve etkinlik repliği.');
}
