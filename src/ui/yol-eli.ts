import './yol-eli.css';
import elResmi from '../../assets/ortak/dugme/el.webp';
import { efekt } from '../audio/ses';
import { h, TEST_MODU } from './dom';

export interface ElAyari {
  /** Sıradaki doğru yer: seçiciler öncelik sırasıyla, ilk görünen kazanır. Öğe dönerse el orada, null dönerse el çıkmaz. */
  sira: () => readonly (string | Element | null | undefined)[] | null;
  /** Bu kadar durunca el gelir (ms) */
  bekleme?: number;
  /** Kendi tepkisi olan yerler: oraya dokunmak "boş dokunuş" sayılmaz */
  tepkili?: string;
  /** Konuşma ya da geçiş sürerken el beklesin */
  mesgul?: () => boolean;
}

/** Duran çocuğa sıradaki yeri gösterir; boş yere dokunana ses verir ve eli hemen çıkarır. Dönen işlev eli kaldırır. */
export function ortakEl(kok: HTMLElement, a: ElAyari): () => void {
  const BEKLEME = a.bekleme ?? 3400;
  const el = h('div.ortak-el', { 'aria-hidden': 'true', hidden: true }, h('img', { src: elResmi, alt: '', draggable: false }));
  kok.append(el);
  let son = performance.now();
  let basili = 0;
  let bos = false;
  let ekran: Element | null = null;
  const gorunur = (e: Element) => {
    if ((e as HTMLButtonElement).disabled || e.closest('[hidden],[inert]')) return false;
    const r = e.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    return (r.width > 0 || e.hasAttribute('data-el-noktasi')) && x > 0 && y > 0 && x < innerWidth && y < innerHeight && getComputedStyle(e).visibility !== 'hidden';
  };
  const gizle = () => (el.hidden = true);
  const bul = () => {
    for (const s of a.sira() ?? []) {
      const e = typeof s === 'string' ? [...kok.querySelectorAll(s)].find(gorunur) : s && gorunur(s) ? s : null;
      if (e) return e;
    }
    return null;
  };
  const bak = () => {
    const simdi = kok.querySelector(':scope > :not(.zemin):not(.ortak-el)');
    if (simdi !== ekran || a.mesgul?.()) {
      ekran = simdi;
      if (!basili) son = performance.now();
      gizle();
    }
    if (basili || document.hidden || performance.now() - son < BEKLEME) return;
    const e = bul();
    if (!e) return void gizle();
    const r = e.getBoundingClientRect();
    el.dataset.hedef = e.getAttribute('data-resim') ?? e.getAttribute('aria-label') ?? e.getAttribute('class') ?? '';
    el.style.transform = `translate(${(r.left + r.width / 2).toFixed(1)}px, ${(r.top + r.height / 2).toFixed(1)}px)`;
    el.hidden = false;
  };
  const basildi = (e: Event) => {
    basili++;
    gizle();
    bos = !(e.target as Element).closest?.(`button,[role=button],[role=dialog],canvas,[class*="mino"],.kaydir${a.tepkili ? `,${a.tepkili}` : ''}`);
    if (bos) efekt.dokunma();
  };
  const birak = () => {
    basili = Math.max(0, basili - 1);
    if (!basili) son = performance.now() - (bos ? BEKLEME - 350 : 0);
  };
  const tus = () => {
    son = performance.now();
    gizle();
  };
  const saat = TEST_MODU ? 0 : window.setInterval(bak, 250);
  document.addEventListener('pointerdown', basildi, true);
  document.addEventListener('pointerup', birak, true);
  document.addEventListener('pointercancel', birak, true);
  document.addEventListener('keydown', tus, true);
  return () => {
    clearInterval(saat);
    el.remove();
    document.removeEventListener('pointerdown', basildi, true);
    document.removeEventListener('pointerup', birak, true);
    document.removeEventListener('pointercancel', birak, true);
    document.removeEventListener('keydown', tus, true);
  };
}
