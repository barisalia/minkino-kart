// Minik Doktor · bekleyen çocuğa yapılacak tek işi gösteren el. Bütün oyunlardaki beyaz eldivenin aynısı (matematik/src/bekleyen-el.ts):
// 4,5 sn dokunulmazsa sıradaki şeyin üstüne gelir ve basar; aletin işi hastada bir yer istiyorsa aletten oraya gider. Dokununca çekilir.
import { TEST_MODU } from '../../../src/ui/dom';
import { bekleyenEl, type ElYeri } from '../../../matematik/src/bekleyen-el';
import type { Nokta } from '../vaka/veri';

/** Sıradaki iş. `varis` sahne pikselidir. */
export type ElIsi = { dugme: Element; varis?: Nokta | null };
export const EL_MS = 4500;

const nokta = (x: number, y: number) => ({ getBoundingClientRect: () => new DOMRect(x - 1, y - 1, 2, 2) }) as unknown as Element;

const acik = new Map<HTMLElement, ReturnType<typeof bekleyenEl>>();
const kapat = (sahne: HTMLElement) => { acik.get(sahne)?.kapat(); acik.delete(sahne); };

/**
 * El yalnız oyunda görünür (akış testleri süreye bağlı kalmasın). `duraklat` her karede çağrılır: el ilk karede kurulur; sahne
 * sayfadan kalkınca kapanır, geri gelince (vakadan odaya dönüş) yeniden kurulur.
 */
export function doktorEli(sahne: HTMLElement, olcek: () => number, is: () => ElIsi | null | undefined, ms = EL_MS): { duraklat: (dur: boolean) => void } {
  let durdu = false, resim: Element | null = null;
  const yer = (): ElYeri | null => {
    if (!sahne.isConnected) { kapat(sahne); return null; }
    if (document.hidden || getComputedStyle(sahne).visibility === 'hidden') return null;
    const i = is(), r = i?.dugme.getBoundingClientRect();
    if (!i || !r?.width) return null;
    const x = r.left + r.width / 2, y = r.top + r.height / 2, s = sahne.getBoundingClientRect(), S = olcek();
    const v = i.varis && { x: s.left + i.varis.x * S, y: s.top + i.varis.y * S };
    return { nereden: nokta(x, y), nereye: v && Math.hypot(v.x - x, v.y - y) > 30 ? nokta(v.x, v.y) : null };
  };
  return {
    duraklat(dur) {
      if (TEST_MODU || !sahne.isConnected) return;
      // vakadan dönüşte oda içeriği yenilenir (replaceChildren) ve elin resmi silinir: el yeniden kurulur
      if (resim && !resim.isConnected) kapat(sahne);
      if (!acik.has(sahne)) {
        for (const s of [...acik.keys()]) if (!s.isConnected) kapat(s);
        const kok = sahne.closest<HTMLElement>('#doktor') ?? sahne;
        acik.set(sahne, bekleyenEl(kok, yer, ms));
        resim = kok.lastElementChild;   // bekleyenEl resmi sona ekler
        durdu = false;
      }
      if (dur !== durdu) { durdu = dur; acik.get(sahne)!.duraklat(dur); }
    },
  };
}
