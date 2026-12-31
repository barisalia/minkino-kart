/**
 * Paket Doktor-Y11 ("Zıpzıp'ın Hıçkırığı") için GEÇİCİ çizimler: yalnız geliştirme sunucusunda (?taslak) akışı ve spec'i
 * denemek için. Uygulamaya ve hiçbir gösterime girmez; çıktı output/doktor/hickirik-taslak/ (git'te yok).
 *   npx vite-node doktor/araclar/hickirik-taslak.ts
 * Astra'nın çizimi assets/doktor/hickirik/ içine gelince oyun onu kullanır; buradaki karşılığı okunmaz.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { HIK, HIK_DOSYALAR, OPAK, TUVAL, YAKIN } from '../src/vaka-hickirik/veri';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const HEDEF = path.join(KOK, 'output/doktor/hickirik-taslak');
fs.mkdirSync(HEDEF, { recursive: true });
const K = 'stroke="#2b2440" stroke-width="6"';
const renk = (ad: string): string => { let h = 0; for (const c of ad) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 70% 78%)`; };
const etiket = (x: number, y: number, boy: number, ad: string) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${boy}" text-anchor="middle" fill="#2b2440">${ad}</text>`;
const svg = (g: number, y: number, ic: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${g}" height="${y}">${ic}</svg>`;

function ciz(ad: string): string {
  const [g, y] = TUVAL[ad];
  if (OPAK.includes(ad)) return svg(g, y, `<rect width="${g}" height="${y}" fill="#dccbfb"/><rect y="940" width="${g}" height="212" fill="#a9e6cc"/>`);
  if ((Object.values(HIK.bas) as string[]).includes(ad)) {
    // Zıpzıp: turuncu baş (eksen x 860), kulaklar, camgöbeği gövde; ağız (860, 520), karın (860, 780)
    const k = YAKIN.agiz;
    return svg(g, y, `<path d="M600 300 L640 60 L760 240 Z M1120 300 L1080 60 L960 240 Z" fill="#f2832a" ${K}/>`
      + `<ellipse cx="860" cy="380" rx="300" ry="250" fill="#f2832a" ${K}/><rect x="560" y="600" width="600" height="420" rx="120" fill="#1d9bb0" ${K}/>`
      + `<ellipse cx="${k.x}" cy="${k.y}" rx="${/hik|boo|kahkaha|hapsu|puskur/.test(ad) ? 60 : 36}" ry="${/hik|boo|kahkaha/.test(ad) ? 50 : 18}" fill="#7a2f3a"/>`
      + etiket(860, 300, 46, ad.replace('zz-yakin', 'yakin')));
  }
  const yuvarlak = /balon|kalp|nota|konfeti|yudum|hik-dalga|cikartma|bulut/.test(ad);
  return svg(g, y, (yuvarlak ? `<ellipse cx="${g / 2}" cy="${y / 2}" rx="${g * 0.4}" ry="${y * 0.4}" fill="${renk(ad)}" ${K}/>` : `<rect x="${g * 0.1}" y="${y * 0.08}" width="${g * 0.8}" height="${y * 0.84}" rx="${Math.min(g, y) * 0.16}" fill="${renk(ad)}" ${K}/>`)
    + etiket(g / 2, y / 2 + 6, Math.max(13, Math.min(g, y) / 9), ad));
}

let n = 0;
for (const ad of HIK_DOSYALAR) { await sharp(Buffer.from(ciz(ad))).png().toFile(path.join(HEDEF, ad + '.png')); n++; }
console.log('geçici çizim:', n, '→', path.relative(KOK, HEDEF));
