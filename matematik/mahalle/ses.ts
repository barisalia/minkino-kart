// Minkino Matematik Mahallesi · Gerçek ElevenLabs Ses & Efekt Motoru
// Sıfır robotik tarayıcı TTS! Önce Claude'un yeni ./ses/{tr,en}/*.mp3 ElevenLabs kayıtlarını çalar,
// henüz gelmeyen anahtarlarda mevcut gerçek ElevenLabs karakter kayıtlarından (dolmus/balon/asansor/uctu/referans) eşleştirir.
import { aktifDil, tr } from './durum';

const efektDosyalari = import.meta.glob<string>(
  ['../referans/ses/efekt/*.mp3', '../yeni/efekt/*.mp3'],
  { eager: true, query: '?url', import: 'default' },
);

// Claude'un üreteceği yeni Hat 1 ElevenLabs paketleri (geldiği an sıfır kod değişikliğiyle öne geçer!)
const yeniMahalleSes = import.meta.glob<string>(
  ['./ses/tr/*.mp3', './ses/en/*.mp3'],
  { eager: true, query: '?url', import: 'default' },
);

// Mevcut onaylı gerçek ElevenLabs karakter sesleri (asla sessiz kalmaz!)
const mevcutElevenLabs = import.meta.glob<string>(
  [
    '../yeni/dolmus/ses/tr/*.mp3',
    '../yeni/dolmus/ses/en/*.mp3',
    '../yeni/balon/ses/tr/*.mp3',
    '../yeni/balon/ses/en/*.mp3',
    '../yeni/asansor/ses/tr/*.mp3',
    '../yeni/asansor/ses/en/*.mp3',
    '../yeni/uctu/ses/tr/*.mp3',
    '../yeni/uctu/ses/en/*.mp3',
    '../yeni/bagaj/ses/tr/*.mp3',
    '../yeni/bagaj/ses/en/*.mp3',
    '../referans/ses/tr/*.mp3',
    '../referans/ses/en/*.mp3',
  ],
  { eager: true, query: '?url', import: 'default' },
);

// Yeni mahalle ses anahtarı henüz diskte yoksa en yakın gerçek ElevenLabs karakter kaydını çal!
const YEDEK_SES: Record<string, string> = {
  harita_hosgeldin: 'yeni/dolmus:bin',
  harita_final: 'yeni/uctu:hepBeraber',
  balon_basla: 'referans:kol',
  balon_perde: 'yeni/dolmus:say',
  balon_kurdele: 'yeni/balon:uctane',
  balon_fazla: 'yeni/balon:patlat',
  balon_eldiven: 'yeni/balon:daha',
  balon_tam: 'yeni/dolmus:yetti',
  havalan_basla: 'yeni/asansor:fark',
  havalan_in: 'yeni/balon:patlat',
  havalan_pamuk: 'yeni/asansor:pamuk',
  havalan_babaanne: 'yeni/asansor:yeniden',
  havalan_bulut: 'yeni/asansor:bulut',
  havalan_mila: 'yeni/asansor:mila',
  havalan_zipzip: 'yeni/asansor:zipzip',
  havalan_polly: 'yeni/asansor:polly',
  havalan_arda: 'yeni/bagaj:uyandim',
  havalan_yukari: 'yeni/balon:az',
  havalan_asagi: 'yeni/balon:cok',
  havalan_tam: 'yeni/asansor:tam',
  foto_basla: 'referans:esit',
  foto_aktar: 'referans:degis',
  foto_bozuk: 'yeni/uctu:cok',
  foto_tam: 'yeni/dolmus:tamam',
  dans_basla: 'referans:ekle',
  dans_izle: 'yeni/uctu:sec',
  dans_carpis: 'referans:degis',
  dans_tam: 'yeni/dolmus:tamam',
  final_senlik: 'yeni/uctu:hepBeraber',
  ceren_yardim: 'yeni/asansor:yeniden',
  yol_basla: 'yeni/bagaj:yerles',
  yol_hopla: 'yeni/bagaj:kapanmiyor',
  yol_karpuz: 'yeni/bagaj:karpuz',
  yol_tam: 'yeni/bagaj:kurduk',
  terazi_basla: 'yeni/uctu:denge',
  terazi_balon: 'yeni/balon:basla',
  terazi_uc: 'yeni/uctu:cok',
  terazi_tam: 'yeni/uctu:tamYetti',
  serbest_basla: 'yeni/uctu:hepBeraber',
  tepsi_basla: 'referans:esit',
  tepsi_az: 'yeni/dolmus:fazla',
  tepsi_cok: 'yeni/dolmus:sikis',
  tepsi_tam: 'yeni/dolmus:yetti',
  limon_basla: 'yeni/dolmus:ayran',
  limon_eksi: 'yeni/dolmus:cokAyran',
  limon_karinca: 'yeni/dolmus:fazla',
  limon_tasti: 'yeni/dolmus:cokAyran',
  limon_tam: 'yeni/dolmus:tamam',
  ucurtma_basla: 'yeni/bagaj:yerles',
  ucurtma_sapka: 'yeni/uctu:cok',
  ucurtma_firildak: 'referans:degis',
  ucurtma_tam: 'yeni/dolmus:tamam',
  piknik_final: 'yeni/uctu:hepBeraber',
  sefer_sec: 'yeni/dolmus:bin',
  sefer_bitti: 'yeni/uctu:hepBeraber',
  cizme_basla: 'yeni/dolmus:say',
  cizme_hata: 'yeni/dolmus:fazla',
  cizme_tam: 'yeni/dolmus:yetti',
  sal_basla: 'yeni/uctu:denge',
  sal_batti: 'yeni/uctu:cok',
  sal_hafif: 'yeni/balon:az',
  sal_tam: 'yeni/uctu:tamYetti',
  kopru_basla: 'referans:uzun',
  kopru_kisa: 'yeni/balon:az',
  kopru_uzun: 'yeni/balon:cok',
  kopru_tam: 'referans:tam',
  merdiven_basla: 'yeni/asansor:fark',
  merdiven_hata: 'referans:degis',
  merdiven_tam: 'yeni/asansor:tam',
  dal_basla: 'yeni/uctu:sec',
  dal_hata: 'referans:degis',
  dal_tam: 'yeni/dolmus:tamam',
  final_dere: 'yeni/uctu:hepBeraber',
  deste_basla: 'yeni/balon:uctane',
  deste_kaydi: 'yeni/balon:daha',
  deste_fazla: 'yeni/dolmus:fazla',
  deste_eksik: 'yeni/balon:az',
  deste_tam: 'yeni/dolmus:yetti',
  mektup_basla: 'yeni/bagaj:yerles',
  mektup_ptu: 'referans:degis',
  mektup_tam: 'yeni/dolmus:tamam',
  kapi_basla: 'yeni/asansor:fark',
  kapi_hapsir: 'yeni/uctu:cok',
  kapi_tam: 'yeni/dolmus:tamam',
  paket_basla: 'yeni/uctu:denge',
  paket_hafif: 'yeni/balon:patlat',
  paket_hata: 'yeni/uctu:cok',
  paket_tam: 'yeni/asansor:tam',
  asansor_basla: 'yeni/asansor:basla',
  asansor_dikey: 'yeni/dolmus:say',
  asansor_hata: 'yeni/asansor:yeniden',
  asansor_tam: 'yeni/asansor:tam',
  final_buyuk: 'yeni/uctu:hepBeraber',
  son: 'yeni/dolmus:son',
};

const DUZEY: Record<string, number> = {
  kol: 0.42,
  makine: 0.52,
  pat1: 0.48,
  pat2: 0.36,
  pat3: 0.44,
  tak: 0.34,
  araba: 0.28,
  hart: 0.25,
  kikir: 0.3,
  yasasin: 0.28,
  sicrama: 0.44,
  uc: 0.34,
  zil: 0.38,
  yay: 0.42,
  kay: 0.34,
  gicir: 0.34,
};

let ctx: AudioContext | null = null;
let fonKazanc: GainNode | null = null;
const tamponlar: Record<string, AudioBuffer> = {};
let aktifKonusma: HTMLAudioElement | null = null;
let sesAcik = true;
let sonAnahtar = '';
let sonTr = '';
let sonEn = '';

export const konusuyorMu = () => Boolean(aktifKonusma && !aktifKonusma.paused && !aktifKonusma.ended);

function sesDosyasiBul(anahtar: string): string | null {
  const dil = aktifDil === 'en' ? 'en' : 'tr';
  // 1) Claude'un ürettiği yeni özel Mahalle ElevenLabs MP3'ü
  const ozel = yeniMahalleSes[`./ses/${dil}/${anahtar}.mp3`];
  if (ozel) return ozel;

  // 2) Sayma (s1..s7) veya doğrudan Dolmuş kayıtları
  if (/^s[1-7]$/.test(anahtar) || anahtar === 'yetti' || anahtar === 'tamam' || anahtar === 'son') {
    const d = mevcutElevenLabs[`../yeni/dolmus/ses/${dil}/${anahtar}.mp3`];
    if (d) return d;
  }

  // 3) Akıllı gerçek ElevenLabs eşleşmesi (asla sessiz kalmaz!)
  const yedek = YEDEK_SES[anahtar];
  if (yedek) {
    const [kaynak, dosya] = yedek.split(':');
    const yol = `../${kaynak}/ses/${dil}/${dosya}.mp3`;
    if (mevcutElevenLabs[yol]) return mevcutElevenLabs[yol];
  }
  return null;
}

export function sesDurumu(): boolean {
  return sesAcik;
}

export function sesAcKapat(): boolean {
  sesAcik = !sesAcik;
  if (!sesAcik) {
    aktifKonusma?.pause();
    if (fonKazanc && ctx) fonKazanc.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  } else if (fonKazanc && ctx) {
    fonKazanc.gain.setTargetAtTime(0.13, ctx.currentTime, 0.2);
  }
  const btn = document.getElementById('btn-ses');
  if (btn) {
    const src = sesAcik ? '/assets/ortak/dugme/ses-acik.webp' : '/assets/ortak/dugme/ses-kapali.webp';
    btn.querySelectorAll('img').forEach((im) => {
      im.src = src;
    });
  }
  return sesAcik;
}

export function sesUyandir() {
  if (!sesAcik) return;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    for (const [yol, url] of Object.entries(efektDosyalari)) {
      const ad = yol.split('/').pop()!.slice(0, -4);
      if (ad === 'sinema') continue;
      fetch(url)
        .then((r) => r.arrayBuffer())
        .then((b) => ctx!.decodeAudioData(b))
        .then((buf) => {
          if (ad === 'fon') fonBaslat(buf);
          else tamponlar[ad] = buf;
        })
        .catch(() => undefined);
    }
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => undefined);
}

function fonBaslat(buf: AudioBuffer) {
  if (!ctx || fonKazanc) return;
  fonKazanc = ctx.createGain();
  fonKazanc.gain.value = 0;
  fonKazanc.connect(ctx.destination);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.connect(fonKazanc);
  src.start();
  // Dolmuş / Mısır gibi: karakter konuşurken fon müziği yumuşakça kısılır!
  window.setInterval(() => {
    if (!ctx || !fonKazanc) return;
    const hedef = !sesAcik ? 0 : konusuyorMu() ? 0.045 : 0.13;
    fonKazanc.gain.setTargetAtTime(hedef, ctx.currentTime, 0.22);
  }, 140);
}

export function efektCal(ad: string, hiz = 1, guc = 1) {
  if (!sesAcik || !ctx || ctx.state !== 'running' || document.hidden) return;
  const buf = tamponlar[ad];
  if (!buf) return;
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  src.buffer = buf;
  src.playbackRate.value = hiz;
  gain.gain.value = (DUZEY[ad] ?? 0.3) * guc * (konusuyorMu() ? 0.55 : 1);
  src.connect(gain).connect(ctx.destination);
  src.start();
}

export function patlatSesi() {
  const sec = ['pat1', 'pat2', 'pat3'][Math.floor(Math.random() * 3)];
  efektCal(sec, 0.92 + Math.random() * 0.2, 1);
}

/** Dans adımları, kat çanları, flüt ve deklanşör için sıcak müzik tonları */
export function notaCal(frekans: number, sureSn = 0.22, tip: OscillatorType = 'triangle', guc = 0.16) {
  if (!sesAcik || !ctx || ctx.state !== 'running' || document.hidden) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = tip;
  osc.frequency.setValueAtTime(frekans, ctx.currentTime);
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(guc, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + sureSn);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + sureSn + 0.02);
}

export function katCani(kat: number) {
  const notalar = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33];
  const f = notalar[Math.max(0, Math.min(notalar.length - 1, kat))];
  notaCal(f, 0.19, 'sine', 0.15);
}

export function dansSesi(renk: 'kirmizi' | 'mavi' | 'yesil') {
  if (renk === 'kirmizi') {
    notaCal(523.25, 0.18, 'triangle', 0.18);
    setTimeout(() => notaCal(659.25, 0.16, 'triangle', 0.15), 75);
  } else if (renk === 'mavi') {
    notaCal(392.0, 0.15, 'sine', 0.17);
    setTimeout(() => notaCal(493.88, 0.15, 'sine', 0.15), 70);
    setTimeout(() => notaCal(587.33, 0.18, 'sine', 0.14), 140);
  } else {
    efektCal('tak', 1.25, 0.9);
    notaCal(783.99, 0.14, 'triangle', 0.14);
  }
}

export function flutSesi() {
  [523.25, 587.33, 659.25, 783.99].forEach((f, i) => setTimeout(() => notaCal(f, 0.24, 'sine', 0.12), i * 150));
}

export function saySesi(n: number) {
  if (!sesAcik || document.hidden) return;
  const dosya = sesDosyasiBul(`s${n}`);
  if (!dosya) {
    efektCal('zil', 0.9 + n * 0.06, 0.7);
    return;
  }
  aktifKonusma?.pause();
  aktifKonusma = new Audio(dosya);
  aktifKonusma.volume = 0.95;
  aktifKonusma.play().catch(() => undefined);
}

/** Gerçek ElevenLabs karakter sesiyle konuşur (Dolmuş/Mısır kalıbı: sıfır yazı şeridi, #dinle ile tekrar). */
export function sesliSoyle(anahtar: string, trMetin: string, enMetin: string) {
  sonAnahtar = anahtar;
  sonTr = trMetin;
  sonEn = enMetin;

  const anlat = document.getElementById('anlat');
  if (anlat) anlat.textContent = tr(trMetin, enMetin);

  aktifKonusma?.pause();
  const dosya = sesDosyasiBul(anahtar);
  const dinleBtn = document.getElementById('btn-dinle');
  if (dinleBtn) dinleBtn.hidden = !dosya || document.body.dataset.sahne === 'harita';

  if (!sesAcik || document.hidden || !dosya) return;
  aktifKonusma = new Audio(dosya);
  aktifKonusma.volume = 0.95;
  aktifKonusma.play().catch(() => undefined);
}

export function tekrarDinle() {
  if (!sonAnahtar) return;
  sesliSoyle(sonAnahtar, sonTr, sonEn);
}

export function konusmaDurdur() {
  aktifKonusma?.pause();
  sonAnahtar = '';
  const dinleBtn = document.getElementById('btn-dinle');
  if (dinleBtn) dinleBtn.hidden = true;
}

export function konusBitir(enCokMs = 2600): Promise<void> {
  if (!konusuyorMu() || !aktifKonusma) return Promise.resolve();
  const a = aktifKonusma;
  return Promise.race([
    new Promise<void>((r) => {
      a.addEventListener('ended', () => r(), { once: true });
      a.addEventListener('pause', () => r(), { once: true });
    }),
    new Promise<void>((r) => window.setTimeout(r, enCokMs)),
  ]);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    ctx?.suspend().catch(() => undefined);
    aktifKonusma?.pause();
  } else if (sesAcik) {
    ctx?.resume().catch(() => undefined);
  }
});

addEventListener('pointerdown', sesUyandir, { capture: true, passive: true });
addEventListener('keydown', sesUyandir, { capture: true, passive: true });
