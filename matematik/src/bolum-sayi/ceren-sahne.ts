// Bölüm 1 · Sayı dersi — Ceren Öğretmen bileşeni (Türkçe dersindeki ciddiyet ve dudak senkronu).
import { CEREN, resimEl } from './varliklar';
import type { SesMotoru } from './ses';

export type CerenPoz = 'konus' | 'goster' | 'parmak' | 'davet' | 'alkis';

export interface CerenKontrol {
  kok: HTMLButtonElement;
  pozVer(p: CerenPoz): void;
  kapat(): void;
}

/**
 * Tahtanın yanında duran Ceren Öğretmen: konuşurken Türkçe dersindeki gibi 4 kare ağız senkronuyla
 * canlanır; durduğunda seçili öğretmen pozuna (tahtayı gösterme, parmakla sayma, davet, alkış) geçer.
 * Ceren'e dokunmak güncel yönergeyi yeniden dinletir.
 */
export function cerenOgretmenKur(ses: SesMotoru, tekrarDinle: () => void): CerenKontrol {
  const kok = document.createElement('button');
  kok.type = 'button';
  kok.className = 'bs-ceren';
  kok.setAttribute('aria-label', 'Ceren Öğretmen — tekrar dinlemek için dokun');

  const konusKareleri = CEREN.konus.map((src, i) => {
    const im = resimEl(src, 'bs-ceren-kare');
    im.hidden = i !== 0;
    kok.append(im);
    return im;
  });

  const pozKareleri: Record<Exclude<CerenPoz, 'konus'>, HTMLImageElement> = {
    goster: resimEl(CEREN.poz.goster, 'bs-ceren-kare'),
    parmak: resimEl(CEREN.poz.parmak, 'bs-ceren-kare'),
    davet: resimEl(CEREN.poz.davet, 'bs-ceren-kare'),
    alkis: resimEl(CEREN.poz.alkis, 'bs-ceren-kare'),
  };
  Object.values(pozKareleri).forEach(im => { im.hidden = true; kok.append(im); });

  let aktifPoz: CerenPoz = 'goster';
  let konusuyor = false;
  let kareIdx = 0;
  let agizSaati: number | undefined;
  const AGIZ_SIRA = [0, 1, 2, 3, 2, 1, 3, 1];

  function guncelle() {
    if (konusuyor) {
      Object.values(pozKareleri).forEach(im => { im.hidden = true; });
      const k = AGIZ_SIRA[kareIdx % AGIZ_SIRA.length];
      konusKareleri.forEach((im, i) => { im.hidden = i !== k; });
      kok.classList.add('konusuyor');
      return;
    }
    kok.classList.remove('konusuyor');
    if (aktifPoz === 'konus') {
      Object.values(pozKareleri).forEach(im => { im.hidden = true; });
      konusKareleri.forEach((im, i) => { im.hidden = i !== 0; });
    } else {
      konusKareleri.forEach(im => { im.hidden = true; });
      (Object.keys(pozKareleri) as Exclude<CerenPoz, 'konus'>[]).forEach(p => {
        pozKareleri[p].hidden = p !== aktifPoz;
      });
    }
  }

  const birakSes = ses.dinle(k => {
    konusuyor = k;
    clearInterval(agizSaati);
    if (k) {
      kareIdx = 1;
      guncelle();
      agizSaati = window.setInterval(() => {
        kareIdx++;
        guncelle();
      }, 130);
    } else {
      guncelle();
    }
  });

  kok.addEventListener('click', () => {
    ses.tik();
    tekrarDinle();
  });

  guncelle();

  return {
    kok,
    pozVer(p: CerenPoz) {
      aktifPoz = p;
      guncelle();
    },
    kapat() {
      clearInterval(agizSaati);
      birakSes();
      kok.remove();
    },
  };
}
