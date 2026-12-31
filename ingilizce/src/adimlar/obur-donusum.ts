/**
 * Obur ne yerse o olur (23 Aralık 2026). Barış: "Her şeyi çok basic düşünüyorsunuz"; tek yol, tek sonuç olmasın.
 * Yalnız gözle görünen karşılığı olan sözcük yenir: renk (gövde boyanır) ve sayı (o kadar Obur olur).
 * Karşılığı olmayan sözcük (hayvan, taşıt, eşya, hareket…) bu oyuna girmez; o dersler Bul ya da Balon oynar.
 * Burada yalnız kurallar durur, ekran obur-sahne.ts'te.
 */
import { SAYI_KELIMELERI, kelimeBul, type Kelime } from '../icerik';

/** Gövde renkleri. Siyah, kontur kaybolmasın diye kömür rengi; kırmızı Obur'un kendi rengi. */
export const OBUR_RENKLERI = {
  red: [247, 82, 78], blue: [63, 140, 240], yellow: [255, 214, 51], green: [76, 190, 92], orange: [255, 146, 46],
  pink: [255, 143, 192], purple: [155, 96, 214], black: [70, 70, 80], white: [250, 246, 238], brown: [168, 112, 70],
  gray: [170, 174, 182], gold: [236, 186, 40],
} as const satisfies Record<string, readonly [number, number, number]>;
export type RenkId = keyof typeof OBUR_RENKLERI;
export const renkMi = (id: string): id is RenkId => id in OBUR_RENKLERI;

/** Yediğinin rengine boyanan sözcükler: renk, o sözcüğün oyundaki kartında görünen renktir (üzüm kartı yeşildir) */
const YIYECEK_RENGI: Record<string, RenkId> = {
  apple: 'red', cherry: 'red', tomato: 'red', banana: 'yellow', cheese: 'yellow', lemon: 'yellow', corn: 'yellow',
  pear: 'green', grapes: 'green', watermelon: 'green', carrot: 'orange', potato: 'brown', egg: 'brown', milk: 'white', water: 'blue',
  sun: 'yellow', snow: 'white', hot: 'red', cold: 'blue',
};
const SAYILAR = [...SAYI_KELIMELERI, 'nine', 'ten', 'eleven', 'twelve'];
/** Gökkuşağı yiyen Obur bu renklerden sırayla geçer, sonuncuda kalır */
export const GOKKUSAGI: readonly RenkId[] = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];

/** Obur'un ekrandaki hâli */
export interface Hal { renk: RenkId; adet: number }
export interface Donusum { tur: 'renk' | 'sayi'; renk?: RenkId; adet?: number }

/** Sözcük Obur'u neye çevirir; gözle görünür karşılığı yoksa null */
export function donusum(w: Kelime): Donusum | null {
  if (w.id === 'rainbow') return { tur: 'renk', renk: GOKKUSAGI[GOKKUSAGI.length - 1] };
  const renk = renkMi(w.id) ? w.id : YIYECEK_RENGI[w.id];
  if (renk) return { tur: 'renk', renk };
  const adet = SAYILAR.indexOf(w.id) + 1;
  // "one" oyunda yok: Obur zaten bir tane, yiyince hiçbir şey değişmezdi
  if (adet > 1) return { tur: 'sayi', adet };
  return null;
}
export const oburaUygun = (w: Kelime): boolean => donusum(w) !== null;
/** Aynı sonucu veren iki sözcük (muz ile limon) yan yana seçenek olmaz: yanlış kart da doğru gibi görünürdü */
export const sonucu = (w: Kelime): string => { const d = donusum(w); return w.id === 'rainbow' ? w.id : d ? `${d.renk ?? d.adet}` : ''; };

/** İki renk karışınca çıkan renk; tanımı yoksa son yenen renk kazanır */
const KARISIM: Record<string, RenkId> = {
  'blue+yellow': 'green', 'red+yellow': 'orange', 'blue+red': 'purple', 'red+white': 'pink', 'black+white': 'gray',
  'green+red': 'brown', 'blue+orange': 'brown', 'purple+yellow': 'brown',
};
const karisimi = (a: RenkId, b: RenkId): RenkId | undefined => KARISIM[[a, b].sort().join('+')];
export const renkKaristir = (a: RenkId, b: RenkId): RenkId => karisimi(a, b) ?? b;
/** Sayılar toplanır (iki ve üç yiyen Obur beş olur); on ikiyi aşarsa son yenen sayı kadar olur */
export const sayiTopla = (once: number, yeni: number): number => (once + yeni <= SAYILAR.length ? once + yeni : yeni);
export const sayiKelimesi = (n: number): Kelime | undefined => kelimeBul(SAYILAR[n - 1]);

/** Obur'un aç hâlinin rengi: sayıda kendi kırmızısı; renkte bembeyaz (kartlardan biri beyaza boyuyorsa gri, o da varsa pembe) */
export function acRenk(kartlar: readonly Kelime[]): RenkId {
  const renkler = new Set(kartlar.map((w) => donusum(w)?.renk).filter(Boolean));
  return renkler.size ? (['white', 'gray', 'pink', 'red'] as const).find((r) => !renkler.has(r))! : 'red';
}

/**
 * Lokmadan sonraki hâl. `yenen`: sofrada daha önce yenenler. Birleştirmede (5+ yaş sofrası) renk ve sayı üst üste durur;
 * renk sözcükleri karışır, sayılar toplanır. Birleştirmede değilken yalnız son lokma görünür.
 */
export function yedir(once: Hal, w: Kelime, o: { taban: RenkId; birlestir?: boolean; yenen?: readonly Kelime[] }): Hal {
  const d = donusum(w);
  if (!d) return once;
  const h: Hal = o.birlestir ? { ...once } : { renk: o.taban, adet: 1 };
  const yenen = o.birlestir ? o.yenen ?? [] : [];
  if (d.renk) h.renk = renkMi(w.id) && yenen.some((x) => renkMi(x.id)) ? renkKaristir(once.renk, d.renk) : d.renk;
  if (d.adet) h.adet = yenen.some((x) => donusum(x)?.adet) ? sayiTopla(once.adet, d.adet) : d.adet;
  return h;
}

/** Çocuğun gördüğü sonuç: renge boyandıysa rengi ve kaç Obur olduğu. Bir oyunda aynı sonuç iki kez çıkmaz (`sofraKur`) */
const gorunen = (renk: RenkId | undefined, adet: number): string => `${renk ?? ''}|${adet}`;
export const soruSonucu = (w: Kelime): string => { const d = donusum(w); return gorunen(d?.renk, d?.adet ?? 1); };

/** Kartlar hangi sırayla verilirse verilsin görülecek bütün sonuçlar; bir sırada aynı sonuç iki kez çıkıyorsa
 * ya da iki boya gerçekte olmayan bir renge karışıyorsa null */
export function sofraGorunenleri(kartlar: readonly Kelime[], birlestir: boolean): Set<string> | null {
  const hepsi = new Set<string>();
  const gez = (h: Hal, yenen: readonly Kelime[], yol: readonly string[]): boolean => kartlar.every((w) => {
    if (yenen.includes(w)) return true;
    if (birlestir && renkMi(w.id) && yenen.some((x) => renkMi(x.id)) && !karisimi(h.renk, w.id)) return false;
    const y = yedir(h, w, { taban: 'white', birlestir, yenen });
    const renkli = birlestir ? [...yenen, w].some((x) => donusum(x)?.renk) : !!donusum(w)?.renk;
    const s = gorunen(renkli ? y.renk : undefined, y.adet);
    if (yol.includes(s)) return false;
    hepsi.add(s);
    return gez(y, [...yenen, w], [...yol, s]);
  });
  return gez({ renk: 'white', adet: 1 }, [], []) ? hepsi : null;
}

const ANA_RENKLER = ['red', 'yellow', 'blue'], KUCUK_SAYILAR = ['two', 'three', 'four'];
/**
 * "Sofra senin" bölümünün iki ya da üç kartını ve sorulacak sözcükleri birlikte seçer: sorularda görülen sonuç sofrada bir daha
 * çıkmaz. 5+ yaşta özellikler birleşir: karışan renkler, toplanan sayılar, üstüne öbür özellik (`bilinen` sözcüklerden).
 * Küçükler tek özellikle oynar. Tekrarsız bir sofra kurulamıyorsa sofra yoktur.
 */
export function sofraKur(hedefler: readonly Kelime[], yas: string, bilinen: readonly Kelime[], rnd: () => number = Math.random, enCok = 4): { hedefler: Kelime[]; sofra?: Kelime[] } {
  const tur = hedefler[0] && donusum(hedefler[0])?.tur, birlestir = yas === '5+';
  if (!tur) return { hedefler: hedefler.slice(0, enCok) };
  const tek = (l: readonly Kelime[]) => [...new Map(l.filter((w) => oburaUygun(w) && w.id !== 'rainbow').map((w) => [w.id, w])).values()];
  const bul = (idler: readonly string[]) => idler.map((id) => kelimeBul(id)!);
  const karis = (l: readonly Kelime[]) => l.map((w) => [rnd(), w] as const).sort((a, b) => a[0] - b[0]).map(([, w]) => w);
  const turu = (w: Kelime) => donusum(w)!.tur;
  // birleştirmede önce gerçekten karışan renkler ve toplamı on ikiyi aşmayan sayılar; küçüklerde önce dersin sözcükleri
  const temel = birlestir ? bul(tur === 'sayi' ? KUCUK_SAYILAR : ANA_RENKLER) : [];
  // toplama iki, üç ve dörtle yapılır: çocuk çıkan Oburları sayabilsin
  const ayni = birlestir && tur === 'sayi' ? temel : tek([...temel, ...hedefler, ...karis(bilinen.filter((w) => oburaUygun(w) && turu(w) === tur))]).filter((w) => turu(w) === tur).slice(0, 10);
  const oteki = birlestir ? karis(tek(bilinen).filter((w) => turu(w) !== tur && (tur === 'sayi' ? renkMi(w.id) : KUCUK_SAYILAR.includes(w.id)))).slice(0, 3) : [];
  const takimlar: Kelime[][] = [];
  ayni.forEach((x, i) => ayni.slice(i + 1).forEach((y, j) => {
    takimlar.push([x, y], ...oteki.map((z) => [x, y, z]), ...ayni.slice(i + j + 2).map((z) => [x, y, z]));
  }));
  const kalanSoru = (g: Set<string>) => hedefler.filter((w) => !g.has(soruSonucu(w))).slice(0, enCok);
  const enAz = Math.min(3, hedefler.length), tam = Math.min(enCok, hedefler.length);
  let iyi: { puan: number; hedefler: Kelime[]; sofra: Kelime[] } | undefined;
  for (const t of takimlar) {
    const g = sofraGorunenleri(t, birlestir), sorulacak = g && kalanSoru(g);
    if (!sorulacak || sorulacak.length < enAz) continue;
    const [x, y, z] = t;
    const karisir = birlestir && (tur === 'sayi' || (renkMi(x.id) && renkMi(y.id)));
    const uyan = t.filter((w) => hedefler.includes(w)).length * 0.3 + t.filter((w) => renkMi(w.id) === renkMi(hedefler[0].id)).length * 0.2;
    const puan = t.length + (karisir ? 3 : 0) + (z && turu(z) !== tur ? 2 : 0) + uyan - (tam - sorulacak.length) * 1.5 + rnd() * 0.2;
    if (!iyi || puan > iyi.puan) iyi = { puan, hedefler: sorulacak, sofra: t };
  }
  return iyi ? { hedefler: iyi.hedefler, sofra: karis(iyi.sofra) } : { hedefler: hedefler.slice(0, enCok) };
}

/** "Sofra senin"de söylenebilecek bütün sonuçlar (kayıtları önceden indirilir) */
export function sofraSonuclari(kartlar: readonly Kelime[]): Kelime[] {
  const sonuc = new Map(kartlar.map((w) => [w.id, w]));
  const gez = (h: Hal, yenen: Kelime[]) => {
    for (const w of kartlar) if (!yenen.includes(w)) {
      const y = yedir(h, w, { taban: 'white', birlestir: true, yenen });
      const s = sonucSozu(w, y);
      sonuc.set(s.id, s);
      gez(y, [...yenen, w]);
    }
  };
  gez({ renk: 'white', adet: 1 }, []);
  return [...sonuc.values()];
}

/** Lokmadan sonra söylenen sözcük: karışan rengin ya da toplamın adı, yoksa yenen sözcüğün kendisi */
export function sonucSozu(w: Kelime, hal: Hal): Kelime {
  if (renkMi(w.id)) return kelimeBul(hal.renk) ?? w;
  return donusum(w)?.adet ? sayiKelimesi(hal.adet) ?? w : w;
}

export type OburPozu = 'ac' | 'bekle' | 'eksi' | 'tok';
/**
 * O anda hangi çizim görünür (t: bu duruma geçeli kaç ms oldu). Hareket yalnız dört çizimin değişmesidir; çizim eğilmez,
 * esnemez. `sira`: kaçıncı Obur; yan yana duranlar başka pozda durur ve başka anda kıpırdar.
 */
export function pozSec(durum: OburPozu, t: number, sira = 0, adet = 1): OburPozu {
  if (adet > 4 && (durum === 'ac' || durum === 'tok')) return ikiSiraPozu(durum === 'tok' ? (t < 640 ? Math.floor(t / 160) : Math.floor((t - 640) / 900)) : Math.floor(t / 900), sira, adet);
  if (durum === 'bekle') return 'bekle';
  if (durum === 'ac' && adet > 1) return (['ac', 'tok', 'bekle'] as const)[(Math.floor((t + sira * 260) / 900) + sira * 2) % 3];
  if (durum === 'ac') return (t + sira * 430) % 2300 < 1700 ? 'ac' : 'bekle';
  if (durum === 'eksi') return t > 280 && t < 430 ? 'bekle' : 'eksi'; // iki hıçkırık
  const CIGNE = 640;
  if (t < CIGNE) return Math.floor((t + sira * 110) / 160) % 2 ? 'ac' : 'bekle';
  if (adet === 1) return (t - CIGNE) % 1900 < 1300 ? 'tok' : 'ac';
  return (['tok', 'ac', 'bekle'] as const)[(Math.floor((t - CIGNE + sira * 260) / 900) + sira * 2) % 3];
}

/**
 * İki sırada (beş ve üstü) yalnız öndekiler sırayla kollarını açar; arkadakiler gülümseyerek bekler. Arkadakinin açık ağzını
 * öndekilerin tüyü ya da eli keserdi. Karnını sıvazlayan poz iki sırada kullanılmaz (eli ve karın çizgileri öndekilerin
 * arasından ya da masanın kenarından taşar).
 */
function ikiSiraPozu(adim: number, sira: number, adet: number): OburPozu {
  return sira < Math.ceil(adet / 2) && (sira + adim) % 2 === 0 ? 'ac' : 'bekle';
}

/**
 * Obur'un kırmızısını başka renge çevirir (RGBA dizisi yerinde değişir). Kontur, karın, boynuz, göz ve ağız aynı kalır:
 * her piksel "kontur ↔ kırmızı" ya da "karın ↔ kırmızı" karışımı olarak çözülür, yalnız kırmızı payı yeni renge döner.
 */
const KIRMIZI = [247, 82, 76], KARIN = [255, 232, 151], KONTUR = [32, 14, 14];
/** Ağzın ve burnun koyu kırmızısı gövdeninkine yakındır: bu kutuların içi olduğu gibi kalır, yalnız gövdeye değen kenar boyanır (yüzde) */
const KORUNAN: readonly (readonly [number, number, number, number])[] = [[46.5, 31, 54, 40]];
const AGIZ: Partial<Record<OburPozu, readonly [number, number, number, number]>> = { ac: [33, 38, 67, 58], eksi: [43.8, 37, 56.2, 56] };
export function govdeBoya(d: Uint8ClampedArray, hedef: readonly [number, number, number], en: number, poz: OburPozu = 'bekle'): void {
  const boy = d.length / 4 / en;
  const agiz = AGIZ[poz], kutular = agiz ? [...KORUNAN, agiz] : KORUNAN;
  const govde = new Uint8Array(d.length / 4), karin = new Uint8Array(d.length / 4), koyu = new Uint8Array(d.length / 4);
  for (let p = 0, i = 0; i < d.length; i += 4, p++) if (d[i + 3] && Math.abs(d[i] - KIRMIZI[0]) + Math.abs(d[i + 1] - KIRMIZI[1]) + Math.abs(d[i + 2] - KIRMIZI[2]) < 60) govde[p] = 1;
    else if (Math.abs(d[i] - KARIN[0]) + Math.abs(d[i + 1] - KARIN[1]) + Math.abs(d[i + 2] - KARIN[2]) < 40) karin[p] = 1;
    else if (d[i] + d[i + 1] + d[i + 2] < 200) koyu[p] = 1;
  /** İşaretli bir piksele `n` pikselden yakın mı */
  const yakin = (isaret: Uint8Array, x: number, y: number, n = 2) => {
    for (let b = Math.max(0, y - n); b <= Math.min(boy - 1, y + n); b++) for (let a = Math.max(0, x - n); a <= Math.min(en - 1, x + n); a++) if (isaret[b * en + a]) return true;
    return false;
  };
  for (let p = 0, i = 0; i < d.length; i += 4, p++) {
    if (d[i + 3] === 0) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2];
    if (r < g + 6) continue; // beyaz, gri, siyah
    if (b - g > 18) continue; // dil
    const X = p % en, Y = Math.floor(p / en), x = X / en * 100, y = Y / boy * 100;
    if (kutular.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1) && !govde[p] && !yakin(govde, X, Y)) continue; // dış kenardaki kırmızı saçak gövdenindir
    // koyulaşan piksel kontura, açılan piksel karına karışmıştır; o açıklama uymuyorsa öbürü denenir
    let uydu = false, taban = KONTUR, pay = 0;
    // karının konturu yoktur: yakınında siyah olmayan kenar pikseli hafif koyu olsa da karınla gövdenin karışımıdır (yoksa tırtıklı gri iz kalır)
    const karinda = Math.abs(r - KIRMIZI[0]) + Math.abs(g - KIRMIZI[1]) + Math.abs(b - KIRMIZI[2]) > 10 && yakin(karin, X, Y, 4) && !yakin(koyu, X, Y);
    for (const t0 of karinda ? [KARIN] : g > 88 ? [KARIN, KONTUR] : [KONTUR, KARIN]) {
      const v = [KIRMIZI[0] - t0[0], KIRMIZI[1] - t0[1], KIRMIZI[2] - t0[2]];
      const t = Math.max(0, Math.min(1, ((r - t0[0]) * v[0] + (g - t0[1]) * v[1] + (b - t0[2]) * v[2]) / (v[0] ** 2 + v[1] ** 2 + v[2] ** 2)));
      const hata = Math.abs(t0[0] + v[0] * t - r) + Math.abs(t0[1] + v[1] * t - g) + Math.abs(t0[2] + v[2] * t - b);
      // kontur kenarında sıkıştırma kırmızıyı biraz kaydırır; orada pay daha geniş, yoksa ince kırmızı saçak kalıyordu
      if (hata <= (karinda || t0 === KONTUR ? 90 : 60)) { uydu = true; taban = t0; pay = t; break; }
    }
    if (uydu) for (let k = 0; k < 3; k++) d[i + k] = Math.round(taban[k] * (1 - pay) + hedef[k] * pay);
  }
}
