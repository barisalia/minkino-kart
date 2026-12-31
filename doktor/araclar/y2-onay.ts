/**
 * Paket Doktor-Y2 ("Mino'nun Kurabiyeli Dişleri") · denetim kaydı. Astra'nın her karesi ekip/doktor/y2/kaynak/<ad>.png
 * olarak gelir; %100 boyda açılıp uzuvlar, kontur, saydam kenar ve "aynı baş" çiftleri denetlenir.
 * ONAYLI olanları `y2-bagla.ts` oyuna bağlar; GERI olanlar Astra'ya dosya adıyla yazılmıştır (CLAUDE-ASTRA-MESAJLAR.md).
 * Sahne onayı: ekip/doktor/y2/y2-anahtar-sahne.png, yönetici 25 Kasım 2026 00:53.
 */
/** Son denetimin anı: kaynağı bundan yeni olan onaylı kare bağlanmaz (yeniden teslim; önce %100 boyda bakılır). */
export const DENETIM_ANI = '2026-11-25T07:57:02+03:00';
/** Yalnız yer düzeltmesi (çizime dokunmaz): baş, mino-yakin-kapali ile aynı yere gelsin diye bağlarken kaydırılır [dx, dy]. Ölçüm: siluet örtüşmesi %99,8. */
/**
 * Geçici örtü (yönetici, 25 Kasım 07:55: "nesnede yüz yok"): `agiz-fon-uzun`'un rafındaki diş maketinin gülen yüzü var. Astra'dan
 * yüzsüz çizim gelene kadar maket, rafın kendi düz renkleriyle örtülür (arka duvar, alt çizgi, taban); fırça bardağı kalır.
 * Yüzsüz maket 25 Kasım 07:55'te geldi, örtü kaldırıldı (liste boş; gerekirse aynı biçimde kullanılır). [sol, üst, en, boy, [r, g, b]]
 */
export const ORTU: Readonly<Record<string, readonly (readonly [number, number, number, number, readonly [number, number, number]])[]>> = {
};
export const KAYDIR: Readonly<Record<string, readonly [number, number]>> = { 'mino-yakin-puf': [-38, 0] };
export const ONAYLI: readonly string[] = [
  // 25 Kasım 01:06–01:16 teslimi (denetim 01:30)
  'agiz-fon', 'tukur-kase-0', 'tukur-kase-1', 'tukur-kase-2',
  'mino-yakin-kapali', 'mino-yakin-kikir-0', 'mino-yakin-kikir-1',

  'mino-sevinc-1',
  'firca', 'bardak-dolu', 'bardak-yari', 'bardak-bos', 'ip-cubugu',
  'el-aynasi', 'macun-portakal', 'macun-nane-sikik',
  // 01:19–01:29 yeniden teslim (denetim 04:30)
  'mino-yakin-acik', 'mino-yakin-acik-kirp', 'mino-yakin-sisik', 'mino-yakin-poz', 'mino-yakin-gulen',
  'mino-yakin-gulen-kirp', 'disler-temiz', 'mino-son-firca', 'agiz-aynasi', 'agiz-aynasi-isik', 'firca-nane',
  'firca-portakal', 'firca-muz',
  // 01:30–04:10 yeni parçalar (denetim 04:30)
  'disler-kirli', 'disler-parlak', 'kirinti-0', 'kirinti-1', 'kirinti-2', 'kirinti-3',
  'kirinti-parla-0', 'kirinti-parla-1', 'mino-uzgun-0', 'mino-uzgun-kirp', 'mino-sevinc-0', 'macun-portakal-sikik',
  'macun-muz-sikik', 'isik-halka-0', 'isik-halka-1', 'dis-isik-0', 'dis-isik-1', 'nota-0',
  'nota-1', 'nota-2', 'serit-nane-0', 'serit-nane-1', 'serit-nane-2', 'serit-portakal-0',
  'serit-portakal-1', 'serit-portakal-2', 'serit-muz-0', 'serit-muz-1', 'serit-muz-2', 'burun-macun',
  'dis-kopuk-0', 'dis-kopuk-1', 'dis-kopuk-2', 'dis-kopuk-3', 'baloncuk-0', 'baloncuk-1',
  'baloncuk-2', 'baloncuk-pat-0', 'baloncuk-pat-1', 'bardak-su-0', 'bardak-su-1', 'bardak-su-2',
  'puf-su-0', 'puf-su-1', 'puf-su-2', 'ip-pit-0', 'ip-pit-1', 'dis-parilti-0',
  'dis-parilti-1', 'dis-parilti-2', 'ayna-yansima', 'gulus-kalp-0', 'gulus-kalp-1', 'kurabiye',
  'kurabiye-isirik',
  // 04:53 düzeltmeleri (denetim 04:57)
  'mino-yakin-kapali-kirp', 'mino-yakin-dudak', 'mino-yakin-acik-kikir', 'mino-yakin-acik-sasir', 'mino-yakin-sisik-sag',
  'mino-yakin-dil', 'mino-son-kurabiye', 'mino-son-uzat', 'mino-yakin-puf', 'ip-cubugu-gergin',
  'el-aynasi-parlak', 'macun-nane', 'macun-muz', 'mino-uzgun-1',
  // 05:14 yeniden teslim (denetim 07:22): sisik-sag'ın aynası, temiz
  'mino-yakin-sisik-sol',
  // iPad uzun fonu (05:16; üst 1015 satır agiz-fon ile aynı, altta tezgâh önü)
  'agiz-fon-uzun',
];
/** Geri yazılanlar: ad → kusur (kısa). */
export const GERI: Readonly<Record<string, string>> = {
};
