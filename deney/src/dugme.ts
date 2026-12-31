// Deneyler'in düğmeleri ortak canlı takımdandır (assets/ortak/dugme; 24 Aralık 2026). Hareketi giris.ts → canliDugmeleriBagla verir.
// Laboratuvarda ev ana menüye; istasyonlarda geri laboratuvara götürür (14 Aralık 2026).
import ev from '../../assets/ortak/dugme/ev.webp?url';
import geri from '../../assets/ortak/dugme/geri.webp?url';
import onceki from '../../assets/ortak/dugme/onceki.webp?url';
import sonraki from '../../assets/ortak/dugme/sonraki.webp?url';
import dinle from '../../assets/ortak/dugme/yeniden-dinle.webp?url';
import ileri from '../../assets/ortak/dugme/ileri.webp?url';
import tekrar from '../../assets/ortak/dugme/yeniden-dene.webp?url';
import geriAl from '../../assets/ortak/dugme/geri-al.webp?url';
import album from '../../assets/ortak/dugme/album.webp?url';
import oynat from '../../assets/ortak/dugme/oynat.webp?url';
import raf from '../../assets/deney/dugme/raf.webp?url';
import '../../src/ui/ortak-dugme.css';
import './dugme.css';

export const DUGME = { ev, geri, onceki, sonraki, dinle, ileri, tekrar, geriAl, album, oynat };
export const dugmeCizimi = (ad: keyof typeof DUGME) => '<img src="' + DUGME[ad] + '" alt="" draggable="false">';
/** İşareti takımda olmayan düğme: boş yeşil gövde, üstünde kendi çizimi (raf) */
export const govdeSinifi = 'od-yuvarlak-yazi dn-govdeli';
export const RAF = '<img src="' + raf + '" alt="" draggable="false">';
