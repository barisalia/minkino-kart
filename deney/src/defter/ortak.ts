// Deney Defteri ve Parça Dolabı için ortak: 16:9 sahne (fon pikseli 1672 × 941, ekrana sığar), çizim adresleri, ev ve
// geri düğmeleri. Geçici görünüm: Astra'nın defter ve dolap çizimleri (assets/deney/defter, assets/deney/dolap) gelene dek
// sayfa ve raflar CSS ile durur; dosya gelince aynı adla kendiliğinden bağlanır.
import { sesiAc } from '../../../src/audio/ses';
import { geriDinle } from '../../../src/kabuk/yon';

export const FON = { w: 1672, h: 941 };
export const TEST = new URLSearchParams(location.search).has('test');
export const AZ_HAREKET = matchMedia('(prefers-reduced-motion: reduce)').matches;

import { DUGME } from '../dugme';
import { canliDugmeSus } from '../../../src/ui/canli-dugme';
import { konusuyor } from './ses';
import onayDugme from '../../../assets/ortak/dugme/onay.webp?url';

canliDugmeSus(konusuyor);

const ORTAK_DUGMELER: Record<string, string> = {
  ev: DUGME.ev,
  geri: DUGME.geri,
  onceki: DUGME.onceki,
  sonraki: DUGME.sonraki,
  yeniden: DUGME.tekrar,
  ileri: DUGME.ileri,
  dinle: DUGME.dinle,
  oyna: DUGME.oynat,
  tamam: onayDugme,
};

const resimler: Record<string, string> = {
  ...import.meta.glob<string>('../../../assets/deney/maceralar/hediye-*.webp', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob<string>('../../../assets/deney/parkur/*.webp', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob<string>('../../../assets/deney/defter/*.webp', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob<string>('../../../assets/deney/dolap/*.webp', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob<string>('../../../assets/deney/ceren/*.webp', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob<string>('../../../assets/deney/pano/{su-carki,ampul-yanik}.webp', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob<string>('../../../assets/deney/volkan/{volkan,cikartma,cikartma-kopuk,damla,damla-kirmizi,damla-mavi}.webp', { eager: true, query: '?url', import: 'default' }),
};
/** Çizimin adresi (klasöründen bağımsız ad: 'tarif-1', 'defter-acik', 'ev') */
export function cizim(ad: string): string | undefined {
  return ORTAK_DUGMELER[ad] ?? Object.entries(resimler).find(([yol]) => yol.endsWith('/' + ad + '.webp'))?.[1];
}
export function img(ad: string, sinif = ''): HTMLImageElement {
  const el = document.createElement('img');
  el.src = cizim(ad) ?? '';
  el.alt = '';
  el.draggable = false;
  if (sinif) el.className = sinif;
  return el;
}

/** Sahneyi #sahne'ye kurar: ekranın ortasında 16:9, kenar bandı sahnenin rengiyle */
export function sahneKur(sinif: string, baslik: string): HTMLElement {
  const kok = document.querySelector<HTMLElement>('#sahne')!;
  kok.className = sinif;
  kok.replaceChildren();
  kok.setAttribute('aria-label', baslik);
  document.title = 'Minkino · ' + baslik;
  const sigdir = () => {
    const z = Math.min(innerWidth / FON.w, innerHeight / FON.h);
    kok.style.width = FON.w * z + 'px';
    kok.style.height = FON.h * z + 'px';
    kok.style.left = (innerWidth - FON.w * z) / 2 + 'px';
    kok.style.top = (innerHeight - FON.h * z) / 2 + 'px';
  };
  sigdir();
  addEventListener('resize', sigdir);
  return kok;
}

/** Fon pikselindeki kutuyu yüzdeyle yerleştirir */
export function yer<T extends HTMLElement>(el: T, k: { x: number; y: number; w: number; h: number }): T {
  el.style.left = (k.x / FON.w) * 100 + '%';
  el.style.top = (k.y / FON.h) * 100 + '%';
  el.style.width = (k.w / FON.w) * 100 + '%';
  el.style.height = (k.h / FON.h) * 100 + '%';
  return el;
}

export function dugmeKur(ad: string, etiket: string, sinif: string, tik: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = sinif;
  b.setAttribute('aria-label', etiket);
  b.append(img(ad));
  b.addEventListener('click', () => { sesiAc(); tik(); });
  return b;
}

/** Ekrandaki düğme ve telefonun geri hareketi aynı yere götürür. */
export function eveDon(donus?: { adres: string; etiket: string }): void {
  const git = () => location.assign(donus?.adres ?? ('./' + (TEST ? '?test=1&lab=1' : '')));
  const ev = dugmeKur('geri', donus?.etiket ?? 'Laboratuvara dön', 'df-ev', git);
  document.body.append(ev);
  geriDinle(() => { git(); return true; });
}

export const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, TEST ? Math.min(ms, 30) : ms));
