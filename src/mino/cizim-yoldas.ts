/**
 * Çizim yoldaşı: Çiz Canlansın'da sahnede eşlik eden Mino.
 * Konuşmaz (anlatıcı konuşur, ağzı oynamaz). Çizerken fırçaya bakar, bitince sevinir, canlanan resme şaşırır
 * ve dans eder; sihir beklenirken elinde sihirli değnekle büyü yapar.
 * Bu modül tembel yüklenir (cizim-yoldas-yuva.ts): Mino'nun çizimi oyunların ilk paketine girmez.
 * Yalnız Mino'nun mevcut tepkileri ve bakışı kullanılır.
 */
import '../styles/mino.css';
import './cizim-yoldas.css';
import asaUrl from '../../assets/ortak/mino-yeni/asa.webp?url';
import { efekt } from '../audio/ses';
import { h, TEST_MODU } from '../ui/dom';
import { azHareket } from '../ui/hareket';
import { Mino, type Tepki } from './mino';

export interface CizimYoldas {
  el: HTMLElement;
  mino: Mino;
  /** Ekrandaki bir noktaya (fırça ucu) bakar. */
  izle(x: number): void;
  /** Sevinç: sırayla farklı tepkiler. `buyuk`: dans. */
  sevin(buyuk?: boolean): void;
  /** Şaşırır (canlanma anı). */
  sasir(): void;
  dans(): void;
  /** Küçük onay: başını sallar. */
  onayla(): void;
  /** Nazik teselli (sihir olmadı): başını sallar, mırlar. */
  nazik(): void;
  /**
   * Eksik parçayı nazikçe gösterir (düşük puan): ekrandaki x'e doğru bütün gövdesiyle bir adım seker (çömelir, esner,
   * inişte basılır), gözleri o yana döner, çocuk parmağın yolu izlerken orada bekler,
   * sonra yerine seker. Kol / parça döndürme yok. ms: orada bekleme süresi.
   */
  goster(x: number, ms?: number): void;
  /** Sihirli değnekle büyü döngüsü (açık / kapalı). */
  buyu(acik: boolean): void;
  /** Değneğin yıldız ucunun ekrandaki yeri (değnek yoksa null). */
  asaUcu(): { x: number; y: number } | null;
  /** Dokununca küçük tepki versin mi (çizim alanının üstündeyken kapalı). */
  dokunulur(acik: boolean): void;
  kapat(): void;
}

export function cizimYoldasi(): CizimYoldas {
  const mino = new Mino();
  mino.agizSus = true;
  const el = h('div.cy-yoldas', { 'aria-hidden': 'true' }, mino.el);
  const az = azHareket();
  const SEVINC: Tepki[] = az ? ['evet', 'mir'] : ['sevinc', 'zipla', 'kolac', 'sevinc', 'evet'];
  let sonSevinc = -1;
  let bakZaman = 0;
  let bosZaman = 0;
  let buyuZaman = 0;
  let gosterZaman = 0;
  let sonDokunma = 0;
  let sonIzle = 0;
  let kapandi = false;
  let buyuAcik = false;

  // Sihirli değnek (assets/ortak/mino-yeni/asa.webp): 12 pozlu Mino sprite'ının üstünde patiden sallanır
  const asaUc = h('span.cy-asa-uc', { 'aria-hidden': 'true' });
  const asaKap = h(
    'div.cy-asa-kap',
    { 'aria-hidden': 'true' },
    h('img.cy-asa-resim', { src: asaUrl, alt: '', draggable: 'false' }),
    asaUc,
  );
  mino.el.append(asaKap);

  function bakGeriDon(ms: number) {
    clearTimeout(bakZaman);
    bakZaman = window.setTimeout(() => mino.bak(0), ms);
  }

  function bosta() {
    clearTimeout(bosZaman);
    if (TEST_MODU || az || kapandi) return;
    bosZaman = window.setTimeout(() => {
      if (kapandi) return;
      if (!mino.mesgul && !buyuAcik && performance.now() - sonIzle > 1500) {
        const r = Math.random();
        if (r < 0.45) {
          mino.bak(Math.random() < 0.5 ? -0.6 : 0.6);
          bakGeriDon(900 + Math.random() * 800);
        } else if (r < 0.7) mino.tepki('mir', 1.8);
        else if (r < 0.8) mino.tepki('evet', 0.9);
      }
      bosta();
    }, 3000 + Math.random() * 3000);
  }

  mino.el.addEventListener('pointerdown', (e) => {
    const simdi = performance.now();
    if (simdi - sonDokunma < 700) return;
    sonDokunma = simdi;
    const b = mino.bolge(e.clientX, e.clientY);
    const t: Record<typeof b, Tepki> = { kafa: 'mir', burun: 'hapsu', gobek: 'gidik', kuyruk: 'zipla', ayak: 'evet' };
    mino.tepki(az && t[b] === 'zipla' ? 'evet' : t[b]);
    efekt.secim();
    bosta();
  });

  // Büyü: değnek havada döner, Mino kolunu sallar; arada küçük bir hop
  function buyuDongu() {
    clearTimeout(buyuZaman);
    if (!buyuAcik || kapandi) return;
    if (!mino.mesgul) {
      const r = Math.random();
      mino.tepki(az ? 'evet' : r < 0.7 ? 'selam' : r < 0.85 ? 'evet' : 'sevinc', az ? 1.4 : 1.3);
    }
    buyuZaman = window.setTimeout(buyuDongu, TEST_MODU ? 200 : 1350);
  }

  bosta();

  return {
    el,
    mino,
    izle(x) {
      const simdi = performance.now();
      if (simdi - sonIzle < 110) return;
      sonIzle = simdi;
      const r = mino.el.getBoundingClientRect();
      mino.bak((x - (r.left + r.width / 2)) / Math.max(140, innerWidth * 0.35));
      bakGeriDon(1400);
    },
    sevin(buyuk = false) {
      if (buyuk && !az) {
        mino.tepki('dans', 2.4);
        return;
      }
      let i = Math.floor(Math.random() * SEVINC.length);
      if (i === sonSevinc) i = (i + 1) % SEVINC.length;
      sonSevinc = i;
      mino.tepki(SEVINC[i]);
      bosta();
    },
    sasir() {
      mino.bak(0);
      mino.tepki(az ? 'evet' : 'sasir', 1.1);
    },
    dans() {
      mino.tepki(az ? 'evet' : 'dans', 2.6);
      bosta();
    },
    onayla() {
      if (!mino.mesgul) mino.tepki('evet', 0.8);
    },
    nazik() {
      buyuAcik = false;
      el.classList.remove('buyu');
      mino.bak(0);
      mino.tepki('evet', 1.1);
      window.setTimeout(() => !kapandi && mino.tepki('mir', 1.8), TEST_MODU ? 50 : 1300);
      bosta();
    },
    goster(x, ms = 2600) {
      buyuAcik = false;
      el.classList.remove('buyu');
      clearTimeout(buyuZaman);
      clearTimeout(gosterZaman);
      clearTimeout(bosZaman);
      clearTimeout(bakZaman);
      const r = el.getBoundingClientRect();
      const yon = x >= r.left + r.width / 2 ? 1 : -1;
      mino.bak(yon * 0.9);
      const dx = yon * Math.min(Math.abs(x - (r.left + r.width / 2)) * 0.3, r.width * 0.22);
      const git = `translate(${dx.toFixed(1)}px, 0px)`;
      if (!az)
        el.animate(
          [
            { transform: 'translate(0px, 0px) scale(1, 1)' },
            { transform: 'translate(0px, 0px) scale(1.06, 0.93)', offset: 0.18 },
            { transform: `translate(${(dx * 0.55).toFixed(1)}px, -9%) scale(0.95, 1.06)`, offset: 0.48 },
            { transform: `${git} scale(1.06, 0.94)`, offset: 0.8 },
            { transform: `${git} scale(1, 1)` },
          ],
          { duration: 560, easing: 'ease-in-out', fill: 'forwards' },
        );
      gosterZaman = window.setTimeout(() => {
        if (kapandi) return;
        mino.bak(0);
        if (!az) {
          el.getAnimations().forEach((a) => {
            if (!('animationName' in a)) a.cancel();
          });
          el.animate(
            [
              { transform: `${git} scale(1, 1)` },
              { transform: `${git} scale(1.05, 0.95)`, offset: 0.18 },
              { transform: `translate(${(dx * 0.45).toFixed(1)}px, -7%) scale(0.96, 1.05)`, offset: 0.5 },
              { transform: 'translate(0px, 0px) scale(1.05, 0.95)', offset: 0.82 },
              { transform: 'translate(0px, 0px) scale(1, 1)' },
            ],
            { duration: 520, easing: 'ease-in-out' },
          );
        }
        bosta();
      }, TEST_MODU ? 100 : ms);
    },
    buyu(acik) {
      buyuAcik = acik;
      el.classList.toggle('buyu', acik);
      if (acik) {
        mino.bak(0.45);
        buyuDongu();
      } else {
        clearTimeout(buyuZaman);
        mino.bak(0);
      }
    },
    asaUcu() {
      if (!buyuAcik) return null;
      const r = asaUc.getBoundingClientRect();
      if (!r.width && !r.height) return null;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    },
    dokunulur(acik) {
      el.classList.toggle('dokunulur', acik);
    },
    kapat() {
      kapandi = true;
      clearTimeout(bakZaman);
      clearTimeout(bosZaman);
      clearTimeout(buyuZaman);
      clearTimeout(gosterZaman);
      mino.kapat();
    },
  };
}
