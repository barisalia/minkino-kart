/** Bir arkadaşın tarifi. Küçükler eşini, büyükler sırayı bulur. */
export const TOPLAR = ['buyuk', 'orta', 'kucuk'] as const;
export const KIYAFET = ['havuc', 'dal', 'atki'] as const;
export const SAPKALAR = ['bere', 'sapka'] as const;
export const DUGMELER = ['dugme', 'yildiz'] as const;
export type Dugme = typeof DUGMELER[number];
export type Parca = typeof TOPLAR[number] | typeof KIYAFET[number] | typeof SAPKALAR[number] | Dugme;
export type KarYasi = 3 | 4 | 5;
export interface KarKaydi {
  tur: number;
  adimlar: Parca[];
  fotograf?: Parca[];
  /** Çocuğun son fotoğraftaki kuşa öğrettiği cevap. */
  ezgi?: Dugme[];
}

export function karYasi(yas: number | null): KarYasi {
  return yas == null || yas <= 3 ? 3 : yas === 4 ? 4 : 5;
}

const DESENLER = {
  3: ['01', '10', '11', '00'],
  4: ['010', '101', '001', '110'],
  5: ['0101', '1100', '1010', '0110', '0011', '1001'],
};

export function ornek(yas: KarYasi, tur: number): Dugme[] {
  const diziler = DESENLER[yas];
  return [...diziler[tur % diziler.length]].map((n) => DUGMELER[Number(n)]);
}

export function siradaki(yas: KarYasi, tur: number, secilen: readonly Parca[]): Parca[] {
  if (secilen.length < TOPLAR.length) return [TOPLAR[secilen.length]];
  if (secilen.length < 6) return KIYAFET.filter((id) => !secilen.includes(id));
  const desen = ornek(yas, tur);
  const i = secilen.length - 6;
  if (i < desen.length) return [desen[i]];
  if (i === desen.length) return [...SAPKALAR];
  return [];
}

export function secenekler(yas: KarYasi, tur: number, adimlar: readonly Parca[]): Parca[] {
  const olasi = siradaki(yas, tur, adimlar);
  if (adimlar.length < 3) {
    const toplar = TOPLAR.slice(adimlar.length, yas === 3 ? adimlar.length + 2 : 3);
    const i = (tur + 1 + adimlar.length) % toplar.length;
    return [...toplar.slice(i), ...toplar.slice(0, i)];
  }
  if (adimlar.length >= 6 && olasi.length === 1) return [...DUGMELER];
  return olasi;
}

/** Geçerli başı koru. Keyfî kayıt hiçbir zaman bir dosya adına dönüşmesin. */
export function karOku(yas: KarYasi, ham?: Partial<KarKaydi> | null): KarKaydi {
  const tur = typeof ham?.tur === 'number' && Number.isSafeInteger(ham.tur) && ham.tur >= 0 ? ham.tur : 0;
  function temizle(adimlar: unknown, no: number) {
    const temiz: Parca[] = [];
    if (Array.isArray(adimlar)) {
      for (const parca of adimlar) {
        if (!siradaki(yas, no, temiz).includes(parca)) break;
        temiz.push(parca);
      }
    }
    return temiz;
  }
  const adimlar = temizle(ham?.adimlar, tur);
  const fotograf = tur ? temizle(ham?.fotograf, tur - 1) : [];
  if (tur && !siradaki(yas, tur - 1, fotograf).length) {
    const kayit: KarKaydi = { tur, adimlar, fotograf };
    const ezgi = ham?.ezgi;
    if (Array.isArray(ezgi) && ezgi.length === ornek(yas, tur - 1).length && [...ezgi].every(d => DUGMELER.includes(d))) {
      kayit.ezgi = [...ezgi];
    }
    return kayit;
  }
  return { tur, adimlar };
}

export function albumEkle(yas: KarYasi, kayit: KarKaydi): KarKaydi {
  if (siradaki(yas, kayit.tur, kayit.adimlar).length) return kayit;
  return { tur: kayit.tur + 1, adimlar: [], fotograf: [...kayit.adimlar] };
}
