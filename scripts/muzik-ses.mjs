// Müzik Odası · Müzikli Heykel replikleri. Kullanım: . ./scripts/elevenlabs-ortam.ps1; node scripts/muzik-ses.mjs [anahtar…]
// Zıpzıp, Bulut ve Ceren Öğretmen'in klon sesleri. Her kayıt -17,5 LUFS'a getirilir. Metin değişmedikçe yeniden üretmez.
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import ffmpeg from 'ffmpeg-static';
const HEDEF = -17.5, KOK = 'assets/muzik-odasi/ses/';
const olc = (f) => +(/Input Integrated:\s+(-?[\d.]+)/.exec(spawnSync(ffmpeg, ['-hide_banner', '-i', f, '-af', 'loudnorm=print_format=summary', '-f', 'null', '-'], { encoding: 'utf8' }).stderr)?.[1] ?? NaN);
function duzeyle(f) {
  const fark = HEDEF - olc(f); if (!Number.isFinite(fark) || Math.abs(fark) < 0.6) return;
  const t = f.replace(/\.mp3$/, '.yeni.mp3');
  const r = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', f, '-af', `volume=${fark.toFixed(2)}dB,alimiter=limit=0.84:attack=2:release=60:level=disabled`, '-ar', '44100', '-b:a', '128k', t], { encoding: 'utf8' });
  if (r.status) throw new Error(f + ' ' + r.stderr); fs.renameSync(t, f);
}
const oku = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const sesler = oku('content/film2/sesler.json').sesler, esleme = oku('content/elevenlabs-hesap.json').esleme;
const CEREN = sesler[oku('content/kitap-ses.json').kimler.ogretmen.ses];
const metinler = oku('muzik-odasi/ses-metinleri.json'), izYolu = KOK + 'metinler.json', iz = fs.existsSync(izYolu) ? oku(izYolu) : {};
const istenen = process.argv.slice(2);
fs.mkdirSync(KOK, { recursive: true });
const isler = Object.entries(metinler).flatMap(([ad, { kim, tr, en }]) => [[ad, kim, tr, 'tr'], ['en-' + ad, kim, en, 'en']])
  .filter(([ad, , metin]) => istenen.length ? istenen.includes(ad) : iz[ad] !== metin || !fs.existsSync(KOK + ad + '.mp3'));
async function uret([ad, kim, metin, dil]) {
  const ham = kim === 'ceren' ? CEREN : sesler[kim], id = esleme[ham] ?? ham;
  if (!id) throw new Error(kim + ' sesi bulunamadı');
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: metin, model_id: 'eleven_v4', language_code: dil, voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.4, use_speaker_boost: true } }),
  });
  if (!r.ok) throw new Error(ad + ' ElevenLabs ' + r.status + ' ' + (await r.text()).replaceAll(id, '<ses>').slice(0, 200));
  fs.writeFileSync(KOK + ad + '.mp3', Buffer.from(await r.arrayBuffer()));
  duzeyle(KOK + ad + '.mp3');
  iz[ad] = metin; fs.writeFileSync(izYolu, JSON.stringify(iz, null, 1));
}
const sira = [...isler];
await Promise.all([0, 1, 2].map(async () => { while (sira.length) await uret(sira.shift()); }));
console.log(isler.length, 'yeni kayıt');
