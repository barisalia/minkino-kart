import { ingilizce } from '../../../src/dil';
import { konus, sus as konusmayiDurdur } from '../../../src/audio/konusma';
import macera from '../maceralar/sozler.json';
import ceren from '../ceren/sozler.json';
import masa from '../sozler.json';
const metinler: Record<string, string> = { ...masa, ...ceren, ...macera };
// Ceren'in Deney Masası · ses. Ceren'in sözleri: eski deneylerin 137 kaydı (assets/deney/ses; 25 Kasım Scribe ile 137/137
// doğrulandı) ve masanın yeni kayıtları (assets/deney/ceren/ses, sozler.json). Biri konuşurken yenisi öncekini keser.
// Efektler (yönetici, 26 Kasım: "her dokunuşa anında ses"; "sesler var olan efekt kütüphanesinden"): Deneyler'in kayıtlı efekt
// kütüphanesi (assets/deney/{parkur,volkan,pano}/ses/efekt-*.mp3, hepsi −3,5 dB tepeye eşitli). Kayıt çözülene kadar eski
// WebAudio tonu yedek olarak çalar. Yeni efekt ya da müzik üretilmez. Test kipinde çalınanlar listelenir.
import { efektCikisi, konusmaCikisi, muzikKis, sesMotorunuAc } from '../../../src/audio/motor';
import { durum } from '../../../src/engine/ilerleme';

import { sozMevcut, sozCoz } from '../soz-kaydi';
export const sesVar = sozMevcut;
const TEST = new URLSearchParams(location.search).has('test');
const HIZLI = TEST && new URLSearchParams(location.search).has('hizli');
export const calinan: string[] = [];
const tamponlar = new Map<string, Promise<AudioBuffer | null>>();
const maceraTamponlari = new Map<string, Promise<AudioBuffer | null>>();
/** Maceradan çıkıldığında o sayfalara ait çözülmüş konuşmalar bellekte tutulmaz. */
export function maceraSozleriniBirak() {
  maceraTamponlari.clear();
}
function tampon(id: string) {
  if (ingilizce() || !durum.i.ayarlar.konusma) return Promise.resolve(null);
  const macera = id.startsWith('ma-');
  const depo = macera ? maceraTamponlari : tamponlar;
  let kayit = depo.get(id);
  if (!kayit) {
    const ctx = sesMotorunuAc();
    if (!ctx) return Promise.resolve(null);
    kayit = sozCoz(id,ctx);
  } else if (macera) {
    depo.delete(id);
  }
  depo.set(id, kayit);
  if (macera && depo.size > 12) depo.delete(depo.keys().next().value!);
  return kayit;
}
/** Önceden çöz (sahne açılırken). */
export const onYukle = (idler: readonly string[]) => idler.forEach((i) => void tampon(i));

let konusan: AudioBufferSourceNode | null = null, sira = 0;
/** Ceren konuşuyor mu (canlı düğmeler söz sırasında kıpırdamasın) */
export const konusuyor = () => !!konusan;
let muzigiKisti = false;
function muzigiGeriAc() {
  if (!muzigiKisti) return;
  muzikKis(false);
  muzigiKisti = false;
}
const kisaSozler:Record<string,string>={
  // İkinci takımdaki tuz ve tahmin yönergelerini ilk takıma ait öyküyle değiştirme.
  // Sonuç kimliği nesneye özeldir. Soyulmuş portakalın açıklaması ayrı kalır.
  'by-batti-tas':'dn-c1-bat','by-batti-anahtar':'dn-c1-bat','by-batti-madeni-para':'dn-c1-bat',
  'bz-golge-duruyor':'dn-c2-golge',
  // Tepsiye taşıma ve kuşun çocuğu taklit ettiği oyunlar eski girişlerini korur.
  // Gölge hedefi ilk kez fener açıldıktan sonra görünür.
  'gl-yaklastir':'dn-c4',
};
/** Ceren söyler; bitince çözülür (kesilirse false). Kayıt yoksa kısa bekleyip geçer. */
let sonSoz: string | undefined;
export function tekrarDinle() {
  if (sonSoz && !konusuyor()) void soyle(sonSoz);
}
export function soyle(id: string): Promise<boolean> {
  sonSoz = id;
  const kisa=kisaSozler[id];
  if(kisa && !ingilizce() && sesVar(kisa))id=kisa;
  const bu = ++sira;
  if (TEST) calinan.push(id);
  try { konusan?.stop(); } catch { /* bitmiş */ }
  konusan = null;
  muzigiGeriAc();
  if (!durum.i.ayarlar.konusma) {
    // Sesi kapatan çocuğun gözlemi de sesin süresiyle birlikte kaybolmasın.
    // Eylem yönergeleri bekletmez. Yalnız sonuç üzerinde kısa süre kalınır.
    if (!HIZLI && /^(by-(batti|yuzdu)|cm-(neden-(dogru|bak)|by2-yanlis)|rp-(kutu-kaldi|kutu-kaydi|araba|top)|th-gun-|bz-sonuc|rk-(oldu-|yeniden|su-)|cm-rk(2-sonuc|-kahve))/.test(id)) {
      return new Promise(coz => setTimeout(() => coz(bu === sira), 860));
    }
    return Promise.resolve(true);
  }
  if (ingilizce()) return konus(metinler[id]).then(() => bu === sira);
  return tampon(id).then((b) => new Promise<boolean>((coz) => {
    const ctx = sesMotorunuAc(), cikis = konusmaCikisi();
    if (bu !== sira) { coz(false); return; }
    if (!ctx || !cikis || !b) { setTimeout(() => coz(bu === sira), TEST ? 60 : 700); return; }
    const k = ctx.createBufferSource();
    if (id.startsWith('ma-')) {
      muzikKis(true);
      muzigiKisti = true;
    }
    k.buffer = b; k.connect(cikis); k.start();
    konusan = k;
    // Ses bağlamı askıdaysa (henüz dokunuş yok) onended gelmez: kaydın süresi kadar sonra yine geçilir.
    let bitti = false;
    const son = () => {
      if (bitti) return;
      bitti = true;
      clearTimeout(zaman);
      // iOS askıda iken süresi biten bir cümle sonraki dokunuşla geri dönmesin.
      k.onended = null;
      try { k.stop(); } catch { /* doğal bitiş */ }
      k.disconnect();
      if (konusan === k) {
        konusan = null;
        muzigiGeriAc();
      }
      coz(bu === sira);
    };
    k.onended = son;
    const zaman = setTimeout(son, HIZLI ? 60 : b.duration * 1000 + 350);
  }));
}
export function sus() {
  sonSoz = undefined;
  if (ingilizce()) konusmayiDurdur();
  sira++;
  try { konusan?.stop(); } catch { /* bitmiş */ }
  muzigiGeriAc();
  konusan = null;
}
/** Sırayla söyler (biri kesilirse durur). */
export async function sirayla(idler: readonly string[]) { for (const i of idler) if (!(await soyle(i))) return false; return true; }

/** Kayıtlı efektler: ad → kütüphanedeki dosya. Her biri bir dokunuşun, bir olayın sesi. */
const EFEKT_DOSYASI = {
  sip: 'deney/volkan/ses/efekt-pit', blup: 'deney/volkan/ses/efekt-blup', kabarcik: 'deney/volkan/ses/efekt-fizz', tik: 'deney/parkur/ses/efekt-tik',
  boing: 'deney/parkur/ses/efekt-boing', kum: 'deney/volkan/ses/efekt-kumas', kabuk: 'deney/volkan/ses/efekt-firt', brr: 'deney/pano/ses/efekt-bzz',
  ting: 'deney/volkan/ses/efekt-ting', su: 'deney/parkur/ses/efekt-su', tasma: 'deney/parkur/ses/efekt-su-tasma', dok: 'deney/volkan/ses/efekt-dok',
  musluk: 'deney/parkur/ses/efekt-musluk', cit: 'deney/volkan/ses/efekt-cit', singir: 'deney/volkan/ses/efekt-singir', miknatis: 'deney/parkur/ses/efekt-miknatis',
  klank: 'deney/parkur/ses/efekt-klank', salter: 'deney/pano/ses/efekt-salter', vuu: 'deney/parkur/ses/efekt-vuu', pirilti: 'deney/volkan/ses/efekt-pirilti',
  yuvarlan: 'deney/parkur/ses/efekt-kaykay', girdap: 'deney/volkan/ses/efekt-girdap', kasik: 'deney/volkan/ses/efekt-kasik', puf: 'deney/volkan/ses/efekt-puf',
  sek: 'deney/parkur/ses/efekt-sek', tak: 'deney/volkan/ses/efekt-tak', konfeti: 'deney/parkur/ses/efekt-konfeti', sayfa: 'deney/volkan/ses/efekt-sayfa',
  vak: 'ingilizce/ses/efekt/duck', tikir: 'deney/parkur/ses/efekt-tikir', uc: 'deney/parkur/ses/efekt-uc',
} as const;
export type EfektAdi = keyof typeof EFEKT_DOSYASI;
const efektDosyalari = {
  ...import.meta.glob<string>('../../../assets/deney/{parkur,volkan,pano}/ses/efekt-*.mp3', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob<string>('../../../assets/ingilizce/ses/efekt/duck.mp3', { eager: true, query: '?url', import: 'default' }),
};
const efektAdresi = (ad: EfektAdi): string | undefined => efektDosyalari['../../../assets/' + EFEKT_DOSYASI[ad] + '.mp3'];
const efektTamponu = new Map<EfektAdi, AudioBuffer | null | 'yukleniyor'>();
function efektYukle(ad: EfektAdi) {
  if (!durum.i.ayarlar.efekt || efektTamponu.has(ad)) return;
  const ctx = sesMotorunuAc(), url = efektAdresi(ad);
  if (!ctx || !url) { efektTamponu.set(ad, null); return; }
  efektTamponu.set(ad, 'yukleniyor');
  void fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => efektTamponu.set(ad, b), () => efektTamponu.set(ad, null));
}
/** Rafta ortak dokunuşlar, masada seçilen deneyin sesleri önceden çözülür. */
export const efektleriYukle = (adlar: readonly EfektAdi[] = ['boing','sek','sayfa','tik','ting']) => adlar.forEach(efektYukle);
export const efektDosyasiVar = (ad: EfektAdi) => !!efektAdresi(ad);
type Ton = [bas: number, frekans: number, bitis: number, sure: number, guc: number, tip: OscillatorType];
/** Yedek: kayıt henüz çözülmediyse eski WebAudio tonu. */
const EFEKT: Partial<Record<EfektAdi, Ton[]>> = {
  sip: [[0, 900, 300, 0.18, 0.18, 'sine'], [0.02, 1400, 500, 0.12, 0.08, 'triangle']],
  blup: [[0, 220, 520, 0.22, 0.22, 'sine'], [0.12, 300, 700, 0.18, 0.14, 'sine']],
  kabarcik: [[0, 600, 1200, 0.07, 0.07, 'sine'], [0.09, 700, 1400, 0.07, 0.06, 'sine'], [0.2, 650, 1300, 0.07, 0.05, 'sine']],
  tik: [[0, 2400, 1800, 0.05, 0.08, 'triangle']],
  boing: [[0, 180, 520, 0.28, 0.2, 'sine'], [0.05, 260, 140, 0.3, 0.12, 'triangle']],
  kum: [[0, 1800, 1700, 0.9, 0.025, 'sawtooth']],
  kabuk: [[0, 500, 260, 0.12, 0.12, 'square']],
  vak: [[0, 420, 360, 0.14, 0.16, 'sawtooth'], [0.2, 440, 360, 0.14, 0.16, 'sawtooth']],
  brr: [[0, 140, 120, 0.5, 0.12, 'square']],
  ting: [[0, 1568, 1568, 0.5, 0.12, 'sine'], [0.12, 2093, 2093, 0.6, 0.1, 'sine']],
};
/** Aynı efekt üst üste binip gürültü olmasın: aynı ad 60 ms içinde bir kez. */
const sonCalis = new Map<EfektAdi, number>();
export function efekt(ad: EfektAdi, guc = 0.8) {
  if (!durum.i.ayarlar.efekt) return;
  if (TEST) calinan.push('efekt-' + ad);
  const ctx = sesMotorunuAc(), cikis = efektCikisi();
  if (!ctx || !cikis) return;
  const simdi = performance.now();
  if ((sonCalis.get(ad) ?? -1e9) > simdi - 60) return;
  sonCalis.set(ad, simdi);
  efektYukle(ad);
  const b = efektTamponu.get(ad);
  if (b && b !== 'yukleniyor') {
    const k = ctx.createBufferSource(), g = ctx.createGain();
    k.buffer = b;
    // Her çalışta biraz başka (aynı ses mekanik tekrar gibi duymasın): ±4 % perde.
    k.playbackRate.value = 0.96 + Math.random() * 0.08;
    g.gain.value = guc;
    k.connect(g).connect(cikis); k.start();
    return;
  }
  const t0 = ctx.currentTime;
  for (const [bas, f1, f2, sure, guc2, tip] of EFEKT[ad] ?? []) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tip; o.frequency.setValueAtTime(f1, t0 + bas); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + bas + sure);
    g.gain.setValueAtTime(0.0001, t0 + bas); g.gain.exponentialRampToValueAtTime(guc2, t0 + bas + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + bas + sure);
    o.connect(g).connect(cikis); o.start(t0 + bas); o.stop(t0 + bas + sure + 0.02);
  }
}
