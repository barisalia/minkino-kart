import { sesMotorunuAc, baglam, efektCikisi, konusmaCikisi, muzikCikisi, konusmaGucu } from '../../src/audio/motor';
import { durum } from '../../src/engine/ilerleme';
import { ingilizce } from '../../src/dil/tercih';
import { konus, sus } from '../../src/audio/konusma';
import { okulKonusani, okulSozleri } from '../../hazirlik/src/ingilizce-sozler';
import { notalar, type Calgi } from './ritim';
import { sozler as perdeSozleri } from './perde';
import { piyanoSesi } from './kaset';

const klipAdresleri=import.meta.glob<string>([
  '../../assets/muzik/ksilofon/*.mp3',
  '../../assets/muzik/salincak-{sozlu,sozsuz}.mp3',
  '../../assets/hazirlik/ses/{ritim_sende,kres_bando_kose,mino_beste_yap,mino_beste_degistir,kres_bando_ustune,mino_ritim_ipucu,ritim_yeniden}.mp3',
  '../../assets/muzik-odasi/ses/*.mp3',
  '../../assets/muzik-odasi/oda/merhaba*.mp3',
  '../../assets/doktor/vaka/ses/z-kikir.mp3',
  '../../assets/ingilizce/ses/efekt/cow.mp3',
], { eager: true, query: '?url', import: 'default' });
const frekans = [523.25,587.33,659.26,698.46,783.99,880,987.77,1046.5];
const kikirlar = ['z-kikir'];
/** Müzikli Heykel ile Perde Arkası'nın replikleri. İngilizcede aynı seslerin İngilizce kaydı çalar. */
const odaSozuMu = (ad:string) => /(^|-)(heykel|perde|tren)-/.test(ad);
const odaSozu = (ad:string) => odaSozuMu(ad) ? (ingilizce() ? 'en-' : '') + ad : ad;
export const heykelSozleri = ['darbuka','ksilofon','ince','flut','dondum','zil','sus','dans','ayni'].map(a=>'heykel-'+a);
export const trenSozleri = ['kim','cal','yavas','uyudu','uyandi','hizli','kaydi','yuppi','geldik'].map(a=>'tren-'+a);
// Ortak Türkçe kayıt “Merhaba! Hadi oynayalım!” (public/ses/manifest.json).
const dosya = (ad:string) => ad==='merhaba' ? klipAdresleri['../../assets/muzik-odasi/oda/merhaba.mp3']??'../ses/8447ddd742a9c5.mp3' :
  klipAdresleri['../../assets/' + (ad==='cow'?'ingilizce/ses/efekt/':kikirlar.includes(ad) ? 'doktor/vaka/ses/' :
  odaSozuMu(ad) ? 'muzik-odasi/ses/' : notalar.includes(ad) ? 'muzik/ksilofon/' :
  ad.startsWith('salincak-')?'muzik/':'hazirlik/ses/') + ad + '.mp3'];
const klipler = ingilizce() ? [] : ['ritim_sende','kres_bando_kose','mino_beste_yap','mino_beste_degistir','kres_bando_ustune','mino_ritim_ipucu','ritim_yeniden'];

// Aynı anda basılan tuşlar ayrı temiz kalırken toplamları taşabilir.
// Olağan vuruşlar doğrusal, sık akorlarda yalnız tepeyi yumuşat.
// Eğrinin ±1 giriş aralığını önce dörde bölerek dört kat pay bırak.
const tepeEgrisi=Float32Array.from({length:4097},(_,i)=>{
  const x=(i-2048)/512, a=Math.abs(x);
  return a<=.38 ? x : Math.sign(x)*(.38+.22*Math.tanh((a-.38)/.22));
});
// Her çalgı kendi vuruşlarıyla -20,5 LUFS'a eşitlendi (23 Aralık ölçümü: flüt -18, darbuka -23,5 idi).
const esit={bas:.84,trampet:1.32,zil:1.11,darbuka:1.41,can:1.35,ksilofon:.88,flut:.75,tef:1.38,piyano:1.08};
const hatlar=new WeakMap<GainNode,GainNode>();
function calgiHatti(hedef:GainNode) {
  const onceki=hatlar.get(hedef);
  if(onceki)return onceki;
  const giris=hedef.context.createGain(),sinir=hedef.context.createWaveShaper();
  giris.gain.value=.25;
  sinir.curve=tepeEgrisi;
  sinir.oversample='2x';
  giris.connect(sinir).connect(hedef);
  hatlar.set(hedef,giris);
  return giris;
}
export class Sesler {
  // Oda düğmesi yalnız bu sayfayı susturur. Veli ayarlarına yazmaz.
  private odaSessiz = false;
  get kilitli(){
    const a=durum.i.ayarlar;
    return !(a.seviye>0)||!(a.efekt||a.muzik||a.konusma);
  }
  get sessiz(){return this.odaSessiz||this.kilitli;}
  get gorselIpucu(){return this.sessiz||!durum.i.ayarlar.efekt;}
  get konusur(){return !this.sessiz&&durum.i.ayarlar.konusma;}
  degistir(){if(!this.kilitli)this.odaSessiz=!this.odaSessiz;}
  private aktif = new Set<AudioScheduledSourceNode>();
  // Geleceğe kurulmuş vuruşlar ve uzun flüt nefesleri de soloyu izler.
  // Bir partiyi kısınca yeni vuruşlar için yeni hat aç. Eski notanın
  // kuyruğu çocuk parmağını kaldırdığı anda yeniden duyulmasın.
  private partiler=new Map<number,GainNode>();
  private cikis(kanal:GainNode,parti?:number){
    const son=calgiHatti(kanal);
    if(parti===undefined)return son;
    const eski=this.partiler.get(parti);
    if(eski&&eski.context===son.context)return eski;
    const hat=son.context.createGain();
    hat.connect(son);
    this.partiler.set(parti,hat);
    return hat;
  }
  partiyiKes(i:number){
    const hat=this.partiler.get(i);
    if(!hat)return;
    const t=hat.context.currentTime;
    hat.gain.setValueAtTime(1,t);
    hat.gain.linearRampToValueAtTime(0,t+.025);
    this.partiler.delete(i);
  }
  private ham = new Map<string,Promise<ArrayBuffer | undefined>>();
  private acilan = new Map<string,Promise<AudioBuffer | undefined>>();
  private hazir = new Map<string,AudioBuffer>();
  private gurultu?: AudioBuffer;
  private soz?: AudioBufferSourceNode;
  private sarkiKaydi?: AudioBufferSourceNode;
  private kisi = '';
  private sira = 0;
  private sarkiSira = 0;
  private get onYukle(){
    const a=durum.i.ayarlar;
    return [...(a.efekt||a.muzik?notalar:[]),...(a.konusma?klipler:[])];
  }
  private onYuklendi = false;
  constructor() {
    // Çalgı ve anlatım sesleri giriş odası çizildikten sonra hazirla() ile arkadan indirilir.
  }
  /** Giriş odası ekrana geldikten sonra çalgı notalarını ve temel sesleri arkadan indirir. */
  hazirla() {
    if (this.onYuklendi || this.kilitli) return;
    this.onYuklendi = true;
    for (const ad of this.onYukle) this.getir(ad);
  }
  /** Yuva'da tahmin ve soru aynı gerçek kayıttan gelmeli. */
  async yuvaHazir(tuslar:number[]) {
    const c=baglam();
    if(!c||this.gorselIpucu)return false;
    const sesler=await Promise.all(tuslar.map(i=>this.coz(c,notalar[i])));
    return sesler.every(Boolean)&&c.state==='running';
  }
  yuvaVur(i:number){
    if(this.hazir.has(notalar[i]))this.cal('ksilofon',i);
  }
  private getir(ad:string) {
    if(!this.ham.has(ad)) this.ham.set(ad,fetch(dosya(ad)).then(r=>r.ok?r.arrayBuffer():undefined).catch(()=>undefined));
    return this.ham.get(ad)!;
  }
  private coz(c:AudioContext,ad:string) {
    if(!this.acilan.has(ad)) this.acilan.set(ad,this.getir(ad).then(async ham=>{
      if (!ham) return;
      const b=await c.decodeAudioData(ham);
      this.hazir.set(ad,b);
      return b;
    }).catch(()=>undefined));
    return this.acilan.get(ad)!;
  }
  ac() {
    const a=durum.i.ayarlar;
    // İngilizce yönerge ortak konuşma katmanından geliyor. Çalgılar ile
    // eşlik kapalıysa sayfada Web Audio bağlamı açmaya gerek yok.
    if(this.sessiz||(!a.efekt&&!a.muzik&&ingilizce()))return;
    const c=sesMotorunuAc();
    if(!c || this.gurultu) return;
    this.gurultu=c.createBuffer(1,c.sampleRate,c.sampleRate);
    const d=this.gurultu.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    for(const ad of this.onYukle)void this.coz(c,ad);
  }
  /** Heykelin replikleri ve kıkırtıları ya da perdenin replikleri oyun açılırken hazırlanır. */
  sozHazirla(oyun:'heykel'|'perde'|'tren'){
    const c=baglam(),a=durum.i.ayarlar;
    if(this.kilitli)return;
    for(const ad of [...(a.konusma?(oyun==='heykel'?heykelSozleri:oyun==='tren'?trenSozleri:perdeSozleri).map(odaSozu):[]),...(a.efekt&&oyun==='heykel'?kikirlar:a.efekt&&oyun==='tren'?['cow']:[])]){
      if(c)void this.coz(c,ad);else void this.getir(ad);
    }
  }
  /** Heykel dayanamaz, kıkırdar. */
  kikir(no:number){
    const c=baglam(),cikis=efektCikisi(),b=this.hazir.get(kikirlar[no%kikirlar.length]);
    if(!c||!cikis||!b||this.gorselIpucu||document.hidden)return;
    const s=c.createBufferSource(),g=c.createGain();
    s.buffer=b;g.gain.value=.9;
    s.connect(g).connect(cikis);this.izle(s);s.start();
  }
  /** Hazır bir ses kaydını çalar. enCok: en uzun süre, ms. ilk: kaydın başladığı saniye. */
  efekt(ad:string,guc=1,bekle=0,enCok=2000,ilk=0){
    const c=baglam(),cikis=efektCikisi(),b=this.hazir.get(ad);
    if(!c||!cikis||!b||this.gorselIpucu||document.hidden)return;
    const s=c.createBufferSource(),g=c.createGain(),an=c.currentTime+Math.max(0,bekle)*.001,son=an+enCok*.001;
    s.buffer=b;g.gain.setValueAtTime(guc,an);g.gain.setValueAtTime(guc,son-.12);g.gain.linearRampToValueAtTime(0,son);
    s.connect(g).connect(cikis);this.izle(s);s.start(an,ilk);s.stop(son+.01);
  }
  /** Lokomotifin bacasından çıkan kısa "çuf". */
  puf(){
    const c=baglam(),cikis=efektCikisi();
    if(!c||!cikis||!this.gurultu||this.gorselIpucu||document.hidden)return;
    const an=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
    s.buffer=this.gurultu;f.type='bandpass';f.frequency.setValueAtTime(1500,an);f.frequency.exponentialRampToValueAtTime(520,an+.15);f.Q.value=.8;
    g.gain.setValueAtTime(0,an);g.gain.linearRampToValueAtTime(.16,an+.012);g.gain.exponentialRampToValueAtTime(.0001,an+.19);
    s.connect(f).connect(g).connect(cikis);this.izle(s);s.start(an,Math.random()*.6);s.stop(an+.2);
  }
  sarkiHazirla(){
    const c=baglam();
    if(this.kilitli||!durum.i.ayarlar.muzik)return;
    if(!ingilizce()&&durum.i.ayarlar.konusma){if(c)void this.coz(c,'salincak-sozlu');else void this.getir('salincak-sozlu');}
    if(c)void this.coz(c,'salincak-sozsuz');else void this.getir('salincak-sozsuz');
  }
  sarki(ms:number,sozlu:boolean){
    this.sarkiSira++;
    this.sarkiKaydi?.stop();
    this.sarkiKaydi=undefined;
    const c=baglam(),cikis=muzikCikisi();
    if(!c||!cikis||!durum.i.ayarlar.muzik||this.sessiz||document.hidden)return;
    const ad=!ingilizce()&&sozlu&&durum.i.ayarlar.konusma?'salincak-sozlu':'salincak-sozsuz';
    const cal=(b:AudioBuffer,konum:number)=>{
      if(konum>=b.duration*1000)return;
      const s=c.createBufferSource();
      const g=c.createGain();
      g.gain.value=sozlu?.55:.41;
      s.buffer=b;
      s.connect(g).connect(cikis);
      this.izle(s);
      s.start(c.currentTime,Math.max(0,konum*.001));
      this.sarkiKaydi=s;
    };
    const b=this.hazir.get(ad);
    if(b){cal(b,ms);return;}
    const id=this.sarkiSira,bas=performance.now();
    void this.coz(c,ad).then(buf=>{
      if(!buf||id!==this.sarkiSira||!durum.i.ayarlar.muzik||this.sessiz||document.hidden)return;
      cal(buf,ms+performance.now()-bas);
    });
  }
  private izle(s:AudioScheduledSourceNode) {
    this.aktif.add(s);
    s.onended=()=>{this.aktif.delete(s);s.disconnect();};
  }
  get anlatan(){return this.soz && konusmaGucu()>.022 ? this.kisi : '';}
  sus(){
    if(ingilizce()) sus();
    this.sira++;
    this.soz?.stop();
    this.soz=undefined;
  }
  dur() {
    this.sus();
    this.sarkiSira++;
    this.sarkiKaydi=undefined;
    for(const s of this.aktif) s.stop();
    this.aktif.clear();
    this.partiler.clear();
  }
  karsila(){
    if(!this.konusur||ingilizce()||!dosya('merhaba')||document.hidden)return;
    sesMotorunuAc();
    void this.anlat('merhaba');
  }
  async anlat(ad:string) {
    this.sus();
    if(this.sessiz||document.hidden||!durum.i.ayarlar.konusma)return;
    const odada=odaSozuMu(ad);
    ad=odaSozu(ad);
    if(ingilizce()&&!odada) {
      if(okulSozleri[ad])await konus(okulSozleri[ad], {karakter:okulKonusani(ad)});
      return;
    }
    const c=baglam(),cikis=konusmaCikisi();
    if(!c||!cikis)return;
    const id=this.sira;
    const b=await this.coz(c,ad);
    if(!b||id!==this.sira||document.hidden||this.sessiz||!durum.i.ayarlar.konusma)return;
    const s=c.createBufferSource();
    s.buffer=b;
    s.connect(cikis);
    this.soz=s;
    this.kisi=odada?(ad.endsWith('dondum')?'bulut':/perde-(iki|kalan|sustu|susan)$/.test(ad)?'ceren':ad.includes('tren-')?'bulut':'zipzip'):ad.startsWith('mino_')?'mino':'ceren';
    s.onended=()=>{if(s===this.soz)this.soz=undefined;s.disconnect();};
    s.start();
  }
  /** Sıra örneklerini ses saatine kur. Dokunuşta gecikme ekleme. */
  cal(calgi:Calgi|'darbuka'|'can'|'tef'|'piyano', ses:number, guc=1, bekle=0, eslik=false, kenar=false,parti?:number) {
    const c=baglam(), kanal=eslik?muzikCikisi():efektCikisi();
    if(this.sessiz||!c||!kanal||document.hidden||!(eslik?durum.i.ayarlar.muzik:durum.i.ayarlar.efekt))return;
    const cikis=this.cikis(kanal,parti);
    const an=c.currentTime+Math.max(0,bekle)*.001;
    guc*=calgi==='davul'?[esit.bas,esit.trampet,esit.zil][ses]??1:esit[calgi];
    const zar=(vol:number,sure:number,attack=.003)=>{
      const g=c.createGain();
      g.gain.setValueAtTime(0,an);
      g.gain.linearRampToValueAtTime(vol*guc,an+attack);
      g.gain.exponentialRampToValueAtTime(.0001,an+sure);
      g.connect(cikis);
      return g;
    };
    const ton=(f:number,bitis:number,v:number,sure:number)=>{
      const o=c.createOscillator();
      o.frequency.setValueAtTime(f,an);
      o.frequency.exponentialRampToValueAtTime(bitis,an+Math.min(sure,.082));
      o.connect(zar(v,sure)); this.izle(o);
      o.start(an);o.stop(an+sure+.005);
    };
    const kum=(hz:number,v:number,sure:number,tur:BiquadFilterType)=>{
      if(!this.gurultu)return;
      const s=c.createBufferSource();s.buffer=this.gurultu;
      const filtre=c.createBiquadFilter();filtre.type=tur;filtre.frequency.value=hz;filtre.Q.value=.7;
      s.connect(filtre).connect(zar(v,sure));this.izle(s);
      s.start(an,Math.random()*.04);s.stop(an+sure+.005);
    };
    if(calgi==='ksilofon'){
      const b=this.hazir.get(notalar[ses]);
      if(b){
        const s=c.createBufferSource();s.buffer=b;
        const g=c.createGain();g.gain.value=.86*guc;
        s.connect(g).connect(cikis);this.izle(s);s.start(an);
      }else{
        const f=frekans[ses];ton(f,f,.3,.75);ton(f*3,f*3,.09,.12);
      }
    }else if(calgi==='tef'){
      // Deride kısa vuruş, ardından çerçevedeki küçük metal çiftlerinin çınlaması.
      ton(356,214,.32,.29);
      kum(2180,.15,.06,'bandpass');
      kum(6500,.26,.35,'highpass');
      for(const f of [3022,3079,4528,4600])ton(f,f,.031,.23);
    }else if(calgi==='piyano'){
      const f=piyanoSesi(ses);
      ton(f*1.005,f,.28,1.35);
      ton(f*2,f*2,.137,.94);
      ton(f*3.002,f*3.002,.055,.48);
      kum(980,.056,.044,'bandpass');
    }else if(calgi==='can'){
      const f=frekans[ses===0?0:4];
      ton(f,f,.207,1.54);ton(f*2.01,f*2.01,.069,.66);
      ton(f*3.08,f*3.08,.037,.44);ton(f*4.25,f*4.25,.027,.25);
      kum(3830,.048,.09,'highpass');
    }else if(calgi==='darbuka'){
      // Açık elin merkezdeki düm sesi ve kenardaki kısa tek sesi.
      if(ses===0){
        ton(264,149,.50,.54);ton(430,348,.17,.25);kum(1520,.24,.046,'lowpass');
      }else{
        ton(630,440,.22,.28);ton(890,672,.13,.14);kum(2870,.38,.094,'bandpass');
      }
    }else if(kenar){
      // Kasnağa yakınken gövde daha az titreşir ve bagetin tıkı öne çıkar.
      if(ses===0){
        ton(372,135,.33,.32);ton(717,531,.30,.135);kum(1910,.29,.063,'bandpass');
      }else if(ses===1){
        ton(612,443,.28,.21);ton(1380,1088,.18,.092);kum(3200,.52,.17,'bandpass');
      }else{
        kum(5600,.24,1.16,'highpass');kum(3380,.26,.86,'bandpass');
        for(const f of [1108,1670,2240,2872,3525])ton(f,f,.042,.93);
      }
    }else if(ses===0){
      ton(245,82,.67,.66);ton(322,162,.26,.32);kum(1150,.2,.046,'lowpass');
    }else if(ses===1){
      ton(330,198,.40,.32);ton(520,357,.12,.18);kum(2350,.51,.39,'bandpass');
    }else{
      kum(6200,.26,.9,'highpass');kum(4500,.21,.53,'bandpass');
      for(const f of [1845,2390,3726,4613,5291])ton(f,f,.042,.67);
    }
  }
  /** Basılı tutulan nefes ve notaların örneği aynı tınıyı kullanır.
   * Parmağı kaldırınca üflemeyi kes, pointerup kaybolsa bile sesi sınırlı tut. */
  flut(nota:number,ms=2250,ileri=0,guc=1,enAz=30,parti?:number){
    const c=baglam(),cikis=efektCikisi();
    if(!c||!cikis||this.gorselIpucu||document.hidden)return;
    guc*=esit.flut;
    const an=c.currentTime+Math.max(0,ileri)*.001;
    const son=an+Math.max(.07,ms/1000);
    const nefes=c.createGain();
    nefes.connect(this.cikis(cikis,parti));
    nefes.gain.setValueAtTime(0,an);
    nefes.gain.linearRampToValueAtTime(guc*.24,an+.028);
    nefes.gain.linearRampToValueAtTime(guc*.19,son);
    nefes.gain.linearRampToValueAtTime(0,son+.06);
    const kaynaklar:AudioScheduledSourceNode[]=[];
    const ekle=(s:AudioScheduledSourceNode)=>{
      kaynaklar.push(s);this.izle(s);s.start(an);s.stop(son+.074);
    };
    for(const [kat,guc] of [[1,1],[2,.094],[3,.048]]){
      const o=c.createOscillator(),g=c.createGain();
      g.gain.value=guc;
      o.frequency.setValueAtTime(frekans[nota]*kat*.986,an);
      o.frequency.linearRampToValueAtTime(frekans[nota]*kat,an+.044);
      o.connect(g).connect(nefes);
      ekle(o);
    }
    if(this.gurultu){
      const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
      s.buffer=this.gurultu;s.loop=true;
      f.type='bandpass';f.frequency.value=1760;f.Q.value=2;
      g.gain.setValueAtTime(.33,an);g.gain.exponentialRampToValueAtTime(.048,an+.09);
      s.connect(f).connect(g).connect(nefes);ekle(s);
    }
    return ()=>{
      if(c.currentTime>=son)return;
      const t=Math.max(c.currentTime,an+Math.min(ms,enAz)*.001);
      nefes.gain.cancelScheduledValues(t);
      nefes.gain.setValueAtTime(guc*(.24-.05*(t-an)/(son-an)),t);
      nefes.gain.linearRampToValueAtTime(0,t+.052);
      for(const s of kaynaklar)if(this.aktif.has(s))s.stop(t+.056);
    };
  }
  alkis(){
    const c=baglam(), cikis=efektCikisi();
    if(this.gorselIpucu||!c||!cikis||!this.gurultu||document.hidden)return;
    for(const ms of [0,22,74,230,271,302,463,482,532,715,736,762]){
      const s=c.createBufferSource();s.buffer=this.gurultu;
      const f=c.createBiquadFilter(); f.type='bandpass';f.frequency.value=950+Math.random()*670;f.Q.value=.68;
      const g=c.createGain(), t=c.currentTime+ms/1000;
      g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);
      s.connect(f).connect(g).connect(calgiHatti(cikis));this.izle(s);s.start(t,Math.random()*.4);s.stop(t+.205);
    }
  }
}
