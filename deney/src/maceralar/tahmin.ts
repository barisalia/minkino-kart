import { resimKur } from './gorseller';
import { cevir } from '../../../src/dil/tercih';
import { ISARET } from '../../../src/ui/ortak-dugme';
import './tahmin.css';

export const adlar: Record<string, string> = {
  spectrum: 'Birçok renk',
  white: 'Beyaz',
  green: 'Yeşil',
  purple: 'Mor',
  arc: cevir('Yay', 'Arc'),
  line: 'Çizgi',
  cloud: cevir('Bulut', 'Cloud'),
  clear: 'Tek renk',
  large: 'Büyük',
  small: 'Küçük',
  strong: 'Güçlü rüzgâr',
  weak: 'Hafif rüzgâr',
  up: 'Yukarı',
  down: 'Aşağı',
  in: 'Yaklaşır',
  out: 'Uzaklaşır',
  pink: 'Pembe',
  layers: 'İki kat',
  far: 'Uzağa',
  near: 'Yakına',
  crescent: 'Hilal',
  full: 'Dolunay',
  feather: 'Tüy',
  ball: 'Top',
  wide: 'Geniş',
  narrow: 'Dar',
};
const resimler: Record<string, string> = {
  spectrum: 'cark',
  cloud: 'tahmin-kavanoz',
  large: 'damla',
  small: 'damla',
  strong: 'tahmin-guclu',
  weak: 'tahmin-hafif',
  feather: 'tuy',
  ball: 'top',
  wide: 'kanopi',
  narrow: 'kanopi',
  crescent: 'tahmin-hilal',
  full: 'ay',
  far: 'tahmin-uzak',
  near: 'tahmin-yakin',
  arc: 'tahmin-yay',
  line: 'tahmin-duz',
  in: 'tahmin-ic',
  out: 'tahmin-dis',
  up: 'su-yukari',
  down: 'su-asagi',
};
const renkler: Record<string, string> = {
  white: '#fffdf1',
  purple: '#9a6ac5',
  green: '#6bb969',
  pink: '#e44860',
  clear: '#a7dcf0',
  layers: 'linear-gradient(#eec44c 43%,#a7dcf0 43%)',
};
export function tahminSesi(id: string, secim: string): string {
  if (id === 'lahana' && secim === 'green') return 'ma-tahmin-mavi-yesil';
  return 'ma-tahmin-' + (id === 'buz-kapak' && secim === 'clear' ? 'berrak' : secim);
}

export function tahminAdi(id: string, secim: string): string {
  if (id === 'lahana') return secim === 'pink' ? 'Pembeye çalan kırmızı' : 'Mavi yeşil';
  return id === 'buz-kapak' && secim === 'clear' ? 'Berrak kavanoz' : adlar[secim];
}

export function tahminResmi(id: string, secim: string) {
  const kat = document.createElement('span');
  kat.className = 'ma-tahmin-resmi ma-' + secim;
  kat.setAttribute('aria-hidden', 'true');
  const ad =
    id === 'gaz'
      ? 'balon-dik'
      : id === 'buz-kapak' && secim === 'clear'
        ? 'kavanoz'
        : id === 'prizma' && secim === 'spectrum'
          ? 'tahmin-duz'
          : resimler[secim];
  if (ad) {
    kat.append(resimKur(ad));
  } else if (renkler[secim]) {
    const ornek = document.createElement('i');
    ornek.className = 'ma-renk';
    ornek.style.background = id === 'lahana' && secim === 'green' ? '#52c5b2' : renkler[secim];
    kat.append(ornek);
  }
  return kat;
}

export function karsilastir(hedef: HTMLElement, id: string, tahmin: string, sonuc: string) {
  const ok = document.createElement('span');
  ok.setAttribute('aria-hidden', 'true');
  ok.innerHTML = ISARET.ileri;
  ok.className = 'ma-karsilastir-ok';
  hedef.setAttribute(
    'aria-label',
    'Tahminim: ' + tahminAdi(id, tahmin) + '. Gözlemim: ' + tahminAdi(id, sonuc) + '.'
  );
  hedef.classList.add('ma-karsilastir');
  hedef.replaceChildren(tahminResmi(id, tahmin), ok, tahminResmi(id, sonuc));
}
