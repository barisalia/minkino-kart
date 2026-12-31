/**
 * Etkinlik kitabının dosyaları.
 *
 * Sesler: `virtual:etkinlik-sesler` konuşmaların adres tablosudur. Kino ekibiyle yenilenen cümle `ses/son`dadır ve aynı adlı
 * eski kaydın (`ses/tr`) yerine geçer; eskisi pakete girmez. Klasör doğrudan okunur, dokuz yüz kayıt ayrı modül olmaz.
 *
 * Çizimler: oyun onları adıyla ister (../assets/etkinlik/<sayfa>/<ad>.webp). Geliştirme sunucusu asıllarını verir. Derlemede
 * çıktının assets/etkinlik/ klasörüne yazılır; paket-olcu.json'daki enden büyük olan o ene indirilir (en büyük iPad'de
 * göründüğü boyun iki katı; ölçen: ekip/uygulama/dijital-kitap/yeni/boy-olc.mjs). Asıl dosyalara dokunulmaz.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import type { OutputBundle } from 'rollup';
import type { Plugin } from 'vite';
import sokakCizimleri from './src/sokak.json';

const AD = 'virtual:etkinlik-sesler', COZULMUS = `\0${AD}`;
/** Bu paydan az küçülecek çizim olduğu gibi kalır: boşuna yeniden kodlanmaz. */
const PAY = .9;

function sesListesi(kok: string): string[] {
  const oku = (d: string): string[] => { try { return readdirSync(resolve(kok, 'etkinlik/ses', d)).filter((f) => f.endsWith('.mp3')); } catch { return []; } };
  const son = oku('son'), yeni = new Set(son);
  return [...oku('tr').filter((f) => !yeni.has(f)).map((f) => 'tr/' + f), ...son.map((f) => 'son/' + f)];
}

/** Kitaplar menüden doğrudan açılıyor. Eski sokağın tek tüketicisi olan
 * raf sahnesi derlemeden gerçekten düştüyse yalnız onun listesini atla.
 * Belirsiz modül bilgisi, yeni bir adres veya sahnenin dönüşü çizimleri korur. */
function sokakDisarida(paket: OutputBundle): boolean {
  let elendi = false;
  for (const parca of Object.values(paket)) {
    if (parca.type !== 'chunk') continue;
    if (parca.code.includes('sokak/')) return false;
    for (const [id, bilgi] of Object.entries(parca.modules)) {
      if (!id.replaceAll('\\', '/').endsWith('/etkinlik/src/raf.ts')) continue;
      if (!bilgi.removedExports.includes('raf')) return false;
      elendi = true;
    }
  }
  return elendi;
}

export function cizimListesi(kaynak: string, uygulama: boolean, paket: OutputBundle): string[] {
  const atla = new Set(uygulama && sokakDisarida(paket) ? sokakCizimleri.map(ad => 'sokak/' + ad + '.webp') : []);
  return (readdirSync(kaynak, { recursive: true }) as string[]).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.webp') && !atla.has(f));
}

async function cizimleriYaz(kaynak: string, hedef: string, enler: Record<string, number>, l: string[]): Promise<string> {
  const sharp = await import('sharp').then((m) => m.default, () => null);
  let n = 0, once = 0, sonra = 0, kucuk = 0;
  await Promise.all(Array.from({ length: Math.min(8, cpus().length) }, async () => {
    while (n < l.length) {
      const f = l[n++], a = join(kaynak, f), b = join(hedef, f), en = enler[f.slice(0, -5)], boy = statSync(a).size; mkdirSync(dirname(b), { recursive: true }); once += boy;
      let yeni: Buffer | null = null;
      if (sharp && en) {
        const w = (await sharp(a).metadata()).width ?? 0;
        if (en < w * PAY) yeni = await sharp(a).resize({ width: en, kernel: 'lanczos3' }).webp({ quality: 92, alphaQuality: 100, effort: 5, smartSubsample: true }).toBuffer();
      }
      if (yeni && yeni.length < boy * PAY) { writeFileSync(b, yeni); sonra += yeni.length; kucuk++; } else { copyFileSync(a, b); sonra += boy; }
    }
  }));
  return `etkinlik çizimleri: ${l.length} dosya, ${kucuk} küçüldü, ${(once / 2 ** 20).toFixed(1)} → ${(sonra / 2 ** 20).toFixed(1)} MB${sharp ? '' : ' (sharp yok, küçültülmedi)'}`;
}

export function etkinlikDosyalari(): Plugin {
  let kok = '', sunucuda = false, uygulama = false;
  return {
    name: 'minkino-etkinlik-dosyalari',
    configResolved(ayar) { kok = ayar.root; sunucuda = ayar.command === 'serve'; uygulama = ayar.mode === 'uygulama'; },
    /** Sunucu açıkken eklenen ya da silinen kayıt, sayfa yeniden açılınca listede olur. İzleyici düşse de çalışsın diye klasöre her açılışta bakılır. */
    configureServer(s) {
      let once = '';
      s.middlewares.use((q, _r, sonra) => {
        if (/etkinlik/.test(q.url ?? '') && !/\.(webp|mp3|png|json)/.test(q.url ?? '')) {
          const l = sesListesi(kok).join('|'), m = s.moduleGraph.getModuleById(COZULMUS); if (once && l !== once && m) s.moduleGraph.invalidateModule(m); once = l;
        }
        sonra();
      });
    },
    resolveId(id) { return id === AD ? COZULMUS : undefined; },
    load(id) {
      if (id !== COZULMUS) return undefined;
      const l = sesListesi(kok);
      if (sunucuda) return `export default ${JSON.stringify(Object.fromEntries(l.map((f) => [f, `/etkinlik/ses/${f}`])))};`;
      return `${l.map((f, i) => `import s${i} from ${JSON.stringify(`/etkinlik/ses/${f}?url`)};`).join('\n')}\nexport default {${l.map((f, i) => `${JSON.stringify(f)}:s${i}`).join(',')}};`;
    },
    async writeBundle({ dir }, paket) {
      if (!dir || !Object.keys(paket).some((d) => d === 'etkinlik/index.html')) return;
      const t = resolve(kok, 'etkinlik/paket-olcu.json'), kaynak = resolve(kok, 'assets/etkinlik');
      const liste = cizimListesi(kaynak, uygulama, paket);
      console.log(await cizimleriYaz(kaynak, resolve(dir, 'assets/etkinlik'), existsSync(t) ? JSON.parse(readFileSync(t, 'utf8')) as Record<string, number> : {}, liste));
    },
  };
}
