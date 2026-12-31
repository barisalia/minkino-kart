/**
 * Bırakılan parça yerine ışınlanmasın (14 Aralık): iş parçayı eski yerine (ya da başka bir yere) koyunca parça göründüğü
 * yerden oraya kayar. İş kendi uçuşunu başlattıysa ya da parçayı kaldırdıysa karışmaz.
 */
export function birakarak<T>(el: HTMLElement, is: () => T, ms = 240): T {
  const once = el.getBoundingClientRect(), eski = new Set(el.getAnimations({ subtree: true }));
  const sonuc = is();
  if (!el.isConnected || !once.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return sonuc;
  if (el.getAnimations({ subtree: true }).some((a) => !eski.has(a) && !(a instanceof CSSAnimation) && !(a instanceof CSSTransition))) return sonuc;
  const simdi = el.getBoundingClientRect();
  if (!simdi.width) return sonuc;
  const dx = once.left + once.width / 2 - simdi.left - simdi.width / 2, dy = once.top + once.height / 2 - simdi.top - simdi.height / 2;
  if (Math.hypot(dx, dy) > 4) el.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0px 0px' }], { duration: ms, easing: 'cubic-bezier(.35,.3,.3,1)', composite: 'add' });
  return sonuc;
}

/** Dokunma ile yerleştirmeyi korur. Sürükleme ancak hedefe bırakılınca bir hamle sayılır. */
export function tasimaKur(
  parca: HTMLButtonElement,
  hedef: (olay: PointerEvent) => DOMRect | undefined,
  birak: (konum: DOMRect) => void,
  ayar: {
    etkin: () => boolean;
    gorsel?: () => Element;
    yatay?: boolean;
    kayma?: (dx: number) => void;
    disarida?: () => void;
  },
) {
  let parmak: number | undefined;
  let basX = 0, basY = 0, tasiniyor = false, dokunmayiYut = false;
  function temizle() {
    const id = parmak;
    parmak = undefined;
    tasiniyor = false;
    parca.style.translate = '';
    parca.style.zIndex = '';
    if (id !== undefined && parca.hasPointerCapture(id)) parca.releasePointerCapture(id);
  }
  function iptal() {
    if (parmak === undefined) return;
    dokunmayiYut = true;
    birakarak(parca, temizle);
  }
  parca.addEventListener('click', olay => {
    if (olay.detail && dokunmayiYut) {
      olay.preventDefault();
      olay.stopImmediatePropagation();
      dokunmayiYut = false;
    }
  }, true);
  parca.addEventListener('pointerdown', olay => {
    if (parmak !== undefined || !olay.isPrimary || olay.button !== 0 || !ayar.etkin() || parca.disabled) return;
    dokunmayiYut = false;
    parmak = olay.pointerId;
    basX = olay.clientX;
    basY = olay.clientY;
    ayar.kayma?.(0);
    parca.setPointerCapture(parmak);
  });
  parca.addEventListener('pointermove', olay => {
    if (olay.pointerId !== parmak) return;
    if (!ayar.etkin()) { iptal(); return; }
    const dx = olay.clientX - basX, dy = olay.clientY - basY;
    if (Math.hypot(dx, dy) > 7) tasiniyor = true;
    if (!tasiniyor) return;
    ayar.kayma?.(dx);
    parca.style.translate = dx + 'px ' + (ayar.yatay ? 0 : dy) + 'px';
    parca.style.zIndex = '8';
  });
  parca.addEventListener('pointerup', olay => {
    if (olay.pointerId !== parmak) return;
    if (!ayar.etkin()) { iptal(); return; }
    if (!tasiniyor) { temizle(); return; }
    const konum = (ayar.gorsel?.() ?? parca.querySelector('img') ?? parca).getBoundingClientRect();
    dokunmayiYut = true;
    birakarak(parca, () => {
      temizle();
      const r = hedef(olay), bosluk = 10;
      if (r && olay.clientX >= r.left - bosluk && olay.clientX <= r.right + bosluk &&
          olay.clientY >= r.top - bosluk && olay.clientY <= r.bottom + bosluk) birak(konum);
      else ayar.disarida?.();
    });
  });
  for (const ad of ['lostpointercapture', 'pointercancel'] as const) {
    parca.addEventListener(ad, olay => { if (olay.pointerId === parmak) iptal(); });
  }
  return iptal;
}
