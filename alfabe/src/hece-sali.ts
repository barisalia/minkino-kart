// Dede'nin Karışık Salı (Barış, 31 Aralık 2026: "sağdaki oyunları geliştir"). Hece Oyunu'nun yeni hâli.
// Bir şeyin heceleri ayrı kasalarda yüzer. Çocuk kasaları sala dizer, salı ipinden karşıya çeker. Doğru dizide şey bütün
// olarak fırlar ve boş salı geri getirir; ters dizide şey kasaların içinde geri geri yürür, sesi de tersten çıkar.
// Kurallar hece-sali-secim.ts'te. Tasarım: ekip/uygulama/siparis-3112/turkce-oyun/3-TASARIM.md.
// Sahne 1672 × 941; her şey yüzdeyle yerleşir. Saldaki kasaların yeri salın kendi başlangıç yerine göre tutulur.
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { efektCikisi, konusmaCikisi, sesMotorunuAc } from '../../src/audio/motor';
import { bosBekleyici, hopla, type Ipucu } from './bos-bekle';
import { An, azHareket, isikSac, kabaGore } from './canlanma';
import { bilinenHarfler } from './cumle-okuma-kurallari';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import {
  AKINTI_HIZI, bolumBitti, bolumSeferleri, bolumSonuSesleri, degerlendir, degerlendirUnlu, gozSayisi, hedefBul, heceSesi, ILK_UYARLAMA, ipucu, kasaOkunusu,
  KAYIT_ANAHTARI, kayitNormallestir, salUydur, seferBasiSesleri, seferKur, seferSonrasi, SES_KLASORU, SESLER, sozcuk, sozcukKuruldu, tekrarSesleri,
  TERS_SES_SN, unluIpucu, uyarla, yardim, type Kasa, type Sefer, type Ses, type Seviye, type Sonuc,
} from './hece-sali-secim';
import { elGoster, nokta } from './ipucu-eli';
import { cerenSustur } from './konusma-dersi';
import { dersSesSeviyesi } from './oyun-sesi';
import { panoResmi } from './pano-sozcukleri';
import { surukleBirak } from './surukle-birak';
import './hece-sali.css';

type Oku = (id: string, sonra?: () => void) => void;
export type SalSecenegi = { zor: boolean; bolumNo?: number; /** Çocuğun bitirdiği harf dersleri (kayit.biten). */ biten?: string[] };

const cizimler = import.meta.glob<string>([
  '../../assets/alfabe/hece-sali/*.webp', '../../assets/alfabe/hece-koprusu/halka-*.webp', '../../assets/alfabe/resimde-bul-3/01/sicrama.webp',
  '../../assets/etkinlik/cam/dede-{kahkaha-*,bakar,sasar}.webp', '../../assets/matematik/dolmus/mila-{dur,alkis-*}.webp',
  '../../assets/etkinlik/once/mila-sasar.webp', '../../assets/ortak/dugme/yeniden-dinle.webp',
], { eager: true, query: '?url', import: 'default' });
const R = (yol: string) => cizimler['../../assets/' + yol + '.webp'];
const sesler = import.meta.glob<string>([
  '../../assets/alfabe/resimde-bul-3/efekt/{gul1,gul2,su,lap,pof,boing,hop,gum}.mp3',
  '../../assets/ingilizce/ses/efekt/{duck,rooster,mouse,zebra,bee,plane,boat,rocket,snail,butterfly,giraffe,rabbit,monkey,spider}.mp3',
], { eager: true, query: '?url', import: 'default' });
const sesAdresi = (x: Ses) => x.yer === 'mila' ? '../ses/lokumun-arkadasi/' + x.ad + '.mp3' : sesler['../../' + SES_KLASORU[x.yer] + x.ad + '.mp3'];
export const heceSaliHazir = () => ['irmak', 'sal', 'yelken', 'tutamak', 'kasa-genis', 'kasa-dar', 'kapak-genis', 'kapak-dar', 'levha'].every(a => !!R('alfabe/hece-sali/' + a));

const G = 1672, Y = 941;
/** Salın durduğu yer, güvertesi, suyun çizgisi ve karşıya kadar yolu. */
const SAL = { x: 20, en: 830, ust: 434, guverte: 577, su: 675, yol: 310 }, PRUVA = SAL.x + SAL.en;
const MIL = { x: SAL.x + SAL.en / 2, y: SAL.su };
/** Güvertenin korkuluktan sonraki boş yeri. */
const DOSEME = { x: SAL.x + SAL.en * .33, son: PRUVA - 4 };
type Bicim = 'genis' | 'dar';
/** Kasanın çizimdeki eni ve boyu, penceresi ve levhası (x, y, en, boy; çizimin pikseli). */
const KASA: Record<Bicim, { en: number; w: number; h: number; pencere: number[]; levha: number[]; kapak: number }> = {
  genis: { en: 250, w: 610, h: 720, pencere: [76, 78, 462, 466], levha: [75, 584, 464, 95], kapak: 572 },
  dar: { en: 178, w: 452, h: 720, pencere: [75, 78, 305, 466], levha: [74, 584, 307, 95], kapak: 572 },
};
const boyu = (b: Bicim, en: number) => en * KASA[b].h / KASA[b].w;
const MILA = { x: 1530, y: 868, boy: 400 }, MILA_POZ: Record<string, [yol: string, w: number, ust: number, alt: number]> = {
  dur: ['matematik/dolmus/mila-dur', 660, 4, 916], sasar: ['etkinlik/once/mila-sasar', 449, 0, 794],
};
for (let i = 0; i < 6; i++) MILA_POZ['alkis' + i] = ['matematik/dolmus/mila-alkis-' + i, 330, 8, 456];
const DEDE_POZ: Record<string, string> = { bakar: 'etkinlik/cam/dede-bakar', sasar: 'etkinlik/cam/dede-sasar' };
for (let i = 1; i <= 10; i++) DEDE_POZ['k' + i] = 'etkinlik/cam/dede-kahkaha-' + i;
const KAHKAHA = [1, 2, 3, 4, 5, 6, 7, 6, 5, 6, 7, 8, 7, 6, 7, 8, 9, 10], GULUS = [1, 2, 3, 9, 9, 8, 9, 3, 2, 1];
/** Kurtulan arkadaşların arka çimendeki yerleri. */
const YERLER = [[1010, 455], [1150, 452], [1290, 455], [1425, 452], [1560, 456]];
/** Mila'nın "Vay canına!" sözü oturumda bir kez. */
let surprizDendi = false;

// ---- Şeylerin resimdeki gerçek sınırı: çevresindeki saydam pay sayılmaz, ayağı yere tam basar.
type Olcu = { w: number; h: number; x: number; y: number; en: number; boy: number };
const olculer = new Map<string, Promise<Olcu>>();
function olc(id: string): Promise<Olcu> {
  let is = olculer.get(id);
  if (!is) olculer.set(id, is = (async () => {
    const r = new Image(); r.src = panoResmi(id); await r.decode().catch(() => {});
    const w = r.naturalWidth || 1, h = r.naturalHeight || 1, o = Math.min(1, 200 / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * o)); c.height = Math.max(1, Math.round(h * o));
    const t = c.getContext('2d', { willReadFrequently: true });
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    if (t) try {
      t.drawImage(r, 0, 0, c.width, c.height);
      const d = t.getImageData(0, 0, c.width, c.height).data;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    } catch { /* ölçülemezse resmin tamamı */ }
    if (x1 < 0) { x0 = y0 = 0; x1 = c.width - 1; y1 = c.height - 1; }
    return { w, h, x: x0 / o, y: y0 / o, en: (x1 - x0 + 1) / o, boy: (y1 - y0 + 1) / o };
  })());
  return is;
}

const yuzdeX = (x: number) => x / G * 100 + '%', yuzdeY = (y: number) => y / Y * 100 + '%';
const yer = (e: HTMLElement, x: number, y: number, en?: number) => { e.style.left = yuzdeX(x); e.style.top = yuzdeY(y); if (en !== undefined) e.style.width = yuzdeX(en); };
const sinirla = (a: number, x: number, b: number) => Math.max(a, Math.min(b, x));
const resim = (yol: string, sinif = '') => '<img class="' + sinif + '" src="' + R(yol) + '" alt="" draggable="false">';
const HALKA = resim('alfabe/hece-koprusu/halka-1', 'hs-halka');

/** Yüzen, yaylanan her şey: kasa ya da harf levhası. x, y alt ortası; saldayken salın başlangıç yerine göre. */
type Yuzen = {
  el: HTMLButtonElement; ic: HTMLElement; x: number; y: number; en: number; vx: number; vy: number; ven: number;
  /** Suda kendi yeri; ex, ey: gösteri sırasındaki kayma. */
  ev: { x: number; y: number; en: number }; goz: number | null; ex: number; ey: number; faz: number;
  /** Uçuşu gösteri yönetiyorsa yay çalışmaz. */
  serbest?: boolean;
};
type KasaOge = Yuzen & { kasa: Kasa; dilim: HTMLElement; kapak: HTMLElement | null };
type LevhaOge = Yuzen & { harf: string };
type Sey = { el: HTMLElement; ic: HTMLElement; o: Olcu; x: number; y: number; olcek: number; id: string };

export function heceSaliKur(alan: HTMLElement, oku: Oku, { zor, bolumNo, biten = [] }: SalSecenegi): () => void {
  const an = new An(), seviye: Seviye = zor ? 'zor' : 'kolay', bilinen = bilinenHarfler(biten), sakin = azHareket;
  let kapali = false, kayit = kayitNormallestir(dersKaydiniOku(KAYIT_ANAHTARI)), no = Math.max(1, Math.floor(bolumNo ?? kayit.bolum) || 1);
  const ilkAcilis = kayit.bolum === 1 && !Object.keys(kayit.gorulen).length;

  const kok = document.createElement('section');
  kok.className = 'hs-oyun'; kok.setAttribute('aria-label', 'Dede’nin Karışık Salı');
  kok.innerHTML = '<div class="hs-sahne" data-evre="giris">' + resim('alfabe/hece-sali/irmak', 'hs-fon') +
    '<div class="hs-sal"><span class="hs-yelken">' + resim('alfabe/hece-sali/yelken') + '<span class="hs-istenen"></span></span>' +
    '<button type="button" class="hs-dede" aria-label="Dede"><span class="hs-dede-ic"><img alt="" draggable="false"></span></button>' +
    resim('alfabe/hece-sali/sal', 'hs-tekne') + '<span class="hs-gozler"></span>' +
    '<button type="button" class="hs-tutamak" aria-label="Salı çek"><span>' + resim('alfabe/hece-sali/tutamak') + '</span></button></div>' +
    resim('alfabe/hece-sali/irmak', 'hs-fon hs-on-su') + '<span class="hs-mila"><img alt="" draggable="false"></span>' +
    '<button type="button" class="hs-dinle at-ses" aria-label="Yeniden dinle">' + resim('ortak/dugme/yeniden-dinle') + '</button><p class="hs-durum" role="status"></p></div>';
  alan.replaceChildren(kok);
  const s = <T extends HTMLElement>(sec: string) => kok.querySelector<T>(sec)!;
  const sahne = s('.hs-sahne'), salEl = s('.hs-sal'), yelken = s('.hs-yelken'), istenen = s('.hs-istenen'), dede = s<HTMLButtonElement>('.hs-dede'), dedeIc = s('.hs-dede-ic'), dedeResim = s<HTMLImageElement>('.hs-dede img');
  const gozlerEl = s('.hs-gozler'), tutamak = s<HTMLButtonElement>('.hs-tutamak'), mila = s('.hs-mila'), milaResim = s<HTMLImageElement>('.hs-mila img'), dinle = s<HTMLButtonElement>('.hs-dinle'), durum = s('.hs-durum');
  yer(s('.hs-tekne'), SAL.x, SAL.ust, SAL.en); yer(yelken, SAL.x + SAL.en * .15 - 120, -4, 240); yer(dede, SAL.x + SAL.en * .15 - 121, 246, 242);
  Object.assign(gozlerEl.style, { inset: '0' }); yer(tutamak, PRUVA + 38, SAL.guverte + 20, 158);
  const evre = (e: string) => { sahne.dataset.evre = e; }, evrede = (e: string) => !kapali && sahne.dataset.evre === e;

  // ---- Zaman ve hareket
  const uyu = (ms: number) => new Promise<void>(r => an.sonra(ms, r));
  function gecis(ms: number, adim: (o: number) => void): Promise<void> {
    return new Promise(bitti => {
      const t0 = performance.now(), sure = sakin() ? Math.min(ms, 200) : ms;
      const k = () => { if (kapali) return; const o = Math.min(1, (performance.now() - t0) / sure); adim(o); if (o < 1) requestAnimationFrame(k); else bitti(); };
      k();
    });
  }
  const yumusak = (o: number) => o < .5 ? 2 * o * o : 1 - (2 - 2 * o) ** 2 / 2;
  const oynat = (e: Element, kareler: Keyframe[], ayar: KeyframeAnimationOptions) => sakin() ? undefined : an.hareket(e, kareler, ayar);
  const ez = (e: Element, guc = 1, delay = 0) => oynat(e, [{ transform: 'none' }, { transform: `scale(${1 + .09 * guc},${1 - .11 * guc})`, offset: .3 }, { transform: `scale(${1 - .05 * guc},${1 + .06 * guc})`, offset: .62 }, { transform: 'none' }], { duration: 340, delay, easing: 'ease-out' });
  const zipla = (e: Element, boy = 16, sure = 460) => oynat(e, [{ transform: 'none' }, { transform: 'scale(1.08,.9)', offset: .16 }, { transform: `translateY(-${boy}%) scale(.96,1.05)`, offset: .5 }, { transform: 'scale(1.07,.92)', offset: .82 }, { transform: 'none' }], { duration: sure, easing: 'ease-out' });

  // ---- Sesler: sözler sırayla; efekt sözün altına kısık girer.
  const tampon = new Map<string, Promise<AudioBuffer>>();
  function yukle(x: Ses, ctx: AudioContext): Promise<AudioBuffer> {
    const adres = sesAdresi(x), anahtar = adres + (x.ters ? '|ters' : '');
    let is = tampon.get(anahtar);
    if (!is) {
      is = x.ters ? yukle({ yer: x.yer, ad: x.ad }, ctx).then(b => {
        // Kopya tersine çevrilir; baştaki sessizlik atılır, en çok 1,2 sn kalır.
        const ters = Array.from({ length: b.numberOfChannels }, (_, i) => Float32Array.from(b.getChannelData(i)).reverse());
        const bas = Math.max(0, ters[0].findIndex(v => Math.abs(v) > .02)), boy = Math.max(1, Math.min(b.length - bas, Math.round(b.sampleRate * TERS_SES_SN)));
        const y = ctx.createBuffer(ters.length, boy, b.sampleRate), son = Math.min(boy, Math.round(b.sampleRate * .03));
        ters.forEach((k, i) => { const p = k.slice(bas, bas + boy); for (let j = 0; j < son; j++) p[boy - 1 - j] *= j / son; y.copyToChannel(p, i); });
        return y;
      }) : fetch(adres).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b));
      is.catch(() => tampon.delete(anahtar)); tampon.set(anahtar, is);
    }
    return is;
  }
  let sozNo = 0, calan: AudioBufferSourceNode | undefined;
  const izler: string[] = [];
  function kayitCal(x: Ses, sonra?: () => void, guc = 1): void {
    izler.push((x.ters ? 'ters:' : '') + x.ad); if (izler.length > 60) izler.shift(); sahne.dataset.ses = izler.join(' ');
    let oldu = false; const bir = () => { if (!oldu && !kapali) { oldu = true; sonra?.(); } };
    const kanal = x.yer === 'mila' ? 'konusma' as const : 'efekt' as const;
    if (!dersSesSeviyesi(kanal)) { if (sonra) an.sonra(300, bir); return; }
    const ctx = sesMotorunuAc(), cikis = kanal === 'konusma' ? konusmaCikisi() : efektCikisi(), benim = sozNo;
    if (!ctx || !cikis) { if (sonra) an.sonra(300, bir); return; }
    void yukle(x, ctx).then(b => {
      if (kapali || (sonra && benim !== sozNo)) return;
      const k = ctx.createBufferSource(), g = ctx.createGain();
      k.buffer = b; g.gain.value = (kanal === 'konusma' ? 1 : .55) * guc; k.connect(g).connect(cikis); k.start();
      if (sonra) { calan = k; k.onended = bir; an.sonra(b.duration * 1000 + 250, bir); }
    }, () => { if (sonra) an.sonra(300, bir); });
  }
  const efekt = (x: Ses, guc = .8) => kayitCal(x, undefined, guc);
  /** Sözleri sırayla söyler; yeni söz eskisini keser. Söz yarıda kalsa da en geç enGec ms sonra sürer. */
  function soyle(liste: readonly Ses[], enGec = 0, basla?: (x: Ses) => void): Promise<void> {
    const benim = ++sozNo; cerenSustur(); if (calan) { calan.onended = null; try { calan.stop(); } catch { /* bitmiş */ } calan = undefined; }
    return new Promise(bitti => {
      let oldu = false; const bir = () => { if (!oldu && !kapali) { oldu = true; bitti(); } };
      const sira = (i: number) => {
        if (kapali || benim !== sozNo) return;
        const x = liste[i]; if (!x) { bir(); return; }
        basla?.(x);
        if (x.yer === 'ses') { izler.push(x.ad); sahne.dataset.ses = izler.slice(-60).join(' '); oku(x.ad, () => sira(i + 1)); } else kayitCal(x, () => sira(i + 1));
      };
      sira(0); if (enGec) an.sonra(enGec, bir);
    });
  }

  // ---- Dede ve Mila
  let dedeIsi = 0, milaIsi = 0;
  const dedePoz = (p: string) => { dedeResim.src = R(DEDE_POZ[p]); dede.dataset.poz = p; };
  const dedeBak = (p: 'bakar' | 'sasar' = 'bakar') => { dedeIsi++; dedePoz(p); };
  /** Kahkaha: çizilmiş kareler, gövde her solukta sarsılır. */
  async function dedeGul(kareler = KAHKAHA, tur = 1) {
    const benim = ++dedeIsi;
    for (let t = 0; t < tur; t++) for (const k of kareler) { if (benim !== dedeIsi) return; dedePoz('k' + k); if (k === 6) oynat(dedeIc, [{ transform: 'none' }, { transform: 'translateY(2%) rotate(-2.5deg) scale(1.03,.97)' }, { transform: 'rotate(2.5deg)' }, { transform: 'none' }], { duration: 260 }); await uyu(85); }
    if (benim === dedeIsi) dedePoz('bakar');
  }
  const milaPoz = (p: string) => {
    const [yol, w, ust, alt] = MILA_POZ[p], o = MILA.boy / (alt - ust);
    milaResim.src = R(yol); mila.dataset.poz = p; yer(mila, MILA.x - w * o / 2, MILA.y - alt * o, w * o);
  };
  async function milaAlkis(tur = 3) {
    const benim = ++milaIsi;
    for (let t = 0; t < tur; t++) for (const i of [0, 1, 2, 3, 4, 5]) { if (benim !== milaIsi) return; milaPoz('alkis' + i); await uyu(80); }
    if (benim === milaIsi) milaPoz('dur');
  }
  async function milaSas(ms = 1500) { const benim = ++milaIsi; milaPoz('sasar'); zipla(milaResim, 5); await uyu(ms); if (benim === milaIsi) milaPoz('dur'); }
  dedePoz('bakar'); milaPoz('dur');

  // ---- Sefer
  let seferler = bolumSeferleri(seviye, no, { gorulen: kayit.gorulen, bilinen, rastgele: Math.random }), seferNo = 0, uyar = ILK_UYARLAMA, kurulan = 0;
  let sefer: Sefer = seferKur(seviye, seferler[0], 0, Math.random), bicim: Bicim = 'genis', yanlis = 0, hatirla = 0;
  /** Saldaki dizi ve kasaların konuş sırası (ilk konan yelkendeki resmi belirler). */
  let sal: (number | null)[] = [], konan: number[] = [], kasalar: KasaOge[] = [], levhalar: LevhaOge[] = [];
  const arkadaslar: Sey[] = [];
  let eskiler: Sey[] = [];
  const hedef = () => hedefBul(sefer, konan[0]);
  const kasaBul = (n: number | null | undefined) => kasalar.find(k => k.kasa.no === n);
  const gozEn = () => KASA[bicim].en, gozX = (i: number, n = sal.length) => { const w = gozEn(), ara = Math.min(16, (DOSEME.son - DOSEME.x - n * w) / Math.max(1, n - 1)); return (DOSEME.x + DOSEME.son) / 2 + (i - (n - 1) / 2) * (w + ara); };
  /** Harf levhasının kapaktaki oyuğu (alt ortası, salın başlangıç yerine göre). */
  const oyukYeri = (goz: number) => { const w = gozEn(), ust = SAL.guverte - boyu(bicim, w), en = w * .45; return { x: gozX(goz) + w * .24, y: ust + w * KASA[bicim].kapak / KASA[bicim].w / 2 + en / 2, en }; };
  const tamam = () => sefer.unlu ? sefer.unlu.bosluklar.every(b => levhalar.some(l => l.goz === b.goz)) : sal.every(n => n !== null);

  // ---- Sal: salX yolu, salH gitmek istediği yer, egim ve batma yaylı.
  let salX = 0, salH = 0, salElde = false, egim = 0, vEgim = 0, hEgim = 0, bat = 0, vBat = 0, hBat = 0, akis = 0, sonKare = performance.now();
  /** Salın üstündeki nokta, eğimiyle sahnede nerede. */
  const saldan = (x: number, y: number) => { const a = egim * Math.PI / 180, dx = x - MIL.x, dy = y - MIL.y; return { x: MIL.x + salX + dx * Math.cos(a) - dy * Math.sin(a), y: MIL.y + bat + dx * Math.sin(a) + dy * Math.cos(a) }; };
  const hedefYeri = (k: Yuzen) => {
    if (k.goz === null) return { x: k.ev.x + (sefer.akinti ? akinti() : 0), y: k.ev.y, en: k.ev.en };
    return 'harf' in k ? oyukYeri(k.goz) : { x: gozX(k.goz), y: SAL.guverte, en: gozEn() };
  };
  let akintiPayi = 0;
  const akinti = () => { if (!akintiPayi) return 0; const t = akis / akintiPayi % 4; return (t < 1 ? t : t < 3 ? 2 - t : t - 4) * akintiPayi; };
  function yerles(k: Yuzen, t: number) {
    const sud = k.goz === null, p = sud ? { x: k.x + k.ex, y: k.y + k.ey } : saldan(k.x + k.ex, k.y + k.ey);
    yer(k.el, p.x, p.y + (sud && !sakin() ? Math.sin(t / 620 + k.faz) * 5 : 0), k.en);
    k.el.style.rotate = (sud ? (sakin() ? 0 : Math.sin(t / 800 + k.faz) * 2.2) : egim) + 'deg';
  }
  let kare = 0;
  function herKare() {
    const t = performance.now(), dt = Math.min(.034, (t - sonKare) / 1000); sonKare = t;
    if (!salElde || cekBekler) salX += (salH - salX) * (1 - Math.exp(-dt * 9)); else salX += (salH - salX) * (1 - Math.exp(-dt * 26));
    vEgim += ((hEgim - egim) * 120 - vEgim * 9) * dt; egim += vEgim * dt; vBat += ((hBat - bat) * 90 - vBat * 7) * dt; bat += vBat * dt;
    const dalga = sakin() ? 0 : Math.sin(t / 900) * 3, sal0 = egim, bat0 = bat;
    egim += sakin() ? 0 : Math.sin(t / 1300) * .35; bat += dalga;
    salEl.style.transform = `translate(${salX / G * 100}%,${bat / Y * 100}%) rotate(${egim}deg)`;
    yelken.style.rotate = (sakin() ? 0 : Math.sin(t / 1100 + 1) * .8) + 'deg';
    dedeResim.style.scale = '1 ' + (1 + (sakin() ? 0 : Math.sin(t / 640) * .008)); milaResim.style.scale = '1 ' + (1 + (sakin() ? 0 : Math.sin(t / 700 + 1) * .009));
    if (evrede('oyna') && !kasalar.some(k => k.el.classList.contains('suruklenen'))) akis += AKINTI_HIZI * dt;
    for (const k of [...kasalar, ...levhalar]) {
      if (!k.el.classList.contains('suruklenen') && !k.serbest) {
        const h = hedefYeri(k), sert = 95, sonum = 15;
        k.vx += ((h.x - k.x) * sert - k.vx * sonum) * dt; k.vy += ((h.y - k.y) * sert - k.vy * sonum) * dt; k.ven += ((h.en - k.en) * sert - k.ven * 19) * dt;
        k.x += k.vx * dt; k.y += k.vy * dt; k.en += k.ven * dt;
      }
      yerles(k, t);
    }
    egim = sal0; bat = bat0;
    kare = requestAnimationFrame(herKare);
  }

  // ---- Su: sıçrama ve halkalar
  function sicra(x: number, y: number, boy = 150) {
    if (sakin()) return;
    const h = an.ekle(sahne, document.createElement('img')); h.className = 'hs-efekt'; h.alt = ''; h.src = R('alfabe/hece-koprusu/halka-0'); yer(h, x, y, boy * 2); h.style.zIndex = '5';
    [1, 2].forEach(i => an.sonra(i * 170, () => { h.src = R('alfabe/hece-koprusu/halka-' + i); }));
    an.sonra(560, () => an.kaldir(h));
    const d = an.ekle(sahne, document.createElement('img')); d.className = 'hs-efekt'; d.alt = ''; d.src = R('alfabe/resimde-bul-3/01/sicrama'); yer(d, x, y - boy * .12, boy);
    an.hareket(d, [{ transform: 'translate(-50%,-50%) scale(.3,.15)' }, { transform: 'translate(-50%,-62%) scale(1,.72)', offset: .45 }, { transform: 'translate(-50%,-50%) scale(1.15,.2)', opacity: 1, offset: .92 }, { transform: 'translate(-50%,-50%) scale(1.15,.1)', opacity: 0 }], { duration: 420, easing: 'ease-out' }).finished.then(() => an.kaldir(d), () => {});
  }

  // ---- Kasalar
  /** Şeyin kasadaki parçası: kesik kenarı pencerenin kenarına dayanır, şey kasanın içinde duruyormuş gibi görünür. */
  function dilimYaz(k: KasaOge, o: Olcu) {
    const b = KASA[bicim], [, , pw, ph] = b.pencere, { parca, dilim, id } = k.kasa, sw = o.en / parca, olcek = Math.min(ph * .9 / o.boy, pw * (parca === 2 ? .97 : 1) / sw);
    const sol = dilim === 0 ? pw - (o.x + sw) * olcek : dilim === parca - 1 ? -(o.x + sw * dilim) * olcek : pw / 2 - (o.x + sw * (dilim + .5)) * olcek;
    const orta = dilim > 0 && dilim < parca - 1, r = document.createElement('img');
    r.src = panoResmi(id); r.alt = ''; r.draggable = false;
    Object.assign(r.style, { left: sol / pw * 100 + '%', width: o.w * olcek / pw * 100 + '%', top: (ph * .97 - (o.y + o.boy) * olcek) / ph * 100 + '%',
      clipPath: orta ? `inset(0 ${(1 - (o.x + sw * (dilim + 1)) / o.w) * 100}% 0 ${(o.x + sw * dilim) / o.w * 100}%)` : '' });
    k.dilim.replaceChildren(r);
    k.dilim.dataset.sol = String((sol + o.x * olcek) / pw * 100); k.dilim.dataset.sag = String((sol + (o.x + o.en) * olcek) / pw * 100);
  }
  const tahta = (yazi: string, sinif = '') => '<span class="hs-tahta ' + sinif + (yazi.length > 2 ? ' hs-uzun' : '') + '">' + resim('alfabe/hece-sali/levha') + '<span>' + yazi + '</span></span>';
  const pay = (v: number, toplam: number) => v / toplam * 100 + '%';
  function kasaYap(kasa: Kasa): KasaOge {
    const b = KASA[bicim], el = document.createElement('button'), [px, py, pw, ph] = b.pencere, [lx, ly, lw, lh] = b.levha;
    const i = sefer.sal.indexOf(kasa.no), bos = sefer.unlu?.bosluklar.some(x => x.goz === i && kasa.no === sefer.sal[i]), yazi = bos ? kasa.hece[0] + '_' : kasa.hece;
    el.type = 'button'; el.className = 'hs-yuzen hs-kasa'; el.dataset.no = String(kasa.no); el.dataset.hece = kasa.hece; el.setAttribute('aria-label', yazi + ' kasası');
    const kutu = (x: number, y: number, w: number, h: number) => `left:${pay(x, b.w)};top:${pay(y, b.h)};width:${pay(w, b.w)};height:${pay(h, b.h)}`;
    el.innerHTML = '<span class="hs-ic">' + HALKA + resim('alfabe/hece-sali/kasa-' + bicim, 'hs-govde') + '<span class="hs-pencere" style="' + kutu(px, py, pw, ph) + '"><span class="hs-dilim"></span></span>' +
      '<span class="hs-etiket" style="' + kutu(lx, ly, lw, lh) + ';font-size:' + lh * 1.06 / b.w * 100 + 'cqi">' + yazi + '</span>' +
      (sefer.kapakli ? '<span class="hs-kapak" style="height:' + pay(b.kapak, b.h) + '">' + resim('alfabe/hece-sali/kapak-' + bicim) + '<span class="hs-levha-yeri' + (bos ? ' hs-cift' : '') + '">' + (bos ? tahta(kasa.hece[0]) + tahta('', 'hs-oyuk') : tahta(kasa.hece)) + '</span></span>' : '') + '</span>';
    const k: KasaOge = { el, ic: el.firstElementChild as HTMLElement, dilim: el.querySelector('.hs-dilim')!, kapak: el.querySelector('.hs-kapak'), kasa, x: 0, y: 0, en: 0, vx: 0, vy: 0, ven: 0, ev: { x: 0, y: 0, en: 0 }, goz: null, ex: 0, ey: 0, faz: kasa.no * 1.7 };
    void olc(kasa.id).then(o => dilimYaz(k, o));
    el.onclick = () => kasaDokun(k);
    surukleBirak(el, () => sefer.unlu || !evrede('oyna') ? [] : [...gozlerEl.children], () => kasaBirak(k), orta => kasaSuya(k, orta));
    return k;
  }
  const okunur = () => kasaOkunusu(sefer, bilinen);
  const heceOku = (k: KasaOge) => { void soyle([k.kasa.ses]); };
  function kasaDokun(k: KasaOge) {
    if (!evrede('oyna')) return;
    dokunuldu(); ez(k.ic);
    if (sefer.unlu) { zipla(k.ic, 6); return; }
    if (k.goz !== null) { diz(sal.map(n => n === k.kasa.no ? null : n)); k.vy = -520; suyaDustu(k); if (okunur() === 'dokununca') heceOku(k); return; }
    const bos = sal.indexOf(null);
    if (bos < 0) { zipla(k.ic, 8); if (okunur() === 'dokununca') heceOku(k); return; }
    oturt(k, bos);
  }
  /** Kasa göze konur; göz doluysa oradaki kasa bunun eski yerine geçer. */
  function oturt(k: KasaOge, i: number) {
    const eski = sal.indexOf(k.kasa.no), oteki = sal[i], yeni = [...sal];
    if (eski >= 0) yeni[eski] = oteki; yeni[i] = k.kasa.no;
    if (oteki !== null && oteki !== k.kasa.no) { const o = kasaBul(oteki)!; o.vy = -620; if (eski < 0) suyaDustu(o); }
    diz(yeni); if (k.goz !== null) { k.vy -= eski < 0 ? 900 : 500; an.sonra(330, () => { if (k.goz !== null) { ez(k.ic); vBat += 70; efekt(SESLER.lap, .5); } }); }
    if (okunur() === 'dokununca' || k.goz !== null) heceOku(k);
  }
  const suyaDustu = (k: Yuzen) => an.sonra(330, () => { if (k.goz !== null) return; sicra(k.x, k.y - 6, 130); efekt(SESLER.su, .45); });
  /** Parmağın bıraktığı yer kasanın yeni yeridir; yay oradan başlar. orta: sürükleme kalktıysa kasanın bırakıldığı orta nokta. */
  function eldenAl(k: Yuzen, orta?: { x: number; y: number }) {
    const r = k.el.getBoundingClientRect(), a = sahne.getBoundingClientRect(), x = orta?.x ?? r.left + r.width / 2, alt = orta ? orta.y + r.height / 2 : r.bottom;
    k.x = (x - a.left) / a.width * G - (k.goz === null ? 0 : salX); k.y = (alt - a.top) / a.height * Y; k.vx = k.vy = 0;
    // surukleBirak'ın yerine dönüş hareketi bu yaya eklenip kasayı bir an parmaktan uzağa atıyordu.
    queueMicrotask(() => k.el.getAnimations().forEach(h => { if (h.effect instanceof KeyframeEffect && h.effect.getKeyframes().some(q => 'translate' in q)) h.cancel(); }));
  }
  function kasaBirak(k: KasaOge) {
    if (!evrede('oyna')) return;
    dokunuldu(); const sahnede = k.goz !== null; eldenAl(k); const x = k.x + (sahnede ? 0 : -salX);
    const i = sal.map((_, j) => j).sort((a, b) => Math.abs(gozX(a) - x) - Math.abs(gozX(b) - x))[0];
    if (sal[i] === k.kasa.no) { heceOku(k); return; }
    oturt(k, i); k.vy = 0;
  }
  function kasaSuya(k: KasaOge, orta: { x: number; y: number }) {
    if (!evrede('oyna') || k.goz === null || sefer.unlu) return false;
    dokunuldu(); eldenAl(k, orta); diz(sal.map(n => n === k.kasa.no ? null : n)); suyaDustu(k); return true;
  }
  /** Saldaki dizi değişti: hedef, göz sayısı, yelken ve tutamak yenilenir. */
  function diz(yeni: (number | null)[], konumlariKoru = false) {
    konan = [...konan.filter(n => yeni.includes(n)), ...yeni.filter((n): n is number => n !== null && !konan.includes(n))];
    sal = sefer.hedefler.length > 1 && konan.length ? salUydur(sefer, yeni, hedef()) : yeni.slice(0, Math.max(gozSayisi(sefer, konan.length ? hedef() : undefined), sefer.hedefler.length > 1 && !konan.length ? Math.max(...sefer.hedefler.map(id => sozcuk(id).heceler.length)) : 0));
    while (!konan.length && sal.length < Math.max(...sefer.hedefler.map(id => sozcuk(id).heceler.length))) sal.push(null);
    konan = konan.filter(n => sal.includes(n));
    for (const k of kasalar) {
      const i = sal.indexOf(k.kasa.no), g = i < 0 ? null : i;
      if ((k.goz === null) !== (g === null) && !konumlariKoru) k.x += (g === null ? 1 : -1) * salX;
      k.goz = g; k.el.classList.toggle('hs-suda', g === null); k.el.classList.toggle('hs-salda', g !== null);
      if (g === null) delete k.el.dataset.goz; else k.el.dataset.goz = String(g);
    }
    durak = 0; if (!salElde) salH = 0;
    yazSahne();
  }
  function yazSahne() {
    const n = sal.length;
    if (gozlerEl.children.length !== n || gozlerEl.dataset.bicim !== bicim) {
      gozlerEl.dataset.bicim = bicim;
      gozlerEl.innerHTML = sal.map(() => resim('alfabe/hece-sali/kasa-' + bicim, 'hs-golge')).join('');
      [...gozlerEl.children].forEach((g, i) => { (g as HTMLElement).style.position = 'absolute'; yer(g as HTMLElement, gozX(i), SAL.guverte, gozEn()); });
    }
    [...gozlerEl.children].forEach((g, i) => { (g as HTMLElement).style.opacity = sal[i] === null ? '' : '0'; });
    const h = sefer.yelkenBos ? [] : konan.length || sefer.hedefler.length < 2 ? [hedef()] : sefer.hedefler, imza = sefer.is + ':' + h.join();
    if (istenen.dataset.imza !== imza) {
      istenen.dataset.imza = imza;
      istenen.replaceChildren(...h.map(id => { const r = document.createElement('img'); r.src = panoResmi(id); r.alt = ''; r.draggable = false; r.dataset.id = id; return r; }));
      if (sefer.is === 'dinle') {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'hs-yelken-ses'; b.setAttribute('aria-label', 'Dinle'); b.innerHTML = resim('ortak/dugme/yeniden-dinle'); b.onclick = tekrarla; istenen.append(b);
      }
      ez(istenen);
    }
    // Ünlü: alttaki yazı da konan harfle değişir (f_ → fu).
    for (const b of sefer.unlu?.bosluklar ?? []) { const e = kasaBul(sal[b.goz])?.el.querySelector('.hs-etiket'); if (e) e.textContent = e.textContent![0] + (levhalar.find(l => l.goz === b.goz)?.harf ?? '_'); }
    const t = tamam(); if (t && !tutamak.classList.contains('hs-tam')) ez(tutamak.firstElementChild!, 1.4);
    tutamak.classList.toggle('hs-tam', t); sahne.dataset.sal = sal.map(x => kasaBul(x)?.kasa.hece ?? '_').join('-');
    durum.textContent = t ? 'Salı ipinden çek.' : 'Kasaları sala diz.';
  }

  // ---- Harf levhaları (Ünlü seferi)
  function levhaYap(harf: string, i: number): LevhaOge {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'hs-yuzen hs-harf hs-suda'; el.dataset.harf = harf; el.setAttribute('aria-label', harf + ' harfi');
    el.innerHTML = '<span class="hs-ic">' + HALKA + resim('alfabe/hece-sali/levha', 'hs-govde') + '<span>' + harf + '</span></span>';
    const l: LevhaOge = { el, ic: el.firstElementChild as HTMLElement, harf, x: 0, y: 0, en: 0, vx: 0, vy: 0, ven: 0, ev: { x: 0, y: 0, en: 0 }, goz: null, ex: 0, ey: 0, faz: i * 2 };
    el.onclick = () => {
      if (!evrede('oyna')) return;
      dokunuldu(); ez(l.ic);
      const b = l.goz !== null ? undefined : sefer.unlu!.bosluklar.find(x => !levhalar.some(y => y.goz === x.goz));
      levhaKoy(l, b?.goz ?? null); if (l.goz !== null) l.vy = -900;
    };
    surukleBirak(el, () => evrede('oyna') ? sefer.unlu!.bosluklar.map(b => kasaBul(sal[b.goz])!.el) : [], () => {
      dokunuldu(); eldenAl(l); const x = l.x - (l.goz === null ? salX : 0);
      levhaKoy(l, [...sefer.unlu!.bosluklar].sort((a, b) => Math.abs(gozX(a.goz) - x) - Math.abs(gozX(b.goz) - x))[0].goz);
    }, orta => { if (!evrede('oyna') || l.goz === null) return false; dokunuldu(); eldenAl(l, orta); levhaKoy(l, null); return true; });
    return l;
  }
  function levhaKoy(l: LevhaOge, goz: number | null) {
    const eski = l.goz, oteki = goz === null ? undefined : levhalar.find(x => x !== l && x.goz === goz);
    const koy = (x: LevhaOge, g: number | null) => {
      if ((x.goz === null) !== (g === null)) x.x += (g === null ? 1 : -1) * salX;
      x.goz = g; x.el.classList.toggle('hs-suda', g === null); x.el.classList.toggle('hs-salda', g !== null); if (g === null) suyaDustu(x);
    };
    if (oteki) { koy(oteki, eski); oteki.vy = -600; }
    koy(l, goz); durak = 0; if (!salElde) salH = 0; yazSahne();
    if (goz !== null) { const h = kasaBul(sal[goz])!.kasa.hece[0] + l.harf; an.sonra(300, () => { ez(kasaBul(sal[goz])!.ic); efekt(SESLER.lap, .5); }); void soyle([heceSesi(h)]); }
  }

  // ---- Salı çekmek: her durakta sıradaki kasa büyür ve okunur.
  let durak = 0, cekBekler = false, cekX = 0, cekSal = 0, cekParmak: number | null = null, cekTasindi = false, eksikOldu = 0, sonIstek = 0;
  const durakX = (i: number) => SAL.yol * (i + 1) / Math.max(1, sal.length);
  const cekSinir = () => cekBekler ? durakX(durak - 1) : durakX(durak);
  function cek(istek: number) {
    if (!evrede('oyna')) return;
    sonIstek = istek;
    if (!tamam()) { salH = sinirla(0, istek * .3, 40); if (istek > 24) eksikCek(); return; }
    salH = sinirla(durak ? durakX(durak - 1) : 0, istek, cekSinir());
  }
  function eksikCek() {
    if (performance.now() - eksikOldu < 1500) return;
    eksikOldu = performance.now(); hEgim = 6; efekt(SESLER.su, .6); dedeBak('sasar'); zipla(dedeIc, 5);
    kasalar.filter(k => k.goz !== null).forEach(k => { k.ex = 34; }); sicra(PRUVA + salX, SAL.su, 150);
    an.sonra(520, () => { hEgim = 0; salH = 0; cekParmak = null; salElde = false; kasalar.forEach(k => { k.ex = 0; }); });
    an.sonra(1100, () => { if (evrede('oyna')) dedeBak(); const y = siradaki(); if (y) hopla(y); });
  }
  tutamak.addEventListener('pointerdown', e => {
    if (cekParmak !== null || e.button !== 0 || !evrede('oyna')) return;
    dokunuldu(); cekParmak = e.pointerId; cekX = e.clientX; cekSal = salX; cekTasindi = false; tutamak.setPointerCapture(e.pointerId); ez(tutamak.firstElementChild!, 1);
  });
  tutamak.addEventListener('pointermove', e => {
    if (e.pointerId !== cekParmak) return;
    const dx = (e.clientX - cekX) / sahne.clientWidth * G;
    if (!cekTasindi && Math.abs(dx) < 14) return;
    cekTasindi = true; salElde = true; cek(cekSal + dx); bekle.dur();
  });
  for (const olay of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) tutamak.addEventListener(olay, e => {
    if ((e as PointerEvent).pointerId !== cekParmak) return;
    cekParmak = null; salElde = false; if (cekTasindi && tamam() && evrede('oyna')) salH = Math.max(salX, durak ? durakX(durak - 1) : 0);
    if (evrede('oyna')) bekle.kur();
  });
  tutamak.onclick = () => { if (cekTasindi) { cekTasindi = false; return; } if (!evrede('oyna')) return; dokunuldu(); if (!tamam()) { cek(60); return; } if (!cekBekler) salH = durakX(durak); };
  /** Sal durağa geldi mi; kare döngüsünden ayrı, kısa aralıkla bakılır. */
  function durakBak() {
    if (evrede('oyna') && tamam() && !cekBekler && salX >= durakX(durak) - 3) {
      const i = durak++, k = kasaBul(sal[i]); cekBekler = true;
      if (k) {
        oynat(k.ic, [{ transform: 'none' }, { transform: 'scale(1.13)', offset: .35 }, { transform: 'scale(1.13)', offset: .7 }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' });
        k.el.style.zIndex = '7'; an.sonra(640, () => { k.el.style.zIndex = ''; });
        const b = sefer.unlu && levhalar.find(l => l.goz === i); void soyle([b ? heceSesi(k.kasa.hece[0] + b.harf) : k.kasa.ses]);
      }
      const son = durak >= sal.length;
      an.sonra(700, () => { cekBekler = false; if (son && evrede('oyna')) void varis(); else if (evrede('oyna')) { if (salElde) cek(sonIstek); else bekle.kur(); } });
    }
    an.sonra(40, durakBak);
  }

  // ---- Karşı kıyı: sonuç
  const saldakiler = () => sal.map(n => kasaBul(n)!).filter(Boolean);
  const hepsiniKilitle = (kilitli: boolean) => [...kasalar, ...levhalar].forEach(k => { k.el.disabled = kilitli; });
  async function varis() {
    evre('sonuc'); bekle.dur(); hepsiniKilitle(true); salElde = false; cekParmak = null; salH = SAL.yol;
    vEgim -= 16; vBat += 60;
    const levhaDizisi = sefer.unlu?.bosluklar.map(b => levhalar.find(l => l.goz === b.goz)?.harf ?? null);
    const sonuc = sefer.unlu ? degerlendirUnlu(sefer, levhaDizisi!) : degerlendir(sefer, sal, hedef());
    sahne.dataset.sonuc = sonuc.tur; sahne.dataset.dizi = sonuc.dizi; uyar = uyarla(uyar, sefer, sonuc);
    if (sonuc.tur === 'dogru') await dogru(sonuc);
    else {
      if (!sonuc.kabul) yanlis++;
      await (sonuc.tur === 'ters' ? ters(sonuc) : sonuc.tur === 'karisik' ? karisik(sonuc) : sonuc.tur === 'yabanci' ? yabanci(sonuc) : bosCikti(sonuc));
      if (sefer.is === 'serbest' && !surprizDendi) { surprizDendi = true; void milaAlkis(3); await soyle([SESLER.milaSurpriz], 3500); }
      await eveDon();
    }
    if (kapali) return;
    const sonra = seferSonrasi(sefer, sonuc, sal);
    if (sonuc.kabul && !sonra) { await seferBitti(sonuc); return; }
    const eskiSal = sal;
    if (sonuc.tur === 'dogru') { sefer = sonra!; yanlis = 0; konan = []; evleriKur(); diz(sefer.sal.slice()); }
    else {
      // Kasalar güverteden kayıp suya düşer; yalnız yer değiştirecekler yerinde kalır.
      sefer = sonra!; const dusen = eskiSal.filter((n): n is number => n !== null && !sefer.sal.includes(n)); evleriKur();
      if (sonuc.tur === 'yanlis-unlu') for (const g of sonuc.gozler) { const l = levhalar.find(x => x.goz === g)!; l.vy = -900; const b = l; levhaDus(b); }
      if (dusen.length) await kaydir(dusen); else yazSahne();
    }
    evre('oyna'); hepsiniKilitle(false); durak = 0; bekle.sifirla(); bekle.kur();
    if (sonuc.tur !== 'dogru' && sefer.is !== 'serbest') await yardimEt();
    else if (sonuc.tur === 'dogru') await soyle(seferBasiSesleri(sefer));
  }
  const levhaDus = (l: LevhaOge) => { l.x += salX; l.goz = null; l.el.classList.add('hs-suda'); l.el.classList.remove('hs-salda'); suyaDustu(l); };
  async function kaydir(dusen: number[]) {
    hEgim = 5; dedeBak('sasar'); await uyu(160);
    for (const n of [...dusen].reverse()) { const k = kasaBul(n)!; k.ex = 0; k.vx = 260; k.vy = -480; diz(sal.map(x => x === n ? null : x)); suyaDustu(k); await uyu(170); }
    hEgim = 0; diz(sefer.sal.slice()); await uyu(260); dedeBak();
  }
  const eveDon = async () => { const x0 = salX; await gecis(780, o => { salX = salH = x0 * (1 - yumusak(o)); }); vEgim += 14; };
  const kapaklar = async (acik: boolean) => { if (!sefer.kapakli) return; if (acik && sefer.unlu) levhalariGom(); saldakiler().forEach(k => k.el.classList.toggle('hs-acik', acik)); efekt(SESLER.hop, .5); await uyu(acik ? 430 : 260); if (!acik && sefer.unlu) levhalariCikar(); };
  /** Kapak kalkarken üstündeki harf de onunla kalkar. */
  const levhalariGom = () => levhalar.forEach(l => { if (l.goz === null) return; const o = kasaBul(sal[l.goz])!.el.querySelector('.hs-oyuk'); if (!o) return; o.classList.remove('hs-oyuk'); o.classList.add('hs-gomulu'); o.lastElementChild!.textContent = l.harf; l.el.style.visibility = 'hidden'; });
  const levhalariCikar = () => { kasalar.forEach(k => k.el.querySelectorAll('.hs-gomulu').forEach(o => { o.classList.remove('hs-gomulu'); o.classList.add('hs-oyuk'); o.lastElementChild!.textContent = ''; })); levhalar.forEach(l => { l.el.style.visibility = ''; }); };

  /** Şey kasaların içinde geri geri yürür: önündeki pencereden çıkar, arkasından geri girer; kasalar da onunla geri geri sekip tokuşur. */
  async function ters(sonuc: Sonuc) {
    const ks = saldakiler(), sure = 2500;
    dedeBak('sasar'); if (sefer.kapakli) await kapaklar(true);
    const soz = soyle([...sonuc.soz, ...sonuc.efekt], 6000, x => { if (x.ad === SESLER.kahkaha.ad) { void dedeGul(KAHKAHA, 1); void milaAlkis(3); } });
    ks.forEach((k, i) => {
      const L = +(k.dilim.dataset.sol ?? 0), Rr = +(k.dilim.dataset.sag ?? 100), yol = 100 + Rr - L, adim = 10;
      // Bir tam tur: sola doğru (geri geri) çıkar, sağdan yine kuyruğuyla girer.
      const kareler: Keyframe[] = [], cikis = Rr / yol, say = 40;
      for (let j = 0; j <= say; j++) {
        const o = j / say, w = Math.sin(o * adim * Math.PI), x = o <= cikis ? -o * yol : 100 - L - (o - cikis) * yol;
        if (j && (j - 1) / say <= cikis && o > cikis) kareler.push({ transform: `translate(${-Rr - 4}%,0)`, offset: cikis }, { transform: `translate(${100 - L + 4}%,0)`, offset: cikis });
        kareler.push({ transform: `translate(${j === say ? 0 : x}%,${-Math.abs(w) * 6}%) rotate(${w * 5}deg)`, offset: o });
      }
      oynat(k.dilim, kareler, { duration: sure, delay: i * 60 });
      const adimlar = [0, 1, 2, 3, 4, 5].map(a => { const tek = a % 2 ? 1 : -1; return [{ transform: 'none' }, { transform: `translateY(-7%) rotate(${tek * 6}deg)` }]; }).flat();
      oynat(k.ic, [...adimlar, { transform: 'none' }], { duration: sure - 200, delay: i * 90, easing: 'ease-in-out' });
    });
    // Kasalar yavaş yavaş geriler, sonra hızla toslar.
    const gerile = (i: number) => (i ? 26 : 40);
    for (let a = 1; a <= 3; a++) { ks.forEach((k, i) => { k.ex = -a / 3 * gerile(i) * (i ? .5 : 1); }); vBat += 18; vEgim += a % 2 ? -8 : 8; await uyu(sure / 6); }
    for (let a = 0; a < 3; a++) {
      const ac = a === 2 ? 16 : 22 + a * 6; ks.forEach((k, i) => { k.ex = i < ks.length / 2 ? -ac - 14 : ac; }); await uyu(210);
      ks.forEach((k, i) => { k.ex = i < ks.length / 2 ? 12 : -12; k.vx = 0; }); await uyu(110); tokus(ks);
      ks.forEach(k => ez(k.ic, .8)); vEgim += a % 2 ? 20 : -20; await uyu(90);
    }
    ks.forEach(k => { k.ex = 0; }); await soz;
    if (sefer.kapakli) await kapaklar(false);
  }
  /** Tokuşma: kasaların arasında yıldız. */
  function tokus(ks: KasaOge[]) {
    if (sakin() || ks.length < 2) return;
    const a = kabaGore(sahne, ks[0].el), b = kabaGore(sahne, ks[ks.length - 1].el); isikSac(an, sahne, (a.cx + b.cx) / 2, a.y + a.h * .35, { uzaklik: a.w * .34 });
  }
  async function karisik(sonuc: Sonuc) {
    const ks = saldakiler(); dedeBak('sasar'); await kapaklar(true); void milaSas(1600);
    const soz = soyle(sonuc.soz, 3500);
    for (let t = 0; t < 2; t++) {
      ks.forEach((k, i) => oynat(k.ic, [{ transform: 'none' }, { transform: 'scale(1.1,.88)', offset: .12 }, { transform: `translateY(-16%) rotateY(180deg) rotate(${i % 2 ? 9 : -9}deg)`, offset: .5 }, { transform: 'rotateY(360deg) scale(1.08,.9)', offset: .88 }, { transform: 'rotateY(360deg)' }], { duration: 720, delay: i * 130, easing: 'ease-in-out' }));
      vBat += 60; await uyu(980);
    }
    await soz; tokus(ks); ks.forEach(k => ez(k.ic, 1.2)); void dedeGul(); void milaAlkis(2); await soyle([...sonuc.efekt, SESLER.kahkaha2], 3200); await kapaklar(false);
  }
  /** Yabancı kasa: iki yana çekişirler, sonra pof diye otururlar. */
  async function yabanci(sonuc: Sonuc) {
    const ks = saldakiler(), yon = (i: number) => sonuc.gozler.includes(i) === sonuc.gozler.includes(ks.length - 1) ? 1 : -1; dedeBak('sasar'); if (sefer.kapakli) await kapaklar(true);
    const soz = soyle(sonuc.soz, 3500), hepsi = sonuc.gozler.length === ks.length;
    for (let a = 0; a < 3; a++) {
      ks.forEach((k, i) => {
        const y = hepsi || ks.length === 2 ? (i < ks.length / 2 ? -1 : 1) : yon(i); k.ex = y * (18 + a * 9);
        oynat(k.ic, [{ transform: 'none' }, { transform: `rotate(${y * 9}deg) translateY(-3%)`, offset: .4 }, { transform: `rotate(${y * 7}deg)`, offset: .7 }, { transform: 'none' }], { duration: 430, easing: 'ease-in-out' });
        oynat(k.dilim, [0, 7, -5, 7, -5, 0].map(d => ({ transform: `translateX(${y * Math.abs(d)}%) rotate(${d}deg)` })), { duration: 430 });
      });
      vEgim += a % 2 ? 14 : -14; await uyu(330); ks.forEach(k => { k.ex = 0; }); await uyu(160);
    }
    await soz; ks.forEach((k, i) => ez(k.ic, 1.7, i * 60)); vBat += 110; tokus(ks);
    if (sefer.is === 'serbest') { void dedeGul(); void milaAlkis(3); } else { efekt(SESLER.pof, .7); }
    await soyle(sefer.is === 'serbest' ? sonuc.efekt : [], 2600); await uyu(350); dedeIsi++; dedePoz('bakar'); if (sefer.kapakli) await kapaklar(false);
  }
  /** Yanlış ünlü: kapak kalkar, içerisi boştur. */
  async function bosCikti(sonuc: Sonuc) {
    saldakiler().forEach(k => { k.dilim.style.visibility = 'hidden'; }); await kapaklar(true); void milaSas(2200); dedeBak('sasar');
    saldakiler().forEach((k, i) => oynat(k.ic, [0, -5, 5, -4, 4, 0].map(d => ({ transform: `rotate(${d}deg)` })), { duration: 520, delay: i * 120 }));
    await soyle([...sonuc.soz, ...sonuc.efekt], 4500); await kapaklar(false); saldakiler().forEach(k => { k.dilim.style.visibility = ''; }); dedeBak();
  }

  // ---- Doğru: kasalar birleşir, şey bütün olarak fırlar ve boş salı geri getirir.
  function seyYerles(x: Sey) { yer(x.el, x.x, x.y, x.o.w * x.olcek); x.el.style.translate = -(x.o.x + x.o.en / 2) / x.o.w * 100 + '% ' + -(x.o.y + x.o.boy) / x.o.h * 100 + '%'; }
  const seyBoyu = (o: Olcu, en: number, boy: number) => Math.min(en / o.en, boy / o.boy);
  async function seyUcur(x: Sey, hx: number, hy: number, olcek: number, tepe: number, ms: number, tur = 0) {
    const x0 = x.x, y0 = x.y, o0 = x.olcek;
    oynat(x.ic, [{ transform: 'scale(1.12,.84)' }, { transform: `scale(.92,1.1) rotate(${tur / 2}deg)`, offset: .25 }, { transform: `rotate(${tur}deg)`, offset: .85 }, { transform: `rotate(${tur}deg)` }], { duration: ms });
    await gecis(ms, o => { x.x = x0 + (hx - x0) * o; x.y = y0 + (hy - y0) * o - tepe * 4 * o * (1 - o); x.olcek = o0 + (olcek - o0) * o; seyYerles(x); });
    ez(x.ic, 1.3);
  }
  async function dogru(sonuc: Sonuc) {
    const w = sozcuk(sonuc.id), o = await olc(sonuc.id), ks = saldakiler(), orta = (gozX(0) + gozX(ks.length - 1)) / 2, bosluk = ks.length > 1 ? gozX(1) - gozX(0) - gozEn() : 0;
    if (kapali) return;
    // Kasalar birbirine yaslanır: parçalar buluşur.
    ks.forEach((k, i) => { k.ex = -(i - (ks.length - 1) / 2) * (bosluk + 6); }); await uyu(240); ks.forEach((k, i) => ez(k.ic, 1, i * 40)); tokus(ks);
    void soyle([...sonuc.soz, ...sonuc.efekt], 0); void dedeGul(GULUS, 1); void milaAlkis(4); await uyu(300);
    if (sefer.kapakli) await kapaklar(true);
    ks.forEach(k => { k.dilim.style.visibility = 'hidden'; });
    const el = document.createElement('button'); el.type = 'button'; el.className = 'hs-sey'; el.setAttribute('aria-label', w.ad); el.dataset.id = w.id; el.disabled = true;
    el.innerHTML = '<span><img src="' + panoResmi(w.id) + '" alt="" draggable="false"></span>'; el.style.setProperty('--ox', (o.x + o.en / 2) / o.w * 100 + '%'); el.style.setProperty('--oy', (o.y + o.boy) / o.h * 100 + '%');
    const buyuk = seyBoyu(o, 330, 270), x: Sey = { el, ic: el.firstElementChild as HTMLElement, o, x: salX + orta, y: SAL.guverte - 44, olcek: buyuk * .8, id: w.id };
    sahne.append(el); seyYerles(x); isikSac(an, sahne, (salX + orta) / G * sahne.clientWidth, 420 / Y * sahne.clientHeight, { uzaklik: sahne.clientWidth * .088 });
    // Boş kasalar iki yana açılıp suya düşer.
    ks.forEach((k, i) => { k.serbest = true; void kasaAt(k, ks.length === 1 ? 0 : i / (ks.length - 1) * 2 - 1); }); levhalar.forEach(l => { l.el.style.visibility = 'hidden'; });
    vBat -= 90; await seyUcur(x, x.x + 20, SAL.guverte, buyuk, 190, 620); vBat += 90; await uyu(120);
    const eveBiraz = (son: number, ms: number) => { const b = salX; return gecis(ms, a => { salX = salH = b + (son - b) * yumusak(a); }); };
    if (w.gidis === 'iter') {
      void eveBiraz(150, 560); await seyUcur(x, 1105, 712, buyuk * .82, 120, 620); sicra(1075, 700, 140); efekt(SESLER.su, .45);
      // Alt ucu suyun içinde kalır, halka tam su çizgisinde durur. Ördek ittiği yöne bakar.
      const cizgi = o.y + o.boy * .84, halkaEn = o.en * 1.5;
      x.ic.insertAdjacentHTML('afterbegin', HALKA);
      Object.assign((x.ic.firstElementChild as HTMLElement).style, { opacity: '1', left: (o.x + o.en / 2 - halkaEn / 2) / o.w * 100 + '%', top: (cizgi - halkaEn / 4) / o.h * 100 + '%', bottom: 'auto' });
      (x.ic.firstElementChild as HTMLElement).style.setProperty('width', halkaEn / o.w * 100 + '%', 'important');
      x.ic.lastElementChild!.setAttribute('style', `clip-path:inset(0 0 ${(1 - cizgi / o.h) * 100}% 0)` + (w.id === '19' ? ';transform:scaleX(-1)' : '')); await uyu(140);
      const b = salX, fark = x.x - b; await gecis(1250, a => { salX = salH = b * (1 - yumusak(a)); x.x = salX + fark; x.y = 712 + (sakin() ? 0 : Math.sin(a * 19) * 7); seyYerles(x); });
      vEgim += 18; x.ic.firstElementChild!.remove(); x.ic.lastElementChild!.removeAttribute('style'); sicra(x.x, 700, 150);
    } else if (w.gidis === 'ceker') {
      const ip = an.ekle(sahne, document.createElement('img')); ip.className = 'hs-ip'; ip.alt = ''; ip.src = R('alfabe/hece-sali/tutamak'); ip.style.visibility = 'hidden';
      const ipKoy = () => yer(ip, x.x, x.y - 26, 150);
      await seyUcur(x, salX + 560, 400, buyuk * .8, 30, 480); ipKoy(); ip.style.visibility = ''; hBat = -26; hEgim = -2; const b = salX, fark = x.x - b, t0 = performance.now();
      await gecis(1500, a => { salX = salH = b * (1 - yumusak(a)); x.x = salX + fark - Math.sin(a * Math.PI) * 26; x.y = 396 + (sakin() ? 0 : Math.sin((performance.now() - t0) / 90) * 7); x.ic.style.rotate = -Math.sin(a * Math.PI) * 10 + 'deg'; seyYerles(x); ipKoy(); });
      x.ic.style.rotate = ''; hBat = 0; hEgim = 0; vBat += 120; an.kaldir(ip); sicra(MIL.x, SAL.su, 200); efekt(SESLER.su, .4);
    } else {
      // Geniş şeyler küçülür: Mila'nın eline değmez, suya da taşmaz.
      const kiyida = Math.min(buyuk * .82, 225 / o.en), kx = Math.min(1290, 1395 - o.en * kiyida / 2);
      await seyUcur(x, kx, 690, kiyida, 170, 620); await uyu(130);
      // Hız alıp ayağıyla iter.
      await gecis(200, a => { x.x = kx + 26 * a; seyYerles(x); }); await gecis(130, a => { x.x = kx + 26 - 130 * a; seyYerles(x); });
      vEgim -= 26; ez(x.ic, 1.6); efekt(SESLER.boing, .5); const geri = eveBiraz(0, 900); await gecis(240, a => { x.x = kx - 104 * (1 - a); seyYerles(x); }); await geri; vEgim += 18;
    }
    const i = arkadaslar.length % YERLER.length, [ax, ay] = YERLER[i];
    x.el.style.zIndex = '8'; await seyUcur(x, ax, ay, seyBoyu(o, 135, 165), 90, 680, 360); x.el.style.zIndex = '';
    x.el.classList.add('hs-arkadas'); el.disabled = false; el.onclick = () => { zipla(x.ic, 34, 560); if (evrede('oyna')) { dokunuldu(); void soyle([w.kendiSesi ?? SESLER.hop]); } };
    arkadaslar.push(x); kurulan++; kayit = sozcukKuruldu(kayit, w.id); kaydet(); ortakKayit(w.id);
    ks.forEach(k => k.el.remove()); kasalar = kasalar.filter(k => !ks.includes(k));
  }
  async function kasaAt(k: KasaOge, yon: number) {
    const x0 = k.x + k.ex, y0 = k.y, r0 = salX; k.ex = 0; k.el.classList.remove('hs-salda'); k.el.style.zIndex = '6';
    // Kasa salın önünden suya düşer ve batar.
    k.goz = null; k.x = x0 + r0; const bx = k.x, hx = sinirla(120, bx + yon * 120, 930);
    await gecis(620, o => { k.x = bx + (hx - bx) * o; k.y = y0 + (800 - y0) * o * o - 60 * 4 * o * (1 - o); k.ic.style.rotate = yon * 46 * o + 'deg'; });
    sicra(k.x, 800, 170); await gecis(260, o => { k.y = 800 + 50 * o; k.el.style.opacity = String(1 - o); }); k.el.style.visibility = 'hidden';
  }
  const kaydet = () => dersKaydiniYaz(KAYIT_ANAHTARI, JSON.stringify(kayit));
  /** Kurulan sözcük eski Hece Oyunu'nun ortak kaydına da yazılır (veli özeti oradan okur). */
  function ortakKayit(id: string) {
    const ad = 'minkino-hece-gorulen-sozcukler-v1'; let veri: { kez?: Record<string, number> } = {};
    try { const v = JSON.parse(dersKaydiniOku(ad) || '{}'); if (v && typeof v === 'object' && !Array.isArray(v)) veri = v; } catch { /* bozuk kayıt yeniden başlar */ }
    const kez = veri.kez && typeof veri.kez === 'object' ? veri.kez : {}; dersKaydiniYaz(ad, JSON.stringify({ ...veri, kez: { ...kez, [id]: (Number.isSafeInteger(kez[id]) ? kez[id] : 0) + 1 } }));
  }

  // ---- Seferlerin ve bölümlerin sırası
  /** Sudaki yerler: kasalar salın önünde yan yana; akıntıda kayacak boşluk bırakılır. */
  function evleriKur() {
    const liste: Yuzen[] = sefer.unlu ? levhalar : [...sefer.su, ...sefer.sal.filter((n): n is number => n !== null)].map(n => kasaBul(n)!).filter(Boolean), n = Math.max(1, liste.length);
    const pay = sefer.akinti ? Math.max(130, 700 - n * 220) : 0, genislik = 885 - pay, ara = Math.min(sefer.unlu ? 230 : 285, genislik / n), en = Math.min(sefer.unlu ? 158 : gozEn() * .84, ara - 12);
    akintiPayi = pay / 2;
    liste.forEach((k, i) => { k.ev = { x: 458 + (i - (n - 1) / 2) * ara, y: (sefer.unlu ? 850 : 908) + (i % 2 ? 9 : -5), en }; });
  }
  function seferBasla() {
    kasalar.forEach(k => k.el.remove()); levhalar.forEach(l => l.el.remove()); kasalar = []; levhalar = [];
    sefer = seferKur(seviye, seferler[seferNo], uyar.ek, Math.random); yanlis = 0; hatirla = 0; konan = []; durak = 0; akis = 0; salX = salH = 0; cekBekler = false;
    bicim = Math.max(...sefer.hedefler.map(id => sozcuk(id).heceler.length)) > 2 ? 'dar' : 'genis';
    Object.assign(sahne.dataset, { is: sefer.is, bolum: seviye + '-' + no, sefer: String(seferNo + 1), hedef: sefer.hedefler.join(' '), sonuc: '', dizi: '' });
    evre('giris'); kasalar = sefer.kasalar.map(kasaYap); levhalar = (sefer.unlu?.harfler ?? []).map(levhaYap); evleriKur();
    sahne.append(...kasalar.map(k => k.el), ...levhalar.map(l => l.el));
    const dalga = sefer.is === 'topla' && seferNo === 0 && sefer.hedefler.length === 1;
    kasalar.forEach((k, i) => Object.assign(k, { x: -220 - i * 150, y: k.ev.y, en: k.ev.en })); levhalar.forEach((l, i) => Object.assign(l, { x: -160 - i * 120, y: l.ev.y, en: l.ev.en }));
    void giris(dalga);
  }
  async function giris(dalga: boolean) {
    if (dalga) {
      // Şey doğru sırada saldadır; dalga vurur, kasalar suya düşüp karışır.
      const w = sozcuk(sefer.hedefler[0]), dogruDizi = w.heceler.map(h => sefer.kasalar.find(k => k.hece === h)!.no);
      diz(dogruDizi, true); kasalar.forEach(k => { if (k.goz !== null) Object.assign(k, { x: gozX(k.goz), y: SAL.guverte, en: gozEn() }); });
      await uyu(650); hEgim = -7; vBat -= 150; sicra(150, SAL.su + 10, 260); efekt(SESLER.su); dedeBak('sasar'); zipla(dedeIc, 6); await uyu(330); hEgim = 7; sicra(PRUVA - 60, SAL.su, 220);
      if (w.kendiSesi) efekt(w.kendiSesi, .7);
      for (const n of [...dogruDizi].reverse()) { const k = kasaBul(n)!; k.vy = -800; diz(sal.map(x => x === n ? null : x)); suyaDustu(k); await uyu(150); }
      hEgim = 0; await uyu(420); dedeBak();
    } else if (sefer.sal.some(n => n !== null)) {
      // Sal yüküyle gelir.
      diz(sefer.sal.slice(), true); kasalar.forEach(k => { if (k.goz !== null) Object.assign(k, { x: gozX(k.goz), y: SAL.guverte, en: gozEn() }); });
      salX = salH = -900; await gecis(900, o => { salX = salH = -900 * (1 - yumusak(o)); }); vEgim += 16; vBat += 40; await uyu(200);
    } else { diz(sefer.sal.slice(), true); await uyu(620); }
    if (kapali) return;
    if (sefer.sal.every(n => n === null)) diz(sefer.sal.slice());
    evre('oyna'); hepsiniKilitle(false); bekle.sifirla(); bekle.kur();
    const ilk = ilkAcilis && no === 1 && seferNo === 0;
    void soyle(sefer.is === 'dinle' ? tekrarSesleri(sefer) : seferBasiSesleri(sefer, ilk));
  }
  async function seferBitti(sonuc: Sonuc) {
    if (sonuc.tur !== 'dogru') { diz(sal, true); const ks = saldakiler(); hEgim = 5; ks.forEach((k, i) => { k.serbest = true; void kasaAt(k, i ? 1 : -1); }); await uyu(520); hEgim = 0; await uyu(300); }
    // Kalan kasalar akıntıyla gider.
    kasalar.filter(k => !k.serbest).forEach((k, i) => { k.ev = { ...k.ev, x: -260 - i * 160 }; }); levhalar.forEach(l => { l.ev = { ...l.ev, x: -260 }; });
    seferNo++;
    if (seferNo < seferler.length) { await uyu(420); seferBasla(); return; }
    evre('son'); durum.textContent = 'Hepsi karşıya geçti.'; kayit = kayit.bolum <= no ? { ...bolumBitti(kayit), bolum: no + 1 } : kayit; kaydet();
    void dedeGul(GULUS, 2); void milaAlkis(5); arkadaslar.forEach((x, i) => an.sonra(i * 130, () => { zipla(x.ic, 40, 560); an.sonra(700, () => zipla(x.ic, 26, 480)); }));
    await soyle(bolumSonuSesleri(kurulan), 7000);
    no++; seferNo = 0; kurulan = 0; seferler = bolumSeferleri(seviye, no, { gorulen: kayit.gorulen, bilinen, rastgele: Math.random }); eskiler = arkadaslar.splice(0); seferBasla();
  }
  /** Yeni bölümde ilk dokunuşla eski arkadaşlar hoplaya hoplaya gider. */
  function eskileriUgurla() {
    eskiler.forEach((x, i) => { x.el.classList.add('hs-arkadas'); (x.el as HTMLButtonElement).disabled = true; const x0 = x.x; an.sonra(i * 90, () => void gecis(1100, o => { x.x = x0 + (G + 160 - x0) * o; x.y = 455 - Math.abs(Math.sin(o * 12)) * 46; seyYerles(x); }).then(() => x.el.remove())); });
    eskiler = [];
  }

  // ---- Yardım ve bekleme
  const dokunuldu = () => { bekle.sifirla(); hatirla = 0; if (eskiler.length) eskileriUgurla(); if (evrede('oyna')) bekle.kur(); };
  /** Dokunulacak şey ve gideceği yer. */
  function yolGoster(): { ne: HTMLElement; nereye?: Element | { getBoundingClientRect(): DOMRect } } | undefined {
    if (tamam()) {
      const duzeltilecek = yanlis || sefer.is === 'duzelt' ? sefer.unlu ? undefined : sefer.is === 'serbest' ? undefined : ipucu(sefer, sal, hedef()) : undefined;
      if (duzeltilecek) return { ne: kasaBul(duzeltilecek.kasa)!.el, nereye: gozlerEl.children[duzeltilecek.goz] };
      const r = tutamak.getBoundingClientRect(); return { ne: tutamak, nereye: nokta(r.left + r.width / 2 + sahne.clientWidth * SAL.yol / G, r.top + r.height / 2) };
    }
    if (sefer.unlu) { const u = unluIpucu(sefer, sefer.unlu.bosluklar.map(b => levhalar.find(l => l.goz === b.goz)?.harf ?? null)); const l = u && levhalar.find(x => x.harf === u.harf); return l && { ne: l.el, nereye: kasaBul(sal[u.goz])!.el }; }
    const i = sefer.is === 'serbest' ? undefined : ipucu(sefer, sal, hedef()), k = i ? kasaBul(i.kasa) : kasalar.find(x => x.goz === null);
    return k && { ne: k.el, nereye: gozlerEl.children[i ? i.goz : Math.max(0, sal.indexOf(null))] };
  }
  const siradaki = () => yolGoster()?.ne;
  async function yardimEt() {
    const y = yardim(yanlis), g = y === 'yok' ? undefined : yolGoster();
    if (!g) return;
    hopla(g.ne);
    if (y === 'el') elGoster({ nereden: g.ne, nereye: g.nereye });
    await soyle([SESLER.yardim]);
  }
  const bekle = bosBekleyici(() => { if (evrede('oyna')) void soyle(tekrarSesleri(sefer)).then(() => { if (evrede('oyna')) bekle.kur(); }); }, undefined, (): Ipucu => {
    if (!evrede('oyna')) return;
    const g = yolGoster(); if (!g) return;
    if (hatirla++ === 0) { hopla(g.ne); return; }
    return { nereden: g.ne, nereye: g.nereye };
  });
  function tekrarla() {
    if (!evrede('oyna')) { zipla(dedeIc, 4); return; }
    dokunuldu(); zipla(dedeIc, 5); ez(istenen); const l = tekrarSesleri(sefer);
    if (l.length) void soyle(l); else { void dedeGul(GULUS); void soyle([SESLER.kahkaha2]); }
  }
  dede.onclick = tekrarla; dinle.onclick = tekrarla;
  const davetBirak = dokunDaveti(sahne, () => tamam() && (sefer.is !== 'duzelt' || sal.join() !== sefer.sal.join()) ? [tutamak]
    : sefer.unlu ? levhalar.filter(l => l.goz === null).map(l => l.el) : tamam() ? kasalar.map(k => k.el) : kasalar.filter(k => k.goz === null).map(k => k.el),
  { ilk: 900, ara: 1700, dursun: () => !evrede('oyna') || salElde });

  // Bu bölümde çıkacak her çizim çözülünce sahne açılır: ilk gösterimde takılma olmaz.
  // Çizimler elde tutulur: bırakılırsa kahkaha kareleri yeniden yüklenip kırpışıyordu.
  const tut: HTMLImageElement[] = [], onceden = [...Object.values(DEDE_POZ), ...Object.values(MILA_POZ).map(p => p[0]), 'alfabe/hece-sali/irmak', 'alfabe/hece-sali/sal', 'alfabe/hece-sali/kasa-genis', 'alfabe/hece-sali/kasa-dar', 'alfabe/hece-koprusu/halka-0', 'alfabe/hece-koprusu/halka-1', 'alfabe/hece-koprusu/halka-2', 'alfabe/resimde-bul-3/01/sicrama']
    .map(y => { const r = new Image(); tut.push(r); r.src = R(y); return r.decode().catch(() => {}); });
  const basla = () => { if (kapali || sahne.classList.contains('hs-hazir')) return; sahne.classList.add('hs-hazir'); sonKare = performance.now(); seferBasla(); herKare(); durakBak(); };
  void Promise.all([...onceden, ...seferler.flatMap(x => x.hedefler).map(olc)]).then(basla); an.sonra(4000, basla);

  return () => {
    kapali = true; sozNo++; cerenSustur(); cancelAnimationFrame(kare); bekle.kapat(); davetBirak(); an.durdur(); tut.length = 0;
    if (calan) { calan.onended = null; try { calan.stop(); } catch { /* bitmiş */ } }
    kok.remove();
  };
}
