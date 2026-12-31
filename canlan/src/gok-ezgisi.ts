import { efekt } from '../../src/audio/ses';
import { fonuBeklet } from '../../src/audio/muzik';
import { sure } from '../../src/ui/dom';
import { azHareket } from '../../src/ui/hareket';
import { aci, perde, type Nokta } from './rota';

interface Oynatim {
  konum: (p: Nokta, aci?: number) => void;
  vurgu: (sira: number) => void;
  bitti: () => void;
}

/**
 * Uçuş ve vuruş tek saati paylaşır. Gizli sekmede veya durdurmada sırada bekleyen
 * nota kalmaz. Az harekette aynı ritimle sadece yıldızın rengi değişir.
 */
export function ezgiyiCal(yol: readonly Nokta[], yukseklik: number, sahne: Oynatim) {
  const sakin = azHareket();
  const vurus = sure(360);
  let sira = 0, kare = 0, bitti = false;
  let baslangic: number | undefined;
  function dur() {
    if (bitti) return;
    bitti = true;
    cancelAnimationFrame(kare);
    fonuBeklet(false);
    sahne.bitti();
  }
  function ilerle(t: number) {
    if (bitti) return;
    if (document.hidden || sira >= yol.length) { dur(); return; }
    const a = yol[sira], b = yol[sira + 1];
    if (baslangic === undefined) {
      baslangic = t;
      sahne.vurgu(sira);
      efekt.nota(perde(a[1], yukseklik));
      if (!sakin) sahne.konum(a, b ? aci(a, b) : undefined);
    }
    // Uzun aralıklarda iki vuruş. Dönüşten önce roket kısa süre yıldızın üstünde durur.
    const iki = !b || Math.hypot(a[0] - b[0], a[1] - b[1]) > yukseklik * .85;
    const oran = Math.min(1, (t - baslangic) / (vurus * (iki ? 2 : 1)));
    if (b && !sakin) {
      const f = Math.min(1, Math.max(0, (oran - .15) / .85));
      const u = f * f * (3 - 2 * f);
      sahne.konum([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
    }
    if (oran === 1) {
      if (!b) { dur(); return; }
      sira++;
      baslangic = undefined;
    }
    kare = requestAnimationFrame(ilerle);
  }
  fonuBeklet(true);
  kare = requestAnimationFrame(ilerle);
  return dur;
}
