// Ceren'in Deney Masası · kapı. Laboratuvar'daki dördüncü istasyon (deney/src/lab/hazir.ts → ISTASYON_ACIK.ceren) bu
// işlevle açılır: masanın ortak çizimleri ve açık deneylerin çizimleri gelmeden masa uygulamada görünmez (yarım iş yok).
// Giriş: deney/?ekran=ceren (giris.ts; kilit önce). Ayrı HTML sayfası yok: premium kilidini atlamasın. Test kipinde (?test=1) geçici şekillerle her zaman açılır.
import { cizim } from './cizimler';
import { HAPSU_CIZIMLERI, KABUK, KUS } from './hareketler';

/** Masanın ortak çizimleri (Paket Deney-C1 sayfa 1–2). */
export const MASA_CIZIMLERI = [
  'masa-fon', 'deney-defteri', 'kutu-kapali', 'kutu-acik',
  'ceren-onluk-bekle', 'ceren-onluk-sevinir', 'ceren-onluk-sorar',
  'kino-gozluk-bekle', 'kino-gozluk-sevinc', 'kino-gozluk-saskin', 'kino-gozluk-brr',
] as const;
/** Batar mı, yüzer mi? (sayfa 3–5). */
export const BY_CIZIMLERI = [
  'by-yildiz', 'by-fon', 'by-legen-arka', 'by-legen-on', 'by-su', 'by-su-sicramasi', 'by-sepet', 'by-rozet-yuzer', 'by-rozet-batar',
  'by-elma', 'by-tas', 'by-anahtar', 'by-tahta-kasik', 'by-plastik-top', 'by-yaprak', 'by-madeni-para', 'by-oyuncak-ordek',
  'by-soy-1', 'by-soy-2', 'by-soy-3', 'by-portakal-kabuklu', 'by-portakal-soyulmus', ...KABUK, ...HAPSU_CIZIMLERI,
  'by-sepet-tasli', 'by-sepet-ordekli', 'by-cikartma',
] as const;
/** Buz nerede çabuk erir? (sayfa 6–7). */
export const BZ_CIZIMLERI = [
  'bz-kalip', 'bz-golgelik',
  'bz-fon', 'bz-semsiye', 'bz-tabak', 'bz-ilik-su-kabi', 'bz-buzluk', 'bz-buz-tam', 'bz-buz-yarim', 'bz-buz-az',
  'bz-su-birikintisi', 'bz-kum-saati', 'bz-cikartma',
] as const;
/** Paket Deney-C2: kalan altı deney (ve yeni pozlar). Deney kutusu, kendi çizimleri gelmeden açılmaz (deneyHazir). */
export const C2_POZLARI = ['kino-gozluk-hapsu', 'kino-gozluk-gozluksuz', 'kino-gozluk-gozu-kamasti', 'ceren-onluk-el-golge'] as const;
export const C2_CIZIMLERI = {
  renkler: ['rk-fon', 'rk-bardak', 'rk-su', 'rk-sise-sari', 'rk-sise-mavi', 'rk-sise-kirmizi', 'rk-damlalik', 'rk-damla', 'rk-cubuk', 'rk-secim-yesil', 'rk-secim-turuncu', 'rk-secim-mor', 'rk-cikartma'],
  miknatis: ['mk-fon', 'mk-miknatis', 'mk-tepsi', 'mk-gozluk', 'mk-kavanoz-kapagi', 'mk-teneke-kutu', 'mk-metal-kova', 'mk-tahta-blok', 'mk-plastik-kasik', 'mk-silgi', 'mk-anahtar', 'mk-rozet-ceker', 'mk-rozet-cekmez', 'mk-cikartma'],
  golge: ['gl-fon', 'gl-perde', 'gl-tavsan', 'gl-tavsan-golgesi', 'gl-fener-kapali', 'gl-fener-acik', 'gl-isik-huzmesi', 'gl-kino-golgesi', 'gl-kus-golgesi', 'gl-rozet-buyur', 'gl-rozet-kuculur', 'gl-cikartma'],
  tohum: ['th-fon', 'th-gunes', 'th-saksi', 'th-tohum', 'th-sulama-kabi', 'th-filiz-1', 'th-filiz-2', 'th-filiz-3', 'th-birikinti', 'th-ugur-bocegi', 'th-cikartma'],
  rampa: ['rp-fon', 'rp-rampa', 'rp-tutamak', 'rp-top', 'rp-oyuncak-araba', 'rp-kup-kutu', 'rp-rozet-iner', 'rp-rozet-kalir', 'rp-cikartma'],
  muzik: ['mz-fon', 'mz-bardak', 'mz-surahi', 'mz-cubuk', 'mz-kus', 'mz-cikartma'],
} as const;
export const cerenMasasiAcik = () => [...MASA_CIZIMLERI, ...BY_CIZIMLERI, ...BZ_CIZIMLERI].every((a) => !!cizim(a));
/** Bir deney kutusu açık mı (uygulamada): ilk ikisi masa açıksa; C2 deneyleri kendi çizimleri ve yeni pozlar gelince. */
export const deneyHazir = (id: string) => (id === 'batar-yuzer' || id === 'buz') ? cerenMasasiAcik()
  : id === 'renkler' ? [...C2_CIZIMLERI.renkler, 'th-ipucu', 'rk-cicek', ...HAPSU_CIZIMLERI].every(a=>!!cizim(a))
  : id === 'golge' ? [...C2_CIZIMLERI.golge, 'kino-gozluk-gozu-kamasti', 'ceren-onluk-el-golge',
      ...KUS].every((a) => !!cizim(a))
  : id === 'miknatis' ? [...C2_CIZIMLERI.miknatis, 'th-ipucu','kino-gozluk-gozluksuz',
      ...Array.from({length:5},(_,i)=>'kino-gozluk-gozluksuz-'+(i+1))].every(a=>!!cizim(a))
  : id === 'tohum' ? [...C2_CIZIMLERI.tohum, 'th-tomurcuk', 'th-damla', 'th-ay', 'th-ipucu',
      ...Array.from({length:7},(_,i)=>'th-ugur-'+(i+1))].every(a=>!!cizim(a))
  : id === 'rampa' ? [...C2_CIZIMLERI.rampa, 'rp-dikme'].every(a=>!!cizim(a))
  : id === 'muzik' ? [...C2_CIZIMLERI.muzik, 'mz-surahi-egik',
      'mz-kus-1', 'mz-kus-2', 'mz-kus-3', 'mz-kus-4', 'mz-kus-5', 'mz-kus-6', 'mz-kus-7'].every((a) => !!cizim(a))
  : [...C2_POZLARI, ...(C2_CIZIMLERI[id as keyof typeof C2_CIZIMLERI] ?? ['-'])].every((a) => !!cizim(a));
/** Laboratuvar'ın istasyon adresi. */
export const CEREN_MASA_ADRESI = './?ekran=ceren';
