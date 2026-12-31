/**
 * Dost karakterler (1.2 planı madde 4; yönetici 25 Kasım 2026) · DOM'suz veri ve saf mantık.
 * Birim testi: tests/unit/ingilizce-dost.test.ts.
 *
 * Her karakterin sohbeti üç bölüme büyür; her gelişte sıradaki bölüm açılır:
 *   1. Tanışma: bugünkü sohbet (sohbet-veri.ts). Karakterin "sevdiğin" sorusu hep içindedir; cevabı saklanır.
 *   2. Oyun: karakterin bilmeceleri ("It says moo. Who is it?"); doğru resmi bulana dek dener.
 *   3. Hediye: karakter bir kutu getirir; içinden çocuğun sevdiği şey çıkar ("You like apples! This is for you!").
 * Karakter çocuğu hatırlar: saklanan seçim bir sonraki sohbetin başında geri gelir ("You like apples!").
 * Dostluk kalbi her biten sohbette bir dilim dolar (üç dilim); dolunca karakter "We are best friends!" der.
 * Kalbin ve hediyelerin çizimleri gelene dek kalp CSS ile, hediye kutusu sürpriz kutusuyla, hediye de sevilen şeyin
 * resmiyle durur. Çizim adları (Astra): ingilizce/dost/kalp-0…3, ingilizce/dost/hediye-<karakter>.
 * Cümleler kısa ve gerçek (3–4 yaş); her cümle karakterin kendi sesiyle, ayrı kayıt.
 */
import type { SesMetni } from './icerik';
import { SOHBETLER, type Soz, type Sohbet, type SohbetKarakteri } from './sohbet-veri';

export interface Bilmece {
  id: string;
  en: string;
  tr: string;
  /** doğru cevabın kelimesi (resim kelime/<id>) */
  dogru: string;
  /** öbür iki kart */
  yanlis: readonly [string, string];
  /** doğru bulununca karakterin sözü */
  evet: Soz;
}

export interface DostVerisi {
  /** tanışmada hep sorulan "sevdiğin" sorusu (sohbet-veri.ts havuzundaki kimlik); cevabı hatırlanır */
  favori: string;
  /** hatırlanan cevaba göre söz ("You like apples!") */
  hatirla: Readonly<Record<string, Soz>>;
  oyun: { giris: Soz; tekrar: Soz; bilmeceler: readonly Bilmece[] };
  hediye: { giris: Soz; ver: Soz };
  /** kalp dolunca */
  dost: Soz;
}

const s = (en: string, tr: string): Soz => ({ en, tr });
const b = (id: string, en: string, tr: string, dogru: string, yanlis: [string, string], evet: Soz): Bilmece => ({ id, en, tr, dogru, yanlis, evet });
const ORTAK = {
  hediye: { giris: s('I have a present for you!', 'Sana bir hediyem var!'), ver: s('This is for you!', 'Bu senin için!') },
  dost: s('We are best friends!', 'Biz en iyi arkadaşız!'),
  tekrar: s('Hmm, no! Try again!', 'Hımm, değil! Bir daha dene!'),
  giris: s("Let's play a game! Guess what it is!", 'Hadi bir oyun oynayalım! Bil bakalım ne?'),
};

export const DOSTLAR: Readonly<Record<SohbetKarakteri, DostVerisi>> = {
  polly: {
    favori: 'hayvan',
    hatirla: { cow: s('You like cows! Moo!', 'İnekleri seviyorsun! Möö!'), duck: s('You like ducks! Quack!', 'Ördekleri seviyorsun! Vak!'), cat: s('You like cats! Meow!', 'Kedileri seviyorsun! Miyav!') },
    oyun: {
      giris: ORTAK.giris, tekrar: ORTAK.tekrar,
      bilmeceler: [
        b('moo', 'It says moo. Who is it?', 'Möö der. Kim o?', 'cow', ['sheep', 'duck'], s('Yes! A cow! Moo!', 'Evet! İnek! Möö!')),
        b('gece', 'It is in the sky at night. What is it?', 'Gece gökyüzündedir. Nedir o?', 'moon', ['sun', 'car'], s('Yes! The moon!', 'Evet! Ay!')),
        b('sicak', 'It is yellow. It is hot. What is it?', 'Sarıdır. Sıcaktır. Nedir o?', 'sun', ['moon', 'snow'], s('Yes! The sun!', 'Evet! Güneş!')),
        b('kanat', 'It has wings. It can fly. What is it?', 'Kanatları var. Uçabilir. Nedir o?', 'bird', ['fish', 'dog'], s('Yes! A bird, like me!', 'Evet! Bir kuş, benim gibi!')),
      ],
    },
    hediye: ORTAK.hediye, dost: ORTAK.dost,
  },
  mino: {
    favori: 'meyve',
    hatirla: { apple: s('You like apples!', 'Elmaları seviyorsun!'), banana: s('You like bananas!', 'Muzları seviyorsun!'), grapes: s('You like grapes!', 'Üzümleri seviyorsun!') },
    oyun: {
      giris: ORTAK.giris, tekrar: ORTAK.tekrar,
      bilmeceler: [
        b('muz', 'It is long and yellow. What is it?', 'Uzun ve sarıdır. Nedir o?', 'banana', ['apple', 'grapes'], s('Yes! A banana!', 'Evet! Muz!')),
        b('sut', 'It is white. It comes from cows. What is it?', 'Beyazdır. İneklerden gelir. Nedir o?', 'milk', ['water', 'egg'], s('Yes! Milk!', 'Evet! Süt!')),
        b('havuc', 'It is orange. Rabbits love it. What is it?', 'Turuncudur. Tavşanlar bayılır. Nedir o?', 'carrot', ['potato', 'tomato'], s('Yes! A carrot! Crunch!', 'Evet! Havuç! Kıtır!')),
        b('uzum', 'They are small and green. What are they?', 'Küçük ve yeşiller. Nedir bunlar?', 'grapes', ['cherry', 'lemon'], s('Yes! Grapes!', 'Evet! Üzüm!')),
      ],
    },
    hediye: ORTAK.hediye, dost: ORTAK.dost,
  },
  zipzip: {
    favori: 'oyuncak',
    hatirla: { ball: s('You like balls! Kick!', 'Topları seviyorsun! Vur!'), kite: s('You like kites!', 'Uçurtmaları seviyorsun!'), robot: s('You like robots! Beep!', 'Robotları seviyorsun! Bip!') },
    oyun: {
      giris: ORTAK.giris, tekrar: ORTAK.tekrar,
      bilmeceler: [
        b('tekme', 'You kick it. What is it?', 'Ona tekme atarsın. Nedir o?', 'ball', ['kite', 'drum'], s('Yes! A ball! Kick!', 'Evet! Top! Vur!')),
        b('ruzgar', 'It flies in the wind. What is it?', 'Rüzgârda uçar. Nedir o?', 'kite', ['ball', 'train'], s('Yes! A kite!', 'Evet! Uçurtma!')),
        b('cufcuf', 'It goes choo choo. What is it?', 'Çuf çuf diye ses çıkarır. Nedir o?', 'train', ['car', 'boat'], s('Yes! A train!', 'Evet! Tren!')),
        b('bum', 'It goes boom, boom. What is it?', 'Bum bum diye ses çıkarır. Nedir o?', 'drum', ['doll', 'bike'], s('Yes! A drum!', 'Evet! Davul!')),
      ],
    },
    hediye: ORTAK.hediye, dost: ORTAK.dost,
  },
  lokum: {
    favori: 'battaniye',
    hatirla: { pink: s('You like pink!', 'Pembeyi seviyorsun!'), blue: s('You like blue!', 'Maviyi seviyorsun!'), purple: s('You like purple!', 'Moru seviyorsun!') },
    oyun: {
      giris: ORTAK.giris, tekrar: ORTAK.tekrar,
      bilmeceler: [
        b('uyku', 'You sleep in it. What is it?', 'İçinde uyursun. Nedir o?', 'bed', ['chair', 'table'], s('Yes! A bed!', 'Evet! Yatak!')),
        b('pirilti', 'It twinkles at night. What is it?', 'Gece pırıl pırıl parlar. Nedir o?', 'star', ['sun', 'cloud'], s('Yes! A star!', 'Evet! Yıldız!')),
        b('sarilma', 'It is soft. You hug it. What is it?', 'Yumuşacıktır. Ona sarılırsın. Nedir o?', 'teddy-bear', ['robot', 'car'], s('Yes! A teddy bear!', 'Evet! Oyuncak ayı!')),
        b('mee', 'It says baa. Who is it?', 'Mee der. Kim o?', 'lamb', ['cow', 'cat'], s('Yes! A lamb, like Kuzu!', 'Evet! Bir kuzu, Kuzu gibi!')),
      ],
    },
    hediye: ORTAK.hediye, dost: ORTAK.dost,
  },
  kino: {
    favori: 'tasit',
    hatirla: { boat: s('You like boats!', 'Tekneleri seviyorsun!'), train: s('You like trains! Choo choo!', 'Trenleri seviyorsun! Çuf çuf!'), rocket: s('You like rockets!', 'Roketleri seviyorsun!') },
    oyun: {
      giris: ORTAK.giris, tekrar: ORTAK.tekrar,
      bilmeceler: [
        b('bal', 'Big and brown. It loves honey. Who is it?', 'Kocaman ve kahverengi. Bala bayılır. Kim o?', 'bear', ['lion', 'mouse'], s('Yes! A bear!', 'Evet! Ayı!')),
        b('kurek', 'It goes on the water. What is it?', 'Suyun üstünde gider. Nedir o?', 'boat', ['bus', 'plane'], s('Yes! A boat!', 'Evet! Tekne!')),
        b('ay', 'It goes to the moon. What is it?', "Ay'a gider. Nedir o?", 'rocket', ['train', 'bike'], s('Yes! A rocket! Whoosh!', 'Evet! Roket! Vıın!')),
        b('agac', 'Tall and green. Birds live in it. What is it?', 'Uzun ve yeşil. Kuşlar içinde yaşar. Nedir o?', 'tree', ['flower', 'grass'], s('Yes! A tree!', 'Evet! Ağaç!')),
      ],
    },
    hediye: ORTAK.hediye, dost: ORTAK.dost,
  },
  ceren: {
    favori: 'sayi',
    hatirla: { one: s('You like number one!', 'Bir sayısını seviyorsun!'), two: s('You like number two!', 'İki sayısını seviyorsun!'), three: s('You like number three!', 'Üç sayısını seviyorsun!') },
    oyun: {
      giris: s("Let's play a number game!", 'Hadi bir sayı oyunu oynayalım!'), tekrar: s('Hmm, no! Count again!', 'Hımm, değil! Bir daha say!'),
      bilmeceler: [
        b('goz', 'How many eyes do you have?', 'Kaç gözün var?', 'two', ['one', 'three'], s('Yes! Two eyes!', 'Evet! İki göz!')),
        b('bacak', 'How many legs does a dog have?', 'Köpeğin kaç bacağı var?', 'four', ['two', 'six'], s('Yes! Four legs!', 'Evet! Dört bacak!')),
        b('sonra', 'One, two… what comes next?', 'Bir, iki… sonra ne gelir?', 'three', ['one', 'five'], s('Yes! One, two, three!', 'Evet! Bir, iki, üç!')),
        b('parmak', 'How many fingers are on one hand?', 'Bir elde kaç parmak var?', 'five', ['two', 'three'], s('Yes! Five fingers!', 'Evet! Beş parmak!')),
      ],
    },
    hediye: ORTAK.hediye, dost: ORTAK.dost,
  },
};

// ---------------------------------------------------------------- kayıt kimlikleri

const onEk = (k: SohbetKarakteri) => (k === 'polly' ? 'en/g-sh' : `en/sh-${k}`);
/** `-oyun-gir`: Polly'nin tanışmadaki "oyun" sorusunun kaydı (en/g-sh-oyun) ile karışmasın */
export const oyunGirisSesi = (k: SohbetKarakteri) => `${onEk(k)}-oyun-gir`;
export const oyunTekrarSesi = (k: SohbetKarakteri) => `${onEk(k)}-oyun-tekrar`;
export const bilmeceSesi = (k: SohbetKarakteri, x: Bilmece) => `${onEk(k)}-b-${x.id}`;
export const bilmeceEvetSesi = (k: SohbetKarakteri, x: Bilmece) => `${onEk(k)}-b-${x.id}-evet`;
export const hatirlaSesi = (k: SohbetKarakteri, cevap: string) => `${onEk(k)}-hatirla-${cevap}`;
export const hediyeGirisSesi = (k: SohbetKarakteri) => `${onEk(k)}-hediye`;
export const hediyeVerSesi = (k: SohbetKarakteri) => `${onEk(k)}-hediye-ver`;
export const dostSesi = (k: SohbetKarakteri) => `${onEk(k)}-dost`;

/** Oyun ve hediye bölümlerinin bütün kayıtları (kelime adları en/w-… dahil) */
export function dostSesleri(k: SohbetKarakteri): string[] {
  const d = DOSTLAR[k];
  const l = [oyunGirisSesi(k), oyunTekrarSesi(k), hediyeGirisSesi(k), hediyeVerSesi(k), dostSesi(k)];
  for (const x of d.oyun.bilmeceler) l.push(bilmeceSesi(k, x), bilmeceEvetSesi(k, x), `en/w-${x.dogru}`);
  for (const c of Object.keys(d.hatirla)) l.push(hatirlaSesi(k, c), `en/w-${c}`);
  return [...new Set(l)];
}

const hece = (m: string) => Math.max(1, m.split(/\s+/).reduce((t, w) => t + Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g) ?? []).length), 0));

/** Ses üretimi: dost bölümlerinin kayıtları (her cümle ayrı istek, karakterin kendi sesiyle) */
export function dostSesMetinleri(): SesMetni[] {
  const l: SesMetni[] = [];
  for (const k of Object.keys(DOSTLAR) as SohbetKarakteri[]) {
    const d = DOSTLAR[k];
    const kim = SOHBETLER[k].kim;
    const m = (id: string, metin: string): SesMetni => ({ id, kim, dil: 'en', metin, hece: hece(metin) });
    l.push(m(oyunGirisSesi(k), d.oyun.giris.en), m(oyunTekrarSesi(k), d.oyun.tekrar.en), m(hediyeGirisSesi(k), d.hediye.giris.en), m(hediyeVerSesi(k), d.hediye.ver.en), m(dostSesi(k), d.dost.en));
    for (const x of d.oyun.bilmeceler) l.push(m(bilmeceSesi(k, x), x.en), m(bilmeceEvetSesi(k, x), x.evet.en));
    for (const [c, soz] of Object.entries(d.hatirla)) l.push(m(hatirlaSesi(k, c), soz.en));
  }
  return l;
}

// ---------------------------------------------------------------- bölüm sırası, hatırlama, kalp

export type Bolum = 'tanisma' | 'oyun' | 'hediye';
export const BOLUMLER: readonly Bolum[] = ['tanisma', 'oyun', 'hediye'];
export const KALP_DILIMI = 3;

export interface DostKaydi {
  /** kaç kez gelindi (sohbet açıldı) */
  gelis: number;
  /** dostluk kalbi (0–3) */
  kalp: number;
  /** "sevdiğin" sorusunun son cevabı */
  secim?: string;
  /** hediye verildi mi */
  hediye: boolean;
}
export type DostKayitlari = Partial<Record<SohbetKarakteri, DostKaydi>>;

export const bosDost = (): DostKaydi => ({ gelis: 0, kalp: 0, hediye: false });

/** Bu gelişin bölümü: tanışma, oyun, hediye sırayla döner (art arda iki gelişte aynı bölüm gelmez) */
export const siradakiBolum = (d: DostKaydi): Bolum => BOLUMLER[((d.gelis % BOLUMLER.length) + BOLUMLER.length) % BOLUMLER.length];

/** Sohbet açıldı: geliş sayılır (yarıda kapansa da bir sonraki geliş sıradaki bölümü açar) */
export const gelisSay = (d: DostKaydi): DostKaydi => ({ ...d, gelis: d.gelis + 1 });

/** "Sevdiğin" sorusu cevaplandı: seçim saklanır */
export const secimSakla = (d: DostKaydi, secim: string): DostKaydi => ({ ...d, secim });

/** Sohbet sonuna dek sürdü: kalp bir dilim dolar; hediye bölümüyse hediye verilmiş olur */
export const sohbetBitti = (d: DostKaydi, bolum: Bolum): DostKaydi =>
  ({ ...d, kalp: Math.min(KALP_DILIMI, d.kalp + 1), hediye: d.hediye || bolum === 'hediye' });

/** Sohbetin başında geri gelen söz: saklanan seçim bu karakterin hatırlayabildiği bir cevapsa */
export function hatirlanan(k: SohbetKarakteri, d: DostKaydi): { cevap: string; soz: Soz } | null {
  const soz = d.secim ? DOSTLAR[k].hatirla[d.secim] : undefined;
  return soz && d.secim ? { cevap: d.secim, soz } : null;
}

/** Hediyenin içinden çıkan: çocuğun sevdiği şey; seçim yoksa "sevdiğin" sorusunun ilk cevabı */
export function hediyeKelimesi(k: SohbetKarakteri, d: DostKaydi): string {
  return hatirlanan(k, d)?.cevap ?? Object.keys(DOSTLAR[k].hatirla)[0];
}

/** Oyun bölümünün bilmeceleri: dört bilmeceden üçü, karışık */
export function bilmeceTurlari(k: SohbetKarakteri, rnd: () => number = Math.random): Bilmece[] {
  const l = [...DOSTLAR[k].oyun.bilmeceler];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l.slice(0, 3);
}

export const DOST_ANAHTARI = 'minkino-ingilizce-dost-v1';

export function dostCoz(ham: string | null | undefined): DostKayitlari {
  const sonuc: DostKayitlari = {};
  let o: unknown;
  try { o = JSON.parse(ham ?? '{}'); } catch { return sonuc; }
  if (!o || typeof o !== 'object') return sonuc;
  for (const k of Object.keys(DOSTLAR) as SohbetKarakteri[]) {
    const v = (o as Record<string, Partial<DostKaydi>>)[k];
    if (!v || typeof v !== 'object') continue;
    const sayi = (x: unknown, ust: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(0, Math.min(ust, Math.floor(x))) : 0);
    sonuc[k] = {
      gelis: sayi(v.gelis, 1e6), kalp: sayi(v.kalp, KALP_DILIMI), hediye: v.hediye === true,
      ...(typeof v.secim === 'string' && DOSTLAR[k].hatirla[v.secim] ? { secim: v.secim } : {}),
    };
  }
  return sonuc;
}

export function dostOku(k: SohbetKarakteri): DostKaydi {
  try { return dostCoz(localStorage.getItem(DOST_ANAHTARI))[k] ?? bosDost(); } catch { return bosDost(); }
}

export function dostYaz(k: SohbetKarakteri, d: DostKaydi): void {
  try {
    const hepsi = dostCoz(localStorage.getItem(DOST_ANAHTARI));
    hepsi[k] = d;
    localStorage.setItem(DOST_ANAHTARI, JSON.stringify(hepsi));
  } catch { /* kayıt kapalı: sohbet yine olur, yalnız hatırlanmaz */ }
}

/** Tanışmanın turları: "sevdiğin" sorusu hep ilk turdadır (cevabı hatırlanır), sonra havuzdan iki soru ve davet */
export function tanismaTurlari(k: Sohbet, rnd: () => number = Math.random) {
  const favori = k.havuz.find((x) => x.id === DOSTLAR[k.karakter].favori)!;
  const l = k.havuz.filter((x) => x !== favori);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return [favori, ...l.slice(0, 2), k.son];
}
