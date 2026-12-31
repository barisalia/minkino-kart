/**
 * Kilitli içeriğe dokununca çıkan tanıtım ekranı (Barış, 31 Aralık 2026): üstte çocuğa "Bunu anne babanla açabilirsin.",
 * ortada ebeveyne kısa açıklama, altta sağa kaydırınca Premium sayfasına götüren düğme. Soru, işlem, bekletme yok.
 * Dokunmak yetmez, düğme yolun sonuna kaydırılır: karta tak tak basan küçük çocuk satış sayfasına düşmez.
 * Menüdeki "Premium" düğmesi bu ekrandan geçmez, doğrudan Premium sayfasını açar (ekran.ts → premiumDugmesi).
 */
import './kilit-ekrani.css';
import { cevir } from '../dil';
import { metin } from '../audio/metin';
import { efekt } from '../audio/ses';
import { erisimDinle, premiumMu } from '../engine/erisim';
import { h, sure } from '../ui/dom';
import { yuvarlakDugme } from '../ui/ortak';
import { CIZIM } from '../ui/ortak-dugme';
import okDugmesi from '../../assets/ortak/dugme/ileri.webp?url';
import { premiumResmi } from './kahraman';
import { dokunusKorumasi } from './koruma';

/** Düğme yolun bu kadarını geçince bırakılsa da gider (0–1) */
export const KAYDIRMA_ESIGI = 0.85;
/** Kaydırma oranı: düğmenin gittiği yol / gidebileceği yol, 0–1 arasında (saf; birim testi için) */
export const kaydirmaOrani = (gidilen: number, yol: number): number => (yol > 0 ? Math.min(1, Math.max(0, gidilen / yol)) : 0);

/** Sağa kaydırılan düğme; yolun sonuna varınca `bitti` bir kez çağrılır. Klavyede sağ ok ya da Enter da götürür. */
function kaydirici(yazi: string, bitti: () => void): HTMLElement {
  const topuz = h(
    'button.ke-topuz',
    { type: 'button', 'aria-label': yazi, 'data-canli': 'yok' },
    h('img', { src: okDugmesi, alt: '', draggable: 'false' }),
  );
  const el = h('div.ke-kaydir', {}, h('div.ke-yol'), h('div.ke-dolu'), h('span.ke-yazi', { 'aria-hidden': 'true' }, yazi), topuz);
  let tamam = false;
  let bas: { x: number; yol: number } | null = null;
  let oran = 0;
  const koy = (o: number) => {
    oran = o;
    el.style.setProperty('--oran', String(o));
  };
  const bitir = () => {
    if (tamam) return;
    tamam = true;
    bas = null;
    el.classList.remove('tutuluyor');
    el.classList.add('bitti');
    koy(1);
    bitti();
  };
  topuz.addEventListener('pointerdown', (e) => {
    if (tamam || bas) return;
    bas = { x: e.clientX, yol: el.clientWidth - topuz.offsetWidth };
    topuz.setPointerCapture(e.pointerId);
    el.classList.add('tutuluyor');
    efekt.dokunma();
  });
  topuz.addEventListener('pointermove', (e) => {
    if (!bas) return;
    koy(kaydirmaOrani(e.clientX - bas.x, bas.yol));
    if (oran >= 1) bitir();
  });
  const birak = (e: Event) => {
    if (!bas) return;
    bas = null;
    el.classList.remove('tutuluyor');
    if (e.type === 'pointerup' && oran >= KAYDIRMA_ESIGI) bitir();
    else koy(0);
  };
  topuz.addEventListener('pointerup', birak);
  topuz.addEventListener('pointercancel', birak);
  topuz.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'Enter') bitir();
  });
  return el;
}

/** Ekranı açar. Kaydırılınca `git(kapat)` çağrılır (Premium sayfası üstüne açılsın, sonra bu ekran kalksın); vazgeçilirse false. */
export function kilitEkrani(kok: HTMLElement): Promise<{ git: boolean; kapat: () => void }> {
  return new Promise((coz) => {
    let kapandi = false;
    const kisi = (ad: string) =>
      h(`div.ke-kisi.ke-${ad}`, {}, h('img.ke-once', { src: premiumResmi(`${ad}-0`), alt: '', draggable: 'false' }), h('img.ke-sevinc', { src: premiumResmi(`${ad}-1`), alt: '', draggable: 'false' }));
    const kapat = () => {
      if (kapandi) return;
      kapandi = true;
      document.removeEventListener('keydown', klavye);
      erisimBirak();
      el.classList.add('cikiyor');
      window.setTimeout(() => el.remove(), sure(250));
    };
    const vazgec = () => {
      kapat();
      coz({ git: false, kapat });
    };
    const klavye = (e: KeyboardEvent) => {
      if (e.key === 'Escape') vazgec();
    };
    const el = h(
      'div.ke-perde.yeni',
      { role: 'dialog', 'aria-modal': 'true', 'aria-label': metin('kilit_cocuk') },
      yuvarlakDugme(CIZIM.kapat, 'Kapat', vazgec, 'ke-kapat'),
      h(
        'div.ke-ic',
        {},
        h('h1.ke-baslik', {}, metin('kilit_cocuk')),
        h('div.ke-sahne', { 'aria-hidden': 'true' }, kisi('kino'), kisi('mila'), h('img.ke-kilit', { src: premiumResmi('kilit'), alt: '', draggable: 'false' })),
        h(
          'div.ke-metin',
          {},
          h('b.ke-kime', {}, cevir('Anne babalar için', 'For parents')),
          h('h2', {}, cevir('Daha fazlası Minkino Premium’da', 'There’s more in Minkino Premium')),
          h('p', {}, cevir('Bütün dersler, oyunlar, hikâyeler ve çizgi filmler açılır. Reklam yok.', 'Unlock every lesson, game and story book. No ads.')),
        ),
        kaydirici(cevir('Premium’a gitmek için kaydırın', 'Slide to see Premium'), () => {
          efekt.secim();
          el.classList.add('gidiyor');
          document.removeEventListener('keydown', klavye);
          window.setTimeout(() => !kapandi && coz({ git: true, kapat }), sure(420));
        }),
      ),
    );
    dokunusKorumasi(el);
    document.addEventListener('keydown', klavye);
    // ekran açıkken abonelik mağazadan gelirse (hediye kodu) kilit kalmaz
    const erisimBirak = erisimDinle(() => {
      if (premiumMu() && !el.classList.contains('gidiyor')) vazgec();
    });
    kok.append(el);
  });
}
