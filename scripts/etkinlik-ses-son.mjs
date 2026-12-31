// Ham kayıtlardan (etkinlik/ses/kadro, varsa seçilen denemeler) oyunun çaldığı son kopyaları üretir: baş/son boşluğu kısalır, ses yüksekliği eşitlenir.
// node scripts/etkinlik-ses-son.mjs [secim-klasoru,sonraki (sonuncu üstün)] [--yeniden ad,ad]   → etkinlik/ses/son/*.mp3 (yalnız eksikler)
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import ffmpeg from 'ffmpeg-static';
const HAM = 'etkinlik/ses/kadro', SON = 'etkinlik/ses/son', HEDEF = -17.5, sec = process.argv[2]?.startsWith('--') ? '' : process.argv[2] ?? '', y = process.argv.indexOf('--yeniden'), zorla = new Set(y < 0 ? [] : process.argv[y + 1].split(','));
const kos = (a) => new Promise((ok, ko) => { const c = spawn(ffmpeg, ['-hide_banner', '-nostats', '-y', ...a]); let t = ''; c.stderr.on('data', (d) => t += d); c.on('close', (k) => (k ? ko(new Error(t.slice(-300))) : ok(t))); });
// Kısa hecede LUFS ölçümü güvenilmez: ses bir saniyeye tekrarlanarak ölçülür.
const olc = async (f, sz) => { const t = await kos(['-stream_loop', '6', '-i', f, '-af', `${sz},ebur128=peak=true`, '-f', 'null', '-']), o = t.slice(t.lastIndexOf('Summary:')); return +/I:\s+(-?[\d.]+)/.exec(o)[1]; };
const KISA = { 'he-h-': .42 }; fs.mkdirSync(SON, { recursive: true });
const l = fs.readdirSync(HAM).filter((f) => f.endsWith('.mp3') && (!fs.existsSync(`${SON}/${f}`) || zorla.has(f.slice(0, -4)))); let n = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (n < l.length) {
  const f = l[n++], s = sec.split(',').reverse().map((d) => path.join(d, f)).find((q) => sec && fs.existsSync(q)) ?? `${HAM}/${f}`, kisa = Object.entries(KISA).find(([e]) => f.startsWith(e))?.[1];
  const kes = `silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse`;
  const I = await olc(s, 'anull'), kazanc = Math.max(-8, Math.min(f === 'yi-sss.mp3' ? 9 : 7, HEDEF - I));
  const son = kisa ? `,atrim=0:${kisa},afade=t=out:st=${(kisa - .07).toFixed(2)}:d=0.07` : '';
  await kos(['-i', s, '-af', `${kes},volume=${kazanc.toFixed(2)}dB,alimiter=limit=0.84:level=false${son}`, '-ar', '44100', '-ac', '1', '-b:a', '112k', `${SON}/${f}`]);
} }));
console.log(l.length, 'son kopya yazıldı');
