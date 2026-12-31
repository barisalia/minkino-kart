import { karistir } from '../ui/dom';
import { sorular } from './katalog';
import { soruBasamagi, TUR_SORU_SAYISI } from './kurallar';
import { dogruIndeks } from './soru';
import type { Soru, Yas } from './types';

/** Seçeneklerin yerini karıştırır; `dogru` yeni sıra numarası olur. */
export function soruHazirla(s: Soru, rnd: () => number = Math.random): Soru {
  if (s.tip === 'HAFIZA') return { ...s };
  const d = dogruIndeks(s);
  const sira = karistir(s.kartlar.map((_, i) => i), rnd);
  return { ...s, kartlar: sira.map((i) => s.kartlar[i]), dogru: sira.indexOf(d) };
}

/** Yeni yer → eski yer. Aynı noktaya peş peşe basmak doğru cevap getirmesin. */
export function tekrarSirasi(adet: number, dogru: number, yanlis: number, rnd: () => number = Math.random): number[] {
  const yerler = Array.from({ length: adet }, (_, i) => i);
  const hedefler = yerler.filter(i => i !== dogru && i !== yanlis);
  if (!hedefler.length) return yerler;
  const hedef = hedefler[Math.floor(rnd() * hedefler.length)];
  const sira = karistir(yerler.filter(i => i !== dogru), rnd);
  sira.splice(hedef, 0, dogru);
  // Yerinde kalan bir kartı başka bir yanlış kartla değiştir. Hedefe dokunma.
  for (const i of yerler) {
    if (sira[i] !== i) continue;
    const j = yerler.find(k => k !== i && k !== hedef)!;
    [sira[i], sira[j]] = [sira[j], sira[i]];
  }
  return sira;
}

/**
 * Bir tur için 8 soru seçer: çeşitli tipler, en çok 1 HAFIZA,
 * aynı tip arka arkaya gelmemeye çalışır, HAFIZA ilk soru olmaz.
 */
export function turOlustur(yas: Yas, tema: string, rnd: () => number = Math.random, adet = TUR_SORU_SAYISI): Soru[] {
  const havuz = karistir(sorular(yas, tema), rnd);
  if (havuz.length === 0) return [];
  const secilen: Soru[] = [];
  let hafiza = 0;
  const kalan = havuz.filter((s) => {
    if (s.tip !== 'HAFIZA') return true;
    if (hafiza++ < 1) return true;
    return false;
  });
  const kademeli = yas >= 5 && adet >= 3;
  if (kademeli) {
    // Her basamaktan en az bir soru ayır. Kalan yerler karışık havuzdan
    // dolsun, hafıza sırf türü az diye her turda zorunlu olmasın.
    const ayrilan: Soru[] = [];
    for (const basamak of [1, 2, 3]) {
      const i = kalan.findIndex(s => soruBasamagi(s) === basamak);
      if (i >= 0) ayrilan.push(kalan.splice(i, 1)[0]);
    }
    kalan.splice(adet - ayrilan.length);
    kalan.unshift(...ayrilan);
    kalan.sort((a, b) => soruBasamagi(a) - soruBasamagi(b));
  }
  while (secilen.length < adet && kalan.length) {
    const son = secilen[secilen.length - 1]?.tip;
    const basamak = soruBasamagi(kalan[0]);
    let i = kalan.findIndex((s) => (!kademeli || soruBasamagi(s) === basamak)
      && s.tip !== son && !(secilen.length === 0 && s.tip === 'HAFIZA'));
    if (i < 0) i = 0;
    secilen.push(kalan.splice(i, 1)[0]);
  }
  // Havuz küçükse baştan tekrar doldur
  let j = 0;
  while (secilen.length < adet) secilen.push(havuz[j++ % havuz.length]);
  return secilen.map((s) => soruHazirla(s, rnd));
}
