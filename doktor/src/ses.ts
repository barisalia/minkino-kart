// Minik Doktor sesleri: Kino ve Zıpzıp'ın ElevenLabs kayıtları, kısa efektler (assets/doktor/ses/, Scribe ile denetli)
// ve projenin ortak efektlerinden yıldız. Müzikle aynı AudioContext üzerinden, ayrı kazançla çalar.
// Konuşma tek kanaldan: yeni cümle eskisini keser. Efektler üst üste binebilir.
import { durum } from '../../src/engine/ilerleme';
import { TEST_MODU } from '../../src/ui/dom';
import { ingilizce } from '../../src/dil';
import { konus as oku, konusuyorMu, sus as okumayiKes } from '../../src/audio/konusma';
import { hamKayit, sesKokuAyarla } from '../../src/audio/kayit';
import { doktorKonusani, doktorSozleri, pollySayiyor } from './ingilizce-sozler';
import { sesOnbellegi } from './ses-onbellek';
import { tiniPlani } from './vaka-kit/tini';

const dosyalar = import.meta.glob<string>('../../assets/doktor/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// "Zıpzıp'ın Dizi" sahnelerinin kayıtları (kanıt sahnesi "Önce Kuzu" ve sonrası)
const sahneSesleri = import.meta.glob<string>('../../assets/doktor/zipzip-diz/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// "Zıpzıp'ın Dikenli Patisi" (vaka/) kayıtları ve efektleri
const vakaSesleri = import.meta.glob<string>('../../assets/doktor/vaka/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// "Mino'nun Kurabiyeli Dişleri" (dis/) kayıtları ve efektleri
const disSesleri = import.meta.glob<string>('../../assets/doktor/dis/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// "Bulut'un Ateşi" (vaka-ates/) kayıtları ve efektleri
const atesSesleri = import.meta.glob<string>('../../assets/doktor/ates/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// "Mila'nın Boya Lekeleri" (vaka-boya/) kayıtları ve efektleri
const boyaSesleri = import.meta.glob<string>('../../assets/doktor/boya/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// "Pamuk'un Hapşırığı" (vaka-hapsu/) ve "Polly'nin Karışık Kanadı" (vaka-kanat/) kayıtları ve efektleri
const hapsuSesleri = import.meta.glob<string>('../../assets/doktor/hapsu/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
const kanatSesleri = import.meta.glob<string>('../../assets/doktor/kanat/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// "Lokum'un Guruldayan Karnı" (vaka-karin/) ve "Bulut'un Uğur Böceği" (vaka-bocek/) efektleri ve sözleri
const karinSesleri = import.meta.glob<string>('../../assets/doktor/karin/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
const bocekSesleri = import.meta.glob<string>('../../assets/doktor/bocek/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// "Kuzu'nun Sökük Dikişi" (vaka-kuzu/) ve "Mino'nun Kayıp Çıngırağı" (vaka-cingirak/)
const kuzuSesleri = import.meta.glob<string>('../../assets/doktor/kuzu/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
const cingirakSesleri = import.meta.glob<string>('../../assets/doktor/cingirak/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// Y11 "Zıpzıp'ın Hıçkırığı" (ikinci dalga): sözler (doktor/araclar/hickirik-ses.mts)
const hickirikSesleri = import.meta.glob<string>('../../assets/doktor/hickirik/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// Y12 "Lokum'un Üşümesi" ve Y13 "Polly'nin Sakızı": sözler (doktor/araclar/yeni-vaka-ses.mts)
const usumeSesleri = import.meta.glob<string>('../../assets/doktor/usume/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
const sakizSesleri = import.meta.glob<string>('../../assets/doktor/sakiz/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// Y14 "Pamuk'un Kontrol Günü"
const kontrolSesleri = import.meta.glob<string>('../../assets/doktor/kontrol/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// Y15 "Bulut'un Boynuzunda Bal" ve Y16 "Mila'nın Gözünde Polen"
const balSesleri = import.meta.glob<string>('../../assets/doktor/bal/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
const polenSesleri = import.meta.glob<string>('../../assets/doktor/polen/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
// bekleme odası (klinik/): Kino'nun sözleri ve odanın efektleri
const klinikSesleri = import.meta.glob<string>('../../assets/doktor/klinik/ses/*.mp3', { eager: true, query: '?url', import: 'default' });
const ORTAK: Record<string, string> = { yildiz: '../ses/efekt/yildiz.mp3' };
/** Test kipinde sesler sessiz geçer (akış beklemez); ?sesli ile test kipinde de çalar. */
const SESSIZ = TEST_MODU && !new URLSearchParams(location.search).has('sesli');

export function kanalDuzeyi(tur: 'konusma' | 'muzik' | 'efekt'): number {
  const a = durum.i.ayarlar;
  if (!a[tur]) return 0;
  return Number.isFinite(a.seviye) ? Math.min(1, Math.max(0, a.seviye)) : .9;
}

// Fon düzeyini yalnızca konuşma başlarken ve biterken değiştir.
export const sozDurumu = new EventTarget();
const bildir = () => { sozDurumu.dispatchEvent(new Event('degis')); };
let ctx: AudioContext | null = null;
let ana: GainNode | null = null;
export function baglam(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    ana = ctx.createGain();
    // Tepe sınırlayıcı: söz ve efektler üst üste binince toplam 0 dB'yi aşıp cızırdamaz. Sınırlayıcının kendi kazancı
    // (yaklaşık +2 dB) ana kazançla dengelenir; sessiz bölümlerin düzeyi değişmez.
    const sinir = ctx.createDynamicsCompressor();
    sinir.threshold.value = -4; sinir.knee.value = 4; sinir.ratio.value = 14; sinir.attack.value = 0.002; sinir.release.value = 0.12;
    ana.gain.value = .8 * Math.max(kanalDuzeyi('efekt'), kanalDuzeyi('konusma'));
    ana.connect(sinir).connect(ctx.destination);
  }
  return ctx;
}
export function sesiUyandir() {
  if (SESSIZ || !(kanalDuzeyi('konusma') || kanalDuzeyi('efekt') || kanalDuzeyi('muzik'))) return;
  const c = baglam();
  if (c.state === 'suspended') void c.resume().catch(() => undefined);
}
document.addEventListener('pointerdown', sesiUyandir, { capture: true });
document.addEventListener('keydown', sesiUyandir, { capture: true });
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) void ctx.suspend().catch(() => undefined);
  else void ctx.resume().catch(() => undefined);
});

const tampon = sesOnbellegi();
function adres(ad: string): string | undefined {
  const d = balSesleri['../../assets/doktor/bal/ses/' + ad + '.mp3'] ?? polenSesleri['../../assets/doktor/polen/ses/' + ad + '.mp3'] ?? kontrolSesleri['../../assets/doktor/kontrol/ses/' + ad + '.mp3'] ?? usumeSesleri['../../assets/doktor/usume/ses/' + ad + '.mp3'] ?? sakizSesleri['../../assets/doktor/sakiz/ses/' + ad + '.mp3'] ?? hickirikSesleri['../../assets/doktor/hickirik/ses/' + ad + '.mp3'] ?? klinikSesleri['../../assets/doktor/klinik/ses/' + ad + '.mp3'] ?? karinSesleri['../../assets/doktor/karin/ses/' + ad + '.mp3'] ?? bocekSesleri['../../assets/doktor/bocek/ses/' + ad + '.mp3'] ?? kuzuSesleri['../../assets/doktor/kuzu/ses/' + ad + '.mp3'] ?? cingirakSesleri['../../assets/doktor/cingirak/ses/' + ad + '.mp3'] ?? hapsuSesleri['../../assets/doktor/hapsu/ses/' + ad + '.mp3'] ?? kanatSesleri['../../assets/doktor/kanat/ses/' + ad + '.mp3'] ?? atesSesleri['../../assets/doktor/ates/ses/' + ad + '.mp3'] ?? boyaSesleri['../../assets/doktor/boya/ses/' + ad + '.mp3'] ?? disSesleri['../../assets/doktor/dis/ses/' + ad + '.mp3'] ?? vakaSesleri['../../assets/doktor/vaka/ses/' + ad + '.mp3'] ?? sahneSesleri['../../assets/doktor/zipzip-diz/ses/' + ad + '.mp3'] ?? dosyalar['../../assets/doktor/ses/' + ad + '.mp3'];
  if (d) return d;
  return ORTAK[ad] ? new URL(ORTAK[ad], location.href).href : undefined;
}
const RAF_ANLATICI: Record<string, string> = {
  'kr-bak': 'İyi bak!', 'kr-eksik': 'Bir şey eksik!', 'kr-bir-daha': 'Bir daha bak!', 'kr-iki': 'İki eşyayı bul!',
  'kr-buldun': 'Buldun!', 'kr-harika': 'Harika!',
};

async function sesCoz(ad: string): Promise<AudioBuffer | null> {
  try {
    if (Object.hasOwn(RAF_ANLATICI, ad)) {
      sesKokuAyarla('../ses/', './ses/');
      const ham = await hamKayit(RAF_ANLATICI[ad]);
      return ham ? await baglam().decodeAudioData(ham) : null;
    }
    const u = adres(ad);
    if (!u) return null;
    const cevap = await fetch(u);
    if (!cevap.ok) return null;
    return await baglam().decodeAudioData(await cevap.arrayBuffer());
  } catch {
    return null;
  }
}

export function sesYukle(ad: string): Promise<AudioBuffer | null> {
  if (!kanalDuzeyi('efekt') && !kanalDuzeyi('konusma')) return Promise.resolve(null);
  // Zıpzıp'ın bu iki kaydı Türkçe söz içeriyor. Sözsüz yudum efekti a-yudum.
  if ((ad === 'zh-gulp' || ad === 'zh-gulp-2') && ingilizce()) return Promise.resolve(null);
  if (doktorSozleri[ad] && ((ingilizce() && !pollySayiyor(ad)) || !kanalDuzeyi('konusma'))) return Promise.resolve(null);
  return tampon(ad, sesCoz);
}
export const sesleriYukle = (adlar: string[]) => Promise.all(adlar.map(ad =>
  !kanalDuzeyi('efekt') && !doktorSozleri[ad] ? null : sesYukle(ad)));
/** Vakanın açılışı sesleri en çok 4 sn bekler: geciken ya da takılan tek ses çocuğu boş ekranda tutmaz (oda da beklemez).
 *  Kalanlar arkada yüklenmeyi sürdürür; çalınırken hazır değilse sesYukle ile alınır. */
export const acilisSesleri = (adlar: string[]): Promise<unknown> => Promise.race([sesleriYukle(adlar), new Promise(r => setTimeout(r, 4000))]);

function calisinca(c: AudioContext, iptal: AbortSignal): Promise<void> {
  if (c.state === 'running' || iptal.aborted) return Promise.resolve();
  return new Promise(r => {
    const bitir = () => {
      c.removeEventListener('statechange', bak);
      iptal.removeEventListener('abort', bitir);
      r();
    };
    const bak = () => { if (c.state === 'running') bitir(); };
    c.addEventListener('statechange', bak);
    iptal.addEventListener('abort', bitir);
  });
}

// Aynı kayıt birden çok sahnede kullanılır. Yalnız çalma isteği iptal edilir.
let bekleyen: AbortController | null = null;

let konusan: { kaynak: AudioBufferSourceNode; bitti: () => void } | null = null;
export const konusuyor = () => konusan !== null || (ingilizce() && konusuyorMu());
/** Cümleyi çalar; bitince (ya da yeni bir cümle onu kesince) çözülür. basladi: ses gerçekten çalmaya başladığı anda çağrılır
 *  (ağız zamanlaması buradan sayılır; ses bağlamı dokunuş beklerken sahne ilerlemez). */
export async function konus(ad: string, basladi?: () => void): Promise<void> {
  if (SESSIZ) { basladi?.(); await new Promise(r => setTimeout(r, 20)); return; }
  if (!kanalDuzeyi('konusma')) {
    sus();
    basladi?.();
    await new Promise(r => setTimeout(r, 250));
    return;
  }
  if (ingilizce() && doktorSozleri[ad] && !pollySayiyor(ad)) {
    sus();
    basladi?.();
    const soz = oku(doktorSozleri[ad], { karakter: doktorKonusani(ad) });
    bildir();
    return soz.finally(bildir);
  }
  bekleyen?.abort();
  const istek = new AbortController();
  bekleyen = istek;
  const b = await sesYukle(ad);
  if (istek.signal.aborted) return;
  if (!b || !kanalDuzeyi('konusma')) { bekleyen = null; basladi?.(); return; }
  const c = baglam();
  await calisinca(c, istek.signal);
  if (istek.signal.aborted) return;
  bekleyen = null;
  sus();
  const kaynak = c.createBufferSource();
  kaynak.buffer = b;
  kaynak.connect(ana!);
  await new Promise<void>(r => {
    const kayit = { kaynak, bitti: r };
    konusan = kayit;
    bildir();
    kaynak.onended = () => { if (konusan === kayit) { konusan = null; bildir(); } r(); };
    kaynak.start();
    basladi?.();
  });
}
export function sus() {
  if (ingilizce()) okumayiKes();
  bekleyen?.abort();
  bekleyen = null;
  const k = konusan;
  konusan = null;
  if (k) { try { k.kaynak.stop(); } catch { /* zaten bitti */ } k.bitti(); bildir(); }
}
/** Kısa ilerleme sesleri de efektlerin ses çıkışından geçer. */
let sonTini = -Infinity;
export function oyunTinisi(oyun: string, oran: number): void {
  if (SESSIZ || !kanalDuzeyi('efekt') || document.hidden || !ctx || ctx.state !== 'running' || !ana) return;
  const simdi = ctx.currentTime;
  if (simdi - sonTini < 0.085) return;
  sonTini = simdi;
  const { hz, ilk, sure, ust } = tiniPlani(oyun, oran);
  const guc = konusuyor() ? 0.023 : 0.065;
  // Kısa yumuşak giriş ve sönüş, telefon hoparlöründe tıklamayı önler.
  for (const [kat, seviye, omur] of [[1, guc, sure], [ust, guc * 0.18, sure * 0.62]]) {
    const dalga = ctx.createOscillator(), zarf = ctx.createGain();
    dalga.frequency.setValueAtTime(ilk * kat, simdi);
    dalga.frequency.exponentialRampToValueAtTime(hz * kat, simdi + omur * 0.38);
    zarf.gain.setValueAtTime(0, simdi);
    zarf.gain.linearRampToValueAtTime(seviye, simdi + 0.007);
    zarf.gain.exponentialRampToValueAtTime(0.0001, simdi + omur);
    dalga.connect(zarf).connect(ana);
    dalga.onended = () => { dalga.disconnect(); zarf.disconnect(); };
    dalga.start(simdi);
    dalga.stop(simdi + omur + 0.005);
  }
}

/** Efekt: kazanç 0–1.5, hız (playbackRate) isteğe bağlı. */
export function efekt(ad: string, kazanc = 1, hiz = 1) {
  if (SESSIZ) return;
  if (ingilizce() && doktorSozleri[ad]) {
    if (!konusuyor()) void konus(ad);
    return;
  }
  const kanal = doktorSozleri[ad] ? 'konusma' : 'efekt';
  if (!kanalDuzeyi(kanal)) return;
  void sesYukle(ad).then(b => {
    if (!b || !kanalDuzeyi(kanal)) return;
    const c = baglam();
    if (c.state !== 'running') return;
    const k = c.createBufferSource();
    k.buffer = b;
    k.playbackRate.value = hiz;
    const g = c.createGain();
    g.gain.value = kazanc;
    k.connect(g).connect(ana!);
    k.start();
  });
}
/**
 * Sürekli döngü (ortam sesi, ör. bekleme odasının duvar saati): durdurma işlevi döner; sessiz kipte boş işlev.
 * gecis saniyede yumuşakça girer; durdurulunca gecis saniyede söner, sonra durur. Ses bağlamı henüz çalışmıyorsa
 * (ilk dokunuştan önce) çalışınca başlar; o arada durdurulursa hiç başlamaz. Kendi kazancıyla `ana`ya bağlanır.
 */
export function dongu(ad: string, kazanc = 0.3, gecis = 0.6): () => void {
  if (SESSIZ || !kanalDuzeyi('efekt')) return () => {};
  const istek = new AbortController();
  let kaynak: AudioBufferSourceNode | null = null, g: GainNode | null = null;
  void sesYukle(ad).then(async b => {
    if (!b || istek.signal.aborted || !kanalDuzeyi('efekt')) return;
    const c = baglam();
    await calisinca(c, istek.signal);
    if (istek.signal.aborted) return;
    kaynak = c.createBufferSource();
    kaynak.buffer = b;
    kaynak.loop = true;
    g = c.createGain();
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(kazanc, c.currentTime + gecis);
    kaynak.connect(g).connect(ana!);
    kaynak.start();
  });
  return () => {
    if (istek.signal.aborted) return;
    istek.abort();
    const k = kaynak, gg = g;
    if (!k || !gg || !ctx) return;
    const t = ctx.currentTime;
    gg.gain.cancelScheduledValues(t);
    gg.gain.setValueAtTime(gg.gain.value, t);
    gg.gain.linearRampToValueAtTime(0, t + gecis);
    try { k.stop(t + gecis + 0.05); } catch { /* zaten durdu */ }
  };
}
