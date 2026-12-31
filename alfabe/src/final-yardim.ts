import { IKON } from './ikon';

// Aynı kayıtları kullanan beş finalde tarayıcı decode() isteğini geçici olarak iptal edebilir.
// Bozuk kaynağı bir kez yeniden iste. Hâlâ yoksa bölüm kaydını koruyup yeniden dene.
export function finalHazirla(alan: HTMLElement, depo: Map<string, HTMLImageElement>, hazir: Promise<unknown>,
  basla: () => void, yonerge: () => string | undefined, cal: (ad: string) => void, durak?: (ms: number) => void) {
  let kapali = false, bekle = 0;
  const dinle = document.createElement('button');
  dinle.type = 'button';
  dinle.className = 'at-ses final-dinle';
  dinle.setAttribute('aria-label','Dinle');
  dinle.innerHTML = IKON.hoparlor;
  dinle.style.verticalAlign = 'middle';
  dinle.onclick = () => {
    const ad = yonerge();
    if (!ad || kapali || performance.now() < bekle) return;
    bekle = performance.now() + 600;
    cal(ad);
  };

  // Arka planda RAF kesilse de dönüşte önceki pozdan devam et.
  let gizlendi = document.hidden ? performance.now() : undefined;
  function gorunurluk() {
    if (document.hidden) gizlendi ??= performance.now();
    else if (gizlendi !== undefined) {
      durak?.(performance.now() - gizlendi);
      gizlendi = undefined;
    }
  }
  if (durak) document.addEventListener('visibilitychange', gorunurluk);
  let hata: HTMLButtonElement | undefined;
  async function coz(im: HTMLImageElement) {
    try { await im.decode(); }
    catch {
      if (kapali || im.naturalWidth) return;
      im.src = im.src;
      await im.decode();
    }
  }
  function yukle() {
    Promise.all([hazir, ...Array.from(depo.values(), coz)]).then(() => {
      if (kapali) return;
      alan.closest('#atolye')?.querySelector('.at-ust .at-ilerleme')?.append(dinle);
      basla();
    }, () => {
      if (kapali) return;
      const tekrar = hata = document.createElement('button');
      tekrar.type = 'button';
      tekrar.textContent = 'Tekrar dene';
      tekrar.onclick = () => { tekrar.remove(); yukle(); };
      alan.append(tekrar);
    });
  }
  yukle();
  return () => { kapali = true; dinle.remove(); hata?.remove(); document.removeEventListener('visibilitychange', gorunurluk); };
}
