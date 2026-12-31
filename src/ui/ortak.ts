import { ingilizce } from '../dil/tercih';
import { durum } from '../engine/ilerleme';
import { efekt, konus, sessizeAlDegistir, tumSesKapaliMi } from '../audio/ses';
import { h, svg } from './dom';
import { yapisEsne } from './hareket';
import { CIZIM, ISARET } from './ortak-dugme';

export function yuvarlakDugme(ikon: string, etiket: string, tik: () => void, sinif = ''): HTMLButtonElement {
  const b = h(`button.yuvarlak${sinif ? '.' + sinif.split(' ').join('.') : ''}`, { 'aria-label': etiket, type: 'button' }, svg(ikon));
  b.addEventListener('click', () => {
    efekt.dokunma();
    tik();
  });
  return b;
}

/** "Anne Baba": büyüklerin girişi, uzaktan okunan yazılı düğme (Barış, 24 Aralık 2026). Soru sormaz, hemen açar. */
export function anneBabaDugmesi(tik: () => void, sinif = ''): HTMLButtonElement {
  const b = h(`button.od-genis.od-pembe.anne-baba${sinif ? '.' + sinif : ''}`, { type: 'button' }, 'Anne Baba');
  b.addEventListener('click', () => {
    efekt.dokunma();
    tik();
  });
  return b;
}

/** Tur sonu yıldızı: krem boş yıldız, kazanılınca (.dolu) pembesi görünür */
export const buyukYildiz = () => h('div.buyuk-yildiz', {}, svg(ISARET.yildiz), svg(ISARET.yildizDolu));

/** Albüm düğmesi (kartların uçtuğu hedef), sayaç rozetiyle. */
export function albumDugmesi(tik: () => void): { el: HTMLButtonElement; artir: (kok?: HTMLElement) => void } {
  // Türkçe Harfler kartlarının kaydı saklanır, İngilizce albümde sayılmaz.
  let sayi = ingilizce() ? durum.i.album.filter(id => !id.startsWith('harf-')).length : durum.i.album.length;
  const rozet = h('span.rozet', {}, String(sayi));
  const el = yuvarlakDugme(CIZIM.album, 'Albüm', tik, 'album-dugme');
  el.append(rozet);
  if (sayi === 0) rozet.style.display = 'none';
  return {
    el,
    /** Kart albüme yapıştı: sayaç artar; `kok` verilirse düğme ezilip esner, halka ve yıldızlar saçılır. */
    artir(kok?: HTMLElement) {
      sayi++;
      rozet.textContent = String(sayi);
      rozet.style.display = '';
      if (kok) {
        yapisEsne(el, kok);
        return;
      }
      el.classList.remove('ziplat');
      void el.offsetWidth;
      el.classList.add('ziplat');
    },
  };
}

/** Ses aç / kapa: pembe düğme (yeşil hoparlör "yeniden dinle"dir, ikisi karışmaz) */
export function sesDugmesi(): HTMLButtonElement {
  const ikon = (kapali: boolean) => (kapali ? CIZIM.sesKapali : CIZIM.sesAcik);
  const b = yuvarlakDugme(ikon(tumSesKapaliMi()), 'Sesi aç / kapat', () => {
    const kapali = sessizeAlDegistir();
    b.querySelector('.ikon')!.innerHTML = ikon(kapali);
  }, 'ses-dugme');
  return b;
}

/** Başlık balonu: hoparlör + metin; hoparlöre dokununca cümle tekrar okunur. */
export function baslikBalon(metin: string, ses: string | string[]): HTMLElement {
  const hop = yuvarlakDugme(CIZIM.dinle, 'Tekrar dinle', () => void konus(ses), 'kucuk');
  return h('div.baslik-balon', {}, hop, h('span', {}, metin));
}
