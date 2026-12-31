// Türkçe 1.2 · "Ceren'in tekrarı" (TURKCE-PLAN.md D: unutulan harfler). Çocuğun en çok zorlandığı biten harf, bitişinden
// ya da son tekrarından en az iki gün sonra haritada Ceren'in yüzüyle işaretlenir; dokununca kısa bir tur açılır (Keşfet +
// Resimde Bul; 2–3 yaşta boya + bul). Günde en çok bir tekrar. Zorlanılan harf yoksa iki gün önce biten, hiç tekrar edilmemiş en
// eski harf bir kez döner (aralıklı tekrar).
// Zorlanma ölçüsü veli günlüğündeki yanlış dokunuşlar (gunluk.ts); tekrar bitince o anki sayı "taban" olur, harf ancak yeniden
// zorlanırsa geri gelir. Veli ekranının sayıları silinmez. Yalnız bu cihazda tutulur.
import { HARF_SIRASI } from './harf-sirasi';
import { gunKodu } from './gunluk';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';

export const TEKRAR_ANAHTARI = 'minkino-alfabe-tekrar-v1';
/** Tekrar için en az bu kadar yeni yanlış dokunuş. */
export const TEKRAR_ESIGI = 3;
/** Bitişten ya da son tekrardan sonra en az bu kadar gün. */
export const TEKRAR_ARASI = 2;

export type TekrarKaydi = { harfler: Record<string, { bitis?: string; son?: string; taban?: number }>; davet?: string };

const gun = (kod: string) => Date.UTC(+kod.slice(0, 4), +kod.slice(5, 7) - 1, +kod.slice(8, 10));
/** a'dan b'ye kaç gün (YYYY-AA-GG). */
export const gunFarki = (a: string, b: string) => Math.round((gun(b) - gun(a)) / 864e5);

/** Bugün tekrar edilecek harf (yoksa undefined). */
export function tekrarHarfi(o: { biten: readonly string[]; bekleyen: readonly string[]; yanlis: Record<string, number>; kayit: TekrarKaydi; bugun: string }): string | undefined {
  if (Object.values(o.kayit.harfler).some((h) => h.son === o.bugun)) return undefined;
  const fark = (id: string) => (o.yanlis[id] ?? 0) - (o.kayit.harfler[id]?.taban ?? 0);
  const uygun = o.biten.filter((id) => !o.bekleyen.includes(id) && fark(id) >= TEKRAR_ESIGI && HARF_SIRASI.includes(id) &&
    gunFarki(o.kayit.harfler[id]?.son ?? o.kayit.harfler[id]?.bitis ?? '2000-01-01', o.bugun) >= TEKRAR_ARASI);
  const zor = uygun.sort((a, b) => fark(b) - fark(a) || HARF_SIRASI.indexOf(a) - HARF_SIRASI.indexOf(b))[0];
  if (zor) return zor;
  // Hiç zorlanmayan çocuğa da aralıklı tekrar (yönetici, 26 Kasım: 2. ve 3. gün her gün yeni bir şey getirsin): bitişinden en az
  // iki gün geçmiş, hiç tekrar edilmemiş en eski harf bir kez döner. Yeni tur içeriğiyle oynanır (ikinci-tur.ts).
  const eski = o.biten.filter((id) => !o.bekleyen.includes(id) && HARF_SIRASI.includes(id) && !o.kayit.harfler[id]?.son &&
    gunFarki(o.kayit.harfler[id]?.bitis ?? o.bugun, o.bugun) >= TEKRAR_ARASI);
  return eski.sort((a, b) => (o.kayit.harfler[a]?.bitis ?? '').localeCompare(o.kayit.harfler[b]?.bitis ?? '') || HARF_SIRASI.indexOf(a) - HARF_SIRASI.indexOf(b))[0];
}

export function tekrarOku(): TekrarKaydi {
  try {
    const k = JSON.parse(dersKaydiniOku(TEKRAR_ANAHTARI) || 'null');
    if (k && typeof k === 'object' && k.harfler && typeof k.harfler === 'object') return { harfler: k.harfler, davet: typeof k.davet === 'string' ? k.davet : undefined };
  } catch { /* bozuk kayıt: baştan */ }
  return { harfler: {} };
}
function yaz(k: TekrarKaydi) { dersKaydiniYaz(TEKRAR_ANAHTARI, JSON.stringify(k)); }

/** Harf ilk kez bitti: bitiş günü yazılır (tekrar en erken iki gün sonra). */
export function harfBittiYaz(id: string, bugun = gunKodu()) {
  const k = tekrarOku();
  (k.harfler[id] ??= {}).bitis ??= bugun;
  yaz(k);
}
/** Tekrar bitti: son gün ve o anki yanlış sayısı (taban) yazılır. */
export function tekrarBittiYaz(id: string, yanlis: number, bugun = gunKodu()) {
  const k = tekrarOku(), h = (k.harfler[id] ??= {});
  h.son = bugun; h.taban = yanlis;
  yaz(k);
}
/** Ceren tekrar davetini bugün söyledi mi (günde bir kez söyler). */
export function davetEdilsinMi(bugun = gunKodu()) {
  const k = tekrarOku();
  if (k.davet === bugun) return false;
  k.davet = bugun; yaz(k);
  return true;
}
