// Minik Doktor · bekleme odasının on gizli sürprizi (DOKTOR-PLAN 2C-10; danışman MINIK-DOKTOR.md §6 "keşif ödülleri").
// Hiçbiri görev değil, ipucu da verilmez: kurcalayan çocuk bulur ve güler. Hepsi var olan çizimlerle (hastalar, Kino, kapı,
// pano, odanın eşyaları) ve CSS/tuval etkileriyle kurulur; eşyaya bağlı olanlar o eşya odaya gelince bulunabilir.
// Bulunanlar kayıtta tutulur (ileride sağlık karnesinde "keşifler" sayfası). Saf hesap ve kayıt; DOM yok, birim testleri buradan.
import type { Kutu, Nokta } from '../vaka/veri';

export const SIRLAR = [
  'kino-dans',      // Kino'ya hızlıca üç dokunuş: Kino dans eder, küçük konfeti
  'kapi-tik',       // kapalı kapıya hızlıca üç dokunuş: "tık tık", kapı aralanır, Kino "Kim o?"
  'hali-daire',     // halının üstünde parmakla bir tur çiz: halıda yıldız halkası döner, hastalar sırayla zıplar
  'cikartma-bas',   // panodaki çıkartmaya basılı tut: o arkadaş yerinde el sallar, mutlu sesini çıkarır
  'ola',            // Kino'ya basılı tut: "Herkes el sallıyor!", hastalar soldan sağa sırayla el sallar ("ola")
  'lamba-gece',     // ay lambasına iki kez dokun: oda kararır, yıldızlar parlar, sonra sabah olur
  'saat-ritim',     // saate hızlıca dört dokunuş: hastalar saatin tıkırtısıyla sallanır
  'pencere-kus',    // pencereye hızlıca üç dokunuş: kuş öter, Polly cevap verir
  'balon-ucur',     // balonlara basılı tut: balon demeti tavana süzülür, aşağıdan geri gelir
  'kayan-yildiz',   // duvarın boş üst kısmına hızlıca beş dokunuş: odanın üstünden kayan yıldız geçer
] as const;
export type SirAdi = (typeof SIRLAR)[number];

/** hızlı dokunuş sayacı: son `gereken` dokunuş `pencere` ms içindeyse tamam (dokunuşlar sıfırlanır) */
export function ardisik(gecmis: number[], an: number, gereken: number, pencere: number): boolean {
  gecmis.push(an);
  while (gecmis.length && an - gecmis[0] > pencere) gecmis.shift();
  if (gecmis.length >= gereken) { gecmis.length = 0; return true; }
  return false;
}
export const SIR_SURE = {
  /** üç dokunuş penceresi */ uclu: 1300, ikili: 600, dortlu: 1700, besli: 2200,
  /** basılı tutma */ basili: 650,
} as const;

/** halı: bekleme odasındaki halının elipsi (sahne pikseli; B fonundan ölçüldü: yedi minderin ortası) */
export const HALI = { x: 1030, y: 900, rx: 470, ry: 165 } as const;
export const halidaMi = (p: Nokta): boolean => ((p.x - HALI.x) / HALI.rx) ** 2 + ((p.y - HALI.y) / HALI.ry) ** 2 <= 1;
/** halının çevresinde parmağın döndüğü toplam açı (radyan, işaretli): bir tam tur ≈ 2π. Elips çembere açılır. */
export function donusAcisi(noktalar: readonly Nokta[]): number {
  let t = 0;
  for (let i = 1; i < noktalar.length; i++) {
    const a = Math.atan2((noktalar[i - 1].y - HALI.y) / HALI.ry, (noktalar[i - 1].x - HALI.x) / HALI.rx);
    const b = Math.atan2((noktalar[i].y - HALI.y) / HALI.ry, (noktalar[i].x - HALI.x) / HALI.rx);
    let d = b - a;
    if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI;
    t += d;
  }
  return t;
}
/** tur sayılır: en az %85 tam tur ve parmak halının çevresinde gezdi (merkezde dönen titrek dokunuş sayılmaz) */
export const turTamam = (noktalar: readonly Nokta[]): boolean =>
  Math.abs(donusAcisi(noktalar)) >= Math.PI * 2 * 0.85 && noktalar.filter(p => ((p.x - HALI.x) / HALI.rx) ** 2 + ((p.y - HALI.y) / HALI.ry) ** 2 >= 0.12).length >= noktalar.length * 0.7;

/** duvarın boş üst kısmı (kayan yıldız): panonun ve kapının dışı, y < 250 */
export function bosDuvarMi(p: Nokta, dolu: readonly Kutu[]): boolean {
  if (p.y > 250 || p.y < 0) return false;
  return !dolu.some(k => p.x >= k.sol && p.x <= k.sol + k.g && p.y >= k.ust && p.y <= k.ust + k.y);
}

// ——————————————————————————— kayıt
export const SIR_ANAHTARI = 'minkino-doktor-sir-v1';
const sirMi = (x: unknown): x is SirAdi => typeof x === 'string' && (SIRLAR as readonly string[]).includes(x);
export const sirOku = (metin: string | null): SirAdi[] => { try { const v = JSON.parse(metin ?? '') as { bulunan?: unknown }; return Array.isArray(v?.bulunan) ? [...new Set(v.bulunan.filter(sirMi))] : []; } catch { return []; } };
export const sirYaz = (bulunan: readonly SirAdi[]): string => JSON.stringify({ s: 1, bulunan });

/** sürprizlerin Kino sözleri (Kino'nun klonu; assets/doktor/klinik/ses/) */
export const SIR_SOZLERI = {
  'kl-sir-kino': 'Dans etmeyi çok severim!',
  'kl-sir-kapi': 'Kim o? Aa, sensin doktor!',
  'kl-sir-ola': 'Herkes el sallıyor!',
  'kl-sir-gece': 'İyi geceler! Şaka şaka, sabah oldu!',
  'kl-sir-yildiz': 'Kayan yıldız! Bir dilek tut!',
} as const;
export const SIR_EFEKTLERI = ['kl-tiktik'] as const;
