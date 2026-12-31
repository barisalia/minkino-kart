// Dokunarak yerleşen parça sürüklenerek de yerleşir (23 Aralık 2026). Ortak el (ipucu-eli.ts) pulu ve taşı yuvasına
// taşır gibi gösteriyordu; eli taklit edip sürükleyen çocukta hiçbir şey olmuyordu. Dokunuş (click) aynen çalışır.
import { azHareket } from './canlanma';

/** Sürükleme sayılacak en küçük yol; altı dokunuştur. */
const ESIK = 10;
/** Hedefin çevresindeki bağışlama payı (px): küçük parmak tam yuvanın üstüne bırakmak zorunda değil. */
const PAY = 36;

/** `hedefler`: parçanın bırakılabileceği öğeler. `birak`: dokunuşla aynı iş; parça o an bırakıldığı yerdedir.
 *  `disari`: hedefin dışına bırakılınca (yoksa parça yerine döner); parçanın bırakıldığı orta nokta verilir. */
export function surukleBirak(b: HTMLButtonElement, hedefler: () => Element[], birak: () => void, disari?: (orta: { x: number; y: number }) => boolean) {
  let parmak: number | null = null, x0 = 0, y0 = 0, dx = 0, dy = 0, tasindi = false, kalk = 0;
  b.style.touchAction = 'none';
  // Hoplama canlandırması da translate kullanır; !important, parmağın altındaki parçayı ondan önde tutar.
  const yer = () => b.style.setProperty('translate', dx + 'px ' + dy + 'px', 'important');
  const bitir = () => { parmak = null; b.classList.remove('suruklenen'); b.style.removeProperty('translate'); b.style.removeProperty('z-index'); };
  const don = (x: number, y: number) => { if (!azHareket()) b.animate([{ translate: x + 'px ' + y + 'px' }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' }); };
  b.addEventListener('pointerdown', (e) => {
    if (parmak !== null || b.disabled || e.button !== 0) return;
    parmak = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; tasindi = false;
    b.setPointerCapture(e.pointerId);
  });
  b.addEventListener('pointermove', (e) => {
    if (e.pointerId !== parmak) return;
    dx = e.clientX - x0; dy = e.clientY - y0;
    if (!tasindi && Math.hypot(dx, dy) < ESIK) return;
    // Parmakla sürüklenen parça parmağın üstünde durur: yazısı ve gideceği yer görünsün.
    if (!tasindi) { tasindi = true; const r = b.getBoundingClientRect(); kalk = e.pointerType === 'mouse' ? 0 : r.height / 2 + 26 + r.top + r.height / 2 - y0; b.classList.add('suruklenen'); b.style.zIndex = '20'; }
    dy -= kalk;
    yer();
  });
  b.addEventListener('pointerup', (e) => {
    if (e.pointerId !== parmak) return;
    if (!tasindi) { bitir(); return; }
    const r = b.getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2;
    // Parçanın kendisi ya da parmak hedefin üstündeyse olur.
    const icinde = (x: number, y: number) => hedefler().some((h) => {
      const k = h.getBoundingClientRect();
      return x > k.left - PAY && x < k.right + PAY && y > k.top - PAY && y < k.bottom + PAY;
    });
    const ustunde = !b.disabled && (icinde(mx, my) || icinde(e.clientX, e.clientY));
    const x = dx, y = dy;
    // Oturursa uçuş parçanın bırakıldığı yerden başlar (yer, sürükleme kalkmadan ölçülür); oturmazsa yerine döner.
    if (ustunde) birak();
    bitir();
    if (!ustunde && !b.disabled && disari?.({ x: mx, y: my })) return;
    if (!b.disabled) don(x, y);
  });
  for (const olay of ['pointercancel', 'lostpointercapture'] as const) b.addEventListener(olay, (e) => {
    if (e.pointerId !== parmak) return;
    const x = dx, y = dy, geri = tasindi;
    bitir();
    if (geri) don(x, y);
  });
  // Sürüklemenin ardından gelen click ikinci kez yerleştirmesin.
  b.addEventListener('click', (e) => { if (tasindi && e.detail !== 0) { e.stopImmediatePropagation(); e.preventDefault(); } tasindi = false; }, true);
}
