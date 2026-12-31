/**
 * Yeni Matematik oyunları çizimlerini adıyla ister ('/assets/matematik/dolmus/' + ad). Geliştirme sunucusu asıllarını verir;
 * derlemede bu adresler sayfaya göreli yapılır ve kullanılan klasörlerdeki çizimler çıktının varlik/ klasörüne kopyalanır.
 * import.meta.glob satırlarına dokunulmaz, onları Vite çözer.
 */
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import type { Plugin } from 'vite';

const OYUN = /\/matematik\/(yeni\/(?:dolmus|uctu|asansor|robot|kopru|kulup)|referans|giris)\/[^/]+\.m?js$/;
const ADRES = /(import\.meta\.glob\(\s*)?(['"`])\/assets\/([^'"`]*)/g;

export function matematikDosyalari(): Plugin {
  const istenen = new Set<string>();
  let kok = '';
  return {
    name: 'minkino-matematik-dosyalari',
    apply: 'build',
    enforce: 'pre',
    configResolved(c) { kok = c.root; },
    transform(kod, id) {
      const m = OYUN.exec(id.replaceAll('\\', '/').split('?')[0]);
      if (!m) return;
      const geri = '../'.repeat(m[1].split('/').length + 1);
      return { code: kod.replace(ADRES, (hepsi, glob, tirnak, yol) => {
        if (glob) return hepsi;
        istenen.add(yol);
        if (yol === 'matematik/kulup/' || yol === 'matematik/kopru/') istenen.add(yol + 'tepki/');
        return `${tirnak}${geri}varlik/${yol}`;
      }), map: null };
    },
    writeBundle({ dir }) {
      if (!dir) return;
      for (const yol of istenen) {
        // 'matematik/dolmus/' klasör; 'matematik/asansor2/rakam-' ad başı; 'x/y.webp' tek dosya
        const klasor = yol.endsWith('/') ? yol.slice(0, -1) : dirname(yol), bas = yol.endsWith('/') ? '' : yol.slice(klasor.length + 1);
        const kaynak = resolve(kok, 'assets', klasor);
        for (const ad of readdirSync(kaynak)) {
          if (!ad.startsWith(bas) || !ad.endsWith('.webp') || !statSync(join(kaynak, ad)).isFile()) continue;
          const hedef = resolve(dir, 'varlik', klasor, ad);
          mkdirSync(dirname(hedef), { recursive: true });
          copyFileSync(join(kaynak, ad), hedef);
        }
      }
    },
  };
}
