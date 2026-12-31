/**
 * Ses çalar: Polly (İngilizce), Ceren Öğretmen ve Kino (Türkçe) konuşmaları sırayla çalınır; konuşanın ağzı
 * kaydı izler (ağız dizisi ses üretilirken hesaplanır: ingilizce/src/ses-agiz.json, 60 ms adım).
 * Yeni konuşma öncekini keser. Hayvan sesleri ayrı kanaldan çalar. Arayüz sesleri ortak Minkino efektleridir.
 */
import { efekt } from '../../src/audio/efekt';
import { durum } from '../../src/engine/ilerleme';
import { TEST_MODU } from '../../src/ui/dom';
import agizHam from './ses-agiz.json';
import { sesAdresi, TASLAK } from './varlik';

export type Kim = 'polly' | 'ceren' | 'kino';
const AGIZ = agizHam as Record<string, string>;
const AGIZ_ADIM_MS = 60;

/** Kaydın kimliğinden konuşan: en/… Polly, tr/kino-… Kino, diğer Türkçeler Ceren */
export function kimden(id: string): Kim | null {
  // oturan karakterlerin sohbeti (en/sh-mino-…): ağız karesi yok, Polly'nin ağzı oynamasın
  if (/^en\/sh-(mino|zipzip|lokum|kino|ceren)-/.test(id)) return null;
  // Kino'nun İngilizce sözleri (göl masalı: en/k-…) Kino'nundur; öbür İngilizce kayıtlar Polly'nin
  if (id.startsWith('en/k-')) return 'kino';
  if (id.startsWith('en/')) return 'polly';
  return id.startsWith('tr/kino-') ? 'kino' : 'ceren';
}

const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function seviye(kanal: 'konusma' | 'efekt'): number {
  const a = durum.i.ayarlar;
  if (!a[kanal]) return 0;
  return Number.isFinite(a.seviye) ? Math.max(0, Math.min(1, a.seviye)) : 0.9;
}

/** Konuşanın ekrandaki bütün çizimlerinde ağız karesini değiştirir (0 kapalı … 3 en açık) */
export function agizAyarla(kim: Kim, poz: number) {
  for (const el of document.querySelectorAll<HTMLElement>(`.ing-kisi[data-kim="${kim}"]`)) {
    if (el.dataset.hareket) continue; // el sallama gibi bir hareket oynarken ağız karesi karışmaz
    const kare = Math.min(poz, Number(el.dataset.agizSayisi ?? 4) - 1);
    if (el.dataset.agiz === String(kare)) continue;
    el.dataset.agiz = String(kare);
    for (const img of el.querySelectorAll<HTMLImageElement>('img[data-kare^="konus-"]')) img.hidden = img.dataset.kare !== `konus-${kare}`;
  }
  document.documentElement.dataset.konusan = poz ? kim : '';
}

/** Veli konuşmayı kapattığında dinleme oyunları ipucunu resimle de verebilir. */
export const konusmaDuyulur = () => seviye('konusma') > 0;
export const efektDuyulur = () => seviye('efekt') > 0;

let calar: HTMLAudioElement | undefined, efektCalar: HTMLAudioElement | undefined;
let nesil = 0, efektNesli = 0;
let etkinBitir: ((tam: boolean) => void) | undefined;
let efektBitir: (() => void) | undefined;
let kilitAcik = false;
const uyarilan = new Set<string>();

function calarAl(): HTMLAudioElement {
  if (!calar) { calar = new Audio(); calar.preload = 'auto'; calar.setAttribute('playsinline', ''); }
  return calar;
}
function efektCalarAl(): HTMLAudioElement {
  if (!efektCalar) { efektCalar = new Audio(); efektCalar.preload = 'auto'; efektCalar.setAttribute('playsinline', ''); }
  return efektCalar;
}

// kısa sessiz WAV: tarayıcı ilk dokunuşta çalmaya izin versin diye
const SESSIZ = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';

/** Çocuğun ilk dokunuşunda çağrılır: iki ses kanalı da o dokunuşla açılır (iOS ilk dokunuştan önce ses çalmaz) */
/**
 * Veri gelmesine rağmen başlamayan söz aynı dosyayla yedek çalarda yeniden başlatılır.
 * Yedekler ilk dokunuşta açılır (iOS'ta yalnız dokunuşla açılmış çalar ses çıkarır);
 * takılan çalar sıfırlanıp yedeklere döner.
 */
const yedekCalarlar: HTMLAudioElement[] = [];
function yedekAl(): HTMLAudioElement | undefined { return yedekCalarlar.shift(); }
function yedegeDon(c: HTMLAudioElement) {
  c.onended = c.onerror = null;
  try { c.pause(); c.removeAttribute('src'); c.load(); } catch { /* sıfırlanamadı */ }
  yedekCalarlar.push(c);
}
// Veri hazırken çaların başlayıp başlamadığını kısa aralıkta denetle.
const BASLAMA_SINIRI_MS = 700;
const INDIRME_PAYI_MS = 6000;

export function sesKilidiAc() {
  // ortam sesi: bağlam aynı dokunuşun içinde uyanır (iOS dokunuştan sonraki bir zamanlayıcıda uyandırmaya izin vermez);
  // önceden hazırlanmış döngü o an duyulmaya başlar
  if (ortamBaglam?.state === 'suspended') void ortamBaglam.resume().catch(() => undefined);
  if (kilitAcik) return;
  kilitAcik = true;
  for (let i = 0; i < 2; i++) { const y = new Audio(); y.preload = 'auto'; y.setAttribute('playsinline', ''); yedekCalarlar.push(y); }
  for (const c of [calarAl(), efektCalarAl(), ...yedekCalarlar]) {
    if ((c === calar && etkinBitir) || (c === efektCalar && efektBitir)) {
      void c.play().catch(() => {});
      continue;
    }
    c.muted = true; c.src = SESSIZ;
    void c.play().then(() => {
      if (c.getAttribute('src') === SESSIZ) { c.pause(); c.muted = false; }
    }).catch(() => { if (c.getAttribute('src') === SESSIZ) c.muted = false; });
  }
}
export const sesAcikMi = () => kilitAcik;
/** Ardışık iki kayıt arasındaki kısa susma da aynı konuşma sırasına aittir. */
let konusmaAkisi: number | undefined;
export const konusuyorMu = () => konusmaAkisi !== undefined;
export const konusmaSirasi = () => nesil;

function tekParca(id: string, no: number): Promise<boolean> {
  const adres = sesAdresi(id);
  const kim = kimden(id);
  if (!adres) {
    if (!uyarilan.has(id)) { uyarilan.add(id); if (import.meta.env.DEV) console.warn(`[ingilizce] ses yok: ${id}`); }
    // taslakta akış sürsün: kayıt yokmuş gibi kısa bir bekleme
    return bekle(TEST_MODU ? 10 : TASLAK ? 600 : 0).then(() => no === nesil);
  }
  if (TEST_MODU) return bekle(15).then(() => no === nesil);
  return new Promise((coz) => {
    let c = calarAl();
    const dizi = AGIZ[id];
    let kare = 0, bekci = 0, bitti = false;
    const bitir = (tam: boolean) => {
      if (bitti) return;
      bitti = true;
      cancelAnimationFrame(kare); clearTimeout(bekci);
      c.onended = c.onerror = null;
      if (!c.paused) c.pause();
      if (etkinBitir === bitir) etkinBitir = undefined;
      if (kim) agizAyarla(kim, 0);
      coz(tam && no === nesil);
    };
    const izle = () => {
      if (bitti) return;
      const ms = c.currentTime * 1000;
      const poz = dizi ? Number(dizi[Math.floor(ms / AGIZ_ADIM_MS)] ?? 0) : Math.floor(ms / 130) % 2 ? 2 : 1;
      if (kim) agizAyarla(kim, poz);
      kare = requestAnimationFrame(izle);
    };
    etkinBitir = bitir;
    let yeniden = false, baslamaZamani = 0;
    const baslat = () => {
      baslamaZamani = performance.now();
      c.onended = () => bitir(true);
      c.onerror = () => { if (!bitti) kurtar(); };
      c.volume = seviye('konusma'); c.muted = c.volume === 0;
      c.src = adres;
      // yedeğe geçince eski çaların reddi (AbortError) bu sözü bitirmesin: yalnız o anki çaların sonucu sayılır
      const bu = c;
      c.play().then(() => { if (bu === c) izle(); }).catch((e: unknown) => {
        if (bu !== c || bitti) return;
        if (e instanceof DOMException && e.name === 'NotAllowedError') bitir(true);
        else kurtar();
      });
    };
    // İlk veri için soğuk bağlantıya süre tanı. Veri hazırken takılan söz yedekte bir kez denenir.
    const kurtar = () => {
      const yedek = !yeniden && c.currentTime === 0 ? yedekAl() : undefined;
      if (!yedek) { bitir(true); return; }
      yeniden = true;
      const eski = c;
      c = yedek; calar = yedek;
      yedegeDon(eski);
      baslat();
      bekciKur();
    };
    const bekciKur = () => {
      clearTimeout(bekci);
      const once = c.currentTime;
      bekci = window.setTimeout(() => {
        if (bitti) return;
        const ilkVeriGeliyor = c.currentTime === 0 && !c.error &&
          c.networkState === HTMLMediaElement.NETWORK_LOADING &&
          c.readyState < HTMLMediaElement.HAVE_FUTURE_DATA &&
          performance.now() - baslamaZamani < INDIRME_PAYI_MS;
        if (c.currentTime > once || ilkVeriGeliyor) { bekciKur(); return; }
        kurtar();
      }, c.currentTime === 0 && !yeniden ? BASLAMA_SINIRI_MS : 4000);
    };
    baslat();
    bekciKur();
  });
}

/**
 * Kayıtları sırayla çalar. Söz kesilmeden bittiyse true döner; yeni bir `konus` ya da `sus` araya girdiyse false
 * (çağıran, false gelince akışı sürdürmez).
 */
export async function konus(...idler: string[]): Promise<boolean> {
  sus();
  const no = ++nesil;
  konusmaAkisi = no;
  try {
    for (let i = 0; i < idler.length; i++) {
      if (!(await tekParca(idler[i], no))) return false;
      if (i < idler.length - 1) { await bekle(TEST_MODU ? 5 : 220); if (no !== nesil) return false; }
    }
    return no === nesil;
  } finally {
    if (konusmaAkisi === no) konusmaAkisi = undefined;
  }
}

/** Bütün konuşmayı ve hayvan sesini keser */
export function sus() {
  nesil++;
  konusmaAkisi = undefined;
  etkinBitir?.(false);
  calar?.pause();
  efektNesli++;
  efektBitir?.();
  efektCalar?.pause();
}

/** Dosyadan ses efekti (hayvan, taşıt): assets/ingilizce/ses/efekt/<ad>.mp3. Bitince çözülür. */
export function efektCal(id: string): Promise<void> {
  const adres = sesAdresi(id);
  if (!adres || TEST_MODU) return bekle(TEST_MODU ? 10 : 0);
  efektNesli++;
  efektBitir?.();
  return new Promise((coz) => {
    let c = efektCalarAl();
    let bekci = 0, yeniden = false, bitti = false;
    const bitir = () => {
      if (bitti) return;
      bitti = true;
      clearTimeout(bekci);
      c.onended = c.onerror = null;
      if (!c.paused) c.pause();
      if (efektBitir === bitir) efektBitir = undefined;
      coz();
    };
    efektBitir = bitir;
    const baslat = () => {
      c.onended = bitir; c.onerror = bitir;
      c.volume = seviye('efekt') * 0.9; c.muted = c.volume === 0;
      c.src = adres;
      const bu = c;
      c.play().catch(() => { if (bu === c) bitir(); });
    };
    baslat();
    // efekt 0,7 sn'de başlamazsa yedek çalarda bir kez yeniden başlar; başlamış efekt en çok 5 sn sürer
    bekci = window.setTimeout(() => {
      const yedek = c.currentTime === 0 ? yedekAl() : undefined;
      if (yedek && !yeniden) {
        yeniden = true;
        const eski = c;
        c = yedek; efektCalar = yedek;
        yedegeDon(eski);
        baslat();
        bekci = window.setTimeout(bitir, 5000);
        return;
      }
      bekci = window.setTimeout(bitir, 5000 - BASLAMA_SINIRI_MS);
    }, BASLAMA_SINIRI_MS);
  });
}

/**
 * Dersin kayıtlarını önceden indirir. 21 Kasım 2026: bütün kayıtlar (Hayvanat Bahçesi'nde 250 kadar) aynı anda istenince
 * o an çalınacak söz sıranın sonunda kalıyor, 4 sn bekçisi de onu atlıyordu. Artık dersin akış sırasıyla, aynı anda en çok
 * dört kayıt indirilir; bir kez indirilen yeniden istenmez.
 */
const HAZIR_ES_ZAMANLI = 4;
const hazirlanan = new Set<string>();
let hazirSirasi: string[] = [];
let hazirlaniyor = 0;
function hazirlaSiradaki() {
  while (hazirlaniyor < HAZIR_ES_ZAMANLI && hazirSirasi.length) {
    const adres = hazirSirasi.shift()!;
    hazirlanan.add(adres);
    hazirlaniyor++;
    // 26 Kasım (ilk 15 dakika ölçümü): her dosya için yeni bir Audio öğesi açılıyordu ve hiç bırakılmıyordu; bir derste yüzlerce
    // medya oynatıcısı birikiyor, tarayıcı (Android'de daha erken) fazlasını askıya alıyor, asıl çalar ara ara "waiting"de kalıp
    // 4–5 sn'lik bekçiye düşüyordu. Artık dosya fetch ile HTTP önbelleğine indirilir; medya oynatıcısı açılmaz.
    const istek = new AbortController();
    const sinir = window.setTimeout(() => istek.abort(), 6000);
    void fetch(adres, { signal: istek.signal }).then(async r => {
      if (r.ok) await r.arrayBuffer();
      else hazirlanan.delete(adres);
    }).catch(() => hazirlanan.delete(adres)).finally(() => {
      clearTimeout(sinir);
      hazirlaniyor--;
      hazirlaSiradaki();
    });
  }
}
export function sesHazirla(idler: readonly string[]) {
  if (TEST_MODU) return;
  const simdiki = new Set(idler.map(sesAdresi).filter((adres): adres is string => !!adres && !hazirlanan.has(adres)));
  if (!simdiki.size) return;
  // Ekranda yeni açılan sayfanın sözleri bekleyen eski sayfanın sözlerinden önce gelsin.
  hazirSirasi = [...simdiki, ...hazirSirasi.filter(adres => !simdiki.has(adres))];
  hazirlaSiradaki();
}

/**
 * Kısık ortam sesi (26 Kasım 2026; denetçi: "ana ekran sessiz"): dikişsiz döngü (assets/ingilizce/ses/efekt/<id>.mp3), efekt
 * kanalının düzeyiyle ve ayrıca kısık (kazanc) çalar; yumuşak açılır ve kapanır. Konuşma sırasında biraz daha kısılır ki söz
 * net duyulsun. Ses ayarı kapalıysa çalmaz. Döner: durdurma işlevi.
 */
let ortamBaglam: AudioContext | undefined;
export function ortamCal(id: string, kazanc = 0.35): () => void {
  const adres = sesAdresi(id);
  const duzey = seviye('efekt');
  if (!adres || TEST_MODU || !duzey || typeof AudioContext === 'undefined') return () => {};
  let durdu = false, kaynak: AudioBufferSourceNode | null = null, g: GainNode | null = null, izle = 0;
  const hedef = kazanc * duzey;
  void (async () => {
    try {
      // ilk dokunuştan önce de kurulur: bağlam uykuda bekler, döngü çözülmüş ve bağlı durur; ilk dokunuş bağlamı uyandırınca
      // (sesKilidiAc) ses aynı anda başlar
      ortamBaglam ??= new AudioContext();
      const c = ortamBaglam;
      const tampon = await c.decodeAudioData(await (await fetch(adres)).arrayBuffer());
      if (durdu) return;
      if (c.state === 'suspended' && kilitAcik) await c.resume().catch(() => undefined);
      kaynak = c.createBufferSource(); kaynak.buffer = tampon; kaynak.loop = true;
      g = c.createGain(); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(hedef, c.currentTime + 1.5);
      kaynak.connect(g).connect(c.destination); kaynak.start();
      // konuşurken kısılır, bitince geri gelir
      let kisik = false;
      izle = window.setInterval(() => {
        const konusan = !!document.documentElement.dataset.konusan;
        if (!g || konusan === kisik) return;
        kisik = konusan;
        g.gain.cancelScheduledValues(c.currentTime);
        g.gain.setTargetAtTime(kisik ? hedef * 0.4 : hedef, c.currentTime, 0.25);
      }, 200);
    } catch { /* çözülemedi: ortam sesi yok */ }
  })();
  return () => {
    if (durdu) return;
    durdu = true;
    window.clearInterval(izle);
    const c = ortamBaglam, k = kaynak, gg = g;
    if (!c || !k || !gg) return;
    gg.gain.cancelScheduledValues(c.currentTime);
    gg.gain.setValueAtTime(gg.gain.value, c.currentTime);
    gg.gain.linearRampToValueAtTime(0, c.currentTime + 0.6);
    try { k.stop(c.currentTime + 0.65); } catch { /* zaten durdu */ }
  };
}

/** Arayüz sesleri (ortak Minkino efektleri; ses ayarı kapalıysa efektler kendiliğinden susar) */
export const tik = {
  dokun: () => efekt.dokunma(),
  sec: () => efekt.secim(),
  dogru: () => efekt.dogru(),
  yanlis: () => efekt.yanlis(),
  ucus: () => efekt.ucus(),
  yapis: () => efekt.yapis(),
  konfeti: (sade = false) => efekt.konfeti(sade),
  nota: (sira: number) => efekt.nota(sira),
  pop: () => efekt.baloncuk(),
  firt: () => efekt.firt(),
  sip: () => efekt.sip(),
};

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.hidden) sus(); });
  window.addEventListener('pagehide', sus);
}
