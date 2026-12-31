/**
 * İngilizce sesleri ayrı isteklerle üretir. Node 24+, proje kökünde çalıştırın.
 * node scripts/dublaj-en.mjs kurabiye                 (yalnız plan)
 * node scripts/dublaj-en.mjs kurabiye --uret 3500 --en-az-kredi 120000
 * node scripts/dublaj-en.mjs oyun-canlan --liste
 * --basla 51 --satir 25 yalnızca 51–75. satırları işler (ilk satır 1).
 * Eski dosyaların üzerine yazmaz. Yalnız özgün ses kimliklerini kullanır.
 * Üretime ara verildiğinde başarılı parçalar önbellekten alınır.
 * Belirli satırları güncel yönlendirmeyle yenilemek için --yenile 1.2,3.1
 * verin. Aynı metin, ses ve yönlendirme için ücretli istek tekrarlanmaz.
 */
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import {menuSozleri as menuListesi} from './dublaj-menu-en.mjs';
import {satirAnahtari,kelimeYerleri,kelimeAnlari} from '../kitap/src/ses-mantik.ts';

const json = path => JSON.parse(fs.readFileSync(path,'utf8').replace(/^\ufeff/,''));
const hash = obj => createHash('sha256').update(JSON.stringify(obj)).digest('hex').slice(0,20);
const kitapAyar = json('content/kitap-ses.json');
const karakterler = json(kitapAyar.kaynak).sesler;
// Seçili hesaptaki klonun kimliği yalnız istek anında kullanılır (scripts/ses-hesabi.ts ile aynı kural); imzalar değişmez.
const {esleme={}} = json('content/elevenlabs-hesap.json');
// Mila, Doktor oyunu için onaylanan profili kullanır.
const mila = fs.readFileSync('doktor/araclar/yeni-vaka-ses.mts','utf8').match(/ONEK\.ml\s*=\s*\{\s*ad:\s*'Mila',\s*id:\s*'([a-zA-Z0-9_-]+)'/);
if (mila) karakterler.mila = mila[1];
const tasarimDosyasi='content/ingilizce-sesler.json';
const tasarim=fs.existsSync(tasarimDosyasi)?json(tasarimDosyasi):{};
for(const kim of ['pamuk','mutfak'])if(tasarim[kim])karakterler[kim]=tasarim[kim];
const menuAyar = json('content/seslendirme.json');
const cache = 'output/dil-ses/ingilizce';
const args = process.argv.slice(2);
const id = args[0];
const sayi = ad => args.includes(ad) ? Number(args[args.indexOf(ad)+1]) : 0;
const butce = sayi('--uret');
// Yalnız Node sürecinde. Tarayıcıda çalışan uygulama hazır MP3'leri okur.
if (butce && fs.existsSync('.env')) process.loadEnvFile('.env');
const apiKey = process.env.ELEVENLABS_API_KEY;
if (!/^[a-z0-9-]+$/.test(id??'')) throw Error('Kitap kodu veya menu gerekli.');
if (args.includes('--uret') && (!Number.isSafeInteger(butce) || butce<1 || !apiKey)) throw Error('Üretim için karakter sınırı ve ELEVENLABS_API_KEY gerekli.');
const altSinir = sayi('--en-az-kredi');
if (butce && (!Number.isSafeInteger(altSinir) || altSinir<1)) throw Error('Seçili hesabın beklenen asgari kredisini --en-az-kredi ile belirtin.');
const oyun = id.startsWith('oyun-') ? id.slice(5) : '';
const {plan={},ayniKayit={}} = oyun ? await import('./dublaj-oyun-en.mjs') : {};
const oyunPlani = plan[oyun];
if(oyun && !Array.isArray(oyunPlani)) throw Error('Tanımsız İngilizce oyun.');
const menu = id==='menu'||!!oyun;
const raf = json('kitap/src/raf-en.json');
if (!menu && !raf.includes(id)) throw Error('İngilizce rafta olmayan kitap için ses üretilmez.');
// Bu yönlendirme sadece İngilizce üretimde, her kısa parçanın başında kullanılır.
// Profildeki Türkçe açıklama, menü başlığı ve kitap metni değiştirilmez.
const aksan = ['kartlar','doktor','sef'].includes(oyun) ? '[American accent] ' : '[General American accent] ';
const yasAdlari = {3:'Three',4:'Four',5:'Five',6:'Six'};
const yenile = new Set(args.includes('--yenile') ? args[args.indexOf('--yenile')+1].split(',') : []);
const kitap = !menu && json('kitap/src/en/'+id+'.json');
const menuSozleri = () => menuListesi(raf.map(k=>json('kitap/src/en/'+k+'.json').baslik));
const satirlar = oyun ? oyunPlani : menu ? menuSozleri().map((metin,i)=>({kim:i<6?'yas':'ogretmen',metin,yer:'menu.'+(i+1)}))
  : [kitap.kapak,...kitap.sayfalar].flatMap((s,p)=>s.satirlar.map((r,i)=>({...r,yer:p+'.'+(i+1)})));
// Okul resimlerindeki dört ses kitapta da geçer. Lokum’un çanta sürprizi yalnız resimde duyulur.
if(id==='okul')satirlar.push({kim:'lokum',metin:'[whispers] Shhh!',yer:'okul.sir'});
const kayitlar = satirlar.filter(s=>s.kim!=='ses' && kelimeYerleri(s.metin).length);
const bol = metin => {
  const cumleler = metin.split(/(?<!\bMs\.)(?<=[?!.…])\s+(?=[A-Z\[])/u);
  const parcalar=[];
  for (let i=0;i<cumleler.length;){
    let n = cumleler.length-i;
    // Dördü 2+2 böl. Tek başına kalan ünlemi önceki parçayla tut.
    let k = n===4 ? 2 : Math.min(n,3);
    while(k>1 && cumleler.slice(i,i+k).join(' ').length>156) k--;
    parcalar.push(cumleler.slice(i,i+k).join(' '));
    i+=k;
  }
  return parcalar;
};
function isHazirla({kim,metin,yer,karakter}) {
  const ka=kitapAyar.kimler[kim]??{ses:kim};
  const ortak=kim==='yas'||kim==='ortak';
  const model_id = 'eleven_v4';
  const ses=ortak ? menuAyar.ses_id : karakterler[ka.ses];
  if (!ses) throw Error('Ses bulunamadı '+kim);
  const ayar = ortak ? menuAyar.ayarlar : {...kitapAyar.ayarlar,...ka.ayarlar};
  const voiceSettings = {stability:ayar.stability,similarityBoost:ayar.similarity_boost};
  if(kim==='ogretmen')Object.assign(voiceSettings,{stability:.5,similarityBoost:.8});
  if(kim==='kino')Object.assign(voiceSettings,{stability:.47,similarityBoost:.85});
  if(['mino','lokum','mila'].includes(kim))Object.assign(voiceSettings,{stability:.45,similarityBoost:.85});
  const kod = menu ? metin : satirAnahtari(kim,metin);
  const imza = hash([ses,model_id,voiceSettings,kitapAyar.bicim,'en']);
  const bolumler=id==='menu' ? [metin.replace(/^[3-6](?= years old)/,n=>yasAdlari[n])] : bol(metin);
  const parcalar = bolumler.map((text,j)=>{
    // Yeni seslerin kendi tasarımları zaten General American English.
    const istek = {modelId:model_id,voiceSettings,languageCode:'en',text:(tasarim[kim]?'':aksan)+text,outputFormat:kitapAyar.bicim,
      previousText:bolumler[j-1],nextText:bolumler[j+1]};
    const yol = cache+'/'+hash([imza,istek]);
    return {istek,yol};
  });
  return {kim,metin,yer,kod,ses,imza,parcalar,karakter};
}
const kok=menu?'public/ses/en':'public/ses/kitap/en';
const manifestYolu=kok+'/manifest.json';
const manifest=fs.existsSync(manifestYolu)?json(manifestYolu):
  menu?{ses_id:null,dosyalar:{},imzalar:{}}:{surum:1,satirlar:{}};
const dosyaAdi = s => s.kim+'/'+hash([s.imza,s.metin,s.parcalar.map(p=>p.istek.text)])+'.mp3';
function sesListesi(s){
  if(!oyun)return manifest;
  const grup = oyun+(s.karakter?'/'+s.karakter:'');
  manifest.oyunlar??={};
  return manifest.oyunlar[grup]??={ses_id:null,dosyalar:{},imzalar:{}};
}
function yayindakiDosya(s){
  const liste=sesListesi(s);
  const d = menu ? liste.dosyalar[s.kod] : manifest.satirlar[s.kod]?.d;
  const i = menu ? liste.imzalar?.[s.kod] : manifest.satirlar[s.kod]?.i;
  if(!d || i!==s.imza || !fs.existsSync(kok+'/'+d))return null;
  return d===dosyaAdi(s) || !yenile.has(s.yer) ? d : null;
}
const ilk = args.includes('--basla') ? sayi('--basla') : 1;
const adet = args.includes('--satir') ? sayi('--satir') : kayitlar.length;
if (![ilk,adet].every(n=>Number.isSafeInteger(n)&&n>0) || ilk>kayitlar.length) throw Error('Geçersiz satır aralığı.');
const tum = kayitlar.slice(ilk-1,ilk-1+adet).map(isHazirla);
for (const yer of yenile)if(!tum.some(s=>s.yer===yer))throw Error('Satır bulunamadı: '+yer);
const hazir = p => {
  const ses=fs.existsSync(p.yol+'.mp3'), zaman=fs.existsSync(p.yol+'.json');
  if (ses!==zaman) throw Error('Yarım kalan kayıt yeniden ücretlendirilmesin. Önce önbelleği onarın: '+p.yol);
  return ses;
};
// Farklı oyunlarda aynı ses ve aynı replik tek dosyayı paylaşır.
if(oyun)for(const s of tum){
  const hedef=sesListesi(s),okunus=oyun==='matematik'&&ayniKayit[s.kod];
  if(okunus&&hedef.dosyalar[okunus]){
    hedef.dosyalar[s.kod]=hedef.dosyalar[okunus];
    hedef.imzalar[s.kod]=hedef.imzalar[okunus];
    continue;
  }
  for(const l of [manifest,...Object.values(manifest.oyunlar)]){
    const d=l.dosyalar[s.kod];
    if(!d||l.imzalar?.[s.kod]!==s.imza||!fs.existsSync(kok+'/'+d))continue;
    hedef.dosyalar[s.kod]=d;
    hedef.imzalar[s.kod]=s.imza;
    break;
  }
}
const eksik = Array.from(new Map(tum.filter(s=>!yayindakiDosya(s)).flatMap(s=>s.parcalar.filter(p=>!hazir(p)).map(p=>[p.yol,{p,s}]))).values());
const toplam = eksik.reduce((n,{p})=>n+p.istek.text.length,0);
console.log(id,tum.length,'satır,',eksik.length,'eksik parça,',toplam,'karakter');
if (args.includes('--liste')) for (const s of tum) console.log(s.yer,s.kim,s.parcalar.map(p=>p.istek.text).join(' / '));
if (!butce && !args.includes('--paketle')) process.exit(0);
if (toplam>butce) throw Error('Eksik kayıtlar karakter sınırını geçiyor.');
async function getir(yol) {
  const r=await fetch('https://api.elevenlabs.io/v1/'+yol,{
    headers:{'xi-api-key':apiKey,'Content-Type':'application/json'},
    redirect:'error',signal:AbortSignal.timeout(65000),
  });
  if(!r.ok) {
    const detay=(await r.json().catch(()=>({}))).detail;
    throw Error('ElevenLabs '+r.status+' '+String(detay?.status??'').replace(/[^a-z_]/gi,'').slice(0,55));
  }
  return r.json();
}
if(eksik.length){
  const {ElevenLabsClient} = await import('@elevenlabs/elevenlabs-js');
  const client = new ElevenLabsClient();
  const {voices}=await getir('voices');
  for (const {s} of eksik) if(!voices.some(v=>v.voice_id===s.ses||v.voice_id===esleme[s.ses])) throw Error('Hesapta bu ses yok: '+s.kim);
  const kimlik=id=>voices.some(v=>v.voice_id===esleme[id])?esleme[id]:id;
  const abonelik=await getir('user/subscription');
  const kalan=abonelik.character_limit-abonelik.character_count;
  if (!Number.isFinite(kalan)||kalan<Math.max(toplam,altSinir)) throw Error('Hesap veya kalan kota beklenenle uyuşmuyor. Üretim yapılmadı.');
  console.log('Başlangıç kredisi',kalan);
  fs.mkdirSync(cache,{recursive:true});
  let index=0, dur=false;
  const taban=sayi('--ayir');
  if(!Number.isSafeInteger(taban)||taban<0||kalan<toplam+taban)throw Error('Ayrılacak bakiye yetersiz.');
  let kalanMetin=toplam;
  async function calis(){
   while(!dur && index<eksik.length){
    const i=index++;
    if(i && i%50===0){
      const a=await getir('user/subscription');
      const bakiye=a.character_limit-a.character_count;
      if(!Number.isFinite(bakiye)||bakiye<kalanMetin+taban)throw Error('Kalan kredi sınırına ulaşıldı.');
      console.log('Kontrol',i,'kalan kredi',bakiye);
    }
    if (dur) return;
    const {s,p}=eksik[i];
    const r=await client.textToSpeech.convertWithTimestamps(kimlik(s.ses),p.istek,{maxRetries:0,timeoutInSeconds:75})
      .catch(err=>{throw Error('ElevenLabs '+(err.statusCode??err.name)+' '+s.yer+' '+s.kim+' '+String(err.body?.detail?.status??'').replace(/[^a-z_]/gi,'').slice(0,50))});
    const a=r.alignment??r.normalizedAlignment;
    if(!r.audioBase64 || !a?.characters?.length) throw Error('Ses veya zamanlar eksik '+s.yer);
    const h={characters:a.characters,character_start_times_seconds:a.characterStartTimesSeconds,character_end_times_seconds:a.characterEndTimesSeconds};
    fs.writeFileSync(p.yol+'.mp3',Buffer.from(r.audioBase64,'base64'));
    fs.writeFileSync(p.yol+'.json',JSON.stringify(h));
    kalanMetin-=p.istek.text.length;
    console.log(s.yer,s.kim,p.yol.split('/').pop(),h.character_end_times_seconds.at(-1));
    await new Promise(done=>setTimeout(done,kitapAyar.bekleme_ms));
   }
  }
  await Promise.all(Array.from({length:kitapAyar.es_zaman},()=>calis().catch(e=>{dur=true;throw e})));
}

// Çocuk metinde tek satır görür. Ayrı üretilen cümlelerin sürelerini sözcük
// başlangıçlarına ekle. Tek parçalı satırı yeniden kodlamadan sakla.
const hz=44100;
const bicim=['-f','s16le','-ar',String(hz),'-ac','1'];
function sesIsle(args,input){
  const sonuc = spawnSync(ffmpeg,['-v','error',...args],{
    input,maxBuffer:32*1024*1024,windowsHide:true,env:{...process.env,ELEVENLABS_API_KEY:''}
  });
  if(sonuc.status!==0) throw Error('Ses işlemi başarısız: '+String(sonuc.stderr).slice(0,180));
  return sonuc.stdout;
}
const coz=dosya=>sesIsle(['-i',dosya,...bicim,'pipe:1']);
const ms=b=>1000*b.length/(2*hz);
function sesKontrol(pcm,yer){
  let tepe=0,kirpma=0,ilk=-1,son=-1;
  for(let i=0;i<pcm.length;i+=2){
    const v=Math.abs(pcm.readInt16LE(i));
    tepe=Math.max(tepe,v);
    if(v>=32700)kirpma++;
    if(v>=180){if(ilk<0)ilk=i;son=i;}
  }
  if(ilk<0||tepe<800||son-ilk<hz*.16||kirpma>20)throw Error('Sessiz, çok kısa veya bozuk ses: '+yer);
  if(ilk>hz*1.8||pcm.length-son<hz*.05)console.warn('Baş/son kontrolü:',yer);
}
function paketle(s){
  const {kod,kim,parcalar,imza,metin,yer}=s;
  const mevcut=yayindakiDosya(s);
  if(mevcut)return {yer,kim,d:mevcut,sure:menu?Math.round(ms(coz(kok+'/'+mevcut))):manifest.satirlar[kod].s};
  const d=dosyaAdi(s);
  const k=[],sesler=[];
  let bas=0;
  for(const {yol,istek} of parcalar){
    const ham=coz(yol+'.mp3');
    sesKontrol(ham,yer);
    const zamanlar=kelimeAnlari(istek.text,json(yol+'.json'));
    if(zamanlar.some(t=>t<0||t>=ms(ham))) throw Error('Parça zamanları hatalı: '+yer);
    k.push(...zamanlar.map(t=>Math.round(t+bas)));
    sesler.push(ham);
    bas+=ms(ham);
  }
  if(k.length!==kelimeYerleri(metin).length||k.some((t,i)=>!Number.isFinite(t)||(i&&t<k[i-1]))) throw Error('Sözcük zamanlarını kontrol et: '+yer);
  fs.mkdirSync(kok+'/'+kim,{recursive:true});
  const dosya=kok+'/'+d;
  if(!fs.existsSync(dosya)){
    if(sesler.length===1) fs.copyFileSync(parcalar[0].yol+'.mp3',dosya);
    else sesIsle([...bicim,'-i','pipe:0','-codec:a','libmp3lame','-b:a','128k','-n',dosya],Buffer.concat(sesler));
  }
  // Tek parça doğrudan kopyalanıyor. İkinci kez çözmeden aynı baytları doğrula.
  if(sesler.length===1 && !fs.readFileSync(dosya).equals(fs.readFileSync(parcalar[0].yol+'.mp3')))
    throw Error('Kopyalanan kayıt değişmiş: '+yer);
  const sure=Math.round(sesler.length===1?bas:ms(coz(dosya)));
  if(Math.abs(sure-bas)>75 || k.at(-1)>=sure)throw Error('Tek dosya süresi uyuşmuyor: '+yer);
  if(menu){
    const liste=sesListesi(s);
    liste.dosyalar[kod]=d;
    liste.imzalar??={};
    liste.imzalar[kod]=imza;
  }else manifest.satirlar[kod]={d,i:imza,s:sure,k};
  return {yer,kim,d,sure};
}
const yayin=tum.map(paketle);
// Menüdeki eski kitap adlarını dizinden çıkar. Arşivdeki MP3 ve Türkçe
// kayıtlar korunur. Oyunlara ait ortak sesleri silme.
if(id==='menu'){
  for(const ad of fs.readdirSync('kitap/src/en').filter(f=>f.endsWith('.json'))){
    if(raf.includes(ad.slice(0,-5)))continue;
    const {baslik}=json('kitap/src/en/'+ad);
    if(!baslik||menuSozleri().includes(baslik))continue;
    delete manifest.dosyalar[baslik];
    delete manifest.imzalar?.[baslik];
  }
}
fs.mkdirSync('output/dil-ses',{recursive:true});
const gecici=manifestYolu+'.'+process.pid+'.tmp';
fs.writeFileSync(gecici,JSON.stringify(manifest));
fs.renameSync(gecici,manifestYolu);
const aralik=ilk===1&&adet>=kayitlar.length?'':'-'+ilk+'-'+(ilk+tum.length-1);
fs.writeFileSync('output/dil-ses/'+id+aralik+'.json',JSON.stringify(yayin,null,2));
console.log('Paketlendi:',id,yayin.length,Math.round(yayin.reduce((a,x)=>a+x.sure,0)/1000)+' sn');
