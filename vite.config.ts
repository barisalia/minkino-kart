import { readFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { ingilizceDosyalari } from './ingilizce/vite-dosyalar';
import { secimliFilmPaketi } from './kino-ile-sen-sec/paket';
import { INGILIZCE_MENUDE, KINO_OTOBUS_MENUDE, KITAP_MENUDE, OYUNLAR, PATI_MENUDE } from './uygulama/src/oyunlar';
import { DENEY_MENUDE } from './deney/src/bayrak';
import { DOKTOR_MENUDE } from './doktor/src/bayrak';
import { ETKINLIK_MENUDE } from './etkinlik/src/bayrak';
import { etkinlikDosyalari } from './etkinlik/vite-dosyalar';
import { matematikDosyalari } from './matematik/vite-dosyalar';
import { paketKucult } from './vite-paket-kucult';

// Bu bağımsız film oynatıcısı çevrimdışı paketteki HTML'i kullanır. Başka
// sayfalardaki geliştirme yenilemeleri devam eden filmi yeniden açmamalı.
function damlaFilmOnizleme(): Plugin {
  const adres = '/ekip/film/kino-bir-damla-mavi/Oyna.html';
  return {
    name: 'damla-film-onizleme',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== adres || !['GET', 'HEAD'].includes(req.method ?? '')) return next();
        try {
          const html = readFileSync(resolve(server.config.root, adres.slice(1)));
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(req.method === 'HEAD' ? undefined : html);
        } catch (error) { next(error); }
      });
    },
  };
}

// Ayrı uygulamalar: ana menü (/), kart oyunu (/kartlar/), Çiz Canlansın (/canlan/),
// Mino'nun Pazarı (/pazar/), Mino'nun Pasta Otobüsü (/pasta/), Dedektif Mino (/dedektif/) …; /uygulama/ eski menü adresi, köke yönlendirir;
// /gizlilik/ ve /sartlar/ mağazaların istediği sade sayfalar.
const SAYFALAR = {
  menu: 'index.html',
  sef: 'sef/index.html',
  secimliFilm: 'kino-ile-sen-sec/index.html',
  hazirlik: 'hazirlik/index.html',
  // Yeni Matematik: Dönen Tepe girişi ve oyunları. Eski sayfa yalnız web'de durur
  matematikGiris: 'matematik/giris/index.html',
  matDolmus: 'matematik/yeni/dolmus/index.html',
  matMisir: 'matematik/referans/index.html',
  matUctu: 'matematik/yeni/uctu/index.html',
  matAsansor: 'matematik/yeni/asansor/index.html',
  matKopru: 'matematik/yeni/kopru/index.html',
  matKulup: 'matematik/yeni/kulup/index.html',
  matRobot: 'matematik/yeni/robot/index.html',
  matematik: 'matematik/index.html',
  alfabe: 'alfabe/index.html',
  // Ceren Öğretmen ile İngilizceye Merhaba: menüde ve uygulama derlemesinde oyunlar.ts → INGILIZCE_MENUDE bayrağına bağlı
  ingilizce: 'ingilizce/index.html',
  // Ceren Öğretmen ile Deney Atölyesi: uygulama derlemesine deney/src/bayrak.ts → DENEY_MENUDE true olunca girer
  deney: 'deney/index.html',
  // Minik Doktor · Minkino Kliniği (1.2 örneği): uygulama derlemesine doktor/src/bayrak.ts → DOKTOR_MENUDE true olunca girer
  doktor: 'doktor/index.html',
  muzikOdasi: 'muzik-odasi/index.html',
  // Resim dersi · Boya Karıştır: menü kartının (uygulama/src/oyunlar.ts → resim) arsiv işareti kalkınca pakete girer
  resim: 'resim/index.html',
  kartlar: 'kartlar/index.html',
  canlan: 'canlan/index.html',
  sesTesti: 'ses-testi/index.html',
  macera: 'macera/index.html',
  pazar: 'pazar/index.html',
  pasta: 'pasta/index.html',
  // Kino'nun Otobüsü (dondurma): menüde ve uygulama derlemesinde bayrağa bağlı (uygulama/src/oyunlar.ts →
  // KINO_OTOBUS_MENUDE; kapalıyken aşağıda UYGULAMADA_YOK); web'de /kino-otobus/ her zaman açılır
  kinoOtobus: 'kino-otobus/index.html',
  // Kino ile Mino'nun Otobüsü: aşama seçimi (1 Dondurma = kino-otobus/, 2 Pasta = pasta/)
  otobus: 'otobus/index.html',
  dedektif: 'dedektif/index.html',
  // Pati (pati/index.html yeni Pati'yi açar: pati-yeni/); uygulama derlemesine PATI_MENUDE true olunca girer
  pati: 'pati/index.html',
  giysin: 'giysin/index.html',
  // Kitaplar (ilk kitap "Kino Okula Başlıyor"): menüde ve uygulama derlemesinde uygulama/src/oyunlar.ts → KITAP_MENUDE
  // bayrağına bağlı; web'de /kitap/ her zaman açılır
  kitap: 'kitap/index.html',
  // Etkinlik Kitapları (4 yaş, 5 yaş): Kitaplar bölümünün ilk kartı; etkinlik/src/bayrak.ts → ETKINLIK_MENUDE
  etkinlik: 'etkinlik/index.html',
  // Çizgi film oynatıcısı (YouTube; src/video/videolar.ts). Barış 2026-11-10: Lokanta, Uyuyan Orman, eski Pati ve eski
  // canlı filmler projeden silindi
  izle: 'izle/index.html',
  uygulama: 'uygulama/index.html',
  gizlilik: 'gizlilik/index.html',
  sartlar: 'sartlar/index.html',
} as const;

/**
 * Uygulama derlemesi (`npm run build:app` = `vite build --mode uygulama`, Capacitor'ın webDir'i dist/):
 * - Mikrofon testi uygulamaya girmez;
 *   eski /uygulama/ yönlendirmesi ve gizlilik/şartlar sayfaları da (bağlantılar web sitesine gider).
 * - Kino'nun Otobüsü menüde değilken (oyunlar.ts → KINO_OTOBUS_MENUDE = false) sayfası da uygulamaya girmez: bitmemiş
 *   yer tutucu çizimler mağaza uygulamasında hiçbir yoldan açılamaz. Web derlemesinde /kino-otobus/ denemek için kalır.
 *   Bayrak true olunca sayfa kendiliğinden geri girer (tek satır: oyunlar.ts).
 * - Her sayfanın başına uygulama kabuğu (src/kabuk/yerel.ts) eklenir: kayıtlar, arka plan, ekran yönü.
 */
/**
 * Menüde olmayan oyun uygulama paketine girmez (Barış, 23 Kasım 2026: "Menüde olmayan şeyleri niye tutuyorsun, kaldır").
 * Arşivdeki kartların (uygulama/src/oyunlar.ts → arsiv: true) sayfaları: Dedektif Mino; Lezzet Otobüsü ve onun iki
 * aşaması (Kino'nun Otobüsü, Pasta), ki onlara yalnız Otobüs sayfasından gidilir. Kartın `arsiv` işareti kalkınca sayfa
 * kendiliğinden pakete geri girer. Web derlemesinde bu sayfalar durur.
 */
const ARSIV_SAYFALARI: Record<string, string[]> = { resim: ['resim'], dedektif: ['dedektif'], pazar: ['pazar'], giysin: ['giysin'], 'kino-ile-sen-sec': ['secimliFilm'], otobus: ['otobus', 'kinoOtobus', 'pasta'] };
const ARSIVDEKILER = OYUNLAR.filter((k) => k.arsiv).flatMap((k) => ARSIV_SAYFALARI[k.id] ?? []);
const UYGULAMADA_YOK = ['matematik', 'sesTesti', 'uygulama', 'gizlilik', 'sartlar', ...ARSIVDEKILER, ...(KINO_OTOBUS_MENUDE ? [] : ['kinoOtobus']), ...(PATI_MENUDE ? [] : ['pati']), ...(KITAP_MENUDE ? [] : ['kitap']), ...(ETKINLIK_MENUDE ? [] : ['etkinlik']), ...(INGILIZCE_MENUDE ? [] : ['ingilizce']), ...(DENEY_MENUDE ? [] : ['deney']), ...(DOKTOR_MENUDE ? [] : ['doktor'])];
/** public/ altından uygulamaya girmeyenler (ses karşılaştırma örnekleri) */
const UYGULAMADA_YOK_DOSYA = ['ses-ornek', 'ses-deneme.html'];

function uygulamaKabugu(): Plugin {
  return {
    name: 'minkino-uygulama-kabugu',
    transformIndexHtml: {
      order: 'pre',
      // sayfa geçişlerinde ve açılışta beyaz parlama olmasın: zemin açılış ekranının kremi (capacitor.config.ts ile aynı)
      // overscroll-behavior: çocuk yana ya da aşağı kaydırınca sayfa esnemesin, oyundan çıkmasın (bütün oyunlar için tek yer)
      handler: (html) =>
        html.replace(/<head>/i, '<head>\n    <style>html,body{background:#FFF4DD;overscroll-behavior:none}</style>\n    <script type="module" src="/src/kabuk/yerel.ts"></script>'),
    },
    writeBundle({ dir }) {
      if (!dir) return;
      for (const d of UYGULAMADA_YOK_DOSYA) rmSync(resolve(dir, d), { recursive: true, force: true });
    },
  };
}

/**
 * Ortak stil (src/styles/ana.css) her sayfada oyun stillerinden ÖNCE yüklensin (geliştirmedeki import sırası).
 * Derlemede ana.css birçok sayfanın ortak, JS'siz stil parçası olur ve Vite onun <link>'ini sayfanın kendi stilinden
 * SONRA yazar: '.mk-kok .ekran { display:flex }' gibi genel kurallar oyunların eşit özgüllükteki kurallarını eziyordu
 * (Pazar / Maceralar açılışı, Kino'nun Otobüsü üst çubuğu …). Burada tek yerde düzeltilir: ana'nın bağlantısı
 * sayfanın ilk stil bağlantısının önüne taşınır. Yalnız derlemede (geliştirmede sıra zaten doğru).
 */
function anaStilOnce(): Plugin {
  return {
    name: 'minkino-ana-stil-once',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html, ctx) => {
        const ana = Object.values(ctx.bundle ?? {}).find(
          (d) => d.type === 'asset' && d.fileName.endsWith('.css') && (d.names ?? []).includes('ana.css'),
        );
        if (!ana) return html;
        const dosya = ana.fileName.split('/').pop()!;
        const baglantilar = [...html.matchAll(/[ \t]*<link rel="stylesheet"[^>]*>\r?\n?/g)];
        const anaBag = baglantilar.find((m) => m[0].includes(`/${dosya}"`) || m[0].includes(`"${dosya}"`));
        if (!anaBag || baglantilar[0] === anaBag) return html;
        const ilk = baglantilar[0];
        const kalan = html.slice(0, anaBag.index) + html.slice(anaBag.index! + anaBag[0].length);
        return kalan.slice(0, ilk.index) + anaBag[0] + kalan.slice(ilk.index);
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const uygulama = mode === 'uygulama';
  // RevenueCat public SDK anahtarları: yalnız uygulama derlemesine, ortam değişkeninden (ya da .env.uygulama)
  const env = uygulama ? { ...loadEnv(mode, __dirname, 'REVENUECAT_'), ...process.env } : {};
  const input = Object.fromEntries(
    Object.entries(SAYFALAR)
      .filter(([ad]) => !uygulama || !UYGULAMADA_YOK.includes(ad))
      // hızlı deneme derlemesi: YALNIZ_SAYFA=dedektif,uygulama (yalnız bu sayfalar, ayrı klasöre: YALNIZ_DIZIN)
      .filter(([ad]) => !process.env.YALNIZ_SAYFA || process.env.YALNIZ_SAYFA.split(',').includes(ad))
      .map(([ad, yol]) => [ad, resolve(__dirname, yol)]),
  );
  return {
    base: './',
    plugins: [...(uygulama && UYGULAMADA_YOK.includes('secimliFilm') ? [] : [secimliFilmPaketi()]), damlaFilmOnizleme(), anaStilOnce(), ingilizceDosyalari(), etkinlikDosyalari(), matematikDosyalari(), ...(uygulama ? [uygulamaKabugu(), paketKucult(OYUNLAR.filter((k) => k.arsiv).map((k) => k.id))] : [])],
    define: {
      __REVENUECAT_IOS_KEY__: JSON.stringify(env.REVENUECAT_IOS_KEY ?? ''),
      __REVENUECAT_ANDROID_KEY__: JSON.stringify(env.REVENUECAT_ANDROID_KEY ?? ''),
    },
    build: {
      outDir: process.env.YALNIZ_DIZIN || 'dist',
      assetsInlineLimit: 2048,
      target: 'es2020',
      rollupOptions: { input },
    },
    // En çok iki işçi: sınırsızken 32 çekirdekte 32 süreç açılıp bilgisayarı kasıyordu.
    test: { include: ['tests/unit/**/*.test.ts'], maxWorkers: 2, minWorkers: 1 },
  };
});
