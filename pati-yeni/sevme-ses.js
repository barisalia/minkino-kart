// Dostların sesleri: hepsi gerçek kayıt, çalarken aynı güce getirilir.
// Selam sesleri uygulamada zaten vardı; gülme, mırlama, esneme, nefes ve hapşırık: scripts/pati-dost-sesleri.mjs.
import {baglam,efektCikisi} from '../src/audio/motor';
const selamlar=import.meta.glob('../assets/ingilizce/ses/efekt/{puppy,kitten,rabbit,hamster,bird,chick,duckling,hedgehog,turtle,lizard,goldfish,fish}.mp3',{eager:true,query:'?url',import:'default'});
const kayitlar=import.meta.glob('../assets/pati-yeni/ses/*.mp3',{eager:true,query:'?url',import:'default'});
const adlar={kopek:'puppy',kedi:'kitten',tavsan:'rabbit',hamster:'hamster',kus:'bird',civciv:'chick',ordek:'duckling',kirpi:'hedgehog',kaplumbaga:'turtle',geko:'lizard',balik:'goldfish',beta:'fish'};
const adres=ad=>ad.endsWith('-selam')?selamlar['../assets/ingilizce/ses/efekt/'+adlar[ad.slice(0,-6)]+'.mp3']:kayitlar['../assets/pati-yeni/ses/'+ad+'.mp3'];
const dosyalar=new Map(),hazir=new Map();
function dosya(ad){
 if(!dosyalar.has(ad))dosyalar.set(ad,fetch(adres(ad)).then(y=>{if(!y.ok)throw new Error(ad);return y.arrayBuffer();}).catch(hata=>{dosyalar.delete(ad);throw hata;}));
 return dosyalar.get(ad);
}
function yukle(ad,ses){
 if(!hazir.has(ad))hazir.set(ad,(async()=>{
  const tampon=await ses.decodeAudioData((await dosya(ad)).slice(0));
  // Sessiz yerler sayılmadan ortalama güç bulunur; hedef bütün türlerde aynıdır.
  const veri=tampon.getChannelData(0);let toplam=0,adet=0,tepe=0;
  for(const v of veri){const b=Math.abs(v);tepe=Math.max(tepe,b);if(b>.01){toplam+=v*v;adet++;}}
  const guc=Math.sqrt(toplam/Math.max(1,adet))||.1;
  return {tampon,kazanc:Math.min(.11/guc,.8/Math.max(.05,tepe))};
 })().catch(hata=>{hazir.delete(ad);throw hata;}));
 return hazir.get(ad);
}
// Oda açılırken dosyalar iner; ilk dokunuşta ses gecikmez.
export function sesleriHazirla(tur){
 for(const ad of [tur+'-selam',tur+'-gul',tur+'-miril',tur+'-esne',tur+'-hapsu',nefesi(tur)])dosya(ad).catch(()=>{});
}
// Aynı anda tek dost sesi çalar. `surdur`: aynı kayıt çalıyorsa baştan başlatma, bitmesini bekle.
let calan,sira=0;
function cal(ad,{hiz=1,sure=1.4,oran=1,surdur=false}={}){
 const ses=baglam(),cikis=efektCikisi();
 if(!ses||!cikis||ses.state!=='running')return;
 if(surdur&&calan?.ad===ad&&ses.currentTime<calan.bitis)return;
 const no=++sira;
 if(surdur)calan={ad,bitis:ses.currentTime+.4,kaynak:calan?.kaynak};
 yukle(ad,ses).then(({tampon,kazanc})=>{
  if(no!==sira)return;
  try{calan?.kaynak?.stop();}catch{/* önceki ses zaten bitmiş */}
  const kaynak=ses.createBufferSource(),kisici=ses.createGain(),t=ses.currentTime;
  const uzunluk=Math.min(sure,tampon.duration/hiz);
  kaynak.buffer=tampon;kaynak.playbackRate.value=hiz;
  kisici.gain.setValueAtTime(kazanc*oran,t);
  kisici.gain.setValueAtTime(kazanc*oran,t+Math.max(0,uzunluk-.18));
  kisici.gain.linearRampToValueAtTime(0,t+uzunluk);
  kaynak.connect(kisici).connect(cikis);kaynak.start(t);kaynak.stop(t+uzunluk+.02);
  calan={ad,bitis:t+uzunluk,kaynak};
 }).catch(()=>{});
}
// Aynı kayıt art arda gelince makine gibi duyulmasın.
const oynak=()=>.96+Math.random()*.08;
const nefesi=tur=>['kopek','kedi','ordek','kaplumbaga'].includes(tur)?'nefes-kalin':'nefes-ince';
export const dostSesi=(tur,secim)=>cal(tur+'-selam',secim);
export const kikirti=tur=>cal(tur+'-gul',{hiz:oynak(),surdur:true});
export const miril=tur=>cal(tur+'-miril',{oran:.75,surdur:true});
export const nefesAl=(tur,sure=.45)=>cal(nefesi(tur),{oran:.6,sure});
export const hapsu=(tur,guc=1)=>cal(tur+'-hapsu',{oran:.7+.15*guc,hiz:1.08-.05*guc});
export const esne=tur=>cal(tur+'-esne',{oran:.85});
