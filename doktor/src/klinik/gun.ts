// Minik Doktor · günün hastaları (DOKTOR-PLAN 2C-12). Her gün bekleme odasında sıra karışık gelir (aynı gün içinde sabit,
// ertesi gün başka). Dün iyileşen arkadaş bugün odaya girince teşekkür etmeye gelir ve bir hediye getirir: bir yıldız (odanın
// büyümesine katkı). Hediye kutusu çizimi gelince yıldız kutudan çıkar; gelene dek yıldız doğrudan hastadan uçar.
// İlk oynayışta (hiç iyileşen yokken) sıra hep Zıpzıp'la başlar: ilk vaka Dikenli Pati (anlatımın ve öğretimin vakası).
// Saf hesap ve kayıt; DOM yok.

/** yerel tarihin günü (YYYY-AA-GG) */
export const gunu = (t: Date): string => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;

/** günün tohumundan karıştırma (aynı gün aynı sıra): mulberry32 */
function uretec(tohum: string): () => number {
  let h = 1779033703 ^ tohum.length;
  for (let i = 0; i < tohum.length; i++) { h = Math.imul(h ^ tohum.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let t = h >>> 0;
  return () => { t = (t + 0x6d2b79f5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
/** 14 Aralık: aynı arkadaş iyileşir iyileşmez ikinci derdiyle yine gelmesin; ikinci dertler herkes bir kez iyileştikten sonra */
export const ikincilerSona = <T>(duzen: readonly T[], ikinci: (v: T) => boolean): T[] => [...duzen.filter(v => !ikinci(v)), ...duzen.filter(ikinci)];
/** günün sırası: verilen vakaların karışık sırası. Hiç iyileşen yokken ilk vaka başta kalır. */
export function gununSirasi<T>(vakalar: readonly T[], gun: string, ilkOyun: boolean): T[] {
  if (ilkOyun || vakalar.length < 2) return [...vakalar];
  const r = uretec(gun), s = [...vakalar];
  for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
  return s;
}

// ——————————————————————————— kayıt
export const GUN_ANAHTARI = 'minkino-doktor-gun-v1';
export interface GunKaydi {
  s: 1; /** son açılış günü */ gun: string; /** o gün iyileşen vakalar (sırayla) */ bugun: string[];
  /** oynanan gün sayısı (açılış günü 1) */ gunSayisi?: number;
  /** "Yarın kim gelecek?" anının gösterildiği gün */ yarinGun?: string;
  /** yarına verilen söz: o gün ilk gelecek hasta (silüeti gösterilen) */ soz?: { gun: string; hasta: string };
}
export function gunOku(metin: string | null): GunKaydi {
  try {
    const v = JSON.parse(metin ?? '') as Partial<GunKaydi>;
    const soz = v?.soz && typeof v.soz === 'object' && typeof v.soz.gun === 'string' && typeof v.soz.hasta === 'string' ? { gun: v.soz.gun, hasta: v.soz.hasta } : undefined;
    return {
      s: 1, gun: typeof v?.gun === 'string' ? v.gun : '', bugun: Array.isArray(v?.bugun) ? v.bugun.filter((x): x is string => typeof x === 'string') : [],
      ...(typeof v?.gunSayisi === 'number' && v.gunSayisi > 0 ? { gunSayisi: Math.floor(v.gunSayisi) } : {}),
      ...(typeof v?.yarinGun === 'string' ? { yarinGun: v.yarinGun } : {}),
      ...(soz ? { soz } : {}),
    };
  } catch { return { s: 1, gun: '', bugun: [] }; }
}
export const gunYaz = (k: GunKaydi): string => JSON.stringify(k);
/** odaya giriş: yeni bir günse dünkü (son açılış günündeki) son iyileşen hediye getirir; kayıt bugüne geçer */
export function gunAc(k: GunKaydi, bugun: string): { kayit: GunKaydi; hediye: string | null } {
  if (k.gun === bugun) return { kayit: k, hediye: null };
  // yeni gün: gün sayısı artar; dünkü söz ve gösterim günü korunur (söz yalnız kendi gününde geçerli)
  const gunSayisi = (k.gunSayisi ?? (k.gun ? 1 : 0)) + 1;
  return {
    kayit: { s: 1, gun: bugun, bugun: [], gunSayisi, ...(k.yarinGun ? { yarinGun: k.yarinGun } : {}), ...(k.soz && k.soz.gun === bugun ? { soz: k.soz } : {}) },
    hediye: k.gun && k.bugun.length ? k.bugun[k.bugun.length - 1] : null,
  };
}
/** vaka iyileşince bugünün listesine (yeniden oynanan da) */
export const bugunIyilesti = (k: GunKaydi, v: string): GunKaydi => ({ ...k, bugun: [...k.bugun.filter(x => x !== v), v] });

/** hediye sözü (Kino) */
export const HEDIYE_SOZU = { 'kl-hediye': 'Dün iyileşen arkadaşın teşekkür etmeye geldi! Sana bir yıldız getirdi.' } as const;
/** teşekkür hediyesi kutusu (isteğe bağlı çizim; Paket Doktor-K1c): kapalı, açılan, açık */
export const HEDIYE_KARELERI = ['hediye-0', 'hediye-1', 'hediye-2'] as const;

// ——————————————————————————— "Yarın kim gelecek?" (yönetici, 26 Kasım)
// Bugün bir vaka bitip oda sakinleşince kapının camında yarınki ilk hastanın koyu silüeti belirir; Kino "Yarın kim gelecek acaba?"
// der, adı söylenmez. Günde bir kez; ilk dört oyun gününde her gün, sonra üç günde bir (sıradanlaşmasın). Silüeti gösterilen hasta
// yarın gerçekten ilk gelir: söz kayda yazılır, yarın sıranın başına alınır (kontrol günü de olabilir).
export const YARIN_SOZU = { 'kl-yarin-kim': 'Yarın kim gelecek acaba?' } as const;
/** YYYY-AA-GG'nin ertesi günü */
export function yarinGunu(gun: string): string {
  const [y, a, d] = gun.split('-').map(Number);
  return gunu(new Date(y, a - 1, d + 1));
}
/** bugün gösterilir mi: bugün en az bir vaka iyileşti, bugün gösterilmedi, gün sayısı uygun */
export function yarinGosterilir(k: GunKaydi, bugun: string): boolean {
  const n = k.gunSayisi ?? 1;
  return k.gun === bugun && k.bugun.length > 0 && k.yarinGun !== bugun && (n <= 4 || n % 3 === 0);
}
/** silüet gösterildi: söz yarına yazılır */
export const yarinSozu = (k: GunKaydi, bugun: string, hasta: string): GunKaydi => ({ ...k, yarinGun: bugun, soz: { gun: yarinGunu(bugun), hasta } });
/** sözü verilen hastanın vakaları günün sırasının başına (kendi aralarındaki sıra korunur) */
export function sozuOneAl<T>(duzen: readonly T[], hasta: string, hastasi: (v: T) => string): T[] {
  return [...duzen.filter(v => hastasi(v) === hasta), ...duzen.filter(v => hastasi(v) !== hasta)];
}
