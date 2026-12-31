// Deneyler · Zincirleme Top Parkuru: bölüm haritası (Paket Deney-A1). Kino'nun bahçesinden geçen kıvrımlı yolda altı durak; bitmiş
// durakta yıldız, açık durak parlar, kilitli durak asma kilitli. Durağa dokununca Kino yürüyerek oraya gider, bölüm açılır.
// Yeni açılan durak ilk gelişte yaylanarak açılır, kilit düşer. İlerleme cihazda (minkino-parkur-v1).
import { deneyEli } from '../el';
import { sesiAc } from '../../../src/audio/ses';
import { BOLUM_SAYISI } from './bolumler';
import { etkinAcik } from './ilerleme-kural';
import { IKINCI_HALLER, ikinciHalNo, yeniTurVar } from './ikinci-hal';
import { Kareler, cizim, dizi, resimEl, yuzde } from './cizimler';
import { efekt, ortamSesi, sesleriYukle, soyle } from './ses';

const FON = { w: 1672, h: 941 };
/** Haritanın görünmesi şart olan düşey aralığı: yürüyen Kino'nun başından ilk durağın altına. */
const HARITA_GEREKEN = { h: 760, orta: 500 };
/** Durakların ortası: Astra'nın harita fonundaki taş dairelerin ortası (23 Kasım akşamı %100 boyda ölçüldü; 1., 3. ve 6. taş
 *  brief'teki noktadan 10–50 px kaymış çizildi, simgeler taşın üstüne otursun diye fona göre). */
export const DURAKLAR = [
  { x: 267, y: 746 }, { x: 560, y: 520 }, { x: 806, y: 685 }, { x: 1120, y: 480 }, { x: 1380, y: 660 }, { x: 1512, y: 328 },
] as const;
export const haritaCizimleri = () => ['harita-fon', 'harita-kilit', 'yildiz-bos', 'yildiz-dolu', ...DURAKLAR.map((_, i) => 'durak-' + (i + 1)), 'harita-kino-0', 'harita-kino-1', 'harita-kino-2', 'harita-kino-3'];
const ANAHTAR = 'minkino-parkur-v1';
export function ilerleme(): { acik: number; yildiz: number[] } {
  try {
    const v = JSON.parse(localStorage.getItem(ANAHTAR) || '{}') as { acik?: number; yildiz?: number[] };
    return { acik: Math.max(1, Math.min(BOLUM_SAYISI, v.acik ?? 1)), yildiz: v.yildiz ?? [] };
  } catch { return { acik: 1, yildiz: [] }; }
}

export function haritaKur(kok: HTMLElement, ayar: { test: boolean; hazir: (no: number) => boolean; ac: (no: number) => void; yeniAcilan?: number }) {
  kok.replaceChildren();
  kok.dataset.durum = 'harita';
  kok.classList.toggle('pk-cizimsiz', !cizim('harita-fon'));
  kok.style.backgroundImage = cizim('harita-fon') ? 'url("' + cizim('harita-fon') + '")' : 'none';
  // Altı durak ve yürüyen Kino tabletin görünür alanında birlikte kalır.
  const olc = () => {
    // Telefon (16:9'dan geniş): harita eni doldurur, üst ve alttan boş çimen taşar; durakların hepsi (y 218–856) görünür kalır.
    const z = Math.min(innerWidth / FON.w, innerHeight / Math.min(FON.h, HARITA_GEREKEN.h));
    kok.style.width = FON.w * z + 'px';
    kok.style.height = FON.h * z + 'px';
    kok.style.translate = (innerWidth - FON.w * z) / 2 + 'px ' + Math.max(Math.min(0, innerHeight - FON.h * z), (innerHeight - FON.h * z) / 2 - (HARITA_GEREKEN.orta - FON.h / 2) * Math.max(0, z - innerHeight / FON.h)) + 'px';
  };
  olc();
  addEventListener('resize', olc);
  const yer = (x: number, y: number, w: number, h: number, el: HTMLElement) => { yuzde({ x, y, w, h }, el, FON.w, FON.h); kok.append(el); return el; };
  const { acik: kayitli, yildiz } = ilerleme();
  // Çizimi eksik bölüm kilitli durur ama yolu tıkamaz: kayıttaki açık durağın çizimi yoksa sıradaki hazır durak açılır.
  const acik = etkinAcik(kayitli, ayar.hazir);
  const yeniAcilan = ayar.yeniAcilan !== undefined ? etkinAcik(ayar.yeniAcilan, ayar.hazir) : undefined;
  let gidiyor = false;
  const kino = new Kareler(dizi('harita-kino', 4), 'pk-harita-kino', 'harita-kino-0');
  // Kino son bitirilen durakta (yoksa ilk durağın solunda) bekler.
  const odaBiten = yildiz.filter((no) => no >= 1 && no <= DURAKLAR.length);
  const basla = odaBiten.length ? DURAKLAR[Math.min(5, Math.max(...odaBiten) - 1)] : { x: DURAKLAR[0].x - 140, y: DURAKLAR[0].y };
  const kinoYeri: { x: number; y: number } = { x: basla.x, y: basla.y };
  const kinoKoy = () => yuzde({ x: kinoYeri.x - 80, y: kinoYeri.y - 190, w: 160, h: 200 }, kino.el, FON.w, FON.h);
  kinoKoy();
  DURAKLAR.forEach((d, i) => {
    const no = i + 1;
    const hazir = ayar.hazir(no);
    const kilitli = no > acik || !hazir;
    const b = document.createElement('button');
    b.className = 'pk-durak' + (kilitli ? ' kilitli' : '') + (no === acik && !yildiz.includes(no) ? ' sirada' : '') + (yildiz.includes(no) ? ' bitti' : '');
    b.setAttribute('aria-label', 'Parkur ' + no + (kilitli ? ', kilitli' : ''));
    b.dataset.no = String(no);
    b.append(resimEl('durak-' + no, 'pk-poz acik'));
    if (yildiz.includes(no)) b.append(resimEl('yildiz-dolu', 'pk-durak-yildiz'));
    if (kilitli) b.append(resimEl('harita-kilit', 'pk-durak-kilit'));
    yer(d.x - 110, d.y - 110, 220, 220, b);
    b.addEventListener('pointerdown', () => { sesiAc(); void sesleriYukle(); b.classList.remove('bas'); void b.offsetWidth; b.classList.add('bas'); efekt('tik'); });
    b.addEventListener('click', () => {
      if (gidiyor) return;
      if (kilitli) {
        // Kilitli durak: kilit sallanır (komik), Kino omuz silker gibi zıplar.
        b.classList.remove('salla'); void b.offsetWidth; b.classList.add('salla');
        efekt('puf', 0.7);
        return;
      }
      git(no);
    });
    // Yeni açılan durak: kilit düşer, durak yaylanır.
    // İkinci hâl: durak bitince yanında yıldızlı küçük düğme; yeni turu oynanmadıysa nabız atar, oynandıysa dolu yıldız.
    if (yildiz.includes(no) && no in IKINCI_HALLER && ayar.hazir(ikinciHalNo(no))) {
      const yeni = yeniTurVar(no, yildiz);
      const t = document.createElement('button');
      t.className = 'pk-yeni-tur' + (yeni ? ' yeni' : ' bitti');
      t.setAttribute('aria-label', 'Parkur ' + no + ', yeni tur');
      t.dataset.no = String(ikinciHalNo(no));
      t.append(resimEl(yeni ? 'yildiz-bos' : 'yildiz-dolu', 'pk-poz acik'));
      yer(d.x + 50, d.y - 150, 110, 110, t);
      t.addEventListener('pointerdown', () => { sesiAc(); void sesleriYukle(); efekt('tik'); });
      t.addEventListener('click', (e) => { e.stopPropagation(); if (!gidiyor) git(no, ikinciHalNo(no)); });
    }
    if (yeniAcilan === no && !kilitli) { b.classList.add('yeni'); setTimeout(() => { efekt('konfeti', 0.6); soyle('c-yeni-durak'); }, 400); }
  });
  kok.append(kino.el);
  /** Kino yürüyerek durağa gider (yürüme kareleri), sonra bölüm açılır. */
  function git(no: number, acilacak = no) {
    gidiyor = true;
    const hedef = DURAKLAR[no - 1];
    const bas = { ...kinoYeri };
    const sure = Math.min(1400, 300 + Math.hypot(hedef.x - bas.x, hedef.y - bas.y) * 1.2);
    const t0 = performance.now();
    kino.el.classList.toggle('sola', hedef.x < bas.x);
    let son = t0;
    const adim = () => {
      const simdi = performance.now();
      const s = Math.min(1, (simdi - t0) / sure), e = s * s * (3 - 2 * s);
      kinoYeri.x = bas.x + (hedef.x - bas.x) * e;
      kinoYeri.y = bas.y + (hedef.y - bas.y) * e - Math.sin(Math.PI * s) * 40;
      kinoKoy();
      kino.ilerle((simdi - son) / 1000, 8);
      son = simdi;
      if (s < 1) { requestAnimationFrame(adim); return; }
      efekt('tik');
      setTimeout(() => ayar.ac(acilacak), 200);
    };
    efekt('adim', 0.7);
    requestAnimationFrame(adim);
  }
  // İlk açılışta Ceren sorar.
  let soruldu = false;
  const sor = () => { if (soruldu) return; soruldu = true; void sesleriYukle()?.then(() => soyle('c-harita')); };
  kok.addEventListener('pointerdown', sor, { once: true, capture: true });
  // Ortam: kısık tıkırtı ve kabarcık (ses.ts ortamSesi); harita kapanınca susar.
  const ortamBitir = ortamSesi();
  // Bekleyen çocuğa el: sıradaki durak, hepsi bittiyse oynanmamış yeni tur, o da yoksa son açık durak.
  const el = deneyEli(() => gidiyor ? null : {
    nereden: kok.querySelector('.pk-durak.sirada') ?? kok.querySelector('.pk-yeni-tur.yeni') ?? [...kok.querySelectorAll('.pk-durak:not(.kilitli)')].at(-1),
  });
  return () => { el.kapat(); ortamBitir(); removeEventListener('resize', olc); kok.style.translate = ''; };
}
