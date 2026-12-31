// Meyveden Hayvan efektleri (müzik yok). Kullanım: . ./scripts/elevenlabs-ortam.ps1; node scripts/meyve-hayvan-efekt.mjs [ad…]
import fs from 'node:fs';
const L = {
  kes: ['one quick juicy slice through a crisp ripe fruit on a wooden board, wet and fresh, single cut, close', 0.7],
  isir: ['one single juicy crunchy bite of a fresh apple, cartoon, close', 0.7],
  cigne: ['soft funny cartoon munching, small quick juicy chews, close', 1.4],
  yut: ['one funny small cartoon gulp swallow', 0.6],
  gidik: ['tiny cute cartoon creature giggling with ticklish squeaks, very high pitched, short burst', 1.2],
  gidik2: ['tiny cute cartoon creature squeaky ticklish laughing, very high pitched, wobbly, short', 1.1],
  uyan: ['tiny cute cartoon creature waking up with one happy surprised rising squeak', 0.9],
  pir: ['tiny wings fluttering quickly and softly, small cute flaps', 1.2],
};
const kok = 'assets/hazirlik/meyve-tabagi/ses/'; fs.mkdirSync(kok, { recursive: true });
const istenen = process.argv.slice(2);
for (const [ad, [metin, sure]] of Object.entries(L)) {
  const f = `${kok}${ad}.mp3`;
  if (istenen.length ? !istenen.includes(ad) : fs.existsSync(f)) continue;
  const r = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', { method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: metin + ', no music, no words, clean, for a preschool app', duration_seconds: sure, prompt_influence: 0.6 }) });
  if (!r.ok) throw new Error(ad + ' ' + r.status + ' ' + (await r.text()).slice(0, 200));
  fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); console.log('✓', ad);
}
