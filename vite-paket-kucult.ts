/**
 * Mağaza paketini küçültür (yalnız `vite build --mode uygulama`, yalnız derleme çıktısı). Kaynak dosyalara dokunmaz.
 *
 * Çizim: kayıpsız kaydedilmiş webp yeniden kodlanır (kalite 92, 96 ve "neredeyse kayıpsız"); en küçüğü ancak ölçülen fark
 *   ESIK'i geçerse alınır, geçmezse aslı kalır. En ve boy değişmez, saydamlığın sınırı korunur. Zaten kayıplı olan ikinci kez kodlanmaz.
 * Ses: tek kanallı ve 96 kb/s üstü konuşma ortalama 56 kb/s (ABR) tek kanala iner. Müzik, şarkı, efekt ve stereo kayıt aynen kalır.
 *   Ayrım kaynak klasöre göredir (çıktıda klasör adı kaybolur).
 * Arşiv: kapalı Dedektif'in, ortak kod üzerinden her pakete sızan çizimleri girmez. Kart arşivden dönünce geri gelir.
 *   Arşiv oyunlarının ses/en kayıtları (201 dosya) bilerek durur: matematik/src/gol-anlati.ts bir kısmını adresiyle çalar
 *   ve mağaza derlemesinin son denetimi (npm run check:en) hepsini ister.
 *
 * Sonuçlar içerik özetiyle node_modules/.cache/minkino-paket içinde durur; ikinci derleme yalnız yeni dosyaları kodlar.
 * MINKINO_PAKET_ISCI: aynı anda kaç dosya (varsayılan 4).
 */
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { promisify } from 'node:util';
import type { Plugin } from 'vite';

/** Kodlama ayarı ya da eşik değişince artır: o türün önbelleği yenilenir. */
const SURUM = { webp: 'k3', mp3: 's3' };
/** LAME kaydı 0,95 ile çarpar (0,45 dB kısar); konuşma müziğin yanında kısılmasın diye geri verilir. */
const DUZEY = 'volume=1.0526';
const calistir = promisify(execFile);

/**
 * İzin verilen en büyük fark (0–255 üstünden). kenar*: kontur pikselleri, duz*: düz boyalı alanlar.
 * kenarParlak %99, kenarRenk %99, duz %99, kayma: düz alanların ortalama renk farkı, alfa: en büyük saydamlık farkı
 * (kayıplıda hep 0; neredeyse kayıpsız olanda kenar yumuşatmasındaki 1–5'lik yuvarlama).
 */
export const ESIK = { kenarParlak: 14, kenarRenk: 40, duz: 3, kayma: 0.6, alfa: 5 } as const;
export type Fark = { [K in keyof typeof ESIK]: number };
export const gecer = (f: Fark) => (Object.keys(ESIK) as (keyof Fark)[]).every((k) => f[k] <= ESIK[k]);

/** Rengi koddan piksel piksel okunan çizimler: bayt bayt aynı kalır (scripts/uygulama-resim-kucult.mjs ile aynı liste + yeniler). */
const RENK_OKUNAN = /^assets\/(doktor|resim)\/|^assets\/deney\/ceren\/rk-cicek\.webp$|^assets\/alfabe\/obur\//;
/** Kenar rengi okunan büyük Matematik fonları (matematik/src/fon-tasma.ts) */
const okunanFon = (kaynak: string, en: number) => kaynak.startsWith('assets/matematik/') && en >= 1600;
const MUZIK = /muzik|music|sarki|şarkı|ninni|tekerleme|melodi|efekt|jingle|ritim|davul|gosteri|sozlu|sozsuz/i;

/** İki RGBA resmin (aynı ölçüde) farkı; saydam yer beyaz zemin üstünde sayılır. */
export function farkOlc(a: Uint8Array, b: Uint8Array, en: number, boy: number): Fark {
  const n = en * boy, Y = new Float32Array(n), dY = new Float32Array(n), dR = new Float32Array(n);
  const fr = new Float32Array(n), fg = new Float32Array(n), fb = new Float32Array(n);
  let alfa = 0;
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    alfa = Math.max(alfa, Math.abs(a[j + 3] - b[j + 3]));
    const f = a[j + 3] / 255, z = 255 * (1 - f);
    Y[i] = (0.299 * a[j] + 0.587 * a[j + 1] + 0.114 * a[j + 2]) * f + z;
    const x = (b[j] - a[j]) * f, y = (b[j + 1] - a[j + 1]) * f, m = (b[j + 2] - a[j + 2]) * f, p = 0.299 * x + 0.587 * y + 0.114 * m;
    dY[i] = Math.abs(p);
    dR[i] = Math.max(Math.abs(x - p), Math.abs(y - p), Math.abs(m - p));
    fr[i] = x; fg[i] = y; fb[i] = m;
  }
  const hp = new Uint32Array(256), hr = new Uint32Array(256), hd = new Uint32Array(256);
  let kenar = 0, duz = 0, tr = 0, tg = 0, tb = 0;
  for (let y = 2; y < boy - 2; y++) for (let x = 2; x < en - 2; x++) {
    const i = y * en + x, al = a[i * 4 + 3];
    if (al < 8) continue;
    const g = Math.abs(Y[i + 1] - Y[i - 1]) + Math.abs(Y[i + en] - Y[i - en]);
    if (g > 30) { hp[Math.min(255, Math.round(dY[i]))]++; hr[Math.min(255, Math.round(dR[i]))]++; kenar++; }
    else if (g < 2 && al === 255 && Math.abs(Y[i + 2] - Y[i - 2]) + Math.abs(Y[i + 2 * en] - Y[i - 2 * en]) < 2) {
      hd[Math.min(255, Math.round(Math.max(Math.abs(fr[i]), Math.abs(fg[i]), Math.abs(fb[i]))))]++;
      tr += fr[i]; tg += fg[i]; tb += fb[i]; duz++;
    }
  }
  const p99 = (h: Uint32Array, top: number) => { let c = 0; for (let v = 255; v >= 0; v--) { c += h[v]; if (c > top * 0.01) return v; } return 0; };
  return { kenarParlak: p99(hp, kenar), kenarRenk: p99(hr, kenar), duz: p99(hd, duz), kayma: duz ? Math.max(Math.abs(tr), Math.abs(tg), Math.abs(tb)) / duz : 0, alfa };
}

/** Hareketsiz ve kayıpsız (VP8L) webp mi */
export function kayipsizMi(b: Buffer): boolean {
  if (b.length < 20 || b.toString('latin1', 8, 12) !== 'WEBP') return false;
  for (let i = 12; i + 8 <= b.length;) {
    const ad = b.toString('latin1', i, i + 4), n = b.readUInt32LE(i + 4);
    if (ad === 'VP8L') return true;
    if (ad === 'ANIM' || ad === 'ANMF' || ad === 'VP8 ') return false;
    i += 8 + n + (n & 1);
  }
  return false;
}

/** mp3'ün ilk çerçevesi: kanal ve hız (kb/s); okunamazsa null */
export function mp3Bilgi(b: Buffer): { mono: boolean; kbps: number } | null {
  let i = b.toString('latin1', 0, 3) === 'ID3' ? 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]) : 0;
  while (i + 4 < b.length && !(b[i] === 255 && (b[i + 1] & 0xe0) === 0xe0)) i++;
  if (i + 4 >= b.length || ((b[i + 1] >> 1) & 3) !== 1) return null;
  const v1 = ((b[i + 1] >> 3) & 3) === 3;
  const kbps = (v1 ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160])[b[i + 2] >> 4];
  return kbps ? { mono: b[i + 3] >> 6 === 3, kbps } : null;
}

/** Menüden kalkan oyunların İngilizce ses grupları (public/ses/en/manifest.json → oyunlar). Yeni Matematik kendi kayıtlarını taşır.
 * Liste scripts/dublaj-rapor-en.mjs içindeki KALKAN ile aynıdır. */
export const EN_KALKAN: readonly string[] = ['matematik', 'pazar', 'giysin', 'giysin/kino'];
type EnListe = { dosyalar?: Record<string, string>; oyunlar: Record<string, { dosyalar: Record<string, string> }> };
/** yalnız kalkan oyunların çaldığı kayıtlar; menüde ya da başka oyunda da geçen kayıt pakette kalır */
export function kalkanSesler(m: EnListe, kalkan: readonly string[] = EN_KALKAN): string[] {
  const kalan = new Set(Object.values(m.dosyalar ?? {}));
  for (const [ad, o] of Object.entries(m.oyunlar)) if (!kalkan.includes(ad)) for (const d of Object.values(o.dosyalar)) kalan.add(d);
  return [...new Set(kalkan.flatMap((ad) => Object.values(m.oyunlar[ad]?.dosyalar ?? {})))].filter((d) => !kalan.has(d));
}

/** Türü ve genel parametresiyle `import.meta.glob<…>(…)` çağrılarını boş tabloya çevirir. */
export function globBosalt(kod: string): string {
  let cikti = '', i = 0;
  for (;;) {
    const j = kod.indexOf('import.meta.glob', i);
    if (j < 0) return cikti + kod.slice(i);
    let k = kod.indexOf('(', j), derin = 0, tirnak = '';
    for (; k < kod.length; k++) {
      const c = kod[k];
      if (tirnak) { if (c === tirnak) tirnak = ''; }
      else if (c === '/' && kod[k + 1] === '/') k = kod.indexOf('\n', k);
      else if (c === "'" || c === '"' || c === '`') tirnak = c;
      else if (c === '(') derin++;
      else if (c === ')' && --derin === 0) break;
    }
    cikti += kod.slice(i, j) + '({} as Record<string, string>)';
    i = k + 1;
  }
}

/** menuOyunlari arşivdekileri iki dilde de gizler. Yalnız iki menü globunu
 * daralt, aynı resmi ayrıca isteyen bir modülün import'u çalışmaya devam etsin. */
export function menuKapaklariniDaralt(kod: string, arsiv: readonly string[]): string {
  const kartlar = arsiv.filter(ad => /^[a-z0-9-]+$/.test(ad));
  if (!kartlar.length) return kod;
  for (const alt of ['', 'bos/']) {
    const yol = '../../assets/uygulama/oyun-kapaklari/' + alt;
    const desen = yol + '*.webp';
    const secim = [desen, ...kartlar.map(ad => '!' + yol + ad + '.webp')];
    kod = kod.replace(`import.meta.glob<string>('${desen}',`, `import.meta.glob<string>(${JSON.stringify(secim)},`);
  }
  return kod;
}

/** `arsiv`: menüde olmayan sayfaların adresleri (pazar, giysin, dedektif …) */
export function paketKucult(arsiv: readonly string[]): Plugin {
  let kok = '';
  return {
    name: 'minkino-paket-kucult',
    apply: 'build',
    enforce: 'pre',
    configResolved(c) { kok = c.root; },
    transform(kod, id) {
      const yol = id.replaceAll('\\', '/');
      if (yol.endsWith('/uygulama/src/yatay-menu.ts')) return { code: menuKapaklariniDaralt(kod, arsiv), map: null };
      // src/audio/cumleler.ts yalnız Dedektif'in cümlelerini ister ama resim tabloları da her sayfaya gelirdi (216 çizim)
      if (arsiv.includes('dedektif') && /\/dedektif\/src\/resimler3?\.ts$/.test(yol)) return { code: globBosalt(kod), map: null };
      return undefined;
    },
    writeBundle: {
      order: 'post',
      sequential: true,
      async handler({ dir }, paket) {
        if (!dir) return;
        const cikti = resolve(kok, dir), onbellek = resolve(kok, 'node_modules/.cache/minkino-paket');
        mkdirSync(onbellek, { recursive: true });
        const enListe = join(cikti, 'ses/en/manifest.json');
        if (existsSync(enListe)) {
          const sil = kalkanSesler(JSON.parse(readFileSync(enListe, 'utf8')));
          for (const d of sil) rmSync(join(cikti, 'ses/en', d), { force: true });
          console.log(`paket-kucult: kalkan oyunların ${sil.length} İngilizce kaydı pakete girmedi`);
        }
        /** çıktıdaki dosya → kaynak yolu ('assets/…', 'public/…') */
        const kaynak = new Map<string, string>();
        for (const d of Object.values(paket)) if (d.type === 'asset' && d.originalFileNames[0]) kaynak.set(d.fileName, d.originalFileNames[0].replaceAll('\\', '/'));
        const kaynakBul = (f: string) => kaynak.get(f) ?? (f.startsWith('varlik/') ? f.replace('varlik', 'assets') : f);
        const sharp = await import('sharp').then((m) => m.default, () => null);
        const ffmpeg = await import('ffmpeg-static').then((m) => m.default as unknown as string | null, () => null);
        if (!sharp || !ffmpeg || !existsSync(ffmpeg)) console.warn('paket-kucult: sharp ya da ffmpeg yok, o dosyalar olduğu gibi kaldı');
        sharp?.concurrency(1);
        const l = (readdirSync(cikti, { recursive: true }) as string[]).map((f) => f.replaceAll('\\', '/')).filter((f) => /\.(webp|mp3)$/.test(f));
        const say = { webp: { n: 0, once: 0, sonra: 0 }, mp3: { n: 0, once: 0, sonra: 0 } };
        const kayit: Record<string, string> = {};

        const cizim = async (b: Buffer, f: string): Promise<Buffer | null> => {
          if (!sharp || !kayipsizMi(b)) return null;
          const { data: ham, info } = await sharp(b).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
          if (okunanFon(f, Math.max(info.width, info.height))) return null;
          const dene = async (o: object) => {
            const y = await sharp(b).webp({ alphaQuality: 100, effort: 5, smartSubsample: true, ...o }).toBuffer();
            if (y.length > b.length * 0.95) return null;
            const m = await sharp(y).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
            return m.info.width === info.width && m.info.height === info.height && gecer(farkOlc(ham, m.data, info.width, info.height)) ? y : null;
          };
          const kayipli = (await dene({ quality: 92 })) ?? (await dene({ quality: 96 }));
          // küçük ve düz simgelerde neredeyse kayıpsız olan daha da küçük çıkabilir
          const yakin = kayipli && b.length > 60_000 ? null : (await dene({ nearLossless: true, quality: 40 })) ?? (await dene({ nearLossless: true, quality: 60 }));
          return kayipli && yakin ? (yakin.length < kayipli.length ? yakin : kayipli) : kayipli ?? yakin;
        };
        const ses = async (b: Buffer, ozet: string, yol: string): Promise<Buffer | null> => {
          const m = mp3Bilgi(b);
          if (!ffmpeg || !m || !m.mono || m.kbps < 96) return null;
          const gecici = join(onbellek, `${ozet}.gecici.mp3`);
          try {
            await calistir(ffmpeg, ['-v', 'error', '-y', '-i', yol, '-map', '0:a', '-map_metadata', '-1', '-af', DUZEY, '-ac', '1', '-c:a', 'libmp3lame', '-compression_level', '0', '-abr', '1', '-b:a', '56k', gecici], { windowsHide: true });
            const y = readFileSync(gecici);
            return y.length && y.length < b.length * 0.9 ? y : null;
          } finally { rmSync(gecici, { force: true }); }
        };

        let sira = 0;
        const isle = async (f: string) => {
          const yol = join(cikti, f), b = readFileSync(yol), k = kaynakBul(f), t = f.endsWith('.mp3') ? 'mp3' : 'webp', s = say[t];
          s.once += b.length;
          let yeni: Buffer | null = null;
          if (t === 'mp3' ? !MUZIK.test(k) : !RENK_OKUNAN.test(k)) {
            // fon ayrımı kaynağa bağlı: aynı içerik Matematik'te ayrı anahtar taşır
            const ozet = createHash('sha1').update(SURUM[t] + (k.startsWith('assets/matematik/') ? 'm' : '')).update(b).digest('hex');
            const h = join(onbellek, ozet), asil = `${h}.asil`;
            if (existsSync(h)) yeni = readFileSync(h);
            else if (!existsSync(asil)) {
              try {
                yeni = t === 'mp3' ? await ses(b, ozet, yol) : await cizim(b, k);
                if (yeni) { writeFileSync(`${h}.yaz`, yeni); renameSync(`${h}.yaz`, h); } else writeFileSync(asil, '');
              } catch (e) { console.warn(`paket-kucult: ${f} olduğu gibi kaldı (${String(e).slice(0, 160)})`); }
            }
          }
          if (yeni) { writeFileSync(yol, yeni); s.n++; kayit[f] = `${k}|${b.length}|${yeni.length}`; }
          s.sonra += (yeni ?? b).length;
        };
        const isci = Math.max(1, Number(process.env.MINKINO_PAKET_ISCI) || Math.min(4, cpus().length));
        await Promise.all(Array.from({ length: isci }, async () => { while (sira < l.length) await isle(l[sira++]); }));
        if (process.env.MINKINO_PAKET_RAPOR) writeFileSync(process.env.MINKINO_PAKET_RAPOR, JSON.stringify(kayit));
        const mb = (n: number) => (n / 2 ** 20).toFixed(1);
        console.log(`paket-kucult: ${relative(kok, cikti)} · çizim ${say.webp.n} küçüldü, ${mb(say.webp.once)} → ${mb(say.webp.sonra)} MB · ses ${say.mp3.n} küçüldü, ${mb(say.mp3.once)} → ${mb(say.mp3.sonra)} MB`);
      },
    },
  };
}
