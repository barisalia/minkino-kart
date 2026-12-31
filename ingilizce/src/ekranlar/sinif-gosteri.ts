import { TEST_MODU } from '../../../src/ui/dom';
import type { Sahne } from '../sahne-ekran';

const resimler = import.meta.glob<string>('../../pozlar/*.webp', { eager: true, query: '?url', import: 'default' });
const yol = (ad: string) => resimler[`../../pozlar/${ad}.webp`];

// Her hücrenin orijinal nesneye göre soldan ve üstten taşan payı.
// Zıpzıp kitabı geri çevirirken aynı tutuşları ters sırayla izler.
const hareketler = {
  zipzip: { ad: 'kitap', en: 540, boy: 690, sol: 0, ust: 0, sira: [0,1,2,3,4,5,6,7,4,3,2,1] },
  polly: { ad: 'polly', en: 560, boy: 910, sol: 140, ust: 40, sira: [0,1,2,3,4,5,6,7] },
  mino: { ad: 'mino', en: 696, boy: 770, sol: 140, ust: 40, sira: [0,1,2,3,4,5,6,7] },
};
type Kisi = keyof typeof hareketler;
const yukle = async (ad: string) => {
  const img = new Image();
  img.alt = '';
  img.draggable = false;
  img.src = yol(ad);
  await img.decode();
  return img;
};

export function sinifGosterileri(sahne: Sahne) {
  let kapali = false;
  let iptal = () => {};
  const kes = () => iptal();
  sahne.kok.addEventListener('click', kes, true);
  const hazir = new Map<Kisi, Promise<HTMLImageElement[] | null>>();
  function yuklePozlar(id: Kisi) {
    const { ad } = hareketler[id];
    if (!hazir.has(id)) {
      const liste = [ad+'1', ad+'2'];
      if (id === 'mino') liste.push('ucak');
      hazir.set(id, Promise.all(liste.map(yukle)).catch(() => { hazir.delete(id); return null; }));
    }
    return hazir.get(id)!;
  }
  void sahne.geldi.then(() => {
    if (!kapali && !TEST_MODU) for (const id of Object.keys(hareketler) as Kisi[]) void yuklePozlar(id);
  });

  function oyna(id: Kisi, bitir: () => void) {
    kes();
    const nesne = sahne.nesne(id);
    if (!nesne || TEST_MODU || matchMedia('(prefers-reduced-motion: reduce)').matches) { bitir(); return; }
    const { en, boy, sol, ust, sira } = hareketler[id];
    const poz = document.createElement('span');
    poz.className = 'ing-sinif-poz';
    poz.setAttribute('aria-hidden','true');
    Object.assign(poz.style, {
      left: -100 * sol / en + '%', top: -100 * ust / boy + '%',
      width: 100 * (en + 2*sol) / en + '%', height: 100 * (boy + ust) / boy + '%',
    });
    let istek = 0, bitti = false;
    let ucak: HTMLImageElement | undefined;
    iptal = () => {
      bitti = true;
      cancelAnimationFrame(istek);
      ucak?.getAnimations().forEach(a => a.cancel());
      ucak?.remove();
      poz.remove();
      nesne.el.classList.remove('ing-gosteride');
      nesne.kare(0);
      iptal = () => {};
    };
    void yuklePozlar(id).then((sayfalar) => {
      if (kapali || bitti) return;
      if (!sayfalar) { kes(); bitir(); return; }
      const [ilk, son, kagit] = sayfalar;
      poz.append(ilk, son);
      nesne.tam.append(poz);
      nesne.el.classList.add('ing-gosteride');
      let i = 0;
      let basla = performance.now();
      const oynat = (an: number) => {
        if (an >= basla) {
          if (i === sira.length) { kes(); bitir(); return; }
          const k = sira[i++];
          poz.dataset.poz = String(k);
          ilk.hidden = k >= 4;
          son.hidden = k < 4;
          const sayfa = k < 4 ? ilk : son;
          sayfa.style.left = -(k % 2) * 100 + '%';
          sayfa.style.top = -Math.floor(k % 4 / 2) * 100 + '%';
          // Uçak patiden ayrıldığı karede sınıfın koordinatlarına geçer.
          if (id === 'mino' && k === 4) {
            ucak = kagit;
            ucak.className = 'ing-sinif-ucak';
            sahne.bant.append(ucak);
            ucak.animate([
              { left: '56%', top: '58%', rotate: '14deg' },
              { left: '39%', top: '36%', rotate: '9deg', offset: .35 },
              { left: '18%', top: '35%', rotate: '-6deg', offset: .68 },
              { left: '-18%', top: '47%', rotate: '-18deg' },
            ], { duration: 670, fill: 'forwards' });
          }
          const durus = k === 7 ? (id === 'mino' ? 440 : 310) : k === 4 && id === 'polly' ? 180 : 100;
          basla = Math.max(basla + durus, an + durus * .75);
        }
        istek = requestAnimationFrame(oynat);
      };
      oynat(basla);
    });
  }
  return { oyna, birak() { kapali = true; kes(); sahne.kok.removeEventListener('click', kes, true); } };
}

