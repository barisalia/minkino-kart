// Bölüm 1 · Sayı dersi — görsel parıltılar, tebeşir tozu, yaprak ve saygılı (6 sn) el ipucu.
import { DUGME, resimEl } from './varliklar';

export function yildizSac(kap: HTMLElement, x: number, y: number, adet = 8) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = kap.getBoundingClientRect();
  for (let i = 0; i < adet; i++) {
    const s = document.createElement('span');
    s.className = 'bs-parilti';
    const aci = (Math.PI * 2 * i) / adet + (Math.random() - 0.5) * 0.45;
    const uzak = 34 + Math.random() * 44;
    s.style.left = (x - r.left) + 'px';
    s.style.top = (y - r.top) + 'px';
    s.style.setProperty('--dx', `${Math.round(Math.cos(aci) * uzak)}px`);
    s.style.setProperty('--dy', `${Math.round(Math.sin(aci) * uzak - 14)}px`);
    s.append(resimEl(DUGME.yildiz));
    kap.append(s);
    window.setTimeout(() => s.remove(), 750);
  }
}

export function ogeParlat(kap: HTMLElement, oge: Element, adet = 7) {
  const r = oge.getBoundingClientRect();
  if (r.width > 0) yildizSac(kap, r.left + r.width / 2, r.top + r.height / 2, adet);
}

export function salla(oge: Element | null) {
  if (!oge || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  oge.animate(
    [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px) rotate(-3deg)' }, { transform: 'translateX(8px) rotate(3deg)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }],
    { duration: 360, easing: 'ease-in-out' },
  );
}

export interface IpucuYoneticisi {
  sıfırla(): void;
  gizle(): void;
  kapat(): void;
}

/** Çocuk uzun süre (11 sn) hiç dokunmazsa sıradaki etkileşimi nazikçe gösterir; düşünme ve hata yapma alanını bozmaz. */
export function ipucuKur(
  kap: HTMLElement,
  hedefBul: () => HTMLElement | null,
  konusuyorMu: () => boolean,
  sureMs = 11000,
): IpucuYoneticisi {
  let zaman: number | undefined;
  let el: HTMLImageElement | null = null;
  let kapali = false;

  function gizle() {
    clearTimeout(zaman);
    el?.remove();
    el = null;
  }

  function goster() {
    if (kapali) return;
    if (konusuyorMu()) {
      zaman = window.setTimeout(goster, 1000);
      return;
    }
    const hedef = hedefBul();
    if (!hedef || !hedef.isConnected) {
      zaman = window.setTimeout(goster, 1500);
      return;
    }
    const kr = kap.getBoundingClientRect();
    const hr = hedef.getBoundingClientRect();
    if (hr.width < 4 || hr.height < 4) {
      zaman = window.setTimeout(goster, 1200);
      return;
    }
    gizle();
    el = resimEl(DUGME.el, 'bs-el');
    el.style.left = (hr.left - kr.left + hr.width * 0.54) + 'px';
    el.style.top = (hr.top - kr.top + hr.height * 0.56) + 'px';
    kap.append(el);
    zaman = window.setTimeout(() => { gizle(); zaman = window.setTimeout(goster, 3200); }, 2600);
  }

  function sifirla() {
    gizle();
    if (!kapali) zaman = window.setTimeout(goster, sureMs);
  }

  const dur = () => sifirla();
  kap.addEventListener('pointerdown', dur, { capture: true });

  return {
    sıfırla: sifirla,
    gizle,
    kapat() {
      kapali = true;
      gizle();
      kap.removeEventListener('pointerdown', dur, { capture: true });
    },
  };
}
