// Minik Doktor · kontrol ziyareti (DOKTOR-PLAN 2A-4 "her hasta ikinci kez gelir"; yönetici, 26 Kasım).
// İyileşen hasta (Zıpzıp, Mino, Bulut, Mila, Pamuk) birkaç gün sonra kısa bir kontrole gelir: vakasının kısaltılmış, başka
// odaklı hâli (40–60 sn; vaka modülü `baslat(..., { kontrol: true })`, modül `KONTROL_VAR` dışa verir). Kontrol bitince
// hastanın karnesine "kontrol" damgası basılır ve hasta odada teşekkür eder (bir yıldız).
// Kural: aynı gün aynı hastanın hem vakası hem kontrolü gelmez (vakası bugün iyileştiyse kontrolü yok; kontrolü bugün
// yapıldıysa vakası yarına kalır). Her hasta bir kez kontrole gelir.
// Saf hesap ve kayıt; DOM yok.
import { VAKA_HASTASI, gizliHasta, type HastaAdi, type VakaAdi } from './veri';

/** kontrole gelen hastalar ve kontrolü hangi vakanın kısa hâli */
export const KONTROL_VAKASI = { zipzip: 'zipzip', mino: 'mino', bulut: 'bulut', mila: 'mila', pamuk: 'pamuk' } as const satisfies Partial<Record<HastaAdi, VakaAdi>>;
export type KontrolHastasi = keyof typeof KONTROL_VAKASI;
/** gizli hasta (veri.ts) kontrole gelmez; eski kaydı okunurken korunur (kontrolHastasiMi) */
export const KONTROL_HASTALARI = (Object.keys(KONTROL_VAKASI) as KontrolHastasi[]).filter(h => !gizliHasta(h));
export const kontrolHastasiMi = (h: string): h is KontrolHastasi => h in KONTROL_VAKASI;
/** iyileşmeden kaç gün sonra kontrole gelir ("birkaç gün") */
export const KONTROL_ARASI_GUN = 2;

/** iki günün (YYYY-AA-GG) farkı, gün */
export function gunFarki(once: string, sonra: string): number {
  const g = (s: string) => { const [y, a, d] = s.split('-').map(Number); return Date.UTC(y, a - 1, d) / 86400000; };
  return Math.round(g(sonra) - g(once));
}

// ——————————————————————————— kayıt
export const KONTROL_ANAHTARI = 'minkino-doktor-kontrol-v1';
export interface KontrolKaydi {
  s: 1;
  /** kontrol vakasının (ilk) iyileştiği gün */ iyilesme: Partial<Record<KontrolHastasi, string>>;
  /** kontrolün yapıldığı gün */ yapilan: Partial<Record<KontrolHastasi, string>>;
}
const gunMu = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
export function kontrolOku(metin: string | null): KontrolKaydi {
  try {
    const v = JSON.parse(metin ?? '') as Partial<KontrolKaydi>;
    const al = (o: unknown) => Object.fromEntries(Object.entries((o && typeof o === 'object' ? o : {}) as Record<string, unknown>).filter(([h, g]) => kontrolHastasiMi(h) && gunMu(g)));
    return { s: 1, iyilesme: al(v?.iyilesme), yapilan: al(v?.yapilan) };
  } catch { return { s: 1, iyilesme: {}, yapilan: {} }; }
}
export const kontrolYaz = (k: KontrolKaydi): string => JSON.stringify(k);

/**
 * Odaya giriş ve her iyileşme: kontrol vakası iyileşmiş ama günü yazılmamış hastaya bugünü yazar (eski oyuncular için de:
 * özellik gelmeden iyileşenler bugünden sayılır, iki gün sonra kontrole gelir). Yazılmış gün değişmez.
 */
export function iyilesmeleriYaz(k: KontrolKaydi, iyilesen: readonly string[], bugun: string): KontrolKaydi {
  const iyilesme = { ...k.iyilesme };
  for (const h of KONTROL_HASTALARI) if (!iyilesme[h] && iyilesen.includes(KONTROL_VAKASI[h])) iyilesme[h] = bugun;
  return { ...k, iyilesme };
}
/** hastanın bugün bir vakası iyileşti mi (o gün kontrolü olmaz) */
const bugunVakasiVar = (h: HastaAdi, bugunIyilesen: readonly string[]) => bugunIyilesen.some(v => (VAKA_HASTASI as Record<string, HastaAdi>)[v] === h);
/** kontrol zamanı geldi mi: vaka iyileşmiş, en az KONTROL_ARASI_GUN geçmiş, kontrol yapılmamış, bugün vakası olmamış, modül destekliyor */
export function kontrolZamani(k: KontrolKaydi, h: HastaAdi, bugun: string, iyilesen: readonly string[], bugunIyilesen: readonly string[], destekli: boolean): boolean {
  if (!destekli || gizliHasta(h) || !kontrolHastasiMi(h) || k.yapilan[h]) return false;
  const gun = k.iyilesme[h];
  return !!gun && iyilesen.includes(KONTROL_VAKASI[h]) && gunFarki(gun, bugun) >= KONTROL_ARASI_GUN && !bugunVakasiVar(h, bugunIyilesen);
}
/** kontrolü bugün yapıldı: o gün vakası açılmaz (dinlenir, yarın gelir) */
export const bugunKontrolEdildi = (k: KontrolKaydi, h: HastaAdi, bugun: string): boolean => kontrolHastasiMi(h) && k.yapilan[h] === bugun;
export const kontrolYapildi = (k: KontrolKaydi, h: KontrolHastasi, bugun: string): KontrolKaydi => ({ ...k, yapilan: { ...k.yapilan, [h]: bugun } });

// ——————————————————————————— sözler (Kino odada; hasta dönüşte kendi sesiyle teşekkür eder)
export const KONTROL_SOZLERI = {
  'kl-kontrol': 'Kontrol zamanı! Gel bakalım, nasılsın?',
  'kl-kontrol-bitti': 'Sapasağlamsın! Karnene kontrol damgası!',
  // aynı gün birden çok kontrol (üç günlük ölçüm: üçü de aynı sözdü): sırayla döner
  'kl-kontrol-2': 'Bugün kontrol günü! Gel bakalım, iyileştin mi?',
  'kl-kontrol-bitti-2': 'Kuş gibi hafifsin! Karnene bir damga daha!',
  'kl-yarin': 'Bugün kontrolünü yaptık. Yarın yine gel!',
} as const;
/** dönüşte hastanın teşekkürü (kendi klonuyla) */
export const TESEKKUR_SOZLERI: Readonly<Record<KontrolHastasi, string>> = {
  zipzip: 'Teşekkürler Kino! Patim çok iyi!',
  mino: 'Teşekkürler Kino! Dişlerim pırıl pırıl!',
  bulut: 'Teşekkürler Kino! Artık hiç ateşim yok!',
  mila: 'Teşekkürler Kino! Tertemizim!',
  pamuk: 'Teşekkürler Kino! Atkım hep boynumda!',
};
export const tesekkurSesi = (h: KontrolHastasi): `kt-${KontrolHastasi}` => `kt-${h}`;
