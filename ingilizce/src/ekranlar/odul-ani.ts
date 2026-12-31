/**
 * Ders sonundaki ödül anı (1.2 planı madde 5; yönetici 25 Kasım 2026). Sonuç sahnesinde adanın misafiri (Lokum, Mino,
 * Zıpzıp) durur, kazanılan her çıkartma sırayla albüme uçar; albüm açılır, sayacı artar, misafir her çıkartmada sevinir.
 * Şimdilik ana ekranın çizimleriyle kurulur (sahne-ana/album-0…2, lokum-0…2, mino-0…1, zipzip-0…2); Ders sahnesi kareleri
 * gelince misafirin ayakta sevinç dizisi bağlanır.
 */
import { h } from '../../../src/ui/dom';
import { resim } from '../varlik';
import { tik } from '../ses';

export type Misafir = 'lokum' | 'mino' | 'zipzip';

/** Adanın misafiri: Çiftlik'te Lokum, Yiyecekler'de Mino, Oyuncaklar'da Zıpzıp; öbür adalarda üçü sırayla */
const ADA_MISAFIRI: Record<string, Misafir> = { ciftlik: 'lokum', yiyecekler: 'mino', oyuncaklar: 'zipzip', sofra: 'mino', park: 'zipzip', ailem: 'lokum' };
const SIRA: readonly Misafir[] = ['lokum', 'mino', 'zipzip'];

export function adaMisafiri(uniteId: string, uniteNo: number): Misafir {
  return ADA_MISAFIRI[uniteId] ?? SIRA[Math.abs(uniteNo) % SIRA.length];
}

/** Misafirin kareleri: ilki bekleme, sonuncusu sevinç */
const KARELER: Record<Misafir, string[]> = {
  lokum: ['sahne-ana/lokum-0', 'sahne-ana/lokum-1', 'sahne-ana/lokum-2'],
  mino: ['sahne-ana/mino-0', 'sahne-ana/mino-1'],
  zipzip: ['sahne-ana/zipzip-0', 'sahne-ana/zipzip-2'],
};
const ALBUM = ['sahne-ana/album-0', 'sahne-ana/album-1', 'sahne-ana/album-2'];

export const odulAniHazir = (m: Misafir): boolean => [...KARELER[m], ...ALBUM].every((y) => !!resim(y));

const azHareket = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Ödül anını sahneye koyar. `cikartmalar`: sonuçta duran çıkartma düğmeleri (uçanlar bunların kopyası, asılları yerinde
 * kalır). Kapanınca (sahne değişince) zamanlayıcılar kendiliğinden durur.
 */
export function odulAni(sahne: HTMLElement, misafir: Misafir, cikartmalar: readonly HTMLElement[]): HTMLElement | null {
  if (!odulAniHazir(misafir)) return null;
  const kareler = KARELER[misafir].map((y) => resim(y)!);
  const albumKareleri = ALBUM.map((y) => resim(y)!);
  const kisiEl = h('img.ing-odul-misafir', { src: kareler[0], alt: '', draggable: 'false' }) as HTMLImageElement;
  const albumEl = h('img.ing-odul-album-resim', { src: albumKareleri[0], alt: '', draggable: 'false' }) as HTMLImageElement;
  const sayac = h('b.ing-odul-sayac', { 'aria-hidden': 'true' }, '0');
  const album = h('div.ing-odul-album', { 'aria-hidden': 'true' }, albumEl, sayac);
  const kat = h('div.ing-odul', { 'data-misafir': misafir, 'data-ucan': String(cikartmalar.length) }, kisiEl, cikartmalar.length ? album : null);
  sahne.append(kat);
  [...kareler, ...albumKareleri].forEach((src) => { new Image().src = src; });

  const zamanlar: number[] = [];
  const sonra = (ms: number, fn: () => void) => { zamanlar.push(window.setTimeout(() => { if (kat.isConnected) fn(); }, ms)); };
  const sevin = () => {
    kisiEl.src = kareler[kareler.length - 1];
    kisiEl.classList.remove('ing-odul-zipla'); void kisiEl.offsetWidth; kisiEl.classList.add('ing-odul-zipla');
    sonra(700, () => { kisiEl.src = kareler[0]; });
  };
  // misafir girer girmez el sallar (ikinci kare), sonra bekler
  if (kareler.length > 2) { sonra(250, () => { kisiEl.src = kareler[1]; }); sonra(800, () => { kisiEl.src = kareler[0]; }); }

  let gelen = 0;
  const vardi = () => {
    gelen++;
    sayac.textContent = String(gelen);
    albumEl.src = albumKareleri[Math.min(albumKareleri.length - 1, gelen === cikartmalar.length ? 2 : 1)];
    album.classList.remove('ing-odul-sars'); void album.offsetWidth; album.classList.add('ing-odul-sars');
    tik.yapis();
    sevin();
    if (gelen === cikartmalar.length) kat.dataset.bitti = '1';
  };

  if (!cikartmalar.length) { sonra(600, sevin); kat.dataset.bitti = '1'; return kat; }
  if (azHareket()) { sonra(400, () => { for (let i = 0; i < cikartmalar.length; i++) vardi(); }); return kat; }

  cikartmalar.forEach((c, i) => sonra(900 + i * 420, () => {
    const kaynak = c.querySelector('img') ?? c;
    const a = kaynak.getBoundingClientRect(), b = album.getBoundingClientRect();
    const ucan = kaynak.cloneNode(true) as HTMLElement;
    ucan.classList.add('ing-odul-ucan');
    Object.assign(ucan.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.append(ucan);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height * 0.4 - (a.top + a.height / 2);
    const olcek = Math.max(0.25, (b.width * 0.35) / Math.max(1, a.width));
    const hareket = ucan.animate(
      [{ transform: 'translate(0,0) scale(1) rotate(0deg)' },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 80}px) scale(1.15) rotate(-12deg)`, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) scale(${olcek}) rotate(8deg)`, opacity: 0.9 }],
      { duration: 700, easing: 'cubic-bezier(.4,0,.3,1)' },
    );
    const bitir = () => { ucan.remove(); if (kat.isConnected) vardi(); };
    hareket.onfinish = bitir;
    hareket.oncancel = () => ucan.remove();
    // sahne kapanırsa uçan kopya sayfada kalmasın
    window.setTimeout(() => ucan.remove(), 1200);
  }));
  return kat;
}
