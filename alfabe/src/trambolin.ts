import { resim } from './resimler';
import { panoAdi, panoResmi } from './pano-sozcukleri';
import './trambolin.css';

// Hece Trambolini'nin sahnesi (14 Aralık 2026, düzeltme turu: "niye zıplıyoruz, nereye dokunacağım?").
// Soldaki kütükte bekleyen arkadaş karşı kütüğe geçmek ister. Arada sözcüğün hecesi kadar trambolin vardır (boşta duran
// fazladan trambolin yok); her trambolinde kendi hecesi yazar, sıradaki parlar. Son heceden sonra arkadaş karşıya kendi atlar.
export function trambolinKur(kok: HTMLElement, kelime: string, parcalar: string[], yer: number, sec: (i: number) => void) {
  const adet = parcalar.length;
  const BAS = 27, SON = 91;
  kok.innerHTML = '<div class="tr-saha" style="--adet:' + adet + '"><span class="tr-kutuk" style="left:' + BAS + '%" aria-hidden="true"></span><span class="tr-kutuk tr-karsi" style="left:' + SON + '%" aria-hidden="true"></span>' +
    '<span class="tr-golge" aria-hidden="true"></span><div class="tr-yolcu"><img class="tr-nesne" alt="' + panoAdi(kelime) + '" src="' + panoResmi(kelime) + '" draggable="false"></div></div>';
  const saha = kok.querySelector<HTMLElement>('.tr-saha')!;
  const yolcu = saha.querySelector<HTMLElement>('.tr-yolcu')!;
  const golge = saha.querySelector<HTMLElement>('.tr-golge')!;
  const basamak = (i: number) => i < 0 ? BAS : i >= adet ? SON : BAS + (SON - BAS) * (i + 1) / (adet + 1);
  const kisa = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let kapali = false, kilit = false, sira = yer;
  const animasyonlar = new Set<Animation>();
  function oynat(el: Element, kareler: Keyframe[], ayarlar: KeyframeAnimationOptions) {
    const anim = el.animate(kareler, ayarlar); animasyonlar.add(anim);
    return anim.finished.catch(() => {}).then(() => { animasyonlar.delete(anim); });
  }
  const dugmeler = parcalar.map((hece, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tr-yay'; b.style.left = basamak(i) + '%';
    b.setAttribute('aria-label', (i + 1) + '. trambolin');
    b.innerHTML = '<img alt="" draggable="false" class="tr-ayaklar" src="' + resim('hece-yay') + '"><span class="tr-zemin"><b></b></span>';
    b.querySelector('b')!.textContent = hece;
    b.onclick = () => { if (!kilit && !kapali) sec(i); };
    saha.append(b); return b;
  });
  function goster() {
    yolcu.style.left = golge.style.left = basamak(sira - 1) + '%';
    dugmeler.forEach((b, i) => {
      b.disabled = kilit || i < sira;
      const sonraki = !kilit && i === sira;
      b.classList.toggle('tr-siradaki', sonraki);
      b.classList.toggle('tr-gecti', i < sira);
      if (sonraki) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }
  goster();
  /** Yolcu bulunduğu yerden `hedef` basamağına kavis çizerek iner; indiği yüzey esner. */
  function ucur(hedef: number) {
    const dx = (basamak(sira - 1) - basamak(hedef)) * saha.clientWidth / 100;
    sira = hedef + 1; goster();
    const yuk = Math.max(0, Math.min(saha.clientHeight * .34, saha.clientHeight * .61 - parseFloat(getComputedStyle(yolcu).bottom) - yolcu.offsetHeight));
    const sure = kisa ? 1 : 680, ayarlar = { duration: sure, easing: 'linear' };
    const konum = (x: number, y: number) => 'translate(calc(-50% + ' + x + 'px), ' + y + 'px)';
    void oynat(golge, Array.from({ length: 15 }, (_, n) => {
      const t = n / 14, h = 4 * t * (1 - t);
      return { transform: konum(dx * (1 - t), 0) + ' scaleX(' + (1 - h * .55) + ')', opacity: .5 - h * .31 };
    }), ayarlar);
    const isler = [oynat(yolcu, Array.from({ length: 29 }, (_, n) => {
      const t = n / 28, h = 4 * t * (1 - t);
      return { transform: konum(dx * (1 - t), -yuk * h) + ' rotate(' + (h * 8 * (dx ? 1 : 0)) + 'deg)' };
    }), ayarlar)];
    const yay = dugmeler[hedef];
    if (yay && !kisa) isler.push(oynat(yay, [{ scale: '1 1' }, { scale: '1.04 .78', offset: .38 }, { scale: '1 1.05', offset: .7 }, { scale: '1 1' }], { duration: 340, delay: sure - 60, easing: 'ease-out' }));
    return Promise.all(isler);
  }
  const bitince = (is: Promise<unknown>, fn: () => void, ac: boolean) => void is.then(() => { if (kapali) return; if (ac) kilit = false; goster(); fn(); });
  return {
    zipla(i: number, fn: () => void) { kilit = true; bitince(ucur(i), fn, true); },
    karsiyaGec(fn: () => void) { kilit = true; bitince(ucur(adet), fn, false); },
    /** Hedef kendini gösterir: yolcu olduğu yerde, sıradaki trambolin de yerinde hoplar. */
    goster() {
      const b = dugmeler[sira];
      if (kilit || !b) return;
      if (kisa) return b;
      void oynat(b, [{ translate: '0 0' }, { translate: '0 -22px', offset: .3 }, { translate: '0 0', offset: .5 }, { translate: '0 -12px', offset: .72 }, { translate: '0 0' }], { duration: 950, easing: 'ease-in-out' });
      return b;
    },
    yanlis(i: number) {
      const b = dugmeler[i];
      if (b && !kisa) void oynat(b, [{ rotate: '0deg' }, { rotate: '-4deg', offset: .25 }, { rotate: '4deg', offset: .6 }, { rotate: '0deg' }], { duration: 380 });
    },
    kapat() { kapali = true; animasyonlar.forEach(a => a.cancel()); animasyonlar.clear(); },
  };
}
