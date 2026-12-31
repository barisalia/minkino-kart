/**
 * Mutfak masası ve arkasındaki Obur (onaylı `sahne/yiyecekler` çizimi). Obur masanın arkasında durur, kartlar masanın üstündedir.
 * Dönüşen Obur'un ekrandaki hâli: renk (onaylı çizimin gövdesi yeniden boyanır) ve kaç tane olduğu.
 * Hareket yalnız dört gerçek pozun değişmesidir (23 Aralık 2026): çizim eğilmez, esnemez, üstüne bir şey eklenmez.
 * Kurallar obur-donusum.ts'te; bu dosya çizer ve oynatır.
 */
import { TEST_MODU, h } from '../../../src/ui/dom';
import type { Kelime } from '../icerik';
import { azHareket, bekle, ucur } from '../kit';
import { tik } from '../ses';
import { obur, resim } from '../varlik';
import { GOKKUSAGI, OBUR_RENKLERI, govdeBoya, pozSec, yedir, type Hal, type OburPozu, type RenkId } from './obur-donusum';

const POZLAR: readonly OburPozu[] = ['ac', 'bekle', 'eksi', 'tok'];
const boyali = new Map<string, Promise<string>>();

/** Obur'un o pozunun boyanmış hâli (bir kez üretilir, sonra bellekten). Kırmızı kendi rengidir. */
function boyaliObur(poz: OburPozu, renk: RenkId): Promise<string> {
  const ham = obur(poz) ?? '';
  if (!ham || renk === 'red') return Promise.resolve(ham);
  const anahtar = `${poz}-${renk}`;
  let hazir = boyali.get(anahtar);
  if (!hazir) {
    hazir = (async () => {
      const im = new Image();
      im.src = ham;
      await im.decode();
      const t = document.createElement('canvas');
      t.width = im.naturalWidth; t.height = im.naturalHeight;
      const c = t.getContext('2d', { willReadFrequently: true })!;
      c.drawImage(im, 0, 0);
      const veri = c.getImageData(0, 0, t.width, t.height);
      govdeBoya(veri.data, OBUR_RENKLERI[renk], t.width, poz);
      c.putImageData(veri, 0, 0);
      const parca = await new Promise<Blob | null>((coz) => t.toBlob(coz, 'image/webp', 0.95));
      if (!parca) throw new Error('boyanamadı');
      return URL.createObjectURL(parca);
    })().catch(() => { boyali.delete(anahtar); return ham; });
    boyali.set(anahtar, hazir);
  }
  return hazir;
}

/** Bir Obur: dört pozu üst üste durur, biri görünür. Çözülmüş gelir ki poz ve renk değişirken boş kare görünmesin. */
async function oburYap(renk: RenkId): Promise<HTMLElement> {
  const resimler = await Promise.all(POZLAR.map(async (p) => {
    const img = h('img', { alt: '', draggable: 'false' });
    img.dataset.poz = p;
    img.src = await boyaliObur(p, renk);
    await img.decode().catch(() => undefined);
    return img;
  }));
  // göz bebekleri ayrı parçadır: gelen lokmayı ve parmağı izler (açık gözlü iki pozda görünür)
  const bebek = obur('goz-bebegi');
  const bebekler = bebek ? [0, 1].map((i) => h('img.ing-obur-bebek', { alt: '', draggable: 'false', src: bebek, 'data-goz': String(i) })) : [];
  // bebekler de çözülmüş gelir ki Obur boş gözle görünmesin
  await Promise.all(bebekler.map((x) => x.decode().catch(() => undefined)));
  return h('span.ing-obur-bir', {}, ...resimler, ...bebekler);
}

/** Kaçıncı Obur nerede durur: dörde kadar tek sıra; çoğu önde ve bir adım arkada iki sıra. x, sıranın ortasından kaç Obur eni */
export function yeri(i: number, adet: number): { x: number; arka: boolean } {
  const on = adet <= 4 ? adet : Math.ceil(adet / 2);
  // arkadakiler hep iki öndekinin arasından bakar; iki sıra eşitse küme yarım adım taşar, çeyrek adım sola alınınca ortalanır
  const kay = adet > 4 && adet % 2 === 0 ? 0.25 : 0;
  return i < on ? { x: i - (on - 1) / 2 - kay, arka: false } : { x: i - on - (on - 1) / 2 + 0.5 - kay, arka: true };
}

export interface OburSahnesi {
  /** Obur'un kabı (durumu, rengi ve sayısı data- özniteliklerinde) */
  el: HTMLElement;
  /** Panoyu dolduran mutfak: arkada duvar, ortada Obur, önde masa */
  mutfak: HTMLElement;
  poz(p: OburPozu): void;
  /** Kart ağza uçar; ağza girdiği an Obur o şeye dönüşür. `birlestir`: önceki lokmaların özellikleri üstünde kalır. */
  ye(kart: Element, w: Kelime, o?: { birlestir?: boolean; yenen?: readonly Kelime[] }): Promise<void>;
  /** Hıçkırır, kartı yerine geri yollar, önceki hâline döner */
  geriVer(kart: Element): Promise<void>;
  /** Yeniden aç: verilen renkte, tek */
  sifirla(renk: RenkId): void;
  hal(): Hal;
}

export function oburSahnesi(): OburSahnesi {
  const agiz = h('span.ing-obur-agiz');
  const cok = h('span.ing-obur-cok');
  const el = h('div.ing-obur', { role: 'img', 'aria-label': 'Obur' }, cok, agiz);
  const fon = resim('sahne/yiyecekler');
  const kat = (sinif: string) => h(`img.ing-mutfak-fon${sinif}`, { alt: '', draggable: 'false', src: fon ?? '' });
  const mutfak = h('div.ing-mutfak', { 'aria-hidden': 'false' }, ...(fon ? [kat('')] : []), el, ...(fon ? [kat('.ing-mutfak-masa')] : []));
  let durum: OburPozu = 'bekle', basladi = performance.now(), taban: RenkId = 'red';
  let hal: Hal = { renk: 'red', adet: 1 }, once: { hal: Hal; oburlar: Element[] } = { hal, oburlar: [] };
  let kurulum: Promise<void> = Promise.resolve();

  function pozlariKur() {
    const t = azHareket() || TEST_MODU ? 5000 : performance.now() - basladi;
    for (const [i, o] of [...cok.children].entries()) (o as HTMLElement).dataset.poz = pozSec(durum, t, i, cok.childElementCount);
  }
  // ---- bakış: uçan lokma varken onu, yoksa parmağı izler; ikisi de yoksa önündeki kartlara bakar
  let parmak: { x: number; y: number; an: number } | null = null, lokma = false;
  function bak() {
    const ucan = lokma ? document.querySelector('.ing-ucan')?.getBoundingClientRect() : undefined;
    const hedef = ucan?.width ? { x: ucan.left + ucan.width / 2, y: ucan.top + ucan.height / 2 }
      : parmak && performance.now() - parmak.an < 2500 ? parmak : null;
    for (const o of cok.children) {
      if (!o.querySelector('.ing-obur-bebek')) return;
      const r = o.getBoundingClientRect();
      const dx = hedef ? hedef.x - (r.left + r.width / 2) : 0, dy = hedef ? hedef.y - (r.top + r.height * 0.29) : 1;
      const uzak = Math.max(1, Math.hypot(dx, dy)), guc = hedef ? Math.min(1, uzak / (r.width * 0.45)) : 0.55;
      (o as HTMLElement).style.setProperty('--bx', String((dx / uzak) * guc));
      (o as HTMLElement).style.setProperty('--by', String((dy / uzak) * guc));
    }
  }
  const parmakGeldi = (e: PointerEvent) => { parmak = { x: e.clientX, y: e.clientY, an: performance.now() }; };
  window.addEventListener('pointermove', parmakGeldi, { passive: true });
  window.addEventListener('pointerdown', parmakGeldi, { passive: true });

  let takildi = false;
  const saat = window.setInterval(() => {
    if (el.isConnected) takildi = true;
    else if (takildi) {
      window.clearInterval(saat);
      window.removeEventListener('pointermove', parmakGeldi); window.removeEventListener('pointerdown', parmakGeldi);
      return;
    }
    if (!azHareket() && !TEST_MODU) pozlariKur();
    bak();
  }, 60);

  const durumaGec = (p: OburPozu) => { durum = p; basladi = performance.now(); el.dataset.hal = p; pozlariKur(); };
  /** Hazır Oburları sahneye koyar; `eski`den fazlası ortadakinin arkasından tek tek çıkıp yerine geçer */
  function koy(oburlar: Element[], yeni: Hal, eski = oburlar.length) {
    hal = yeni;
    el.dataset.renk = hal.renk; el.dataset.adet = String(hal.adet);
    el.style.setProperty('--on', String(hal.adet <= 4 ? hal.adet : Math.ceil(hal.adet / 2)));
    oburlar.forEach((o, i) => {
      const y = yeri(i, hal.adet), st = (o as HTMLElement).style;
      o.classList.toggle('ing-gelen', hal.adet > eski);
      o.classList.toggle('ing-arka', y.arka);
      st.setProperty('--x', String(y.x));
      st.setProperty('--n', String(Math.max(0, i - eski + 1)));
      st.zIndex = String(y.arka ? 20 - i : 40 - i);
    });
    cok.replaceChildren(...oburlar);
    pozlariKur();
  }
  const yap = (x: Hal) => Promise.all(Array.from({ length: x.adet }, () => oburYap(x.renk)));

  return {
    el, mutfak,
    poz: durumaGec,
    sifirla(renk) {
      taban = renk;
      const x: Hal = { renk, adet: 1 };
      kurulum = kurulum.then(async () => koy(await yap(x), x));
    },
    async ye(kart, w, o = {}) {
      await kurulum;
      once = { hal, oburlar: [...cok.children] };
      const yeni = yedir(hal, w, { taban, ...o });
      // boyama kart uçarken hazırlanır, ağza girdiği an renk değişir
      const hazir = yap(yeni);
      const ara = w.id === 'rainbow' ? Promise.all(GOKKUSAGI.slice(0, -1).map((r) => yap({ ...yeni, renk: r }))) : null;
      durumaGec('ac');
      lokma = true;
      await ucur(kart, agiz, { kucul: 0.3, sure: 520 });
      lokma = false;
      const oburlar = await hazir;
      tik.yapis();
      durumaGec('tok');
      if (ara) {
        const renkler = await ara;
        void (async () => {
          for (const [i, r] of renkler.entries()) { koy(r, { ...yeni, renk: GOKKUSAGI[i] }); tik.nota(i); await bekle(TEST_MODU ? 5 : 230); }
          koy(oburlar, yeni);
        })();
        return;
      }
      const eski = yeni.adet > once.hal.adet ? once.hal.adet : yeni.adet;
      koy(oburlar, yeni, eski);
      if (yeni.adet > eski) void (async () => { for (let i = 0; i < yeni.adet - eski; i++) { tik.nota(i); await bekle(TEST_MODU ? 5 : 130); } })();
    },
    async geriVer(kart) {
      durumaGec('eksi');
      tik.firt();
      await bekle(TEST_MODU ? 5 : 430);
      if (!el.isConnected) return;
      tik.firt();
      koy(once.oburlar, once.hal);
      const resim = kart.querySelector<HTMLImageElement>('img');
      if (resim) {
        const img = h('img', { alt: '' });
        img.src = resim.src;
        agiz.replaceChildren(img);
        const a = agiz.getBoundingClientRect(), k = kart.getBoundingClientRect();
        lokma = true;
        await ucur(agiz, kart, { kucul: a.width ? 0.85 * Math.min(k.width, k.height) / a.width : 1, sure: 420 });
        lokma = false;
        agiz.replaceChildren();
      }
    },
    hal: () => hal,
  };
}
