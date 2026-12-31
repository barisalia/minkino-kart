/**
 * Çizilmiş ortak düğme takımı (assets/ortak/dugme). Yuvarlak gövde, kontur ve gölge çizimin kendisindedir; `svg()`
 * içine ikon yerine verilir. Düğmenin kodla çizilen zeminini ortak-dugme.css kaldırır.
 */
import ev from '../../assets/ortak/dugme/ev.webp?url';
import album from '../../assets/ortak/dugme/album.webp?url';
import anahtar from '../../assets/ortak/dugme/anahtar.webp?url';
import arti from '../../assets/ortak/dugme/arti.webp?url';
import buyutec from '../../assets/ortak/dugme/buyutec.webp?url';
import cop from '../../assets/ortak/dugme/cop.webp?url';
import kalem from '../../assets/ortak/dugme/kalem.webp?url';
import konus from '../../assets/ortak/dugme/konus.webp?url';
import menu from '../../assets/ortak/dugme/menu.webp?url';
import paylas from '../../assets/ortak/dugme/paylas.webp?url';
import dil from '../../assets/ortak/dugme/dil.webp?url';
import duraklat from '../../assets/ortak/dugme/duraklat.webp?url';
import ebeveyn from '../../assets/ortak/dugme/ebeveyn.webp?url';
import eksi from '../../assets/ortak/dugme/eksi.webp?url';
import geriAl from '../../assets/ortak/dugme/geri-al.webp?url';
import geriSil from '../../assets/ortak/dugme/geri-sil.webp?url';
import gizlilik from '../../assets/ortak/dugme/gizlilik.webp?url';
import goz from '../../assets/ortak/dugme/goz.webp?url';
import ileri from '../../assets/ortak/dugme/ileri.webp?url';
import ipucu from '../../assets/ortak/dugme/ipucu.webp?url';
import kalp from '../../assets/ortak/dugme/kalp.webp?url';
import kamera from '../../assets/ortak/dugme/kamera.webp?url';
import kilit from '../../assets/ortak/dugme/kilit.webp?url';
import mesaj from '../../assets/ortak/dugme/mesaj.webp?url';
import mikrofon from '../../assets/ortak/dugme/mikrofon.webp?url';
import nota from '../../assets/ortak/dugme/nota.webp?url';
import silgi from '../../assets/ortak/dugme/silgi.webp?url';
import tac from '../../assets/ortak/dugme/tac.webp?url';
import yildiz from '../../assets/ortak/dugme/yildiz.webp?url';
import geri from '../../assets/ortak/dugme/geri.webp?url';
import onceki from '../../assets/ortak/dugme/onceki.webp?url';
import sonraki from '../../assets/ortak/dugme/sonraki.webp?url';
import kapat from '../../assets/ortak/dugme/kapat.webp?url';
import onay from '../../assets/ortak/dugme/onay.webp?url';
import oynat from '../../assets/ortak/dugme/oynat.webp?url';
import sesAcik from '../../assets/ortak/dugme/ses-acik.webp?url';
import sesKapali from '../../assets/ortak/dugme/ses-kapali.webp?url';
import dinle from '../../assets/ortak/dugme/yeniden-dinle.webp?url';
import yeniden from '../../assets/ortak/dugme/yeniden-dene.webp?url';
import mikrofonKapali from '../../assets/ortak/dugme/mikrofon-kapali.webp?url';
import kulak from '../../assets/ortak/dugme/kulak.webp?url';
import ayna from '../../assets/ortak/dugme/ayna.webp?url';
import ay from '../../assets/ortak/dugme/ay.webp?url';
import kaplumbaga from '../../assets/ortak/dugme/kaplumbaga.webp?url';
import birlestir from '../../assets/ortak/dugme/birlestir.webp?url';
import hafiza from '../../assets/ortak/dugme/hafiza.webp?url';
import ucNokta from '../../assets/ortak/dugme/uc-nokta.webp?url';
import dongu from '../../assets/ortak/dugme/dongu.webp?url';
import metronom from '../../assets/ortak/dugme/metronom.webp?url';
import plak from '../../assets/ortak/dugme/plak.webp?url';
import sus from '../../assets/ortak/dugme/sus.webp?url';
import dukkan from '../../assets/ortak/dugme/dukkan.webp?url';
import dus from '../../assets/ortak/dugme/dus.webp?url';
import mama from '../../assets/ortak/dugme/mama.webp?url';
import palet from '../../assets/ortak/dugme/palet.webp?url';
import './ortak-dugme.css';

const resim = (adres: string) => `<img class="od" src="${adres}" alt="" draggable="false" />`;

export const CIZIM = {
  ev: resim(ev), geri: resim(geri), ileri: resim(ileri), onceki: resim(onceki), sonraki: resim(sonraki), kapat: resim(kapat),
  onay: resim(onay), oynat: resim(oynat), duraklat: resim(duraklat),
  sesAcik: resim(sesAcik), sesKapali: resim(sesKapali), dinle: resim(dinle), yeniden: resim(yeniden),
  album: resim(album), geriAl: resim(geriAl), geriSil: resim(geriSil), goz: resim(goz), silgi: resim(silgi),
  dil: resim(dil), gizlilik: resim(gizlilik), mesaj: resim(mesaj), tac: resim(tac), ebeveyn: resim(ebeveyn),
  kilit: resim(kilit), yildiz: resim(yildiz), anahtar: resim(anahtar), mikrofon: resim(mikrofon), ipucu: resim(ipucu),
  kamera: resim(kamera), nota: resim(nota), arti: resim(arti), eksi: resim(eksi), buyutec: resim(buyutec), kalp: resim(kalp),
  konus: resim(konus), kalem: resim(kalem), cop: resim(cop), paylas: resim(paylas), menu: resim(menu),
  mikrofonKapali: resim(mikrofonKapali), kulak: resim(kulak), ayna: resim(ayna), ay: resim(ay), kaplumbaga: resim(kaplumbaga), birlestir: resim(birlestir), hafiza: resim(hafiza), ucNokta: resim(ucNokta),
  dongu: resim(dongu), metronom: resim(metronom), plak: resim(plak), sus: resim(sus), dukkan: resim(dukkan), dus: resim(dus), mama: resim(mama), palet: resim(palet),
};

/**
 * Düğmesiz çıplak işaretler: basılmayan rozet ve süsler ile yazılı düğmenin (od-genis) içi. Yuvarlak düğmenin kendisi süs
 * olarak kullanılmaz, çocuk ona basılır sanır. `yildizDolu`: kazanılan pembe yıldız (boşu krem `yildiz`).
 */
const ciplak = import.meta.glob<string>(['../../assets/ortak/dugme/isaret/*.webp', '../../assets/ortak/dugme/katman/uc-yildiz.webp'], { eager: true, query: '?url', import: 'default' });
const ciplakAdres = (ad: string) => ciplak[`../../assets/ortak/dugme/${ad}.webp`] ?? '';
const ISARET_ADLARI = [
  'album', 'anahtar', 'arti', 'buyutec', 'cop', 'dil', 'dinle', 'duraklat', 'ebeveyn', 'eksi', 'ev', 'geriAl', 'gizlilik', 'goz', 'ileri', 'ipucu', 'kalem',
  'kalp', 'kamera', 'kapat', 'kilit', 'konus', 'menu', 'mesaj', 'mikrofon', 'nota', 'onay', 'oynat', 'paylas', 'sesKapali', 'silgi', 'tac', 'yeniden', 'yildiz',
  'mikrofonKapali', 'kulak', 'ayna', 'ay', 'kaplumbaga', 'birlestir', 'hafiza', 'ucNokta', 'dongu', 'metronom', 'plak', 'sus', 'dukkan', 'dus', 'mama', 'palet',
] as const;
export type IsaretAdi = (typeof ISARET_ADLARI)[number] | 'geri' | 'yildizDolu';
export const ISARET_URL = {
  ...Object.fromEntries(ISARET_ADLARI.map((ad) => [ad, ciplakAdres(`isaret/${ad}`)])),
  geri: ciplakAdres('isaret/ok'), yildizDolu: ciplakAdres('katman/uc-yildiz'),
} as Record<IsaretAdi, string>;
/** `svg()` içine verilir; boyu kutusundan alır, yazılı düğmede yazıyla orantılıdır */
export const ISARET = Object.fromEntries(
  Object.entries(ISARET_URL).map(([ad, adres]) => [ad, `<img class="od-isaret" src="${adres}" alt="" draggable="false" />`]),
) as Record<IsaretAdi, string>;
