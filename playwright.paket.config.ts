import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

/**
 * Mağaza paketine karşı uçtan uca testler (23 Kasım 2026, sürüm 1.1 denetiminden sonra).
 *
 * Kullanım: önce `npm run build:app`, sonra `npx vite preview --port 4173 --strictPort` açıkken
 *   npx playwright test -c playwright.paket.config.ts
 * Bu ayar derleme yapmaz; açık önizlemeyi kullanır (dist/, uygulama derlemesi).
 *
 * Farkları (playwright.config.ts'e göre):
 * - Telefon YATAY (844×390): uygulama telefonda menüyü ve oyunları yatay kilitler (src/kabuk/yon.ts). Dikey telefon
 *   ölçüsü gerçek cihazda görülmeyen hatalar üretiyordu (menü kartının ortası "adını dinle" düğmesine denk gelir).
 * - PAKET_DISI: mağaza paketinde OLMAYAN bir şeyi isteyen testler atlanır (geliştirme sunucusu, `?taslak`, kapalı
 *   bölüm, gelmemiş çizim, Windows'a özgü paylaşım). Bunlar web/geliştirme ayarıyla (playwright.config.ts) koşar.
 *   Bir test pakete uygun hâle getirilince buradan çıkarılır.
 */
const yerelChromium = '/opt/pw-browsers/chromium';
// Testlerde hiçbir ses hoparlöre çıkmaz (Barış çalışırken ses gelmesin)
const sessiz = { args: ['--mute-audio'] };
const launchOptions = existsSync(yerelChromium) ? { executablePath: yerelChromium, ...sessiz } : process.platform === 'win32' ? { channel: 'msedge', ...sessiz } : sessiz;

/** Bütünüyle paket dışı dosyalar (neden yanında). */
const PAKET_DISI_DOSYA = [
  'alfabe-cumle.spec.ts', // yalnız geliştirmede olan önizleme sayfası (alfabe/cumle-onizleme/)
  'alfabe-veli.spec.ts', // kaynak .ts dosyasını doğrudan yükler (geliştirme sunucusu)
  'alfabe-resimli-sozluk.spec.ts', // kaynak .ts dosyasını doğrudan yükler
  'doktor-klinik.spec.ts', // bütün vakaların çizimli olduğunu varsayar; pakette yalnız çizimi tamam olanlar açık
  'deney.spec.ts', // Deneyler'de bu sürümde yalnız parkurun 1. bölümü açık
  'deney-d6.spec.ts',
  'deney-pano.spec.ts',
  'deney-volkan.spec.ts',
  'deney-parkur.spec.ts', // Deney-A1 çizimlerine göre yazılmış (çekmece kolu, harita)
  'ingilizce-kitap.spec.ts', // ?kitap=gol ve taslak çizimler
];
/** Tek tek paket dışı testler (adlarından). */
const PAKET_DISI_TEST = [
  /taslak/i, // ?taslak yer tutucuları yalnız geliştirme sunucusunda
  /Hikâye Defteri/, // alfabe-kalite: önizleme sayfası
  /Hızlı Gözler: yanlış deftere/, // matematik-akilli-tekrar: dosya adını derlenmemiş hâliyle arar
  /Çiz Canlansın: (açılış → liste|Kartım kapısı)/, // Windows Edge'de Web Share var: kart pencere yerine paylaşıma gider
  /web sitesinde \(uygulama değil\)/, // paket uygulama derlemesi; web sitesi davranışı web ayarıyla sınanır
  /abone: uygulamada Deneyler kilit sormadan açılır/, // Deney-A1 harita düğmesini arar
  /çizim yokken derste hiçbir mini animasyon/, // ingilizce: çizimler geldi, beklenti eskidi
];

export default defineConfig({
  testDir: 'tests/e2e',
  testIgnore: PAKET_DISI_DOSYA,
  grepInvert: PAKET_DISI_TEST,
  timeout: 120_000,
  fullyParallel: false,
  workers: 2,
  reporter: [['line']],
  use: { baseURL: 'http://localhost:4173/', launchOptions, locale: 'tr-TR' },
  projects: [
    { name: 'telefon-yatay', use: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
    { name: 'ipad', use: { viewport: { width: 768, height: 1024 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
  ],
});
