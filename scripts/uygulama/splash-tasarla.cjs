// Açılış görseli kaynağı: assets/uygulama/splash.png (2732², krem #FFF4DD). Ortada tek uygulama simgesi:
// assets/uygulama/ikon-kaynak-2048.webp (mağazadakiyle aynı; MINKINO yazısı simgenin içinde, ayrıca logo konmaz).
// Eski yeşil tepeli simge 23 Aralık 2026'da Barış'ın kararıyla silindi, geri getirilmez.
// Sonra yerel açılış resimleri için: node scripts/uygulama/acilis-gorseli.mjs
//   node scripts/uygulama/splash-tasarla.cjs
const s = require(require.resolve('sharp', { paths: [process.cwd()] }));
const KREM = { r: 255, g: 244, b: 221, alpha: 1 };
const KENAR = 2732, EN = 1500, KOSE = 330;

(async () => {
  const kose = (renk) => Buffer.from(`<svg width="${EN}" height="${EN}"><rect width="${EN}" height="${EN}" rx="${KOSE}" fill="${renk}"/></svg>`);
  const simge = await s('assets/uygulama/ikon-kaynak-2048.webp').resize(EN, EN, { kernel: 'lanczos3' }).ensureAlpha()
    .composite([{ input: kose('#fff'), blend: 'dest-in' }]).png().toBuffer();
  const PAY = 80;
  const golge = await s({ create: { width: EN + 2 * PAY, height: EN + 2 * PAY, channels: 4, background: { r: 90, g: 54, b: 23, alpha: 0 } } })
    .composite([{ input: kose('rgba(90,54,23,0.28)'), left: PAY, top: PAY }]).png().toBuffer().then((b) => s(b).blur(24).png().toBuffer());
  const sol = (KENAR - EN) / 2;
  await s({ create: { width: KENAR, height: KENAR, channels: 4, background: KREM } })
    .composite([{ input: golge, left: sol - PAY, top: sol - PAY + 20 }, { input: simge, left: sol, top: sol }])
    .flatten({ background: KREM })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile('assets/uygulama/splash.png');
  console.log('assets/uygulama/splash.png', { simge: EN });
})();
