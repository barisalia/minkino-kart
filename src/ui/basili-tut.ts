/**
 * Basılı tutma düğmesi: küçük çocuk freni, sorusuz. İki saniye basılı tutunca çalışır; tutarken düğmenin pembe yüzü
 * soldan sağa dolar, erken bırakılınca geri boşalır. Yalnız iki yerde: Uyku odasından çıkış ve resim paylaşma.
 */
import './basili-tut.css';
import { metinCevir } from '../dil';
import { h } from './dom';

/** Düğmenin basılı tutulacağı süre (ms); test modunda da kısalmaz */
export const BASILI_TUT_MS = 2000;

export interface BasiliTutSecenekleri {
  /** Ekran okuyucu ve deneme için adı ("Paylaş, basılı tut") */
  etiket: string;
  /** Soldaki çizilmiş simge (CIZIM / <img>) */
  simge?: string;
  sinif?: string;
  /**
   * true: dolunca değil, dolduktan sonra parmak kalkınca çalışır. Sistemin paylaşma penceresi yalnız parmak kalktığı an
   * açılabilir (dokunuş izni); düğme dolunca "Şimdi bırak" yazar.
   */
  birakinca?: boolean;
}

export function basiliTutDugmesi(o: BasiliTutSecenekleri, fn: () => void): HTMLButtonElement {
  const yazi = h('span.bt-yazi', {}, 'Basılı tut');
  const dolgu = h('span.bt-dolgu', { 'aria-hidden': 'true' });
  const simge = h('span.bt-simge', { 'aria-hidden': 'true' });
  if (o.simge) simge.innerHTML = o.simge;
  const b = h(
    `button.od-genis.bt-dugme${o.sinif ? '.' + o.sinif.split(' ').join('.') : ''}`,
    { type: 'button', 'aria-label': o.etiket },
    dolgu,
    o.simge ? simge : null,
    yazi,
  );
  b.style.setProperty('--bt-sure', `${BASILI_TUT_MS}ms`);
  let saat = 0;
  let doldu = false;
  const sifirla = () => {
    clearTimeout(saat);
    saat = 0;
    doldu = false;
    b.classList.remove('tutuluyor', 'doldu');
    yazi.textContent = metinCevir('Basılı tut');
  };
  const basla = () => {
    if (saat || b.disabled) return;
    // dolgu gövdenin tam üstüne otursun: kenar payı ekrana göre değişir (alçak telefonda ince)
    const k = getComputedStyle(b);
    dolgu.style.inset = [k.borderTopWidth, k.borderRightWidth, k.borderBottomWidth, k.borderLeftWidth].map((x) => `-${x}`).join(' ');
    b.classList.add('tutuluyor');
    saat = window.setTimeout(() => {
      doldu = true;
      b.classList.add('doldu');
      if (o.birakinca) {
        yazi.textContent = metinCevir('Şimdi bırak');
        return;
      }
      sifirla();
      fn();
    }, BASILI_TUT_MS);
  };
  const birak = () => {
    const tamam = doldu;
    sifirla();
    if (tamam) fn();
  };
  b.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    // parmak düğmenin üstünde biraz kayabilir: bırakma yine bu düğmeye gelsin
    b.setPointerCapture?.(e.pointerId);
    basla();
  });
  b.addEventListener('pointerup', birak);
  b.addEventListener('pointercancel', sifirla);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('blur', sifirla);
  b.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!e.repeat) basla();
  });
  b.addEventListener('keyup', (e) => {
    if (e.key === 'Enter' || e.key === ' ') birak();
  });
  return b;
}
