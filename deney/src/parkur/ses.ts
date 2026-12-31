import { durum } from '../../../src/engine/ilerleme';
import { ingilizce } from '../../../src/dil';
import { konus } from '../../../src/audio/konusma';
import cati from './cati-sozler.json';
// Deneyler · Zincirleme Top Parkuru: ses (efektler kodla üretilir: scripts/deney-parkur-efekt*.mjs; sözler Ceren ve Kino,
// ElevenLabs). Efektler WebAudio tamponları; sözler sırayla (biri konuşurken yenisi kuyruğa), aynı söz art arda iki kez yok.
import { efektCikisi, konusmaCikisi, sesMotorunuAc } from '../../../src/audio/motor';
import sozler from './sozler.json';

const sesDosyalari = import.meta.glob<string>('../../../assets/deney/parkur/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
const TEST = new URLSearchParams(location.search).has('test');

export type Soz = keyof typeof sozler;
const tamponlar = new Map<string, AudioBuffer>();
// Laboratuvara geri gelindiğinde kapalı kanallar için yükleme de yapma.
// Aynı anda ortam ve başlık aynı "pıt" kaydını isterse bir kez çöz.
const istekler = new Map<string, Promise<void>>();
function kullan(ad:string) {
  return ad.startsWith('efekt-') ? durum.i.ayarlar.efekt : durum.i.ayarlar.konusma && !ingilizce();
}
function hazirla(ctx:AudioContext,ad:string,url:string){
  if (!url || !kullan(ad) || tamponlar.has(ad)) return;
  const mevcut=istekler.get(ad);
  if(mevcut)return mevcut;
  const istek = fetch(url).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
    .then(b=>{tamponlar.set(ad,b);}).catch(()=>{}).finally(()=>istekler.delete(ad));
  istekler.set(ad,istek);
  return istek;
}
let yukleme: Promise<void> | null = null;
export function sesleriYukle() {
  const ctx = sesMotorunuAc();
  if (!ctx || yukleme) return yukleme;
  yukleme = Promise.all(Object.entries(sesDosyalari).map(async ([yol, url]) => {
    const ad = yol.split('/').pop()!.replace('.mp3', '');
    await hazirla(ctx,ad,url);
  })).then(() => undefined);
  return yukleme;
}
/** Yalnız bu sesleri hemen yükler: Laboratuvar'ın ilk sözü 1 sn içinde çalsın diye bütün parkur seslerini beklemez. */
export function birkaciniYukle(adlar: readonly string[]) {
  const ctx = sesMotorunuAc();
  if (!ctx) return Promise.resolve();
  return Promise.all(adlar.map(async (ad) => {
    await hazirla(ctx,ad,sesDosyalari['../../../assets/deney/parkur/ses/' + ad + '.mp3']);
  })).then(() => undefined);
}
export const sesVar = (ad: string) => !!sesDosyalari['../../../assets/deney/parkur/ses/' + ad + '.mp3'];

/**
 * Efektlerin düzeyi (22–23 Kasım ölçümü, ffmpeg ebur128 anlık en yüksek; sözler -12…-17 LUFS, konuşma kanalı +1,2 dB, efekt
 * kanalı -0,9 dB): olaylar sözün 2–4 dB altında, küçük tıkırtılar 6–8 dB altında; zil ve çan sevincin doruğu, söz düzeyinde.
 */
const DUZEY: Record<string, number> = {
  zil: 1.2, konfeti: 0.4, uc: 0.4, boing: 0.8, klank: 1.6, yay: 1.6, puf: 1.4, tik: 0.85,
  'not-do': 0.85, 'not-re': 0.85, 'not-mi': 0.85, 'not-fa': 0.85,
  // Deney-A1 (23 Kasım ölçümü): balonun gıcırtısı -7 LUFS (çok yüksek), kaykay ve takoz -24 (kısık), çan doruk.
  balon: 0.25, su: 0.75, miknatis: 0.8, 'kaykay-bin': 1.4, takoz: 1.5, kaykay: 1.5, 'yay-sik': 0.7, can: 1.3, kova: 0.8, pota: 0.9,
};
/** Test kipinde ses kaydı (spec ve video): ne, ne zaman, ne yüksek. */
export const sesKaydi: { ad: string; t: number; kazanc: number; sure?: number }[] = [];
export function efekt(ad: string, kazanc = 1) {
  if(!durum.i.ayarlar.efekt)return;
  kazanc *= DUZEY[ad] ?? 1;
  const ctx = sesMotorunuAc(), cikis = efektCikisi(), b = tamponlar.get('efekt-' + ad);
  if (TEST) sesKaydi.push({ ad: 'efekt-' + ad, t: performance.now(), kazanc });
  if (!ctx || !cikis || !b) return;
  const k = ctx.createBufferSource(), g = ctx.createGain();
  k.buffer = b;
  g.gain.value = kazanc;
  k.connect(g).connect(cikis);
  k.start();
}

let konusan: AudioBufferSourceNode | null = null;
let okuma: Promise<void> | undefined;
let sonSoz = '';
let sozBitti: (() => void) | null = null;
const kuyruk: (() => void)[] = [];
export const konusuyor = () => !!konusan || !!okuma;
export function sozuUnut() { sonSoz = ''; }
export function kuyruguBosalt() { kuyruk.length = 0; }
/** Ceren ya da Kino konuşur; aynı söz art arda iki kez söylenmez. Bitince `sonra` çağrılır. `son`: kaydın yalnız ilk bu kadar saniyesi çalar. */
export function soyle(ad: Soz, sonra?: () => void, son?: number) {
  if(!durum.i.ayarlar.konusma){if(sonra)queueMicrotask(sonra);return;}
  if (ad === sonSoz) { sonra?.(); return; }
  sonSoz = ad;
  const ctx = sesMotorunuAc(), cikis = konusmaCikisi(), b = tamponlar.get(ad);
  if (TEST) sesKaydi.push({ ad, t: performance.now(), kazanc: 1, sure: b?.duration });
  try { konusan?.stop(); } catch { /* bitmiş */ }
  sozBitti = null;
  document.querySelector<HTMLElement>('#sahne')!.dataset.soz = ad;
  if (ingilizce()) {
    const bu = okuma = konus(({ ...sozler, ...cati } as Record<string, string>)[ad]);
    void bu.then(() => {
      if (bu !== okuma) return;
      okuma = undefined;
      sonra?.();
      if (!okuma) kuyruk.shift()?.();
    });
    return;
  }
  if (!ctx || !cikis || !b) { if (sonra) setTimeout(sonra, TEST ? 400 : 1200); return; }
  const k = ctx.createBufferSource();
  k.buffer = b;
  k.connect(cikis);
  konusan = k;
  sozBitti = sonra ?? null;
  k.onended = () => {
    if (konusan !== k) return;
    konusan = null;
    const f = sozBitti;
    sozBitti = null;
    f?.();
    if (!konusan && kuyruk.length) kuyruk.shift()!();
  };
  k.start(0, 0, son);
}
/** Biri konuşuyorsa sözü sıraya koyar (bölmez), yoksa hemen söyler. */
export function sirayla(ad: Soz, sonra?: () => void) {
  if (konusan || okuma) kuyruk.push(() => soyle(ad, sonra)); else soyle(ad, sonra);
}

/** Döngü sesleri (yuvarlanma, kaykay tekerleri, akan su): düzeyi ve hızı sürekli ayarlanır. */
const donguler = new Map<string, { k: AudioBufferSourceNode; g: GainNode }>();
const dongudeAcik = new Map<string, boolean>();
export function dongu(ad: string, duzey: number, hiz = 1) {
  if(!durum.i.ayarlar.efekt){
    const d=donguler.get(ad);
    if(d){d.k.stop();d.k.disconnect();d.g.disconnect();donguler.delete(ad);}
    return;
  }
  const ctx = sesMotorunuAc(), cikis = efektCikisi(), b = tamponlar.get('efekt-' + ad);
  const acik = duzey > 0.05;
  if (TEST && acik !== !!dongudeAcik.get(ad)) sesKaydi.push({ ad: (acik ? 'dongu-bas-' : 'dongu-bit-') + ad, t: performance.now(), kazanc: duzey });
  dongudeAcik.set(ad, acik);
  if (!ctx || !cikis || !b) return;
  let d = donguler.get(ad);
  if (!d) {
    const k = ctx.createBufferSource(), g = ctx.createGain();
    k.buffer = b;
    k.loop = true;
    g.gain.value = 0;
    k.connect(g).connect(cikis);
    k.start();
    d = { k, g };
    donguler.set(ad, d);
  }
  d.g.gain.setTargetAtTime(duzey, ctx.currentTime, 0.04);
  d.k.playbackRate.setTargetAtTime(hiz, ctx.currentTime, 0.08);
}
export function donguleriKapat() { for (const ad of donguler.keys()) dongu(ad, 0); }

/**
 * Laboratuvar ve haritanın ortamı (bağımsız denetim 26 Kasım: "ekran sessiz"). Var olan efektlerden: yavaşlatılmış, kısık
 * bir saat tıkırtısı (efekt-tikir döngüsü) ve 3–6 sn'de bir şişelerden kabarcık "pıt"ı. Müzik değil (müzik Barış'tan gelir,
 * deney/src/muzik.ts). Sayfa gizlenince susar; dönen işlev durdurur.
 */
export function ortamSesi(): () => void {
  if(!durum.i.ayarlar.efekt)return ()=>{};
  let bitti = false, saat = 0;
  const duzey = () => (bitti || document.hidden ? 0 : 0.1);
  void birkaciniYukle(['efekt-tikir', 'efekt-pit']).then(() => { if (!bitti) dongu('tikir', duzey(), 0.55); });
  const pit = () => {
    if (bitti) return;
    if (!document.hidden) efekt('pit', 0.16 + Math.random() * 0.1);
    saat = window.setTimeout(pit, 3000 + Math.random() * 3000);
  };
  saat = window.setTimeout(pit, 2200);
  const gorunurluk = () => dongu('tikir', duzey(), 0.55);
  document.addEventListener('visibilitychange', gorunurluk);
  return () => { bitti = true; clearTimeout(saat); dongu('tikir', 0); document.removeEventListener('visibilitychange', gorunurluk); };
}
