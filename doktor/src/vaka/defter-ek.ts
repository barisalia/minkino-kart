// Minik Doktor · iskeletli ikinci dalga vakalarının (Y12, Y13) ödül adımı: Dikenli Pati'nin defter sayfası (paylaşılan çizim)
// yakın planın üstünde tam ekran açılır; vakanın çıkartması tabakanın ilk hücresinde, damga yastığında. Çocuk çıkartmayı
// yuvaya sürükler, sonra damgayı sayfaya basar. Bu sırada yakın plandaki Kino ve alet şeridi gizlenir (damga yastığını
// örtmesinler). Y11'deki akışın ortak hâli.
import { DEFTER } from './a1';
import { el, koy, ortala, pop, ziplat, type Iskelet, type Nokta, type Tutulan } from '../vaka-kit/iskelet';

export interface DefterEk {
  /** defteri açar (aşama 'defter' olmalı) */ ac(): void;
  /** her karede: tutulan alet çıkartma ya da damgaysa */ kare(h: Tutulan | null, uc: Nokta | null): void;
  kalkinca(t: Tutulan): void;
  siradaki(): HTMLElement[];
  durum(): { cikartma: boolean; damga: boolean };
  test: { cikartma: () => Nokta; yuva: () => Nokta; damga: () => Nokta; damgaHedefi: () => Nokta };
}

/** `cikartma`: vakanın çıkartma çizimi (300 × 300). `bitince`: damga basılıp defter kapanınca (kutlamaya geçiş vakada). */
export function defterKur(I: Iskelet, cikartma: string, bitince: () => void, sinif = 'dfe'): DefterEk {
  const kutu = el('div', `vk-katman ${sinif}-defter ${sinif}-yok`); koy(kutu, { sol: 0, ust: 0, g: 2048, y: 1152 });
  kutu.style.zIndex = '6';
  kutu.append(I.resim('defter-fon', 'vk-fon'));
  const yuva = DEFTER.yuvalar[1];
  const kaynak = el('button', 'vk-katman'); kaynak.type = 'button'; kaynak.setAttribute('aria-label', 'Çıkartma');
  ortala(kaynak, DEFTER.tabaka[0], DEFTER.hucre, DEFTER.hucre); kaynak.append(I.resim(cikartma, 'vk-tam'));
  const yapisan = I.resim(cikartma, `vk-katman ${sinif}-yok`); ortala(yapisan, yuva, DEFTER.yuvaCapi, DEFTER.yuvaCapi);
  const damgaK = el('button', 'vk-katman'); damgaK.type = 'button'; damgaK.setAttribute('aria-label', 'Damga');
  ortala(damgaK, DEFTER.damgaYeri, DEFTER.damgaBoyu, DEFTER.damgaBoyu); damgaK.append(I.resim('damga', 'vk-tam'));
  const iz = I.resim('damga-izi', `vk-katman ${sinif}-yok`);
  kutu.append(kaynak, yapisan, iz, damgaK);
  I.yakin.append(kutu);
  const goster = (e: HTMLElement, acik: boolean) => { e.style.opacity = acik ? '' : '0.001'; e.style.pointerEvents = acik ? '' : 'none'; };
  [kutu, yapisan, iz].forEach(e => goster(e, false));
  const elY = I.yigin([cikartma], 'vk-alet-yigin'), damgaY = I.yigin(['damga', 'damga-basili'], 'vk-alet-yigin');
  I.aletEkle('cikartma', { g: 190, y: 190, tut: [0.5, 0.5], uc: [0.5, 0.5], kaldir: 30 }, [elY.kutu], cikartma);
  I.aletEkle('damga', { g: 300, y: 300, tut: [0.5, 0.3], uc: [0.5, 0.92], kaldir: 30 }, [damgaY.kutu], 'damga');
  let yapisti = false, basildi = false;
  I.aletDugmesi(kaynak, 'cikartma', () => I.asama() === 'defter' && !yapisti, () => { kaynak.style.opacity = '0.25'; });
  I.aletDugmesi(damgaK, 'damga', () => I.asama() === 'defter' && yapisti && !basildi, () => { damgaK.style.opacity = '0.25'; });
  const bekle = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
  return {
    ac: () => {
      goster(kutu, true); pop(kutu, 240);
      if (I.kinoYakin) I.kinoYakin.style.visibility = 'hidden';
      I.dok.style.visibility = 'hidden';
      ziplat(kaynak);
    },
    kare: (h, uc) => {
      if (!h || !uc || I.asama() !== 'defter') return;
      if (h.ad === 'cikartma' && !yapisti && Math.hypot(uc.x - yuva.x, uc.y - yuva.y) <= DEFTER.yuvaCapi * 0.6) {
        yapisti = true; I.birak(h); kaynak.style.visibility = 'hidden'; goster(yapisan, true);
        yapisan.animate([{ scale: '1.25' }, { scale: '.92', offset: 0.6 }, { scale: '1' }], { duration: 220, easing: 'ease-out' });
        I.ses('e-pat', 0.9, 1.1); I.ses('e-cin', 0.6, 1.3); I.yildizSac(yuva, 6); ziplat(damgaK);
      } else if (h.ad === 'damga' && yapisti && !basildi) {
        const d = DEFTER.damgaAlani;
        if (uc.x < d.sol || uc.x > d.sol + d.g || uc.y < d.ust || uc.y > d.ust + d.y) return;
        basildi = true;
        damgaY.goster('damga-basili'); I.ses('d-damga', 1);
        void (async () => {
          await bekle(260); if (!I.calisiyor()) return;
          ortala(iz, uc, DEFTER.izBoyu, DEFTER.izBoyu); iz.style.rotate = Math.round(-14 + Math.random() * 20) + 'deg'; goster(iz, true);
          damgaY.goster('damga'); I.birak(h); damgaK.style.visibility = 'hidden';
          I.parilti(uc, 220); I.yildizSac(uc, 8); I.ses('e-cin', 0.7, 1.4);
          await bekle(900); if (!I.calisiyor()) return;
          goster(kutu, false);
          if (I.kinoYakin) I.kinoYakin.style.visibility = '';
          I.dok.style.visibility = '';
          bitince();
        })();
      }
    },
    kalkinca: t => {
      if (t.ad === 'cikartma' && !yapisti) kaynak.style.opacity = '';
      if (t.ad === 'damga' && !basildi) damgaK.style.opacity = '';
    },
    siradaki: () => (I.asama() !== 'defter' ? [] : [yapisti ? damgaK : kaynak]),
    durum: () => ({ cikartma: yapisti, damga: basildi }),
    test: {
      cikartma: () => I.ekrana(DEFTER.tabaka[0]), yuva: () => I.ekrana(yuva), damga: () => I.ekrana(DEFTER.damgaYeri),
      damgaHedefi: () => I.ekrana(DEFTER.damgaHedefi ?? { x: DEFTER.damgaAlani.sol + DEFTER.damgaAlani.g / 2, y: DEFTER.damgaAlani.ust + DEFTER.damgaAlani.y / 2 }),
    },
  };
}
