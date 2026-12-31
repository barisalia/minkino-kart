import { baglam, efektCikisi } from '../../src/audio/motor';
import { durum } from '../../src/engine/ilerleme';
import type { Solist } from './gol-ritim';
import kurbaga from '../../assets/ingilizce/ses/efekt/frog.mp3?url';
import ordek from '../../assets/ingilizce/ses/efekt/duck.mp3?url';
import baykus from '../../assets/ingilizce/ses/efekt/owl.mp3?url';
import su from '../../assets/deney/volkan/ses/efekt-blup.mp3?url';
import kanat from '../../assets/ingilizce/ses/efekt/bee.mp3?url';
import isik from '../../assets/deney/pano/ses/efekt-ampul.mp3?url';
import yuva from '../../assets/ingilizce/ses/efekt/bird.mp3?url';
import zil from '../../assets/deney/parkur/ses/efekt-zil.mp3?url';

import ruzgar from '../../assets/doktor/klinik/ses/sb-ruzgar.mp3?url';

type Etki = 'ruzgar' | 'su' | 'kanat' | 'isik' | 'yuva' | 'zil';
type Kayit = Solist | Etki;
type Bolum = {url:string; bas:number; sure:number; guc:number; giris:number; cikis:number};

// Zamanlar ms. İlk kurbağa ötüşü, üç vaklama ve baykuşun ilk çağrısı.
// Efektlerde de yalnız sahnedeki harekete uyan aralığı kullan.
const bolumler: Record<Kayit,Bolum> = {
  ruzgar: {url:ruzgar,bas:0,sure:885,guc:.56,giris:5,cikis:110},
  kurbaga:{url:kurbaga,bas:50,sure:635,guc:.88,giris:5,cikis:28},
  ordek:  {url:ordek,bas:25,sure:800,guc:.84,giris:5,cikis:32},
  baykus: {url:baykus,bas:69,sure:620,guc:.59,giris:6,cikis:38},
  su:     {url:su,bas:0,sure:196,guc:.17,giris:4,cikis:26},
  kanat:  {url:kanat,bas:535,sure:428,guc:.21,giris:36,cikis:122},
  isik:   {url:isik,bas:272,sure:353,guc:.14,giris:13,cikis:95},
  yuva:   {url:yuva,bas:390,sure:1190,guc:.47,giris:22,cikis:128},
  zil:    {url:zil,bas:0,sure:620,guc:.29,giris:3,cikis:286},
};

export function golDoga() {
  const sesler = new Map<Kayit, AudioBuffer>();
  const bekleyen = new Map<Kayit, Promise<void>>();
  const istekler = new Set<AbortController>();
  const canli = new Map<Etki|'cagri', (yumusak?:boolean) => void>();
  const sira = new Map<Etki|'cagri', number>();
  let motor: AudioContext | null = null;
  let kapali = false;
  let sayac = 0;

  function dur() {
    // Geri dönüldüğünde yarım çağrı veya geç çözülen bir ses çalmamalı.
    sira.clear();
    for (const kes of canli.values()) kes();
    canli.clear();
  }
  function kesinti() {
    if (motor?.state !== 'running' || document.hidden) dur();
  }
  function ortakMotor() {
    const ctx = baglam();
    if (ctx !== motor) {
      dur();
      motor?.removeEventListener('statechange', kesinti);
      motor = ctx;
      motor?.addEventListener('statechange', kesinti);
    }
    return ctx;
  }
  document.addEventListener('visibilitychange', kesinti);

  function hazirlaTek(ctx: AudioContext, k: Kayit): Promise<void> {
    if (kapali || sesler.has(k)) return Promise.resolve();
    const onceki = bekleyen.get(k);
    if (onceki) return onceki;
    const iptal = new AbortController();
    istekler.add(iptal);
    const sinir = window.setTimeout(() => iptal.abort(), 2800);
    const is = fetch(bolumler[k].url, {signal:iptal.signal})
      .then(r => {
        if (!r.ok) throw new Error(String(r.status));
        return r.arrayBuffer();
      })
      .then(veri => ctx.decodeAudioData(veri))
      .then(ses => {
        if (!kapali && !iptal.signal.aborted) sesler.set(k,ses);
      })
      .catch(() => { /* Eksik kayıt oyunu durdurmaz. Sonraki kullanımda tekrar denenir. */ })
      .finally(() => {
        clearTimeout(sinir);istekler.delete(iptal);bekleyen.delete(k);
      });
    bekleyen.set(k,is);
    return is;
  }
  async function hazirla(): Promise<void> {
    if (kapali) return;
    const ctx = ortakMotor();
    if (!ctx) return;
    await Promise.all((Object.keys(bolumler) as Kayit[]).map(k => hazirlaTek(ctx,k)));
  }
  function izinli() {
    const a = durum.i.ayarlar;
    return !kapali && !document.hidden && a.efekt && a.seviye > 0;
  }
  function cal(k: Kayit, kanal: Etki|'cagri') {
    if (!izinli()) return;
    const ctx = ortakMotor(), cikis = efektCikisi();
    if (!ctx || !cikis || ctx.state==='closed') return;
    const no = ++sayac, son = performance.now()+bolumler[k].sure;
    sira.set(kanal,no);
    canli.get(kanal)?.(true);
    const basla = () => {
      if (sira.get(kanal)!==no || performance.now()>son || !izinli() || baglam()!==ctx || ctx.state!=='running') return;
      const veri = sesler.get(k);
      if (!veri) return;
      const b = bolumler[k], t = ctx.currentTime;
      const sure = Math.min(b.sure/1000, veri.duration-b.bas/1000);
      if (sure < (b.giris+b.cikis)/1000) return;
      const kaynak = ctx.createBufferSource(), zarf = ctx.createGain();
      kaynak.buffer = veri;
      zarf.gain.setValueAtTime(0,t);
      zarf.gain.linearRampToValueAtTime(b.guc,t+b.giris/1000);
      zarf.gain.setValueAtTime(b.guc,t+sure-b.cikis/1000);
      zarf.gain.linearRampToValueAtTime(0,t+sure);
      // Pırpır geçerken kısa, uzaktan gelen bir böcek kanadı vızıltısı.
      const filtre = k==='kanat' ? ctx.createBiquadFilter() : null;
      if (filtre) {
        filtre.type='lowpass';filtre.frequency.value=1900;
        kaynak.connect(filtre).connect(zarf);
      } else kaynak.connect(zarf);
      zarf.connect(cikis);
      const temizle = () => {
        kaynak.onended = null;
        kaynak.disconnect();filtre?.disconnect();zarf.disconnect();
        if (canli.get(kanal)===kes) canli.delete(kanal);
      };
      const kes = (yumusak=false) => {
        // Art arda dokunulduğunda önceki çağrıyı tıkırtı bırakmadan sona erdir.
        if (yumusak && ctx.state==='running') {
          const an = ctx.currentTime;
          const seviye = zarf.gain.value;
          zarf.gain.cancelScheduledValues(an);
          zarf.gain.setValueAtTime(seviye,an);
          zarf.gain.linearRampToValueAtTime(0,an+.006);
          kaynak.stop(an+.007);
        } else { kaynak.stop();temizle(); }
      };
      kaynak.onended = temizle;
      kaynak.start(t,b.bas/1000,sure);
      canli.set(kanal,kes);
    };
    if (sesler.has(k) && ctx.state==='running') basla();
    else {
      // Kullanıcının açtığı ortak motor uyanırken ilk dokunuşu kaybetme.
      const uyan = ctx.state==='running' ? undefined : ctx.resume().catch(() => undefined);
      void Promise.all([hazirlaTek(ctx,k),uyan]).then(basla);
    }
  }
  function cagir(k: Solist): number {
    cal(k,'cagri');
    return bolumler[k].sure;
  }
  function etki(id: Etki) { cal(id,id); }
  function kapat() {
    kapali = true;dur();
    document.removeEventListener('visibilitychange',kesinti);
    motor?.removeEventListener('statechange',kesinti);
    motor=null;
    for (const istek of istekler) istek.abort();
    sesler.clear();
  }
  return {hazirla,cagir,etki,dur,kapat};
}
