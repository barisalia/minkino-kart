/** Dokunma ve klavye de seçim yapar. Sürüklenen nesne ancak hedefin üzerine bırakıldığında alınır. */
export function hedefeSurukle(el: HTMLButtonElement, hedef: HTMLElement, sahne: HTMLElement, sec: (tasima: { x: number; y: number; clientX: number; clientY: number }) => void, tasinan?: () => HTMLElement, signal?: AbortSignal) {
  let iz: { id: number; x: number; y: number; kopya?: HTMLElement } | undefined;
  let tikYut = false;
  const dinleyici = { signal };

  function temizle() {
    const eski = iz;
    iz = undefined;
    eski?.kopya?.remove();
    el.classList.remove('elde');
    hedef.classList.remove('hedef');
    if (eski && el.hasPointerCapture(eski.id)) el.releasePointerCapture(eski.id);
  }
  el.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || el.disabled || el.getAttribute('aria-disabled') === 'true' || iz) return;
    tikYut = false;
    iz = { id:e.pointerId, x:e.clientX, y:e.clientY };
    el.setPointerCapture(e.pointerId);
  }, dinleyici);
  el.addEventListener('pointermove', e => {
    if (!iz || iz.id !== e.pointerId) return;
    const dx = e.clientX - iz.x, dy = e.clientY - iz.y;
    if (!iz.kopya && Math.hypot(dx,dy) < 10) return;
    if (!iz.kopya) {
      const alan = sahne.getBoundingClientRect(), bas = el.getBoundingClientRect();
      const kopya = document.createElement('div');
      kopya.className = 'ing-vapur-tasinan';
      kopya.setAttribute('aria-hidden','true');
      kopya.style.cssText = 'left:' + (bas.x-alan.x) + 'px;top:' + (bas.y-alan.y) + 'px;width:' + bas.width + 'px;height:' + bas.height + 'px';
      kopya.append(tasinan ? tasinan() : el.querySelector('img')!.cloneNode());
      sahne.append(kopya);
      iz.kopya = kopya;
      tikYut = true;
      el.classList.add('elde');
      hedef.classList.add('hedef');
    }
    iz.kopya.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  }, dinleyici);
  el.addEventListener('pointerup', e => {
    if (!iz || iz.id !== e.pointerId) return;
    const suruklendi = !!iz.kopya;
    const yer = hedef.getBoundingClientRect();
    const hedefte = e.clientX >= yer.left-10 && e.clientX <= yer.right+10 &&
      e.clientY >= yer.top-12 && e.clientY <= yer.bottom+12;
    const tasima = { x:e.clientX - iz.x, y:e.clientY - iz.y, clientX:e.clientX, clientY:e.clientY };
    temizle();
    if (suruklendi && hedefte && !el.disabled) sec(tasima);
  }, dinleyici);
  const iptal = (e: PointerEvent) => { if (iz?.id === e.pointerId) temizle(); };
  el.addEventListener('pointercancel', iptal, dinleyici);
  el.addEventListener('lostpointercapture', iptal, dinleyici);
  el.addEventListener('click', e => {
    if (tikYut && e.detail !== 0) {
      e.stopImmediatePropagation();
      tikYut = false;
    }
  }, { ...dinleyici, capture: true });
  return temizle;
}
