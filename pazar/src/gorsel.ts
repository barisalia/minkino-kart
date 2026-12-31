/**
 * Pazar görselleri: mevcut setler (hayvanlar, meyveler) + pazar seti (assets/pazar). Mino canlı çizim (src/mino).
 * Pazar'ın kullandığı her çizimin var olduğunu birim testi denetler (tests/unit/pazar.test.ts): yer tutucu yok.
 */
import { h, TEST_MODU } from '../../src/ui/dom';

const RESIMLER = import.meta.glob<string>(
  ['../../assets/hayvanlar/*.webp', '../../assets/meyveler/*.webp', '../../assets/pazar/*.webp'],
  { eager: true, query: '?url', import: 'default' },
);
const HAYVAN_ANIM = (() => {
  const ham = import.meta.glob<string>('../../assets/hayvanlar/anim/*-z[0-3].webp', {
    eager: true,
    query: '?url',
    import: 'default',
  });
  const gecici = new Map<string, string[]>();
  for (const [yol, url] of Object.entries(ham)) {
    const es = /\/([^/]+)-z([0-3])\.webp$/.exec(yol);
    if (!es) continue;
    const d = gecici.get(es[1]) ?? [];
    d[Number(es[2])] = url;
    gecici.set(es[1], d);
  }
  const harita = new Map<string, string[]>();
  for (const [ad, d] of gecici) if (d.length === 4 && d.every(Boolean)) harita.set(ad, d);
  return harita;
})();
const hayvanAnimDurdur = new WeakMap<HTMLElement, () => void>();

/** 'meyveler/elma', 'pazar/sepet' … → adres */
export const adres = (yol: string) => RESIMLER[`../../assets/${yol}.webp`] ?? '';

/** Çizim */
export function resim(yol: string, sinif = '', alt = ''): HTMLElement {
  const s = sinif ? '.' + sinif.split(' ').join('.') : '';
  return h(`img.pz-resim${s}`, { src: adres(yol), alt, draggable: 'false' });
}

const AZ = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Ürün bir yere düşünce: iki yana kabaran küçük toz bulutları ve üç minik parıltı (x, y: 0..1, kaba göre).
 * Yalnız transform / opacity; hareketi azalt tercihinde hiç yok.
 */
export function tozKalkar(kap: HTMLElement, x: number, y: number) {
  if (AZ) return;
  const yer = h('div.pz-toz', { style: `left:${x * 100}%;top:${y * 100}%`, 'aria-hidden': 'true' });
  for (let i = 0; i < 4; i++) yer.append(h('i.pz-toz-bulut', { style: `--yon:${i % 2 ? 1 : -1};--u:${(0.7 + (i >> 1) * 0.45).toFixed(2)};--g:${(i >> 1) * 40}ms` }));
  for (let i = 0; i < 3; i++) yer.append(h('i.pz-toz-parilti', { style: `--a:${-60 + i * 60}deg;--g:${60 + i * 50}ms` }));
  kap.append(yer);
  setTimeout(() => yer.remove(), 900);
}

/**
 * Öndeki flama ipi standın hemen üstüne asılır: uzun telefon ekranında stand aşağıda kalınca ip ile tente
 * arasında büyük boş gökyüzü kalıyordu. İp en az ekranın %19'unda (eski yeri); tezgâh yükselip alçaldıkça
 * (Ver düğmesi, terazi) yumuşakça yer değiştirir. Döndürdüğü işlev gözlemciyi kapatır.
 */
export function flamaYerlestir(ekran: HTMLElement, kamera: HTMLElement): () => void {
  const yerlestir = () => {
    const s = kamera.querySelector('.pz-stand')?.getBoundingClientRect();
    const f = ekran.querySelector<HTMLElement>('.pz-flamalar');
    const k = ekran.getBoundingClientRect();
    if (!s || !f || !k.height) return;
    // tente çizimin %9'undan başlar; flamaların ucu tentenin biraz üstünde kalsın
    const tente = s.top + s.height * 0.1 - k.top;
    ekran.style.setProperty('--pz-flama-y', `${Math.round(Math.max(0.19 * k.height, tente - f.offsetHeight * 0.95))}px`);
  };
  let raf = requestAnimationFrame(() => {
    yerlestir();
    // ilk yerleşim anında; sonrakiler kayarak
    raf = requestAnimationFrame(() => ekran.classList.add('pz-flama-kayar'));
  });
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => yerlestir()) : null;
  ro?.observe(ekran);
  const tezgah = ekran.querySelector('.pz-tezgah');
  if (tezgah) ro?.observe(tezgah);
  return () => {
    cancelAnimationFrame(raf);
    ro?.disconnect();
  };
}

/**
 * Dokunulan ürün canlanır: ezilip zıplar, havada kıvrılır, yere basıp yaylanır; her ürün kendi notasını söyler.
 * Yalnız içteki resim oynar (dış öğenin sürükleme transform'u bozulmaz).
 */
export function boing(e: HTMLElement) {
  e.classList.remove('pz-boing', 'pz-geri-yay');
  void e.offsetWidth;
  e.classList.add('pz-boing');
  window.setTimeout(() => e.classList.remove('pz-boing'), 700);
}

/**
 * Tek resimli (iskeletsiz) düz 2D hayvan müşterilerini 4 karelik gerçek zıplama/sevinç sprite'larıyla
 * canlandırır (assets/hayvanlar/anim/<ad>-z[0-3].webp). İskeletli karakterlere (<svg>) dokunmaz.
 */
export function hayvanCanlandir(kap: HTMLElement | null | undefined, ad: string, tekrar = 2): void {
  if (!kap || TEST_MODU || AZ) return;
  const kareler = HAYVAN_ANIM.get(ad);
  if (!kareler) return;
  const img = kap.querySelector<HTMLImageElement>('img.pz-resim');
  if (!img) return;
  hayvanAnimDurdur.get(kap)?.();
  img.dataset.asilSrc ??= img.src;
  let iptal = false;
  let z = 0;
  const bitir = () => {
    iptal = true;
    clearTimeout(z);
    if (img.dataset.asilSrc) img.src = img.dataset.asilSrc;
    hayvanAnimDurdur.delete(kap);
  };
  hayvanAnimDurdur.set(kap, bitir);
  Promise.all(
    kareler.map(
      (src) =>
        new Promise<void>((coz) => {
          const im = new Image();
          im.onload = () => coz();
          im.onerror = () => coz();
          im.src = src;
        }),
    ),
  ).then(() => {
    if (iptal || !img.isConnected) return;
    const sira: number[] = [];
    for (let t = 0; t < tekrar; t++) sira.push(0, 1, 2, 3);
    let i = 0;
    const adim = () => {
      if (iptal || !img.isConnected) return;
      if (i >= sira.length) return bitir();
      img.src = kareler[sira[i++]];
      z = window.setTimeout(adim, 120);
    };
    adim();
  });
}

export function hayvanCanlandirDurdur(kap: HTMLElement | null | undefined): void {
  if (kap) hayvanAnimDurdur.get(kap)?.();
}

/** Uçuşan küçük parıltılar (x, y: 0..1, kaba göre) */
export function parilti(kap: HTMLElement, x: number, y: number, adet = 8) {
  for (let i = 0; i < adet; i++) {
    const p = h('i.pz-parilti', { style: `left:${x * 100}%;top:${y * 100}%;--dx:${Math.cos(i * 2.4) * 70}px;--dy:${Math.sin(i * 2.4) * 70 - 30}px;--g:${i * 40}ms` });
    kap.append(p);
    setTimeout(() => p.remove(), 1100);
  }
}
