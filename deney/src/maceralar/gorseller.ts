const dosyalar = import.meta.glob<string>('../../../assets/deney/maceralar/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const adresler = new Map(
  Object.entries(dosyalar).map(([p, u]) => [p.split('/').pop()!.replace('.webp', ''), u])
);
export const adres = (ad: string) => adresler.get(ad) ?? '';

const kucukler = import.meta.glob<string>('../../../assets/deney/maceralar/simgeler/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
export function resimKur(ad: string, ekranKarti = false) {
  const im = document.createElement('img');
  im.alt = '';
  im.draggable = false;
  im.decoding = 'sync';
  const kok = '../../../assets/deney/maceralar/simgeler/' + ad;
  if (ekranKarti) {
    const kucuk = kucukler[kok + '-640.webp'];
    const orta = kucukler[kok + '-960.webp'];
    const tam = adres(ad);
    if (kucuk && orta && tam) {
      im.sizes = '(min-aspect-ratio: 16/9) 68vh, 38vw';
      im.srcset = kucuk + ' 640w, ' + orta + ' 960w, ' + tam + ' 1672w';
      im.src = kucuk;
    } else {
      im.src = kucuk ?? orta ?? tam;
    }
    return im;
  }
  const kucuk = kucukler[kok + '-128.webp'],
    orta = kucukler[kok + '-256.webp'];
  if (kucuk && orta) im.srcset = kucuk + ' 1x, ' + orta + ' 2x, ' + adres(ad) + ' 3x';
  im.src = adres(ad);
  return im;
}
