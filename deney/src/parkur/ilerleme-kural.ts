// Top Parkuru haritasının açılma kuralı (saf; birim testi: tests/unit/deney-parkur-surum.test.ts).
import { BOLUM_SAYISI } from './bolumler';

/** Kayıttaki açık durak hazır değilse (çizimi gelmemiş) sıradaki ilk hazır durak; hiçbiri hazır değilse kayıttaki.
 *  Çizimi eksik bölüm haritada kilitli durur ama yolu tıkamaz. */
export function etkinAcik(acik: number, hazir: (no: number) => boolean): number {
  for (let no = acik; no <= BOLUM_SAYISI; no++) if (hazir(no)) return no;
  return acik;
}
