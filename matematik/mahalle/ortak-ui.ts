// Minkino Matematik Mahallesi · Ortak Fizik, Oyunculuk ve Aset Yardımcıları (SIFIR kodla çizim!)
import { efektCal, patlatSesi, sesliSoyle } from './ses';
import { tr } from './durum';

export const bekle = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
export const px = (n: number) => `${Math.round(n)}px`;

let aktifOlcek = 1;
export function olcekGuncelle(s: number) {
  aktifOlcek = s || 1;
}
export function olcekAl(): number {
  return aktifOlcek;
}

export function resim(src: string, sinif = '', alt = ''): HTMLImageElement {
  const im = new Image();
  im.src = src;
  im.alt = alt;
  im.draggable = false;
  im.decoding = 'sync';
  if (sinif) im.className = sinif;
  return im;
}

export function koy<T extends HTMLElement>(el: T, x: number, y: number, w?: number, h?: number): T {
  el.style.left = px(x);
  el.style.top = px(y);
  if (w !== undefined) el.style.width = px(w);
  if (h !== undefined) el.style.height = px(h);
  return el;
}

/** Öğenin 1600x960 sahnedeki merkez koordinatı */
export function ortaNokta(el: HTMLElement, kok: HTMLElement): [number, number] {
  const r = el.getBoundingClientRect();
  const s = kok.getBoundingClientRect();
  return [(r.left + r.width / 2 - s.left) / aktifOlcek, (r.top + r.height / 2 - s.top) / aktifOlcek];
}

/** Çizgi film esnek sıkışma-uzama tepkisi (squash & stretch) */
export function esnekVur(el: HTMLElement, guc = 1) {
  const sx = 1 + 0.1 * guc;
  const sy = 1 - 0.1 * guc;
  el.animate(
    [
      { transform: 'scale(1, 1)' },
      { transform: `scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`, offset: 0.35 },
      { transform: `scale(${(1 - 0.04 * guc).toFixed(3)}, ${(1 + 0.06 * guc).toFixed(3)})`, offset: 0.72 },
      { transform: 'scale(1, 1)' },
    ],
    { duration: 290, easing: 'ease-out' },
  );
}

/** Beyaz + pembe dokunma hattı ile gerçek resimli buton */
export function dokunDugme(
  src: string,
  etiket: string,
  tikla?: () => void,
  sinif = '',
): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `dokunulur ${sinif}`.trim();
  b.setAttribute('aria-label', etiket);
  const vurgu = resim(src, 'vurgu');
  const asil = resim(src, 'asil');
  b.append(vurgu, asil);
  if (tikla) {
    b.addEventListener('click', () => {
      if (b.disabled) return;
      tikla();
    });
  }
  return b;
}

/** Düğmenin hem asıl hem vurgu resmini birlikte günceller (Dolmuş `look()` kalıbı) */
export function dugmeResmiDegistir(btn: HTMLButtonElement, src: string) {
  btn.querySelectorAll<HTMLImageElement>('img.asil, img.vurgu').forEach((im) => {
    im.src = src;
  });
}

/** Mevcut onaylı rakam çizimleri (0..9 ve çok basamaklılar) */
export function rakamKutusu(n: number, boy = 48): HTMLElement {
  const kap = document.createElement('div');
  kap.style.position = 'relative';
  kap.style.zIndex = '2';
  kap.style.display = 'inline-flex';
  kap.style.alignItems = 'center';
  kap.style.justifyContent = 'center';
  kap.style.gap = '2px';
  kap.style.pointerEvents = 'none';
  for (const ch of String(Math.max(0, Math.round(n)))) {
    const im = resim(`/assets/matematik/asansor2/rakam-${ch}.webp`);
    im.style.position = 'static';
    im.style.height = px(boy);
    im.style.width = 'auto';
    kap.append(im);
  }
  return kap;
}

/** Çizilmiş pastel sayı plakası (sayac-tabela.webp + opsiyonel ikon + rakam — SIFIR CSS kutusu!) */
export function sayacPlaka(n: number, genislik = 176, yukseklik = 92, ikonSrc?: string): HTMLElement {
  const kap = document.createElement('div');
  kap.className = 'katman';
  kap.style.width = px(genislik);
  kap.style.height = px(yukseklik);

  const zemin = resim('/assets/matematik/hat1/zengin/sayac-tabela.webp');
  koy(zemin, 0, 0, genislik, yukseklik);
  zemin.style.objectFit = 'fill';

  const ic = document.createElement('div');
  ic.style.position = 'absolute';
  ic.style.inset = '0';
  ic.style.display = 'flex';
  ic.style.alignItems = 'center';
  ic.style.justifyContent = 'center';
  ic.style.gap = '10px';

  if (ikonSrc) {
    const ik = resim(ikonSrc);
    ik.style.position = 'static';
    ik.style.height = px(Math.round(yukseklik * 0.56));
    ik.style.maxWidth = px(Math.round(genislik * 0.36));
    ik.style.width = 'auto';
    ik.style.objectFit = 'contain';
    ic.append(ik);
  }
  ic.append(rakamKutusu(n, Math.round(yukseklik * 0.54)));
  kap.append(zemin, ic);
  return kap;
}

/** Üst çubuktaki çizilmiş durak yıldızları (CSS beyaz kapsül YOK!) */
export function duraklariGoster(toplam: number, mevcut: number) {
  const cubuk = document.getElementById('durak-cubugu');
  if (!cubuk) return;
  if (toplam <= 0) {
    cubuk.hidden = true;
    cubuk.replaceChildren();
    return;
  }
  cubuk.hidden = false;
  cubuk.replaceChildren();
  for (let i = 0; i < toplam; i++) {
    const im = resim(
      i < mevcut ? '/assets/ortak/dugme/ilerleme-dolu.webp' : '/assets/ortak/dugme/ilerleme-bos.webp',
    );
    cubuk.append(im);
  }
}

/** Parabolik uçuş animasyonu (Dolmuş `fly()` kalıbı: mısır kovası, balon, polaroid foto!) */
export async function parabolUcur(
  kok: HTMLElement,
  src: string,
  bas: [number, number],
  son: [number, number],
  secenek: { w?: number; h?: number; yay?: number; sureMs?: number; don?: number } = {},
) {
  const w = secenek.w ?? 86;
  const h = secenek.h ?? 104;
  const yay = secenek.yay ?? 130;
  const sureMs = secenek.sureMs ?? 420;
  const don = secenek.don ?? 18;
  const im = resim(src);
  im.style.width = px(w);
  im.style.height = px(h);
  im.style.zIndex = '30';
  const at = ([x, y]: [number, number]) => `${Math.round(x - w / 2)}px ${Math.round(y - h / 2)}px`;
  const orta: [number, number] = [(bas[0] + son[0]) / 2, Math.min(bas[1], son[1]) - yay];
  kok.append(im);
  await im.animate(
    [
      { translate: at(bas), rotate: '0deg', scale: 0.9 },
      { translate: at(orta), rotate: `${don}deg`, scale: 1.08 },
      { translate: at(son), rotate: '0deg', scale: 1 },
    ],
    { duration: sureMs, easing: 'ease-in-out', fill: 'both' },
  ).finished;
  im.remove();
}

/** Balon patlama animasyonu (pat-0 / pat-1.webp + patlama sesi) */
export async function patlamaGoster(kok: HTMLElement, cx: number, cy: number, boy = 132) {
  patlatSesi();
  const im = resim('/assets/matematik/balon/pat-0.webp');
  im.style.zIndex = '29';
  koy(im, cx - boy / 2, cy - boy / 2, boy, boy);
  kok.append(im);
  await bekle(90);
  im.src = '/assets/matematik/balon/pat-1.webp';
  await bekle(125);
  im.remove();
}

/** Hava puf bulutu (balon arabası bacasından şişirme pufu!) */
export function pufGoster(kok: HTMLElement, cx: number, cy: number, boy = 120) {
  const im = resim('/assets/matematik/hat1/zengin/puf-duman.webp', 'puf-efekt');
  koy(im, cx - boy / 2, cy - boy / 2, boy, boy);
  kok.append(im);
  window.setTimeout(() => im.remove(), 600);
}

/** Yüzen müzik notası (Pamuk'un flütü + Dans hoparlörleri!) */
export function notaUcur(kok: HTMLElement, cx: number, cy: number, dx = 26) {
  const im = resim('/assets/ortak/dugme/isaret/nota.webp', 'nota-ucan');
  im.style.setProperty('--nx', px(dx));
  koy(im, cx - 22, cy - 22, 46, 46);
  kok.append(im);
  window.setTimeout(() => im.remove(), 1300);
}

/** Yüzen banyo köpüğü (5. kat Bulut küvette!) */
export function kopukUcur(kok: HTMLElement, cx: number, cy: number, dx = -30) {
  const im = resim('/assets/matematik/hat1/zengin/kopuk-baloncuk.webp', 'kopuk-ucan');
  im.style.setProperty('--kx', px(dx));
  koy(im, cx - 48, cy - 48, 96, 96);
  kok.append(im);
  window.setTimeout(() => im.remove(), 2250);
}

/** Kutlama konfetisi (yildiz.webp + renkli balonlar) */
export function kutlamaSac(kok: HTMLElement, renkler: string[] = []) {
  efektCal('yasasin', 1, 1);
  const kaynaklar = [
    '/assets/ortak/dugme/katman/uc-yildiz.webp',
    '/assets/matematik/ortak/balon-kirmizi.webp',
    '/assets/matematik/balon/balon-1.webp',
    '/assets/matematik/balon/balon-4.webp',
    ...renkler,
  ];
  for (let i = 0; i < 18; i++) {
    const im = resim(kaynaklar[i % kaynaklar.length], 'konfeti-parca');
    im.style.left = px(80 + Math.random() * 1440);
    im.style.top = px(-60 - Math.random() * 150);
    im.style.animationDelay = `${(Math.random() * 0.6).toFixed(2)}s`;
    kok.append(im);
    window.setTimeout(() => im.remove(), 2700);
  }
}

/** 2 yanlışta Ceren Öğretmen kenardan sakin ipucuyla gelir ve gerçek sesle destek verir */
export function cerenYardimGoster(kok: HTMLElement, trMetin: string, enMetin: string) {
  kok.querySelector('.ceren-yardim')?.remove();
  const c = resim('/assets/matematik/misir/ceren-isaret.webp', 'ceren-yardim');
  c.style.zIndex = '27';
  koy(c, 1230, 505, 340, 410);
  kok.append(c);
  c.animate(
    [
      { transform: 'translateX(260px)', opacity: 0 },
      { transform: 'translateX(0)', opacity: 1 },
    ],
    { duration: 340, easing: 'ease-out', fill: 'forwards' },
  );
  sesliSoyle('ceren_yardim', trMetin, enMetin);
  window.setTimeout(() => {
    c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'forwards' }).onfinish = () => c.remove();
  }, 4200);
}

/** Bitiş çubuğu: Tekrar oyna (`yeniden-dene.webp`) + İleri (`ileri.webp` — SIFIR yazı, Dolmuş kalıbı!) */
export function bitisCubugu(
  kok: HTMLElement,
  tekrar: () => void,
  sonraki: { etiketTr: string; etiketEn: string; git: () => void },
) {
  kok.querySelector('.oyun-son-cubuk')?.remove();
  const cubuk = document.createElement('div');
  cubuk.className = 'oyun-son-cubuk';
  const bTekrar = dokunDugme(
    '/assets/ortak/dugme/yeniden-dene.webp',
    tr('Baştan oyna', 'Play again'),
    () => {
      cubuk.remove();
      tekrar();
    },
  );
  const bIleri = dokunDugme(
    '/assets/ortak/dugme/ileri.webp',
    tr(sonraki.etiketTr, sonraki.etiketEn),
    () => {
      efektCal('zil', 1.15, 0.85);
      sonraki.git();
    },
    'vurgulu',
  );
  cubuk.append(bTekrar, bIleri);
  kok.append(cubuk);
}

/** Yardım eli yöneticisi (el.webp hareketi gösterir, cevabı söylemez) */
export function ipucuYoneticisi(kok: HTMLElement) {
  let zaman = 0;
  let el: HTMLImageElement | null = null;
  const gizle = () => {
    window.clearTimeout(zaman);
    el?.remove();
    el = null;
  };
  const kur = (x: number, y: number, dx = 0, dy = -26, gecikmeMs = 4200) => {
    gizle();
    zaman = window.setTimeout(() => {
      el = resim('/assets/ortak/dugme/el.webp', 'yardim-eli');
      el.style.setProperty('--el-dx', px(dx));
      el.style.setProperty('--el-dy', px(dy));
      koy(el, x - 36, y - 18, 112, 112);
      kok.append(el);
    }, gecikmeMs);
  };
  return { kur, gizle };
}

/**
 * Çocuk dostu sürükle-bırak yardımcısı (dokun-tıkla akışını ASLA bozmaz!):
 *  - Parmak/fare < 14px hareket ederse normal click çalışır.
 *  - >= 14px sürüklenince öğe parmağın altında hafifçe büyüyüp eğilerek uçar,
 *    hedefe bırakılınca onBirak(id) tetiklenir (sentetik click bastırılır).
 */
export interface SurukleHedef {
  el: HTMLElement;
  onBirak: () => void;
}

export function surukleBagla(
  kok: HTMLElement,
  kaynak: HTMLElement,
  hedefler: () => SurukleHedef[],
  ayar: { kilitli?: () => boolean; genislet?: number } = {},
) {
  kaynak.style.touchAction = 'none';
  let surukledi = false;

  kaynak.addEventListener(
    'click',
    (e) => {
      if (surukledi) {
        surukledi = false;
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true,
  );

  kaynak.addEventListener('pointerdown', (bas) => {
    if (bas.button > 0 || ayar.kilitli?.()) return;
    const basX = bas.clientX;
    const basY = bas.clientY;
    let hayalet: HTMLElement | null = null;
    let aktifHedef: SurukleHedef | null = null;
    const pay = ayar.genislet ?? 26;

    const temizle = () => {
      aktifHedef?.el.classList.remove('surukle-ustunde');
      aktifHedef = null;
      hayalet?.remove();
      hayalet = null;
      kaynak.style.opacity = '';
      window.removeEventListener('pointermove', tasi);
      window.removeEventListener('pointerup', birak);
      window.removeEventListener('pointercancel', iptal);
    };

    const tasi = (ev: PointerEvent) => {
      const dx = ev.clientX - basX;
      const dy = ev.clientY - basY;
      if (!hayalet && Math.hypot(dx, dy) < 14) return;

      const sr = kok.getBoundingClientRect();
      const olcek = olcekAl();
      if (!hayalet) {
        surukledi = true;
        const kr = kaynak.getBoundingClientRect();
        hayalet = kaynak.cloneNode(true) as HTMLElement;
        hayalet.classList.remove('vurgulu', 'sira', 'canli-nefes');
        hayalet.style.position = 'absolute';
        hayalet.style.pointerEvents = 'none';
        hayalet.style.zIndex = '60';
        hayalet.style.width = px(kr.width / olcek);
        hayalet.style.height = px(kr.height / olcek);
        hayalet.style.transform = 'scale(1.12) rotate(-4deg)';
        hayalet.style.filter = 'drop-shadow(0 10px 14px rgba(0,0,0,0.24))';
        kok.append(hayalet);
        kaynak.style.opacity = '0.32';
      }

      const hw = parseFloat(hayalet.style.width) || 96;
      const hh = parseFloat(hayalet.style.height) || 96;
      hayalet.style.left = px((ev.clientX - sr.left) / olcek - hw / 2);
      hayalet.style.top = px((ev.clientY - sr.top) / olcek - hh / 2);

      let bulunan: SurukleHedef | null = null;
      for (const h of hedefler()) {
        const r = h.el.getBoundingClientRect();
        if (
          r.width > 0 &&
          ev.clientX >= r.left - pay &&
          ev.clientX <= r.right + pay &&
          ev.clientY >= r.top - pay &&
          ev.clientY <= r.bottom + pay
        ) {
          bulunan = h;
          break;
        }
      }
      if (bulunan !== aktifHedef) {
        aktifHedef?.el.classList.remove('surukle-ustunde');
        aktifHedef = bulunan;
        aktifHedef?.el.classList.add('surukle-ustunde');
      }
    };

    const birak = () => {
      const hedef = aktifHedef;
      temizle();
      if (hedef) {
        hedef.onBirak();
      } else if (surukledi) {
        window.setTimeout(() => {
          surukledi = false;
        }, 60);
      }
    };

    const iptal = () => {
      temizle();
      surukledi = false;
    };

    window.addEventListener('pointermove', tasi);
    window.addEventListener('pointerup', birak);
    window.addEventListener('pointercancel', iptal);
  });
}
