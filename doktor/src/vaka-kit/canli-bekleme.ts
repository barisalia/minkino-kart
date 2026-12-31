// Minik Doktor · hasta beklerken de yaşar (14 Aralık). Çocuk sıradaki işi ararken hasta hep aynı yüzle donup kalıyordu; iyileşen Polly
// ile Lokum uykulu bakıyordu. Dinlenme yüzü yerine vakanın kendi çizimlerinden kısa bir döngü oynar; bir iş bitince hasta sevinir.
import { TEST_MODU } from '../../../src/ui/dom';

const SEVINC_MS = 1000;

export type YuzDongusu<P extends string> = Partial<Record<P, readonly (readonly [P, number])[]>>;

/**
 * `dongu`: dinlenme yüzü → sırayla [yüz, süre]. `sevinc`: adım değişince bir süre görünen yüz; `zipla` o anda bir kez çağrılır.
 * Döngü aşamaya göre değişecekse `dongu` işlev olarak verilir (ateşi düşen hasta daha rahat bakar).
 * Vakanın özel tepkileri (gıdıklanma, şaşırma…) dinlenme yüzü olmadığı için aynen kalır. Akış testlerinde yüz değişmez.
 */
export function canliBekleme<P extends string>(dongu: YuzDongusu<P> | ((asama: string) => YuzDongusu<P>), sevinc: P, zipla: () => void): (poz: P, asama: string, an: number) => P {
  let son: string | null = null, sevincSonu = 0, bas = 0;
  return (poz, asama, an) => {
    if (TEST_MODU) return poz;
    if (asama !== son) {
      if (son && son !== 'giris' && son !== 'canta' && asama !== 'kutlama' && asama !== 'son') { sevincSonu = an + SEVINC_MS; zipla(); }
      son = asama; bas = sevincSonu;
    }
    const d = (typeof dongu === 'function' ? dongu(asama) : dongu)[poz];
    if (!d) return poz;
    if (an < sevincSonu) return sevinc;
    let t = (an - bas) % d.reduce((x, [, ms]) => x + ms, 0);
    for (const [p, ms] of d) { if (t < ms) return p; t -= ms; }
    return poz;
  };
}
