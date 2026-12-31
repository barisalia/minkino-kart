// Üç oyunun (Minik Dostlarım, Minik Şef, Minik Doktor) yalnız kendine ait çizim ve seslerini uygulama derlemesinden ayırır.
// Barış, 31 Aralık 2026: "adam 1.2 GB gördü mü almaz… hemen uygulamayı açar, sonra arkada insin."
// Sayfa, kod ve stil uygulamada kalır; ortak kullanılan dosya da kalır. Ayrılan dosyanın yolu değişmez.
// Kullanım: node scripts/uygulama/oyun-paketi.mjs <dist> [hedef]   (hedef yoksa yalnız ölçer, dosyaya dokunmaz)
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative } from 'node:path';

const [kok = 'dist', hedef] = process.argv.slice(2);
const OYUNLAR = { pati: 'pati/index.html', sef: 'sef/index.html', doktor: 'doktor/index.html' };
const METIN = /\.(html|js|css|json|mjs)$/i;
const AGIR = /\.(webp|png|jpe?g|mp3|m4a|ogg|wav|mp4|webm)$/i;

// Yalnız adı derlemede karma almış dosyalar (assets/ad-Karma.webp): bunlar kodda tam adıyla geçer, sahibi kesindir.
// assets/etkinlik, varlik ve ses klasörlerindeki dosyaların adı kodda birleştirilir; ad benzerliği yanıltır, hep uygulamada kalırlar.
const KESIN = /^assets\/[^/]+$/;

const hepsi = [];
const gez = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const y = join(d, e.name); if (e.isDirectory()) gez(y); else hepsi.push(relative(kok, y).replaceAll('\\', '/')); } };
gez(kok);
const varMi = new Set(hepsi);
const adla = new Map(); // dosya adı → yollar (kod dosyayı çoğu kez yalnız adıyla anar)
for (const y of hepsi) { const a = posix.basename(y); adla.set(a, [...(adla.get(a) ?? []), y]); }

const bag = new Map();
function baglar(y) {
  if (bag.has(y)) return bag.get(y);
  const s = new Set();
  if (METIN.test(y)) {
    const t = readFileSync(join(kok, y), 'utf8');
    for (const [ham] of t.matchAll(/[\p{L}\p{N}_@.\-/]+\.(?:webp|png|jpe?g|mp3|m4a|ogg|wav|mp4|webm|js|css|json|mjs)\b/gu)) {
      const goreli = posix.normalize(posix.join(posix.dirname(y), ham));
      if (varMi.has(goreli)) { s.add(goreli); continue; }
      const kokten = ham.replace(/^(\.{0,2}\/)+/, '');
      if (varMi.has(kokten)) { s.add(kokten); continue; }
      for (const a of adla.get(posix.basename(ham)) ?? []) s.add(a);
    }
  }
  bag.set(y, s);
  return s;
}
const ulas = (bas) => { const g = new Set(bas), k = [...bas]; while (k.length) for (const v of baglar(k.pop())) if (!g.has(v)) { g.add(v); k.push(v); } return g; };

const oyunSayfalari = Object.values(OYUNLAR).filter((y) => varMi.has(y));
if (oyunSayfalari.length !== 3) throw new Error('Üç oyunun sayfası da derlemede olmalı: ' + oyunSayfalari);
const oyunUlas = Object.fromEntries(Object.entries(OYUNLAR).map(([ad, y]) => [ad, ulas([y])]));
const oyundan = ulas(oyunSayfalari);
const digerinden = ulas(hepsi.filter((y) => y.endsWith('.html') && !oyunSayfalari.includes(y)));
const kac = (y) => Object.values(oyunUlas).filter((u) => u.has(y)).length;
const paket = Object.fromEntries(Object.keys(OYUNLAR).map((ad) => [ad, hepsi.filter((y) => AGIR.test(y) && KESIN.test(y) && oyunUlas[ad].has(y) && kac(y) === 1 && !digerinden.has(y)).sort()]));
const ayri = Object.values(paket).flat();

const mb = (l) => Math.round(l.reduce((t, y) => t + statSync(join(kok, y)).size, 0) / 1048576);
console.log(`Tamamı ${mb(hepsi)} MB · uygulamada kalan ${mb(hepsi) - mb(ayri)} MB · arkadan inen ${mb(ayri)} MB (${ayri.length} dosya)`);
for (const [ad, l] of Object.entries(paket)) console.log(`  ${ad}: ${mb(l)} MB`);
const sahipsiz = hepsi.filter((y) => AGIR.test(y) && !oyundan.has(y) && !digerinden.has(y));
console.log(`Adı hiçbir sayfada geçmeyen (uygulamada bırakılan): ${mb(sahipsiz)} MB, ${sahipsiz.length} dosya`);
const grup = {}; for (const y of sahipsiz) { const g = y.split('/').slice(0, 2).join('/'); (grup[g] ??= []).push(y); }
for (const [g, l] of Object.entries(grup).map(([g, l]) => [g, l]).sort((a, b) => mb(b[1]) - mb(a[1])).slice(0, 8)) console.log(`   ${g} ${mb(l)} MB, örnek ${l[0]}`);

// Geçici klasör başka diskteyse taşıma olmaz: kopyala, sonra sil
const tasi = (a, b) => { try { renameSync(a, b); } catch (e) { if (e.code !== 'EXDEV') throw e; copyFileSync(a, b); unlinkSync(a); } };

if (hedef) {
  if (existsSync(hedef) && readdirSync(hedef).length) throw new Error(`${hedef} boş değil`);
  for (const [ad, l] of Object.entries(paket)) {
    if (!l.length) throw new Error(`${ad} paketi boş`);
    for (const y of l) { const h = join(hedef, ad, y); mkdirSync(dirname(h), { recursive: true }); tasi(join(kok, y), h); }
  }
  // Uygulama bu dosyayı görürse o oyunların arkadan indiğini bilir; yoksa her şey paketin içindedir (deneme APK'sı, web)
  writeFileSync(join(kok, 'oyun-paketi.json'), JSON.stringify(Object.fromEntries(Object.entries(paket).map(([ad, l]) => [ad, l.length]))));
}
