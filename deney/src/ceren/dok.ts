import type { Nokta } from './kurallar';
import { AZ_HAREKET, akarak, fonNoktasi, type Sahne } from './sahne';

/** Dökme süresi parmak hareketlerinin sayısından bağımsız. Sabit tutma ve
 * yeniden kavrama aynı miktarı korur. Tek kaptan aynı anda bir akış çıkar. */
export function dokerekDoldur(s: Sahne, kap: HTMLElement, a: {
  tut: () => void;
  gez: (p: Nokta) => boolean;
  akit: (sure: number) => void;
  birak: (sure: number, iptal: boolean) => boolean;
  /** Yalnız dokunan çocuk: kap bu noktaya gider, bu toplam süreye dek kendisi döker. */
  dokununca?: () => { p: Nokta; sure: number };
}) {
  return new Promise<void>(coz => {
    const dinle = new AbortController();
    const { signal } = dinle;
    let id: number | undefined, toplam = 0, son = 0, kare = 0, akiyor = false;
    let ilk = false, bas: PointerEvent | undefined, oynadi = false, kendi = false;
    const akit = (dx: number, dy: number) => { if (!AZ_HAREKET && !document.documentElement.dataset.hizli && Math.hypot(dx, dy) > 4) kap.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0px 0px' }], { duration: 150, easing: 'cubic-bezier(.25,.75,.3,1)', composite: 'add' }); };
    const adim = () => {
      if (!akiyor || !s.canli()) return;
      const an = performance.now();
      if (!document.hidden) toplam += Math.min(an - son, 150);
      son = an;
      a.akit(toplam);
    };
    const ak = () => {
      if (!akiyor || !s.canli()) return;
      adim();
      if (kendi && toplam >= a.dokununca!().sure) { birak(false); return; }
      kare = requestAnimationFrame(ak);
    };
    const birak = (iptal: boolean) => {
      if (id === undefined) return;
      adim(); cancelAnimationFrame(kare);
      akiyor = false; id = undefined; kendi = false;
      kap.classList.remove('cm-tutuluyor');
      if (s.canli() && akarak(kap, () => a.birak(toplam, iptal), 260)) { dinle.abort(); coz(); }
    };
    kap.addEventListener('pointerdown', e => {
      if (!e.isPrimary || id !== undefined || !s.canli()) return;
      id = e.pointerId; ilk = true; bas = e; oynadi = false;
      kap.setPointerCapture(e.pointerId);
      kap.classList.add('cm-tutuluyor');
      a.tut();
    }, { signal });
    kap.addEventListener('pointermove', e => {
      if (id !== e.pointerId || kendi) return;
      if (Math.hypot(e.clientX - bas!.clientX, e.clientY - bas!.clientY) > 12) oynadi = true;
      // Tutulurken, bardağın üstüne kilitlenirken ve ayrılırken kap ışınlanmaz, kayar.
      const once = kap.getBoundingClientRect(), simdi = a.gez(fonNoktasi(s.kok, e));
      if (simdi !== akiyor || ilk) { const r = kap.getBoundingClientRect(); akit(once.left + once.width / 2 - r.left - r.width / 2, once.top + once.height / 2 - r.top - r.height / 2); }
      ilk = false;
      if (simdi === akiyor) return;
      if (simdi) {
        akiyor = true; son = performance.now();
        ak();
      } else {
        adim(); akiyor = false; cancelAnimationFrame(kare);
      }
    }, { signal });
    kap.addEventListener('pointerup', e => {
      if (id !== e.pointerId || kendi) return;
      if (oynadi || !a.dokununca) { birak(false); return; }
      const once = kap.getBoundingClientRect();
      kendi = akiyor = a.gez(a.dokununca().p);
      if (!kendi) { birak(false); return; }
      const r = kap.getBoundingClientRect();
      akit(once.left + once.width / 2 - r.left - r.width / 2, once.top + once.height / 2 - r.top - r.height / 2);
      son = performance.now(); ak();
    }, { signal });
    for (const olay of ['pointercancel','lostpointercapture'] as const) {
      kap.addEventListener(olay, e => { if (id === e.pointerId && !kendi) birak(true); }, { signal });
    }
  });
}
