// Ceren'in Deney Masası · kurallar ve yerleşim (DOM'suz; birim testi tests/unit/deney-ceren.test.ts).
// Sahne fon pikseli 1672 × 941 (Laboratuvar ile aynı). Bilim doğruluğu ve nesne takımları eski deneylerin kurallarından
// (deney/src/deney-mantik.ts): batar-yüzer YUZER, buz BUZ_ZAMANI. Eski 137 Ceren kaydı Scribe ile doğrulandı (25 Kasım), aynen kullanılır.
import { BUZ_ADIM, BUZ_ZAMANI, YUZER, gelisNesneleri, type BuzHali, type BuzYeri, type Nesne, type YasKumesi } from '../deney-mantik';

export const FON = { w: 1672, h: 941 } as const;
export type Kutu = { x: number; y: number; w: number; h: number };
export type Nokta = { x: number; y: number };
const K = (x: number, y: number, w: number, h: number): Kutu => ({ x, y, w, h });
import TABAN from './taban.json';
/** Çizimin görünen sınırı (alfa ile ölçülür; scripts/deney-taban.mjs): [W, H, x0, x1, y0, y1, taban x0, x1] kesir. */
export const taban = (ad: string) => (TABAN as Record<string, number[]>)[ad];
/** Masanın üst yüzeyindeki zemin çizgisi (fon pikseli): ön sıradaki her nesnenin görünen alt kenarı burada. */
export const ZEMIN_Y = 895;
/** Bir çizimi zemine oturtan kutu: görünen genişliği gw, ortası cx, görünen alt kenarı zeminY'de (saydam kenar boşluğu hesaba katılır). */
export function zeminKutusu(ad: string, cx: number, zeminY: number, gw: number): Kutu {
  const t = taban(ad) ?? [1, 1, 0, 1, 0, 1, 0, 1];
  const w = gw / (t[3] - t[2]), h = (w * t[1]) / t[0];
  return { x: cx - w * ((t[2] + t[3]) / 2), y: zeminY - h * t[5], w, h };
}
export const icinde = (p: Nokta, k: Kutu) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
export const orta = (k: Kutu): Nokta => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });

/** Masa (fonda). Ceren solda, Kino sağda masanın arkasında. */
// Onaylı anahtar kareden ölçüldü (ekip/deney/ceren/anahtar-masa.png, 25 Kasım 15:54): masa y 663; Ceren x 90–570,
// Kino x 1100–1620; raf x 455–1165, y 45–430.
export const MASA_Y = 663;
export const CEREN = K(90, 150, 480, 540);
export const KINO = K(1100, 240, 520, 440);
/** Komik yanlış için Kino'nun başı (buz yalama): masadaki yerlere binmez. */
export const KINO_BAS = K(1130, 240, 460, 300);
/** Yüz bölgeleri (baş ve kulaklar): geçici rozetler, kartlar ve defter bunlara binmez (yönetici, 26 Kasım: "hiçbir şey yüzün üstüne"). */
export const CEREN_YUZ = K(100, 160, 400, 340), KINO_YUZ = K(1145, 250, 440, 290);
/** Tahmin rozetleri (gölge, rampa): perde/rampa ile Kino arasındaki duvar boşluğunda, Kino'nun yüzünün solunda. */
export const ROZET_IKILI = (i: number): Kutu => K(840 + i * 150, 230, 140, 140);
/** Mıknatıs: çeker / çekmez rozetleri, Ceren ile Kino'nun arasında. */
export const MK_ROZET = (i: number): Kutu => K(556 + i * 304, 185, 246, 286);
/** Renkler: tahmin için üç renk düğmesi, rafın önünde. */
export const RK_SECIM = (i: number): Kutu => K(548 + i * 201, 302, 174, 174);
/** "Neden?" kartları: masanın ortasında, Ceren ile Kino'nun yüzlerinden uzak. */
export const NEDEN_KART = (i: number): Kutu => K(560 + i * 310, 330, 250, 250);
/** Deney defteri (çıkartma buraya uçar): sağ üstte, telefon kırpmasının altında, Kino'nun başının üstünde. */
export const DEFTER: Kutu = K(1200, 130, 157, 120);
/** Tohum: pencere içindeki güneş günü geçirir. */
export const TH_GUNES = K(866, 94, 108, 108);

// ---------- Masa ekranı: sekiz deney kutusu (rafta, 2 sıra × 4) ----------
export const DENEY_SIRASI = ['batar-yuzer', 'buz', 'renkler', 'miknatis', 'golge', 'tohum', 'rampa', 'muzik'] as const;
export type MasaDeneyi = (typeof DENEY_SIRASI)[number];
/** Açık deneyler (yeni sahnede kurulanlar). Öbürleri kapalı kutu: dokununca kapak sallanır, Ceren söyler. */
export const ACIK_DENEYLER: readonly MasaDeneyi[] = DENEY_SIRASI;
// masa-fon'un raf gözlerinden ölçüldü (C1 teslimi, 25 Kasım): göz ortaları x 563 / 747 / 928 / 1109, y 152 / 328.
const GOZ_X = [563, 747, 928, 1109], GOZ_Y = [152, 328];
export const KUTU_YERI = (i: number): Kutu => K(GOZ_X[i % 4] - 77, GOZ_Y[i < 4 ? 0 : 1] - 76, 155, 152);
/**
 * Deney sahnesindeki süs rafı (14 Aralık): by-fon ve bz-fon'un rafı masa-fon'dan dar (göz ortaları x 557 / 727 / 895 / 1064).
 * Kutular masadaki yerlerine konunca gözlerden sağa taşıyordu; burada her kutu kendi gözünün tabanına oturur.
 */
export const DENEY_RAF_KUTUSU = (i: number): Kutu => K([557, 727, 895, 1064][i % 4] - 66, (i < 4 ? 227 : 401) - 130, 132, 130);

// ---------- Batar mı, yüzer mi? ----------
/** Leğen: suyun yüzeyi y 520, tabanı y 770. Bırakma alanı leğenin ağzı ve suyu. */
export const LEGEN = K(480, 545, 655, 350);
export const SU_YUZEYI = 672, SU_TABANI = 865;
export const BIRAKMA = K(490, 440, 640, 440);
/** Nesne sepeti (sağda, Kino'nun önünde) ve sepetteki yerler. */
export const SEPET = K(1160, 690, 425, 225);
/** Sepetteki yerler: iki sıra, öndeki sıra biraz aşağıda (sıradaki nesne öne çıkar, cm-sira). */
/** Üç arka, iki ön yuva. Alttaki iki eşya ortadaki sepet işaretini kapatmaz. */
export const sepetIci = (k: Kutu, i: number, n: number): Nokta => {
  const j = i % 5;
  const x = n === 1 ? .5 : n === 2 ? [.34, .66][j] : [.21, .5, .79, .305, .695][j];
  const y = n <= 3 ? .21 : j < 3 ? .10 : .475;
  return { x: k.x + k.w * x, y: k.y + k.h * y };
};
export const sepetBoyu = (k: Kutu) => Math.min(110, Math.round(k.w * 0.27));
/** Sepetin ön sırası mı (öndeki eşya arkadakinin önünde çizilir). */
export const sepetOnde = (i: number, n: number) => n > 2 && i % 5 >= 3;
export const sepetYeri = (i: number, n: number): Nokta => sepetIci(SEPET, i, n);
/** Tahmin düğmeleri (leğenin üstünde): yüzer (solda, suyun üstünde tekne) ve batar (sağda, dipte taş). */
// rk-bardak çiziminin en/boy oranı korunur. İki kap da sepet ve ellerin arasında.
export const TAHMIN = { yuzer: K(489, 560, 310, 270), batar: K(824, 560, 310, 270) } as const;
/** Ayırma sepetleri (5+): solda taşlı sepet (batanlar), sağda ördekli sepet (yüzenler). */
// 4:3 kadrajında sahnenin iki yanından yaklaşık 90'ar birim kırpılıyor.
// En dıştaki nesne ve sepetin zıplama payı da görünür alanda kalmalı.
export const AYIR = { batar: K(105, 690, 370, 225), yuzer: K(1185, 690, 370, 225) } as const;
export const NESNE_BOY = 140;

/** Suda bir nesnenin durduğu yer: yüzen yüzeyde (yan yana), batan dipte. */
// sira: aynı katmandaki (yüzeyde ya da dipte) kaçıncı nesne; 150 aralık, iç içe binmesinler (ayırırken parmak doğru nesneyi tutsun).
export function sudakiYer(n: Nesne, sira: number): Nokta {
  // Leğen dibe doğru daralır. Dipte üç, yüzeyde dört tam yuva var.
  const x = LEGEN.x + (YUZER[n] ? 100 + (sira % 4) * 150 : 164 + (sira % 3) * 164);
  return { x, y: YUZER[n] ? SU_YUZEYI - 10 : SU_TABANI - NESNE_BOY / 2 + 6 };
}
export type BYAdim = { nesne: Nesne; tahmin: boolean };
/**
 * Bir gelişin akışı: takımın nesneleri (eski kural, gelişe göre değişir), sonra 4 yaş ve üstüne gizli sürpriz: kabuklu
 * portakal yüzer, çocuk kabuğu parmakla soyar, soyulmuş portakal batar. 2–3 yaşta tahmin yok, sürpriz yok.
 */
export function byAkis(kume: YasKumesi, gelis = 0): { adimlar: BYAdim[]; surpriz: boolean; ayir: boolean } {
  const tahmin = kume !== 'minik';
  return { adimlar: gelisNesneleri(kume, gelis).map((nesne) => ({ nesne, tahmin })), surpriz: kume !== 'minik', ayir: kume === 'bes' };
}
/** Portakalın kabuğu kaç parça (her parmak kaydırışında biri kalkar). */
export const KABUK_PARCA = 4;
/** Bir parçanın kalkması için parmağın portakalın üstünde katettiği yol (fon pikseli). */
export const SOYMA_YOLU = 140;

// ---------- Buz nerede çabuk erir? ----------
/** Üç yer: güneşli tabak (pencerenin önü), gölgedeki tabak (şemsiyenin altı), ılık su kabı. Buzluk sağda. */
// Buz sahnesi aynı masa (anahtar karenin ölçüsü): üç yer masada Ceren ile Kino arasında, buzluk ve kum saati sağ önde.
// Yönetici (26 Kasım): deneyin nesneleri büyük ve ortada, boş masa şeridi kalmasın. Tabaklar ve kâse masanın ön yarısını kaplar.
// Hepsi aynı zemin çizgisinde (yönetici, 26 Kasım: "lamba, tabaklar ve kâse aynı zemin çizgisinde"): görünen alt kenar ZEMIN_Y.
export const BUZ_YER: Record<BuzYeri, Kutu> = {
  gunes: zeminKutusu('bz-tabak', 610, ZEMIN_Y, 232), golge: zeminKutusu('bz-tabak', 905, ZEMIN_Y, 232), su: zeminKutusu('bz-ilik-su-kabi', 1310, ZEMIN_Y, 270),
};
export const BUZLUK = zeminKutusu('bz-buzluk', 270, ZEMIN_Y, 170);
// Kalıp ve küpler (25 Aralık): en küçük telefonda (667 px) her küpün kendi dokunma yeri 48 px olsun; küp arası 120 fon pikseli.
export const KALIP = zeminKutusu('bz-kalip', 290, ZEMIN_Y, 395);
/** Kalıptaki üç küpün ortası ve boyu: kalıbın üç gözünde. */
export const KALIPTAKI_BUZ = (i: number): Nokta => ({ x: KALIP.x + KALIP.w * (0.1954 + i * 0.3046), y: KALIP.y + KALIP.w * 0.033 });
export const KALIP_BUZ_BOY = 141;
export const GOLGELIK = zeminKutusu('bz-golgelik', 934, ZEMIN_Y, 388);
export const KUM_SAATI = zeminKutusu('bz-kum-saati', 1510, ZEMIN_Y, 100);
/** Güneşli tabağın altındaki ılık ışık lekesi (masada; Ceren'in üstünden geçen hüzme yok). */
export const GUNES_LEKESI = K(420, ZEMIN_Y - 120, 380, 150);
/** Şemsiye de masada durur: ayağı zemin çizgisinde, gölgeli tabak ile kâsenin arasında; tepesi gölgeli tabağın üstüne uzanır. */
export const SEMSIYE = zeminKutusu('bz-semsiye', 1045, ZEMIN_Y, 300);
/** Buz küpünün merkezi: tabakta tabağın ortasına oturur, kâsede su yüzünde yarı batık durur (görünen alt kenar hesabıyla). */
export function buzMerkezi(k: Kutu, kap: boolean): Nokta {
  const t = taban('bz-buz-tam') ?? [1, 1, 0, 1, 0, 1, 0, 1];
  const alt = kap ? k.y + k.h * 0.55 : k.y + k.h * 0.5 + 10;
  return { x: k.x + k.w / 2, y: alt - (t[5] - 0.5) * BUZ_BOY };
}
/** Buz küpünün boyu (fon pikseli). */
export const BUZ_BOY = 160;
/** Buzun içinde donmuş oyuncak balık hangi yerde (gizli sürpriz): ılık sudaki buz eriyince çıkar. */
export const BALIKLI_YER: BuzYeri = 'su';
export const buzHali = (y: BuzYeri, adim: number): BuzHali => BUZ_ZAMANI[y][Math.max(0, Math.min(BUZ_ADIM, adim))];
/** Bir zaman adımında Ceren'in sözü (eski kayıtlar): sırayla küçülüyor, ılık suda eridi (balık çıkar), güneşte eridi, gölge duruyor. */
export function buzAdimSozu(adim: number): string[] {
  const once = adim - 1, s: string[] = [];
  if (buzHali('su', adim) === 'yarim' && buzHali('su', once) === 'tam') s.push('bz-kuculuyor');
  if (buzHali('su', adim) === 'yok' && buzHali('su', once) !== 'yok') s.push('bz-su-eridi', 'cm-balik');
  if (buzHali('gunes', adim) === 'su' && buzHali('gunes', once) !== 'su') s.push('bz-gunes-eridi');
  if (adim === BUZ_ADIM) s.push('bz-golge-duruyor');
  return s;
}
/** Buz koyma sırası: çocuk hangi buzu nereye koyarsa koysun her yere bir buz (aynı yere ikinci buz konmaz). */
export const bosYer = (dolu: readonly BuzYeri[], y: BuzYeri) => !dolu.includes(y);

// ---------- Tekrar oynama isteği (yönetici, 25 Kasım gecesi) ----------
/** Güne değil gelişe bağlı, tekrarlanabilir karıştırma (aynı geliş aynı sıra; testler sabit). */
export function karistirTohum<T>(dizi: readonly T[], tohum: number): T[] {
  let h = (tohum * 2654435761) >>> 0;
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** İkinci hâli olan deneyler. Her tek sayılı gelişte (2., 4. … oynayış) ikinci hâl gelir. */
export const IKINCI_HALLI: readonly MasaDeneyi[] = ['batar-yuzer', 'buz', 'renkler'];
export type Hal = 1 | 2;
export const halSec = (id: MasaDeneyi, gelis: number): Hal => (IKINCI_HALLI.includes(id) && gelis % 2 === 1 ? 2 : 1);
/** Açılış cümlesi gelişe göre döner: çift gelişte eski kayıt, tek gelişte yeni (cm-acilis-<kısa>). İkinci hâlin kendi açılışı var. */
export const ACILIS: Record<MasaDeneyi, readonly [string, string]> = {
  'batar-yuzer': ['by-giris', 'cm-acilis-by'], buz: ['bz-giris', 'cm-acilis-bz'], renkler: ['rk-giris', 'cm-acilis-rk'], miknatis: ['mk-giris', 'cm-acilis-mk'],
  golge: ['gl-giris', 'cm-acilis-gl'], tohum: ['th-giris', 'cm-acilis-th'], rampa: ['rp-giris', 'cm-acilis-rp'], muzik: ['mz-giris', 'cm-acilis-mz'],
};
export const acilisSozu = (id: MasaDeneyi, gelis: number) => ACILIS[id][gelis % 2];

// ---------- Günün deneyi (yönetici, 26 Kasım: üç gün ölçümünde masada her gün batar-yüzer öne çıkıyordu) ----------
/** Masanın gün kaydı: gün (YYYY-AA-GG) → o gün öne çıkan deney ve seçildiği andaki geliş sayısı. */
export type MasaGunKaydi = Record<string, { id: MasaDeneyi; gelis: number; goruldu?: boolean }>;
/**
 * Günün deneyi: her gün çocuğun henüz yapmadığı bir deney (önce hiç öne çıkmamışlar, sonra en uzun süredir çıkmayan; dün
 * çıkan, başka seçenek varken yeniden çıkmaz). Hepsi yapıldıysa ikinci hâli sıradaki deney (bir sonraki oynayışı ikinci hâl),
 * o da yoksa en az oynanan. Gün içinde sabit; bugünkü deney oynandıysa sıradakine geçer.
 */
export function gununDeneyi(acik: readonly MasaDeneyi[], gelis: Partial<Record<MasaDeneyi, number>>, gunler: MasaGunKaydi, bugun: string): MasaDeneyi | null {
  if (!acik.length) return null;
  const b = gunler[bugun];
  if (b && acik.includes(b.id) && (gelis[b.id] ?? 0) === b.gelis) return b.id;
  const once = Object.keys(gunler).filter((g) => g < bugun).sort();
  const dun = once.length ? gunler[once[once.length - 1]].id : undefined;
  /** Bu deney en son hangi gün öne çıktı (hiç çıkmadıysa ''). */
  const sonCikis = (id: MasaDeneyi) => once.filter((g) => gunler[g].id === id).pop() ?? '';
  const sira = (l: MasaDeneyi[]) => {
    const secenek = l.length > 1 ? l.filter((id) => id !== dun && id !== b?.id) : l;
    return (secenek.length ? secenek : l).sort((x, y) => sonCikis(x).localeCompare(sonCikis(y)) || (gelis[x] ?? 0) - (gelis[y] ?? 0) || DENEY_SIRASI.indexOf(x) - DENEY_SIRASI.indexOf(y))[0];
  };
  const yapilmamis = acik.filter((id) => !gelis[id]);
  if (yapilmamis.length) return sira(yapilmamis);
  const ikinci = acik.filter((id) => halSec(id, gelis[id] ?? 0) === 2);
  if (ikinci.length) return sira(ikinci);
  return sira([...acik]);
}
/** Buzda oyuncak teknenin saklandığı buz gelişe göre değişir (yalnız tamamen eriyen yerler: ılık su ve güneş). Canlı balık yok. */
export const balikliYer = (gelis: number): BuzYeri => (gelis % 2 ? 'gunes' : 'su');
/** Bir zaman adımında Ceren'in sözü, balıklı yere göre (balık, buzu tamamen eriyince çıkar). */
export function buzAdimSozleri(adim: number, balikli: BuzYeri, soz = 'cm-tekne'): string[] {
  const s = buzAdimSozu(adim).filter((x) => x !== 'cm-balik');
  const eridi = (y: BuzYeri, a: number) => ['su', 'yok'].includes(buzHali(y, a));
  if (eridi(balikli, adim) && !eridi(balikli, adim - 1)) {
    const i = s.indexOf(balikli === 'su' ? 'bz-su-eridi' : 'bz-gunes-eridi');
    s.splice(i + 1, 0, soz);
  }
  return s;
}

// ---------- Buz ikinci hâli: tuz yarışı ----------
/** Üç yer: tuzsuz tabak (solda), tuzlu tabak (ortada), ılık su kabı (sağda). Güneş ve şemsiye yok: tuzun etkisi tek başına. */
export const BUZ2_YERLERI = ['duz', 'tuz', 'su'] as const;
export type Buz2Yeri = (typeof BUZ2_YERLERI)[number];
export const BUZ2_YER: Record<Buz2Yeri, Kutu> = { duz: BUZ_YER.gunes, tuz: BUZ_YER.golge, su: BUZ_YER.su };
export const TUZLUK = zeminKutusu('bz-tuzluk', 1510, ZEMIN_Y, 95);
/** Gerçekte: tuz buzun erime noktasını düşürür, tuzlu buz tuzsuzdan önce erir; ılık su yine en hızlısı. */
export const BUZ2_ZAMANI: Record<Buz2Yeri, readonly BuzHali[]> = {
  su: ['tam', 'yarim', 'az', 'yok', 'yok'],
  tuz: ['tam', 'yarim', 'az', 'az', 'su'],
  duz: ['tam', 'tam', 'tam', 'yarim', 'az'],
};
export const buz2Hali = (y: Buz2Yeri, adim: number): BuzHali => BUZ2_ZAMANI[y][Math.max(0, Math.min(BUZ_ADIM, adim))];
/** Tuz serpme: tuzluk tabağın üstünde bu kadar sallanınca (yön değiştirme sayısı) tuz yeter. */
export const TUZ_SALLAMA = 6;

// ---------- Batar-yüzer ikinci hâli: önce tahmin ----------
/** İkinci hâlde eşyalar masada sıra hâlinde (raf kutularla dolu); leğen tahminler bitince bu yere gelir. */
export const BY2_SIRA = (i: number, n: number): Nokta => ({ x: 808 + (i - (n - 1) / 2) * 140, y: 790 });
export const BY2_SEPET = AYIR;

// ---------- Renkler ikinci hâli: üç bardak, sonra hepsi bir arada ----------
export const RK2_BARDAK = (i: number): Kutu => K(576 + i * 197, 739, 180, 156);
/** Büyük bardağa dökerken küçük bardaklar masanın soluna kayar (havada durmaz); şişeler kenara çekilir. */
export const RK2_YAN = (i: number): Kutu => K(110 + i * 175, 759, 157, 136);

// ---------- Ceren'in "neden?" sorusu (deney sonunda, iki resimden biri; yanlışta ceza yok, Ceren gösterip anlatır) ----------
export type NedenSecenek = { cizim: string; etiket: string; dogru: boolean; boya?: string; seviye?: number };
export type NedenSorusu = { soru: string; aciklama: string; secenekler: readonly [NedenSecenek, NedenSecenek] };
export const NEDEN: Record<MasaDeneyi, NedenSorusu> = {
  'batar-yuzer': { soru: 'cm-neden-by', aciklama: 'by-neden', secenekler: [{ cizim: 'by-portakal-kabuklu', etiket: 'Kabuklu portakal', dogru: true }, { cizim: 'by-portakal-soyulmus', etiket: 'Soyulmuş portakal', dogru: false }] },
  buz: { soru: 'cm-neden-bz', aciklama: 'bz-neden', secenekler: [{ cizim: 'bz-ilik-su-kabi', etiket: 'Ilık sudaki buz', dogru: true }, { cizim: 'bz-tabak', etiket: 'Tabaktaki buz', dogru: false }] },
  renkler: { soru: 'cm-neden-rk', aciklama: 'rk-iki-renk', secenekler: [{ cizim: 'rk-secim-mor', etiket: 'Mor', dogru: false, boya: '#8a5bc4' }, { cizim: 'rk-secim-yesil', etiket: 'Yeşil', dogru: true, boya: '#4fae4a' }] },
  miknatis: { soru: 'cm-neden-mk', aciklama: 'mk-sonuc', secenekler: [{ cizim: 'mk-tahta-blok', etiket: 'Tahta blok', dogru: false }, { cizim: 'mk-teneke-kutu', etiket: 'Teneke kutu', dogru: true }] },
  golge: { soru: 'cm-neden-gl', aciklama: 'gl-buyudu', secenekler: [{ cizim: 'gl-rozet-buyur', etiket: 'Büyür', dogru: true }, { cizim: 'gl-rozet-kuculur', etiket: 'Küçülür', dogru: false }] },
  tohum: { soru: 'cm-neden-th', aciklama: 'th-neden', secenekler: [{ cizim: 'th-saksi', etiket: 'Susuz saksı', dogru: false }, { cizim: 'th-sulama-kabi', etiket: 'Sulanan saksı', dogru: true }] },
  rampa: { soru: 'cm-neden-rp', aciklama: 'rp-neden', secenekler: [{ cizim: 'rp-top', etiket: 'Top', dogru: true }, { cizim: 'rp-kup-kutu', etiket: 'Kutu', dogru: false }] },
  muzik: { soru: 'cm-neden-mz', aciklama: 'mz-neden', secenekler: [{ cizim: 'mz-bardak', etiket: 'Az sulu bardak', dogru: false, seviye: 1 }, { cizim: 'mz-bardak', etiket: 'Çok sulu bardak', dogru: true, seviye: 4 }] },
};
