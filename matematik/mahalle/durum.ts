// Minkino Matematik · Mahalle Ortak Durum ve Besleme Çekirdeği
// 2. Rapor: Her oyun bir öncekinden sayı, renk, alet ya da hata hatırası alır.

export type BalonRengi = 'kirmizi' | 'mavi' | 'yesil';
export type Seviye = 'kucuk' | 'buyuk';
export type OyunId =
  | 'dolmus'
  | 'misir'
  | 'balon'
  | 'havalan'
  | 'gulumseyin'
  | 'dans'
  | 'yol'
  | 'tepsi'
  | 'limonata'
  | 'tahterevalli'
  | 'ucurtma'
  | 'cizmeler'
  | 'sal'
  | 'kopru'
  | 'merdiven'
  | 'dal'
  | 'deste'
  | 'mektup'
  | 'kapi'
  | 'paket'
  | 'asansor';
export type EkranId =
  | 'harita'
  | OyunId
  | 'final'
  | 'final-piknik'
  | 'final-dere'
  | 'final-buyuk'
  | 'serbest'
  | 'seferler';
export type SeferId = 'misafir' | 'konser' | 'paket' | 'yagmur' | 'fotograf';

export interface SeferTanimi {
  id: SeferId;
  adTr: string;
  adEn: string;
  zincir: readonly [OyunId, OyunId, OyunId];
}

export const SEFERLER: readonly SeferTanimi[] = [
  {
    id: 'misafir',
    adTr: 'Misafir Geldi',
    adEn: 'Guests Arrived',
    zincir: ['dolmus', 'tepsi', 'limonata'],
  },
  {
    id: 'konser',
    adTr: 'Balkon Konseri',
    adEn: 'Balcony Concert',
    zincir: ['balon', 'havalan', 'dans'],
  },
  {
    id: 'paket',
    adTr: 'Duru’ya Paket',
    adEn: 'Package for Duru',
    zincir: ['tahterevalli', 'sal', 'dal'],
  },
  {
    id: 'yagmur',
    adTr: 'Yağmur Sonrası',
    adEn: 'After the Rain',
    zincir: ['cizmeler', 'yol', 'kopru'],
  },
  {
    id: 'fotograf',
    adTr: 'Fotoğraf Günü',
    adEn: 'Photo Day',
    zincir: ['deste', 'asansor', 'gulumseyin'],
  },
];

let aktifSeferDurumu: { id: SeferId; adim: number; bitti: boolean } | null = null;

export function seferBaslat(id: SeferId) {
  aktifSeferDurumu = { id, adim: 0, bitti: false };
}

export function seferIptal() {
  aktifSeferDurumu = null;
}

export function seferDurumu() {
  return aktifSeferDurumu;
}

export function seferBittiMi(): boolean {
  return Boolean(aktifSeferDurumu?.bitti);
}

export function seferIlerlet(): EkranId | null {
  if (!aktifSeferDurumu) return null;
  const tanim = SEFERLER.find((s) => s.id === aktifSeferDurumu!.id);
  if (!tanim) return null;
  aktifSeferDurumu.adim++;
  if (aktifSeferDurumu.adim >= tanim.zincir.length) {
    aktifSeferDurumu.bitti = true;
    return 'seferler';
  }
  return tanim.zincir[aktifSeferDurumu.adim];
}

export interface BozukFotoHatirasi {
  kisiler?: Array<'bulut' | 'lokum' | 'mino'>;
  dagilim: number[];
  renkler: BalonRengi[];
  hedef: number;
  tarih: number;
}

export interface MahalleKaydi {
  s: 1;
  biten: OyunId[];
  hat1FinalIzlendi: boolean;
  hat2FinalIzlendi: boolean;
  hat3FinalIzlendi: boolean;
  hat4FinalIzlendi: boolean;
  akan: {
    kisiSayisi: number;
    balonRenkleri: BalonRengi[];
    dansCekirdegi: BalonRengi[];
  };
  hataHatiralari: {
    bozukFoto?: BozukFotoHatirasi;
    eldivenSayisi: number;
    papyonluOrdek: boolean;
  };
}

const KAYIT_ANAHTARI = 'minkino-mat-mahalle-v1';

const varsayilanKayit = (seviye: Seviye): MahalleKaydi => ({
  s: 1,
  biten: [],
  hat1FinalIzlendi: false,
  hat2FinalIzlendi: false,
  hat3FinalIzlendi: false,
  hat4FinalIzlendi: false,
  akan: {
    kisiSayisi: seviye === 'buyuk' ? 6 : 4,
    balonRenkleri: ['kirmizi', 'mavi'],
    dansCekirdegi: seviye === 'buyuk' ? ['kirmizi', 'kirmizi', 'mavi'] : ['kirmizi', 'mavi'],
  },
  hataHatiralari: {
    eldivenSayisi: 0,
    papyonluOrdek: false,
  },
});

const sorgu = new URLSearchParams(location.search);

function ilkDil(): 'tr' | 'en' {
  const q = sorgu.get('lang') || sorgu.get('dil');
  if (q === 'en' || q === 'tr') return q;
  try {
    return localStorage.getItem('minkino-dil') === 'en' ? 'en' : 'tr';
  } catch {
    return 'tr';
  }
}

function ilkSeviye(): Seviye {
  const q = sorgu.get('seviye');
  if (q === 'buyuk' || q === 'kucuk') return q;
  const yasParam = Number(sorgu.get('yas'));
  if (yasParam >= 5) return 'buyuk';
  if (yasParam >= 2 && yasParam <= 4) return 'kucuk';
  try {
    const kayit = JSON.parse(localStorage.getItem('minkino-kartlar-v1') || '{}') as { yas?: number };
    const menuYas = Number(localStorage.getItem('minkino-menu-yas') || kayit.yas || 4);
    return menuYas >= 5 ? 'buyuk' : 'kucuk';
  } catch {
    return 'kucuk';
  }
}

export let aktifDil: 'tr' | 'en' = ilkDil();
export let aktifSeviye: Seviye = ilkSeviye();

export const enMi = () => aktifDil === 'en';
export const buyukMu = () => aktifSeviye === 'buyuk';
export const tr = (turkce: string, ingilizce: string) => (aktifDil === 'en' ? ingilizce : turkce);

export function dilDegistir(yeni: 'tr' | 'en') {
  aktifDil = yeni;
  document.documentElement.lang = yeni;
  try {
    localStorage.setItem('minkino-dil', yeni);
  } catch {
    /* gizli sekme */
  }
}

export function seviyeDegistir(yeni: Seviye) {
  aktifSeviye = yeni;
  const yas = yeni === 'buyuk' ? 5 : 4;
  try {
    localStorage.setItem('minkino-menu-yas', String(yas));
  } catch {
    /* gizli sekme */
  }
}

export function kayitOku(): MahalleKaydi {
  const temel = varsayilanKayit(aktifSeviye);
  try {
    const ham = localStorage.getItem(KAYIT_ANAHTARI);
    if (!ham) return temel;
    const j = JSON.parse(ham) as Partial<MahalleKaydi>;
    const biten = Array.isArray(j.biten)
      ? j.biten.filter((x): x is OyunId =>
          [
            'dolmus',
            'misir',
            'balon',
            'havalan',
            'gulumseyin',
            'dans',
            'yol',
            'tepsi',
            'limonata',
            'tahterevalli',
            'ucurtma',
            'cizmeler',
            'sal',
            'kopru',
            'merdiven',
            'dal',
            'deste',
            'mektup',
            'kapi',
            'paket',
            'asansor',
          ].includes(String(x)),
        )
      : [];
    const kisiSayisi = typeof j.akan?.kisiSayisi === 'number' && j.akan.kisiSayisi >= 2 && j.akan.kisiSayisi <= 8
      ? j.akan.kisiSayisi
      : temel.akan.kisiSayisi;
    const balonRenkleri = Array.isArray(j.akan?.balonRenkleri) && j.akan.balonRenkleri.length
      ? j.akan.balonRenkleri.filter((r): r is BalonRengi => r === 'kirmizi' || r === 'mavi' || r === 'yesil')
      : temel.akan.balonRenkleri;
    const dansCekirdegi = Array.isArray(j.akan?.dansCekirdegi) && j.akan.dansCekirdegi.length >= 2
      ? j.akan.dansCekirdegi.filter((r): r is BalonRengi => r === 'kirmizi' || r === 'mavi' || r === 'yesil')
      : temel.akan.dansCekirdegi;
    return {
      s: 1,
      biten: [...new Set(biten)],
      hat1FinalIzlendi: j.hat1FinalIzlendi === true,
      hat2FinalIzlendi: j.hat2FinalIzlendi === true,
      hat3FinalIzlendi: j.hat3FinalIzlendi === true,
      hat4FinalIzlendi: j.hat4FinalIzlendi === true,
      akan: {
        kisiSayisi,
        balonRenkleri: balonRenkleri.length ? balonRenkleri : temel.akan.balonRenkleri,
        dansCekirdegi: dansCekirdegi.length >= 2 ? dansCekirdegi : temel.akan.dansCekirdegi,
      },
      hataHatiralari: {
        bozukFoto: j.hataHatiralari?.bozukFoto,
        eldivenSayisi: Number(j.hataHatiralari?.eldivenSayisi) || 0,
        papyonluOrdek: j.hataHatiralari?.papyonluOrdek === true,
      },
    };
  } catch {
    return temel;
  }
}

export function kayitYaz(k: MahalleKaydi) {
  try {
    localStorage.setItem(KAYIT_ANAHTARI, JSON.stringify(k));
  } catch {
    /* gizli sekme */
  }
}

export function oyunTamamla(id: OyunId, guncelle?: (k: MahalleKaydi) => void): MahalleKaydi {
  const k = kayitOku();
  if (!k.biten.includes(id)) k.biten.push(id);
  guncelle?.(k);
  kayitYaz(k);
  return k;
}

export function kaydiSifirla(): MahalleKaydi {
  const t = varsayilanKayit(aktifSeviye);
  kayitYaz(t);
  return t;
}

export const HAT1_SIRASI: readonly OyunId[] = ['dolmus', 'misir', 'balon', 'havalan', 'gulumseyin', 'dans'];
export const HAT2_SIRASI: readonly OyunId[] = ['yol', 'tepsi', 'limonata', 'tahterevalli', 'ucurtma'];
export const HAT3_SIRASI: readonly OyunId[] = ['cizmeler', 'sal', 'kopru', 'merdiven', 'dal'];
export const HAT4_SIRASI: readonly OyunId[] = ['deste', 'mektup', 'kapi', 'paket', 'asansor'];

export function siradakiOyun(k: MahalleKaydi): OyunId | 'final' | 'final-piknik' | 'final-dere' | 'final-buyuk' {
  for (const id of HAT1_SIRASI) {
    if (!k.biten.includes(id)) return id;
  }
  if (!k.hat1FinalIzlendi) return 'final';
  for (const id of HAT2_SIRASI) {
    if (!k.biten.includes(id)) return id;
  }
  if (!k.hat2FinalIzlendi) return 'final-piknik';
  for (const id of HAT3_SIRASI) {
    if (!k.biten.includes(id)) return id;
  }
  if (!k.hat3FinalIzlendi) return 'final-dere';
  for (const id of HAT4_SIRASI) {
    if (!k.biten.includes(id)) return id;
  }
  return 'final-buyuk';
}

export function sonrakiOyun(suAn: OyunId): OyunId | 'final' {
  const i = HAT1_SIRASI.indexOf(suAn);
  if (i < 0 || i >= HAT1_SIRASI.length - 1) return 'final';
  return HAT1_SIRASI[i + 1];
}

export function balonResmi(renk: BalonRengi): string {
  if (renk === 'kirmizi') return '/assets/matematik/ortak/balon-kirmizi.webp';
  if (renk === 'mavi') return '/assets/matematik/balon/balon-1.webp';
  return '/assets/matematik/balon/balon-4.webp';
}

export function balonRenkAdi(renk: BalonRengi): string {
  if (renk === 'kirmizi') return tr('Kırmızı', 'Red');
  if (renk === 'mavi') return tr('Mavi', 'Blue');
  return tr('Yeşil', 'Green');
}
