/** Boya Karıştır · Çanaklar ve fırça suyu (saf mantık, sıfır DOM): çocuğun yaptığı renkler çanaklarda birikir, turdan tura kalır. */
import { degdi, sonuc, type Boya } from './tezgah';

/** Masada bu kadar çanağa yer var. */
export const CANAK = 4;
export class Palet {
  readonly yerler: (Boya | undefined)[] = Array.from({ length: CANAK });
  /** Çanaklar, dolduruldukları sırayla. */
  private sira: number[] = [];
  get dolu() { return this.sira.length; }
  /** Bu renk hangi çanakta. */
  bul(b: Boya) { const { id } = sonuc(b), i = this.yerler.findIndex((x) => !!x && sonuc(x).id === id); return i < 0 ? undefined : i; }
  /** Karışım bir çanağa konur; hepsi doluysa en eskisinin yerine. Kavanozda duran renk ve zaten çanakta olan renk yeni çanak istemez. */
  ekle(b: Boya): { yer: number; yeni: boolean } | undefined {
    if (new Set(b).size < 2) return; const var_ = this.bul(b); if (var_ !== undefined) return { yer: var_, yeni: false };
    let yer = this.yerler.indexOf(undefined); if (yer < 0) yer = this.sira.shift()!; this.yerler[yer] = b; this.sira.push(yer); return { yer, yeni: true };
  }
}

/** Yıkanmamış fırça başka kavanoza batınca üstündeki boya yeni boyayla karışır. */
export const fircayaKaris = (firca: Boya | undefined, b: Boya): Boya => degdi(firca, b)!;

/**
 * Serbest boyamada kâğıttan çıkacak canlının üç rengi: her yerin en çok boyandığı renk. `sayim`: her yerde hangi boya kaç noktada.
 * Boyanmamış yer, çocuğun en çok kullandığı renklerden birini alır; birden çok renk kullanan çocuğun canlısı tek renk çıkmaz.
 */
export function canliRenkleri(sayim: readonly (readonly { boya: Boya; kac: number }[])[]): Boya[] {
  const topla = new Map<string, { boya: Boya; kac: number }>(), id = (b: Boya) => sonuc(b).id, cok = (a: { kac: number }, b: { kac: number }) => b.kac - a.kac;
  for (const l of sayim) for (const { boya, kac } of l) { const t = topla.get(id(boya)); if (t) t.kac += kac; else topla.set(id(boya), { boya, kac }); }
  const genel = [...topla.values()].sort(cok); if (!genel.length) return [];
  const l = sayim.map((y) => [...y].sort(cok)[0]?.boya as Boya | undefined);
  for (const [i, b] of l.entries()) if (!b) l[i] = (genel.find((g) => !l.some((x) => x && id(x) === id(g.boya))) ?? genel[0]).boya;
  if (genel.length > 1 && l.every((b) => id(b!) === id(l[0]!))) { // ikinci renk en çok nerede kullanıldıysa orası ona döner
    let en = 0, yer = l.length - 1, r = genel.find((g) => id(g.boya) !== id(l[0]!))!.boya; for (const [i, y] of sayim.entries()) for (const { boya, kac } of y) if (id(boya) !== id(l[0]!) && kac > en) { en = kac; yer = i; r = boya; } l[yer] = r;
  }
  return l as Boya[];
}
