import tekrarResim from '../../../assets/ortak/dugme/yeniden-dene.webp?url';
import { cevir } from '../../../src/dil/tercih';
import { YUZER, type Nesne } from '../deney-mantik';
import { parca, yer } from './cizimler';
import { TAHMIN, type Kutu } from './kurallar';
import { AZ_HAREKET, tekSecim, zipla, type Sahne } from './sahne';
import { efekt, soyle } from './ses';

const konumAdi = (yuzer: boolean) => yuzer ? 'yuzer' : 'batar';
const ilkYer = { x: 119, y: 691, w: 153, h: 133 };
const ikinciYer = { ...ilkYer, x: 282 };

function kap(n: Nesne, yuzer: boolean, kutu: Kutu, secilebilir = false) {
  const d = yer(document.createElement('button'), kutu);
  d.type = 'button';
  d.className = 'cm-parca by-kap' + (secilebilir ? ' cm-tahmin' : '');
  d.disabled = !secilebilir;
  d.dataset.tahmin = konumAdi(yuzer);
  d.dataset.nesne = n;
  d.setAttribute('aria-label', yuzer ? cevir('Yüzer', 'Floats') : cevir('Batar', 'Sinks'));
  const su = document.createElement('i');
  su.className = 'by-su';
  d.append(su, parca('by-' + n, 'by-ornek'), parca('rk-bardak', 'by-cam'));
  return d;
}

// Seçilen kap küçülerek soldaki tepsiye gider. Çocuk sonucu görmeden tahmini değişmez.
export function tahminMasasi(s: Sahne) {
  const { kok } = s;
  const iz = document.createElement('div');
  iz.className = 'by-iz';
  const temizle = () => { iz.replaceChildren(); iz.remove(); };

  async function sec(n: Nesne, tekrarEdilebilir: boolean): Promise<boolean | 'tekrar'> {
    const tepsi = yer(parca('mk-tepsi', 'by-tepsi'), { x: 468, y: 760, w: 687, h: 151 });
    const ust = kap(n, true, TAHMIN.yuzer, true), alt = kap(n, false, TAHMIN.batar, true);
    kok.classList.add('by-tahminde');
    kok.append(tepsi, ust, alt);
    const geri = yer(document.createElement('button'), { x: 99, y: 671, w: 356, h: 231 });
    geri.type = 'button';
    geri.className = 'cm-parca by-tekrar';
    geri.setAttribute('aria-label', cevir('Önceki nesneyi yeniden dene', 'Try the previous object again'));
    if (tekrarEdilebilir) {
      const ok = new Image();
      ok.src = tekrarResim;
      ok.alt = '';
      geri.append(ok);
      iz.append(geri);
    }
    kok.dataset.adim = 'tahmin';
    void soyle('cm-tahmin');
    const karar = await new Promise<boolean | 'tekrar'>(coz => {
      // Sepetteki nesneye erken dokunulursa iki olasılığı birlikte göster.
      // Bu ipucu cevabı seçmez, sürükleme aşamasına da geçmez.
      const hatirlat = (e: PointerEvent) => {
        if (e.isPrimary && e.target instanceof Element && e.target.closest('.cm-nesne, .cm-sepet')) {
          zipla(ust);
          zipla(alt);
        }
      };
      kok.addEventListener('pointerup', hatirlat, { signal: s.sinyal });
      const al = (deger: boolean | 'tekrar') => {
        if (ust.disabled || !s.canli()) return;
        kok.removeEventListener('pointerup', hatirlat);
        ust.disabled = alt.disabled = geri.disabled = true;
        efekt('tik');
        coz(deger);
      };
      tekSecim(ust, () => al(true));
      tekSecim(alt, () => al(false));
      if (tekrarEdilebilir) tekSecim(geri, () => al('tekrar'));
    });
    if (!s.canli()) return karar;
    geri.remove();
    kok.classList.remove('by-tahminde');
    tepsi.remove();
    if (karar === 'tekrar') {
      ust.remove(); alt.remove();
      return karar;
    }
    // Yeniden denerken solda önceki fikir, sağda yeni fikir. Eski sonuç
    // yalnız çocuk ikinci tahminini seçtiğinde yerini ona bırakır.
    const eski = iz.querySelector<HTMLElement>('.by-fikir');
    const tekrar = eski?.dataset.nesne === n;
    if (tekrar) {
      eski.classList.replace('by-fikir', 'by-onceki');
      iz.querySelector('.by-gozlem')?.remove();
    } else {
      temizle();
      kok.append(iz);
      iz.append(yer(parca('mk-tepsi', 'by-tepsi'), { x: 99, y: 795, w: 356, h: 78 }));
    }
    const secilen = karar ? ust : alt;
    (karar ? alt : ust).remove();
    secilen.classList.remove('cm-tahmin');
    secilen.classList.add('by-fikir');
    const bas = TAHMIN[konumAdi(karar)];
    const son = tekrar ? ikinciYer : ilkYer;
    iz.append(yer(secilen, son));
    if (!AZ_HAREKET) secilen.animate([
      { transform: `translate(${100 * (bas.x - son.x) / son.w}%,${100 * (bas.y - son.y) / son.h}%) scale(${bas.w / son.w})` },
      { transform: 'none' },
    ], { duration: 450, easing: 'ease-in-out' });
    void soyle('bakalim');
    return karar;
  }

  function gozlem(n: Nesne, secim: boolean) {
    // Her denemenin sonunda solda o denemenin tahmini, sağda deney sonucu.
    const onceki = iz.querySelector('.by-onceki');
    if (onceki) {
      onceki.remove();
      const simdi = iz.querySelector<HTMLElement>('.by-fikir')!;
      yer(simdi, ilkYer);
      if (!AZ_HAREKET) simdi.animate([{ translate: '107% 0' }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' });
    }
    const sonuc = kap(n, YUZER[n], ikinciYer);
    sonuc.classList.add('by-gozlem');
    sonuc.dataset.uyum = String(secim === YUZER[n]);
    iz.append(sonuc);
    if (onceki && !AZ_HAREKET) sonuc.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 245, duration: 140, fill: 'backwards' });
    if (secim === YUZER[n] && !onceki) {
      for (const e of iz.querySelectorAll('.by-kap')) zipla(e);
    } else if (secim !== YUZER[n] && !AZ_HAREKET) {
      // Nesne, çocuğun beklediği yükseklikten gözlediği yüksekliğe iner ya da yükselir.
      sonuc.querySelector('.by-ornek')?.animate(
        [{ top: secim ? '6%' : '42%' }, { top: secim ? '42%' : '6%' }],
        { delay: onceki ? 260 : 0, duration: 700, easing: 'ease-in-out', fill: 'backwards' });
    }
  }
  return { sec, gozlem, temizle };
}
