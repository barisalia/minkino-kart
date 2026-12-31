import { fonuBeklet } from '../../src/audio/muzik';
import dugme from '../../assets/matematik/muzikli-domino/dugme.webp';
import { golKoprusu, kopruCizimleri } from './gol-koprusu';
import { pirpir } from './gol-pirpir';
import { grupSec } from './muzikli-domino-mantik';

export const dominoDugmesi = dugme;
export const dominoCizimleri = kopruCizimleri;
type Kanca = {kok: HTMLElement; yas: number; soyle: (id: number) => void; nota: (midi: number) => void; sesiAc: () => void};

/**
 * Pırpır ve Domino tek hikâye: üç arkadaş taş köprüden geçip Pırpır'a ulaşır, sonra üçü Pırpır'ın evine giden fenerleri yakar.
 * Pırpır uyuyunca çocuk isterse yeni köprüye geçer. Arada seçilecek ayrı bir oyun ya da mod yok.
 */
export function muzikalDomino(kanca: Kanca) {
  const grup = grupSec(kanca.yas), anahtar = 'minkino-domino-gorunum-' + grup + '-v3';
  let acik: ReturnType<typeof pirpir> | undefined;
  function goster(ad: 'kopru' | 'pirpir') {
    acik?.kapat();
    try {localStorage.setItem(anahtar, ad);} catch { /* Bellekte devam. */ }
    acik = ad === 'pirpir' ? pirpir(kanca.kok, grup, kanca.sesiAc, () => goster('kopru'))
      : golKoprusu({kok: kanca.kok, grup, sesiAc: kanca.sesiAc, soyle: kanca.soyle, nota: kanca.nota, bitti: () => goster('pirpir')});
  }
  let ilk: string | null = null;
  try {ilk = localStorage.getItem(anahtar);} catch { /* İlk giriş */ }
  goster(ilk === 'pirpir' ? 'pirpir' : 'kopru');
  // Menü ezgisi hayvanların sesine karışmasın.
  fonuBeklet(true);
  return {ipucu: () => acik?.ipucu(), duraklat: (bekle: boolean) => acik?.duraklat(bekle),
    kapat: () => {acik?.kapat(); acik = undefined; fonuBeklet(false);}};
}
