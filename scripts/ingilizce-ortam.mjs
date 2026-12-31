// İngilizce ana ekranın kısık ortam sesi (26 Kasım 2026; denetçi: "ana ekran sessiz"). Müzik değil: ağaç ev sınıfının
// dışından uzak kuş cıvıltısı ve yaprak hışırtısı. ElevenLabs ses efekti (sound-generation) tek istek, 22 sn; sonu başına
// 2 sn çapraz geçişle eklenir: dikişsiz 20 sn döngü. Kısık kaydedilir (RMS −34 dBFS); çalarken kanal düzeyiyle daha da kısılır.
// Anahtar yalnız ortam betiğiyle gelir:  . ./scripts/elevenlabs-ortam.ps1; node scripts/ingilizce-ortam.mjs
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
const ffmpeg = createRequire(import.meta.url)('ffmpeg-static');
const HIZ = 44100, GECIS = 2, SURE = 22;
const TARIF = 'Gentle daytime ambience heard from inside a wooden tree house classroom: a few soft birds chirping far away outside an open window, light breeze rustling leaves, calm and peaceful. No music, no voices, no people, no sudden sounds.';
const CIKTI = 'assets/ingilizce/ses/efekt/ortam-sinif.mp3';

const anahtar = process.env.ELEVENLABS_API_KEY;
if (!anahtar) { console.error('anahtar yok: önce . ./scripts/elevenlabs-ortam.ps1'); process.exit(1); }
const ff = (args, girdi) => {
  const r = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', ...args], { input: girdi, maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr?.toString().slice(0, 300)}`);
  return r.stdout;
};
const r = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
  method: 'POST', headers: { 'xi-api-key': anahtar, 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: TARIF, duration_seconds: SURE, prompt_influence: 0.5 }),
});
if (!r.ok) { console.error('SFX', r.status, (await r.text()).slice(0, 200)); process.exit(1); }
const ham = Buffer.from(await r.arrayBuffer());
const b = ff(['-i', 'pipe:0', '-f', 'f32le', '-ar', String(HIZ), '-ac', '1', 'pipe:1'], ham);
const x = new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4);
const g = GECIS * HIZ, n = x.length - g;
if (n < HIZ * 10) { console.error('kayıt kısa:', x.length / HIZ); process.exit(1); }
// dikişsiz döngü: son g örnek, ilk g örneğin üstüne eşit güçte geçişle biner; döngü n örnek
const d = new Float32Array(n);
for (let i = 0; i < n; i++) d[i] = x[i];
for (let i = 0; i < g; i++) { const t = i / g; d[i] = x[i] * Math.sin((t * Math.PI) / 2) + x[n + i] * Math.cos((t * Math.PI) / 2); }
// kısık: RMS −34 dBFS, tepe −12 dBFS altında
let s = 0, tepe = 0;
for (const v of d) { s += v * v; tepe = Math.max(tepe, Math.abs(v)); }
const rms = Math.sqrt(s / d.length);
const k = Math.min(10 ** (-34 / 20) / Math.max(rms, 1e-9), 10 ** (-12 / 20) / Math.max(tepe, 1e-9));
for (let i = 0; i < d.length; i++) d[i] *= k;
const mp3 = ff(['-f', 'f32le', '-ar', String(HIZ), '-ac', '1', '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '96k', '-f', 'mp3', 'pipe:1'], Buffer.from(d.buffer));
fs.writeFileSync(CIKTI, mp3);
console.log(JSON.stringify({ cikti: CIKTI, sn: +(n / HIZ).toFixed(2), rmsDb: +(20 * Math.log10(rms * k)).toFixed(1), tepeDb: +(20 * Math.log10(tepe * k)).toFixed(1) }));
