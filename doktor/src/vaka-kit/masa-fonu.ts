// Minik Doktor · muayene odasının iPad ve geniş telefon boyu (14 Aralık). Bütün vakalar aynı odada başlar; asıl fon 2048 × 1152.
// `hub-fon-uzun` (üste 384 satır duvar, pencere ve saat) asıl fonun arkasına konur; iki yana taşan ekranda kenarUzat'ın düz duvarı sürer.
// Oyuncak oyunlarının odası `oyun-odasi-uzun`. İki yana 256 sütunluk `hub-fon-genis` çizilirse o da kendiliğinden konur.
import { el, koy } from '../vaka/parca';
import { SAHNE } from '../vaka/veri';
import { UZUN_FON_KUTU } from './yerlesim';

import duvarPencere from '../../../assets/doktor/vaka/duvar-pencere.webp?url';
import duvarSaat from '../../../assets/doktor/vaka/duvar-saat.webp?url';
export { duvarPencere, duvarSaat };

const dosyalar = import.meta.glob<string>(['../../../assets/doktor/vaka/hub-fon-uzun.webp', '../../../assets/doktor/vaka/hub-fon-genis.webp', '../../../assets/doktor/vaka/oyun-odasi-uzun.webp'], { eager: true, query: '?url', import: 'default' });
const adres = (ad: string): string | undefined => dosyalar[`../../../assets/doktor/vaka/${ad}.webp`];
const GENIS_KUTU = { sol: -256, ust: 0, g: SAHNE.g + 512, y: SAHNE.y } as const;

type EsyaKutusu = { sol: number; ust: number; g: number; y: number };
/** iPad'in üst payına çizilmiş eşya koyar (sahne pikseli, y eksi). Pay olmayan geniş ekranda sahnenin dışında kalır. */
export function rafaKoy(gorunum: HTMLElement, esyalar: readonly (readonly [string, EsyaKutusu])[], sinif = 'vk-raf-esya'): void {
  const son = [...gorunum.children].filter(c => c.matches('.vk-tasma, .vk-uzun-fon, .vk-fon')).pop() ?? null;
  const parca = document.createDocumentFragment();
  for (const [url, kutu] of esyalar) { const r = el('img', 'vk-katman ' + sinif); r.src = url; r.alt = ''; r.draggable = false; koy(r, kutu); parca.append(r); }
  gorunum.insertBefore(parca, son ? son.nextSibling : gorunum.firstChild);
}
/** uzun fonun penceresi ve saati ancak 4:3 iPad'de sığar (yerlesim.ts → UZUN_FON_PAYI). Daha geniş iPad'lerde (Air, Pro, mini) üstten
 *  kesilirlerdi (23 Aralık): orada duvar düz uzar, eşyalar paya göre boylanıp bütün görünür. */
const DUVAR = [[duvarPencere, { sol: 296, ust: -196, g: 218, y: 226 }], [duvarSaat, { sol: 1690, ust: -206, g: 204, y: 212 }]] as const;
/** ortalanan odada (Dikenli Pati) üst pay yarımdır: uzun fonun penceresi ve saati kesilirdi (23 Aralık). Duvar düz uzar, eşyalar paya sığan yerde durur. */
const ORTALI_DUVAR = [[duvarPencere, { sol: 306, ust: -164, g: 196, y: 204 }], [duvarSaat, { sol: 1704, ust: -168, g: 172, y: 178 }]] as const;
export const ORTALI_DUVAR_PAYI = 176;

export function masaFonuUzat(gorunum: HTMLElement, oyunOdasi = false, ortali = false): void {
  if (ortali) { rafaKoy(gorunum, ORTALI_DUVAR, 'vk-duvar-esya'); return; }
  const katmanlar = oyunOdasi ? [['oyun-odasi-uzun', UZUN_FON_KUTU]] as const : [['hub-fon-genis', GENIS_KUTU], ['hub-fon-uzun', UZUN_FON_KUTU]] as const;
  if (!oyunOdasi) rafaKoy(gorunum, DUVAR, 'vk-duvar-esya vk-hub-duvar');
  for (const [ad, kutu] of katmanlar) {
    const url = adres(ad);
    if (!url) continue;
    const r = el('img', 'vk-katman vk-uzun-fon' + (ad === 'hub-fon-uzun' ? ' vk-hub-uzun' : '')); r.src = url; r.alt = ''; r.draggable = false; koy(r, kutu);
    const tasma = gorunum.querySelector(':scope > .vk-tasma');
    gorunum.insertBefore(r, tasma ? tasma.nextSibling : gorunum.firstChild);
  }
}
