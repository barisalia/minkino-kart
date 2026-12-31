// Resim dersi · Boya Karıştır: bütün replikler Kino'nun klon sesi. Kullanım: . ./scripts/elevenlabs-ortam.ps1; node scripts/resim-ses.mjs [anahtar…]
// Her kayıt aynı duyulur düzeye (-17,5 LUFS) getirilir; yalnız düzey için: node scripts/resim-ses.mjs --duzey
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import ffmpeg from 'ffmpeg-static';
const HEDEF = -17.5;
const olc = (f) => +(/Input Integrated:\s+(-?[\d.]+)/.exec(spawnSync(ffmpeg, ['-hide_banner', '-i', f, '-af', 'loudnorm=print_format=summary', '-f', 'null', '-'], { encoding: 'utf8' }).stderr)?.[1] ?? NaN);
function duzeyle(f) {
  const once = olc(f), fark = HEDEF - once; if (!Number.isFinite(once) || Math.abs(fark) < 0.6) return once;
  const t = f.replace(/\.mp3$/, '.yeni.mp3');
  const r = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', f, '-af', `volume=${fark.toFixed(2)}dB,alimiter=limit=0.84:attack=2:release=60:level=disabled`, '-ar', '44100', '-b:a', '128k', t], { encoding: 'utf8' });
  if (r.status) throw new Error(f + ' ' + r.stderr); fs.renameSync(t, f); return olc(f);
}
const oku = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
if (process.argv[2] === '--duzey') {
  const l = fs.readdirSync('resim/ses').filter((f) => f.endsWith('.mp3')).map((f) => [f, duzeyle('resim/ses/' + f)]).sort((a, b) => a[1] - b[1]);
  console.log(l.length, 'kayıt · en kısık', l[0].join(' '), '· en yüksek', l.at(-1).join(' ')); process.exit(0);
}
const sesler = oku('content/film2/sesler.json').sesler, hesap = oku('content/elevenlabs-hesap.json');
const id = hesap.esleme[sesler.kino] ?? sesler.kino;
if (!id) throw new Error('Kino sesi bulunamadı');
const metinler = oku('resim/ses-metinleri.json'), izYolu = 'resim/ses/metinler.json', iz = fs.existsSync(izYolu) ? oku(izYolu) : {};
const istenen = process.argv.slice(2);
let n = 0;
for (const [k, metin] of Object.entries(metinler)) {
  const f = `resim/ses/${k}.mp3`;
  if (istenen.length ? !istenen.includes(k) : iz[k] === metin && fs.existsSync(f)) continue;
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: metin, model_id: 'eleven_v4', language_code: 'tr', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.4, use_speaker_boost: true } }),
  });
  if (!r.ok) throw new Error(k + ' ElevenLabs ' + r.status + ' ' + (await r.text()).replaceAll(id, '<ses>').slice(0, 200));
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  duzeyle(f);
  iz[k] = metin; fs.writeFileSync(izYolu, JSON.stringify(iz, null, 1)); n++;
}
console.log(n, 'yeni kayıt,', Object.keys(metinler).length, 'satır');
