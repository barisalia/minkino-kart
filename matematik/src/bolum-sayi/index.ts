// Bölüm 1 · Sayı dersi — ana koordinatör, 5 aşamalı üst madalyon şeridi ve Ceren Öğretmen sınıf finali.
import './bolum-sayi.css';
import { BAHCE, CEREN, DUGME, FINDIK, FIRIN, PIKNIK, fonEl, resimEl } from './varliklar';
import { cSes, mSes, sesMotoruKur } from './ses';
import { cerenOgretmenKur } from './ceren-sahne';
import { yildizSac } from './efekt';
import { asamaTahtaKur, type AsamaBaglami } from './asama-tahta';
import { asamaBahceKur } from './asama-bahce';
import { asamaPiknikKur } from './asama-piknik';
import { asamaFindikKur } from './asama-findik';
import { asamaFirinKur } from './asama-firin';

interface AsamaTanimi {
  id: string;
  ad: string;
  ikon: string;
  tema: string;
  kur: (b: AsamaBaglami) => () => void;
}

const ASAMALAR: readonly AsamaTanimi[] = [
  { id: 'tahta', ad: 'Tahtada Ders', ikon: CEREN.konus[0], tema: 'sinif', kur: asamaTahtaKur },
  { id: 'bahce', ad: 'Elma Bahçesi', ikon: BAHCE.elma, tema: 'bahce', kur: asamaBahceKur },
  { id: 'piknik', ad: 'Piknik Masası', ikon: PIKNIK.mandalina, tema: 'piknik', kur: asamaPiknikKur },
  { id: 'findik', ad: 'Saklı Fındıklar', ikon: FINDIK.findik, tema: 'findik', kur: asamaFindikKur },
  { id: 'firin', ad: 'Kek Fırını', ikon: FIRIN.kek, tema: 'firin', kur: asamaFirinKur },
];

export interface BolumSayiSecenek {
  yas: number;
  cikis: (tamamlandi: boolean) => void;
}

export function bolumSayiBaslat({ yas, cikis }: BolumSayiSecenek): () => void {
  const ses = sesMotoruKur();
  const bitenler = new Set<number>();
  let aktifIdx = 0;
  let aktifBirak: (() => void) | undefined;
  let tekrarFn: () => void = () => {};
  let kapali = false;

  const kap = document.createElement('div');
  kap.className = 'bs-kap';
  kap.dataset.tema = 'sinif';

  // Üst çubuk: sol Geri, orta 5 aşama madalyon şeridi, sağ Tekrar Dinle
  const ust = document.createElement('header');
  ust.className = 'bs-ust';

  const geriBtn = document.createElement('button');
  geriBtn.type = 'button';
  geriBtn.className = 'bs-ust-dugme';
  geriBtn.setAttribute('aria-label', 'Sayı Treni’ne dön');
  geriBtn.append(resimEl(DUGME.geri));
  geriBtn.onclick = () => {
    ses.tik();
    const tam = bitenler.size >= ASAMALAR.length;
    kapat();
    cikis(tam);
  };

  const serit = document.createElement('nav');
  serit.className = 'bs-serit';
  serit.setAttribute('aria-label', 'Sayı dersi aşamaları');
  const madalyonlar = ASAMALAR.map((a, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bs-madalyon';
    b.dataset.asama = a.id;
    b.setAttribute('aria-label', `${idx + 1}. ${a.ad}`);
    b.append(resimEl(a.ikon, 'bs-mad-ikon'));
    const rozet = resimEl(DUGME.yildiz, 'bs-mad-yildiz');
    rozet.hidden = true;
    b.append(rozet);
    b.onclick = () => {
      if (kapali) return;
      ses.tik();
      asamaAc(idx);
    };
    serit.append(b);
    return { b, rozet };
  });

  const dinleBtn = document.createElement('button');
  dinleBtn.type = 'button';
  dinleBtn.className = 'bs-ust-dugme';
  dinleBtn.setAttribute('aria-label', 'Tekrar dinle');
  dinleBtn.append(resimEl(DUGME.dinle));
  dinleBtn.onclick = () => {
    ses.tik();
    tekrarFn();
  };

  ust.append(geriBtn, serit, dinleBtn);

  // 16:9 oyun sahnesi çerçevesi (ortada, her cihazda kesiksiz)
  const cerceve = document.createElement('main');
  cerceve.className = 'bs-cerceve';

  kap.append(ust, cerceve);
  document.body.append(kap);

  function seritGuncelle(finalde = false) {
    madalyonlar.forEach(({ b, rozet }, idx) => {
      const bitti = bitenler.has(idx);
      b.classList.toggle('aktif', !finalde && idx === aktifIdx);
      b.classList.toggle('tamam', bitti);
      rozet.hidden = !bitti;
    });
  }

  function asamaAc(idx: number) {
    if (kapali) return;
    aktifBirak?.();
    aktifBirak = undefined;
    ses.sustur();
    aktifIdx = idx;
    const tanim = ASAMALAR[idx];
    kap.dataset.tema = tanim.tema;
    seritGuncelle(false);

    aktifBirak = tanim.kur({
      alan: cerceve,
      yas,
      ses,
      tekrarKaydet: (fn) => { tekrarFn = fn; },
      bitti: () => {
        if (kapali) return;
        bitenler.add(idx);
        seritGuncelle(false);
        if (idx + 1 < ASAMALAR.length) asamaAc(idx + 1);
        else finalAc();
      },
    });
  }

  // ==================== BÖLÜM FİNALİ: CEREN ÖĞRETMEN'DEN ÖDÜL ====================
  function finalAc() {
    if (kapali) return;
    aktifBirak?.();
    aktifBirak = undefined;
    ses.sustur();
    kap.dataset.tema = 'sinif';
    seritGuncelle(true);

    const sahne = document.createElement('div');
    sahne.className = 'bs-sahne bs-sinif bs-final';
    sahne.append(fonEl(CEREN.sinif));

    const tahta = document.createElement('div');
    tahta.className = 'bs-tahta bs-final-tahta';

    const baslik = document.createElement('h2');
    baslik.className = 'bs-final-baslik';
    baslik.textContent = 'Sayı Dersi Tamamlandı!';

    const pullar = document.createElement('div');
    pullar.className = 'bs-final-pullar';
    ASAMALAR.forEach(a => {
      const kart = document.createElement('div');
      kart.className = 'bs-final-kart';
      kart.append(
        resimEl(a.ikon, 'bs-final-ikon'),
        resimEl(DUGME.yildiz, 'bs-final-yildiz'),
      );
      const yazi = document.createElement('span');
      yazi.textContent = a.ad;
      kart.append(yazi);
      pullar.append(kart);
    });

    const dugmeler = document.createElement('div');
    dugmeler.className = 'bs-final-dugmeler';

    const tekrarBtn = document.createElement('button');
    tekrarBtn.type = 'button';
    tekrarBtn.className = 'bs-final-btn';
    tekrarBtn.setAttribute('aria-label', 'Baştan oyna');
    tekrarBtn.append(resimEl(DUGME.yeniden));
    tekrarBtn.onclick = () => {
      ses.tik();
      bitenler.clear();
      asamaAc(0);
    };

    const evBtn = document.createElement('button');
    evBtn.type = 'button';
    evBtn.className = 'bs-final-btn';
    evBtn.setAttribute('aria-label', 'Sayı Treni’ne dön');
    evBtn.append(resimEl(DUGME.geri));
    evBtn.onclick = () => {
      ses.tik();
      kapat();
      cikis(true);
    };

    dugmeler.append(tekrarBtn, evBtn);
    tahta.append(baslik, pullar, dugmeler);

    const masa = document.createElement('div');
    masa.className = 'bs-masa';
    masa.append(resimEl(CEREN.masa, 'bs-masa-resim'));

    // 'bitis' kaydı "ona kadar saymayı öğrendin, bu hatıra senin, tezgâhına koyalım" der; bu derste ne on var ne hatıra.
    const tekrar = () => { void ses.soyle([cSes('aferin_2'), mSes(359)]); };
    tekrarFn = tekrar;

    const ceren = cerenOgretmenKur(ses, tekrar);
    ceren.kok.classList.add('bs-ceren-sinif');
    ceren.pozVer('alkis');

    sahne.append(tahta, masa, ceren.kok);
    cerceve.replaceChildren(sahne);

    ses.alkis();
    window.setTimeout(() => {
      if (kapali) return;
      const r = tahta.getBoundingClientRect();
      yildizSac(sahne, r.left + r.width * 0.3, r.top + r.height * 0.4, 10);
      yildizSac(sahne, r.left + r.width * 0.7, r.top + r.height * 0.4, 10);
    }, 250);
    tekrar();

    aktifBirak = () => { ceren.kapat(); sahne.remove(); };
  }

  function kapat() {
    if (kapali) return;
    kapali = true;
    aktifBirak?.();
    aktifBirak = undefined;
    ses.kapat();
    kap.remove();
  }

  asamaAc(0);
  return kapat;
}
