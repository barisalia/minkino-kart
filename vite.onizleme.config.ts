import { sefOnizlemeVarliklari } from './sef/onizleme-varliklari';
import { defineConfig, mergeConfig } from 'vite';
import minkinoConfig from './vite.config';

/** Yalnız yeni geliştirme oturumları: mevcut film/oyun sunucularını yeniden başlatmaz. */
export default defineConfig((env) => mergeConfig(minkinoConfig(env), {
  plugins: [sefOnizlemeVarliklari(), {
    name: 'minkino-yazilan-dosyayi-bekle',
    apply: 'serve',
    configureServer(sunucu: import('vite').ViteDevServer) {
      // Windows, başka bir süreç yeni bir WebP yazarken watch() çağrısını
      // EBUSY ile reddedebilir. Tek bir dosya bütün provaları sonlandırmasın.
      const bekleyen = new Map<string, ReturnType<typeof setTimeout>>();
      const deneme = new Map<string, number>();
      sunucu.watcher.on('error', (hata: unknown) => {
        const { code, path } = (hata ?? {}) as NodeJS.ErrnoException;
        const tekrar = path ? (deneme.get(path) ?? 0) : 0;
        if (code !== 'EBUSY' || !path || tekrar >= 3) {
          sunucu.config.logger.error('[izleyici] ' + String(hata));
          return;
        }
        if (bekleyen.has(path)) return;
        deneme.set(path, tekrar + 1);
        const saat = setTimeout(() => {
          bekleyen.delete(path);
          sunucu.watcher.add(path);
        }, 550 * (tekrar + 1));
        bekleyen.set(path, saat);
      });
      sunucu.watcher.on('all', (_olay, yol) => { deneme.delete(yol); });
      sunucu.httpServer?.once('close', () => {
        for (const saat of bekleyen.values()) clearTimeout(saat);
        bekleyen.clear();
      });
    },
  }],
  optimizeDeps: { entries: ['index.html', '*/index.html', '!dist/**', '!android/**', '!ios/**', '!output/**', '!ekip/**'] },
  server: {
    port: 5173,
    // İkinci npm run dev, sessizce başka portta aynı projeyi tekrar izlemeye başlamasın.
    strictPort: true,
    watch: {
      // Üretim çıktıları HTTP üzerinden sunulabilir; uygulamanın sıcak yenileme listesine alınmaz.
      // '*.indiriliyor': ses üretimi sırasında yarım yazılan dosyalar (Windows'ta izleyiciyi EBUSY ile düşürüyordu)
      // 'dist-*': başka adla alınan derlemeler (dist-dedektif-yeni …) binlerce dosya yazıp sunucuyu dakikalarca meşgul ediyordu
      ignored: ['**/*.indiriliyor', '**/android/**', '**/ios/**', '**/dist/**', '**/dist-*/**','**/ekip/**', '**/output/**', '**/tests/screens/**', '**/test-results/**', '**/playwright-report/**'],
    },
  },
}));
