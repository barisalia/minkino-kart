import { ISARET_URL } from '../../src/ui/ortak-dugme';
import { oburHavuzu, type Ders } from './obur-tabaklari';
import sahneler from './resimde-bul-sahneleri.json';
import { ikinciSahne, sahneSvg, type IkinciSahne } from './resimde-bul-ikinci';
import canliAlbum from './canli-album.json';
import { cizimAdresi } from './canli-sahne';
import { inmisSahne, sahneyiYukle } from './resimde-bul-sahne';

// Tur sayacı son dokunuşta değiştiğinden albümü sayaçtan yeniden kurma.
// Her yaşın kendi ders kaydında yalnızca oynanan set ve seçim sırası tutulur.
// `son`: ikinci bulunan; yalnız sahnede ikiden çok doğru nesne varsa yazılır (B: Bulut, D: Dal, M: Manken).
/** `tur: 3`: canlı sahne (resimde-bul-canli.ts); albüm bulunan ilk iki şeyi gösterir. */
export type Bulduklarim = { tur: 1 | 2; ilk: number; son?: number } | { tur: 3; ilk: number; son?: number; uc?: number } | { tur: 'obur'; kartlar: string[] };
/** Canlı sahnenin albüm resmi: aynı çizimlerin durağan hâli ve nesnelerin yeri. */
function canliKart(id: string): IkinciSahne | undefined {
  const items = (canliAlbum as Record<string, IkinciSahne['items']>)[id], url = cizimAdresi(id + '/kart');
  return items && url ? { items, url } : undefined;
}
const canliSira = (s: unknown) => Number.isInteger(s) && (s as number) >= 0 && (s as number) < 9;
const sirami = (s: unknown) => s === 0 || s === 1 || s === 2 || s === 3 || s === 4;
/** İkinci bulunan nesne: kayıtta yoksa (eski kayıtlar) aranan iki nesneden öbürü. */
export const ikinciBulunan = (k: { ilk: number; son?: number }) => k.son ?? (k.ilk === 0 ? 1 : 0);
export function bulduklarimMi(k: unknown): k is Bulduklarim {
  if (!k || typeof k !== 'object' || !('tur' in k)) return false;
  if (k.tur === 'obur') return 'kartlar' in k && Array.isArray(k.kartlar) &&
    k.kartlar.length === 2 && k.kartlar[0] !== k.kartlar[1] && k.kartlar.every(id => typeof id === 'string');
  if (k.tur === 3) return 'ilk' in k && canliSira(k.ilk) && (!('son' in k) || k.son === undefined || (canliSira(k.son) && k.son !== k.ilk)) &&
    (!('uc' in k) || k.uc === undefined || canliSira(k.uc));
  return (k.tur === 1 || k.tur === 2) && 'ilk' in k && sirami(k.ilk) &&
    (!('son' in k) || k.son === undefined || (sirami(k.son) && k.son !== k.ilk));
}

export type AlbumSozu = {
  ad: string; dugme: HTMLButtonElement; resim?: string;
  dinle: (ipucu: boolean, sesli?: boolean) => void; goster: (alan: HTMLElement) => void;
};

export function bulduklarimiGoster(yer: Element, ders: Ders, kayit: Bulduklarim | undefined, oku: (id:string)=>void) {
  if (!kayit) return; // Eski albümlerde oynanmamış bir sahne uydurma.
  const sayfa = document.createElement('section');
  sayfa.className = 'ka-defter';
  sayfa.setAttribute('aria-label', ders.upper + ' harfinde bulduklarım');
  const foto = document.createElement('div');
  foto.className = 'ka-foto';
  foto.setAttribute('aria-hidden', 'true');
  sayfa.append(foto);
  const sozler: AlbumSozu[] = [];
  function satir(ad: string, ses: string, goster: AlbumSozu['goster'], resim?: string) {
    const sira = ad.toLocaleUpperCase('tr').indexOf(ders.upper);
    if (sira < 0) return;
    const dugme = document.createElement('button');
    dugme.type = 'button';
    dugme.className = 'ka-soz';
    const enUzun = Math.max(...ad.split(' ').map(s => s.length));
    if (enUzun > 7) dugme.classList.add('ka-cok-uzun');
    else if (enUzun > 6) dugme.classList.add('ka-uzun');
    dugme.setAttribute('aria-label', ad + ' kelimesini dinle');
    dugme.innerHTML = '<img src="' + ISARET_URL.dinle + '" alt="" draggable="false">';
    const yazi = document.createElement('span');
    const harf = document.createElement('b');
    harf.textContent = ad[sira]; // Dağ, Ağaç, Soğan, Yoğurt sözcüklerinde içteki ğ.
    yazi.append(ad.slice(0,sira), harf, ad.slice(sira+1));
    dugme.append(yazi);
    const dinle = (ipucu: boolean, sesli = true) => {
      sayfa.querySelector('.ka-secili')?.classList.remove('ka-secili');
      dugme.classList.add('ka-secili');
      if (ipucu) goster(foto);
      else {
        foto.classList.remove('ka-isik');
        foto.querySelector('.ka-lokma')?.classList.remove('ka-lokma');
      }
      if (sesli) oku(ses);
    };
    dugme.onclick = () => dinle(true);
    sozler.push({ ad, dugme, dinle, goster, resim });
    sayfa.append(dugme);
  }
  if (kayit.tur === 'obur') {
    const havuz = oburHavuzu();
    foto.classList.add('ka-lokmalar');
    for (const id of kayit.kartlar) {
      const kart = havuz.find(k => k.id === id);
      if (!kart?.resim) return;
      const resim = new Image();
      resim.alt = ''; resim.src = kart.resim;
      foto.append(resim);
      satir(kart.ad, kart.ses, () => {
        foto.querySelector('.ka-lokma')?.classList.remove('ka-lokma');
        resim.classList.add('ka-lokma');
      }, kart.resim);
    }
  } else {
    const ikinci = kayit.tur === 2 ? ikinciSahne(ders.id) : kayit.tur === 3 ? canliKart(ders.id) : undefined;
    if (kayit.tur !== 1 && !ikinci) return;
    if (ikinci?.ek) {
      foto.innerHTML = sahneSvg(ikinci);
    } else if (ikinci) {
      const resim = new Image();
      resim.src = ikinci.url; resim.alt = '';
      foto.append(resim);
    } else {
      // Sahne dosyalarında yalnız en ve boy yazar; viewBox verilmezse küçük fotoğrafta resmin sol üst köşesi büyümüş görünür.
      const koy = (ham: string) => {
        foto.innerHTML = ham;
        const svg = foto.querySelector('svg')!;
        svg.setAttribute('viewBox', '0 0 ' + svg.getAttribute('width') + ' ' + svg.getAttribute('height'));
        svg.setAttribute('preserveAspectRatio', 'none');
      };
      const ham = inmisSahne(ders.id);
      if (ham) koy(ham);
      else void sahneyiYukle(ders.id).then(svg => { if (foto.isConnected) koy(svg); },
        () => { foto.hidden = true; });
    }
    const nesneler = ikinci?.items ?? sahneler[Number(ders.id)-1];
    for (const i of [kayit.ilk, ikinciBulunan(kayit)]) {
      const { name, points, ses } = nesneler[i] as IkinciSahne['items'][number];
      satir(name, ses ?? (kayit.tur === 3 ? 'bul3-' : ikinci ? 'bul2-' : 'bul-yeni-') + ders.id + '-' + i, alan => {
        const noktalar = points.split(' ').map(p => p.split(',').map(Number));
        for (const [eksen, ad] of ['x','y'].entries()) {
          const konum = noktalar.map(n => n[eksen]);
          const min = Math.min(...konum), max = Math.max(...konum);
          alan.style.setProperty('--' + ad, (min + max) / 2 + '%');
          alan.style.setProperty('--r' + ad, Math.max(11, (max-min)*.67) + '%');
        }
        alan.classList.add('ka-isik');
      });
    }
  }
  if (sozler.length !== 2) return;
  yer.replaceWith(sayfa);
  return { foto, sozler };
}
