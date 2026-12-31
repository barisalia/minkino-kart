// Çalıştır: node scripts/deney-fon-engel.cjs  (Mutfak/Bahçe fonu değişince ya da yeni fon gelince yeniden).
// Deneyler parkur: Mutfak ve Bahçe fonlarında karakterin yüzünün durduğu bantta (y 430–688) fona çizili nesneler (kızak, davlumbaz,
// ocak, boru, ağaç evi direği…). Duvar (nane yeşili ve fayans çizgileri) ve gök (açık mavi) boş sayılır. Çıktı: deney/src/parkur/fon-engel.json
const sharp = require('sharp'); const fs = require('fs');
const bos = (r, g, b) => g > r + 0x30 && b > r + 0x20 && Math.abs(g - b) < 0x40;
(async () => {
  const sonuc = {};
  const adlar = fs.readdirSync('assets/deney/parkur').filter((f) => /^(mutfak|bahce)-fon-\d+\.webp$/.test(f)).map((f) => f.replace('.webp', ''));
  for (const ad of adlar) {
    const { data, info } = await sharp('assets/deney/parkur/' + ad + '.webp').removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const Y0 = 430, Y1 = 688, ADIM = 8, kolonlar = [];
    for (let x = 0; x < info.width; x += ADIM) {
      let say = 0, ust = Infinity, alt = -1;
      for (let y = Y0; y < Y1; y += 2) for (let dx = 0; dx < ADIM; dx += 2) {
        const i = (y * info.width + x + dx) * 3;
        if (!bos(data[i], data[i + 1], data[i + 2])) { say++; ust = Math.min(ust, y); alt = Math.max(alt, y); }
      }
      kolonlar.push(say >= 6 ? [ust, alt] : null);
    }
    const kutular = [];
    let bas = -1, ust = Infinity, alt = -1;
    const kapat = (son) => { if (bas >= 0) kutular.push([bas * ADIM - 6, ust - 6, (son - bas) * ADIM + 12, alt - ust + 12]); bas = -1; ust = Infinity; alt = -1; };
    kolonlar.forEach((k, i) => { if (k && bas >= 0 && (Math.abs(k[0] - ust) > 24 || Math.abs(k[1] - alt) > 24)) kapat(i); if (k) { if (bas < 0) bas = i; ust = Math.min(ust, k[0]); alt = Math.max(alt, k[1]); } else kapat(i); });
    kapat(kolonlar.length);
    sonuc[ad] = kutular;
    console.log(ad, kutular.length, JSON.stringify(kutular));
  }
  fs.writeFileSync('deney/src/parkur/fon-engel.json', JSON.stringify(sonuc, null, 0).replace(/\],"/g, '],\n"') + '\n');
})();
