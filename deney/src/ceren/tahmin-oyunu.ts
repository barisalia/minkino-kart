// Batar mı, yüzer mi? · tahminin karşılığı (Barış, 14 Aralık: "yanlış cevap verince hiçbir şey olmuyor, oyun gibi değil").
// Tutan tahminde yıldız yerine uçar. Tutmayanda yıldız suya düşüp batar, su Kino'nun yüzüne sıçrar, Kino hapşurur.
// Önceki nesneyi yeniden deneyen çocuk düşen yıldızı geri kazanır.
import type { Nesne } from '../deney-mantik';
import { LEGEN, SU_TABANI, SU_YUZEYI, type Nokta } from './kurallar';
import { parca, yer } from './cizimler';
import { AZ_HAREKET, bekle, kaydir, poz, zipla, type Sahne } from './sahne';
import { sicrama } from './suda-tepki';
import { efekt } from './ses';
import { HAPSU } from './hareketler';

const SKOR = { x: 1185, y: 118, w: 400, h: 76 };
const BOY = 68;

export function tahminYildizlari(s: Sahne, sayi: number) {
  const { kok } = s;
  const sira = yer(document.createElement('div'), SKOR);
  sira.className = 'by-skor';
  sira.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < sayi; i++) sira.append(document.createElement('i'));
  kok.append(sira);
  const yuvalar = new Map<Nesne, HTMLElement>();
  const yuvaYeri = (e: HTMLElement): Nokta => {
    const r = e.getBoundingClientRect(), k = kok.getBoundingClientRect();
    return { x: ((r.left + r.width / 2 - k.left) / k.width) * 1672, y: ((r.top + r.height / 2 - k.top) / k.height) * 941 };
  };
  const yildiz = (n: Nokta) => {
    const y = yer(parca('by-yildiz', 'by-ucan-yildiz'), { x: n.x - BOY / 2, y: n.y - BOY / 2, w: BOY, h: BOY });
    kok.append(y);
    return y;
  };

  async function tuttu(yuva: HTMLElement, nesne: Nokta) {
    const y = yildiz(nesne);
    efekt('pirilti');
    if (!AZ_HAREKET) y.animate([{ rotate: '0deg', scale: '.4' }, { scale: '1.7', offset: .35 }, { rotate: '360deg', scale: '1' }], { duration: 750, easing: 'ease-out' });
    await kaydir(y, nesne, yuvaYeri(yuva), 750, 150);
    y.remove();
    if (!s.canli()) return;
    yuva.classList.add('dolu');
    efekt('ting');
    zipla(yuva);
  }

  async function tutmadi(yuva: HTMLElement) {
    const bas = yuvaYeri(yuva), su = { x: LEGEN.x + LEGEN.w * .72, y: SU_YUZEYI };
    const y = yildiz(bas);
    efekt('boing');
    if (!AZ_HAREKET) y.animate([{ rotate: '0deg' }, { rotate: '-540deg' }], { duration: 620 });
    await kaydir(y, bas, su, 620, 110, 'ease-in');
    if (!s.canli()) return;
    efekt('su');
    sicrama(kok, su.x, 1.5);
    const yuz = { x: 1345, y: 440 };
    poz(s.kino, 'kino-gozluk', 'saskin', 900);
    if (!AZ_HAREKET) for (let i = 0; i < 7; i++) {
      const boy = 20 + (i % 3) * 8;
      const d = yer(document.createElement('i'), { x: su.x - boy / 2, y: su.y - boy / 2, w: boy, h: boy });
      d.className = 'by-damla'; kok.append(d);
      void bekle(i * 45).then(() => kaydir(d, su, { x: yuz.x - 75 + (i * 53) % 150, y: yuz.y - 60 + (i * 37) % 120 }, 430, 150)).then(() => d.remove());
    }
    void kaydir(y, su, { x: su.x + 24, y: SU_TABANI - 20 }, 900, 0, 'ease-in').then(() => { efekt('blup'); y.style.opacity = '0'; y.style.transition = 'opacity .4s'; return bekle(420); }).then(() => y.remove());
    await bekle(620);
    if (!s.canli()) return;
    for (const { poz: p, ms } of HAPSU) {
      if (!s.canli()) return;
      poz(s.kino, 'kino-gozluk', p);
      if (p === 'hapsu-5') efekt('puf');
      await bekle(ms);
    }
    if (s.canli()) poz(s.kino, 'kino-gozluk', 'bekle');
  }

  return {
    /** Sonuç görüldü: yıldız kazanılır ya da suya düşer. */
    sonuc(n: Nesne, dogru: boolean, yer: Nokta) {
      let yuva = yuvalar.get(n);
      if (!yuva) {
        yuva = sira.children[yuvalar.size] as HTMLElement | undefined;
        if (!yuva) { yuva = document.createElement('i'); sira.append(yuva); }
        yuvalar.set(n, yuva);
      }
      if (dogru) return yuva.classList.contains('dolu') ? Promise.resolve() : tuttu(yuva, yer);
      yuva.classList.remove('dolu');
      return tutmadi(yuva);
    },
    kaldir() { sira.remove(); },
  };
}
