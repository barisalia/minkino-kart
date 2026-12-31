import { cerenKaydiVar, cerenKonus, cerenSustur } from './konusma-dersi';
import { IKON } from './ikon';

// Harf ve olay sözleri sırada kalır. Yönergeyi çalmadan hemen önce hâlâ gerekli mi bak.
export function finalSesi(alan: HTMLElement, onek: string, yonerge: () => string | undefined) {
  let kapali = false;
  let sira = Promise.resolve();
  let son = '';
  let surum = 0;
  let tekrarBekliyor = false;
  let biten: (() => void) | undefined;

  function ekle(ad: string, gerekli?: () => boolean) {
    const id = onek + '-' + ad;
    sira = sira.then(() => {
      if (kapali || !cerenKaydiVar(id) || (gerekli && !gerekli())) return;
      return new Promise<void>(bitir => {
        biten = bitir;
        cerenKonus(id, () => {
          biten = undefined;
          bitir();
        });
      });
    });
    return sira;
  }

  function soyle(ad: string, gerekli?: () => boolean) {
    if (kapali) return;
    const bu = ++surum;
    // Geçişte artık geçerli olmayan bir talimatı Dinle ile geri getirme.
    son = gerekli ? '' : ad;
    ekle(ad, gerekli && (() => bu === surum && gerekli()));
  }

  // Dinle konuşmayı kesmez. Hâlâ aynı adımdaysa bir kez tekrar eder.
  const dinle = document.createElement('button');
  dinle.className = 'at-ses final-dinle';
  dinle.type = 'button';
  dinle.setAttribute('aria-label', 'Dinle');
  dinle.innerHTML = IKON.hoparlor;
  dinle.style.verticalAlign = 'middle';
  dinle.onclick = () => {
    const ad = yonerge() ?? son;
    if (!ad || kapali || tekrarBekliyor) return;
    const bu = surum;
    tekrarBekliyor = true;
    void ekle(ad, () => bu === surum && (yonerge() ?? son) === ad)
      .then(() => { tekrarBekliyor = false; });
  };
  alan.closest('#atolye')?.querySelector('.at-ust .at-ilerleme')?.append(dinle);

  async function bekle() {
    let onceki;
    do {
      onceki = sira;
      await onceki;
    } while (!kapali && onceki !== sira);
  }

  function kapat() {
    kapali = true;
    dinle.remove();
    cerenSustur();
    biten?.();
    biten = undefined;
  }
  return { soyle, bekle, kapat };
}
