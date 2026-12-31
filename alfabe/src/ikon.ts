// Türkçe'nin düğmeleri Astra'nın ortak takımından (assets/ortak/dugme): yuvarlak, gölge ve simge çizimin kendisinde.
// Mikrofon, göz, geri al, silgi ve albüm 14 Aralık'ta eklendi. Takımda karşılığı olmayan simgeler ortak takımdan gelir.
import './dugme.css';
import '../../src/ui/ortak-dugme.css';
import { IKON as ORTAK } from '../../src/ui/ikonlar';
import { ISARET_URL } from '../../src/ui/ortak-dugme';
import ev from '../../assets/ortak/dugme/ev.webp?url';
import geri from '../../assets/ortak/dugme/geri.webp?url';
import onceki from '../../assets/ortak/dugme/onceki.webp?url';
import sonraki from '../../assets/ortak/dugme/sonraki.webp?url';
import ileri from '../../assets/ortak/dugme/ileri.webp?url';
import dinle from '../../assets/ortak/dugme/yeniden-dinle.webp?url';
import oynat from '../../assets/ortak/dugme/oynat.webp?url';
import onay from '../../assets/ortak/dugme/onay.webp?url';
import mikrofon from '../../assets/ortak/dugme/mikrofon.webp?url';
import goz from '../../assets/ortak/dugme/goz.webp?url';
import geriAl from '../../assets/ortak/dugme/geri-al.webp?url';
import silgi from '../../assets/ortak/dugme/silgi.webp?url';
import album from '../../assets/ortak/dugme/album.webp?url';

const cizim = (src: string) => '<img class="at-dg" src="' + src + '" alt="" draggable="false">';
export const IKON = { ...ORTAK, ev: cizim(ev), geri: cizim(geri), ileri: cizim(ileri), onceki: cizim(onceki), sonraki: cizim(sonraki), hoparlor: cizim(dinle), oyna: cizim(oynat), onay: cizim(onay),
  mikrofon: cizim(mikrofon), goz: cizim(goz), geriAl: cizim(geriAl), silgi: cizim(silgi), album: cizim(album) };
/** Dersin sonraki adımına götüren düğme: gidilen yer albümse albüm, değilse sağ ok */
export const ileriSimgesi = (yazi: string) => (/albüm/i.test(yazi) ? IKON.album : IKON.ileri);
/** Basılmayan rozet ve süsler: aynı işaretler, düğmesiz (yuvarlak düğme resmi süs olarak kullanılmaz) */
export const SUS = { onay: cizim(ISARET_URL.onay), mikrofon: cizim(ISARET_URL.mikrofon), kilit: cizim(ISARET_URL.kilit), yildiz: cizim(ISARET_URL.yildiz),
  dinle: cizim(ISARET_URL.dinle), goz: cizim(ISARET_URL.goz) };
