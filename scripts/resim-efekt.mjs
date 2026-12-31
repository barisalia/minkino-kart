// Resim dersi efektleri (müzik yok). Kullanım: . ./scripts/elevenlabs-ortam.ps1; node scripts/resim-efekt.mjs [ad…]
import fs from 'node:fs';
const L = {
  dok: ['thick creamy paint slowly pouring from a small jar into a glass bowl, soft gloopy liquid, close and clean', 2.6],
  karistir: ['wooden spoon stirring thick paint in a glass bowl, slow round gentle swishing, soft wooden taps on glass, steady loop', 4],
  firca: ['wide soft paint brush painting on paper, several gentle wet brush strokes, close and quiet', 3],
  sicra: ['one small funny wet paint splat, cartoon, soft', 0.8],
  canlan: ['short soft magical sparkle shimmer, tiny twinkling dust, gentle', 1.8],
  kanat: ['small butterfly wings fluttering softly, light quick papery flaps', 2.4],
  kagit: ['sheet of paper sliding and swaying on a clothesline, short soft paper rustle', 1],
  cam: ['glass bowl set down gently on a wooden table, one soft short clink', 0.7],
};
const istenen = process.argv.slice(2);
for (const [ad, [metin, sure]] of Object.entries(L)) {
  const f = `resim/ses/efekt/${ad}.mp3`;
  if (istenen.length ? !istenen.includes(ad) : fs.existsSync(f)) continue;
  const r = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', { method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: metin + ', no music, no voice, clean, for a preschool app', duration_seconds: sure, prompt_influence: 0.6 }) });
  if (!r.ok) throw new Error(ad + ' ' + r.status + ' ' + (await r.text()).slice(0, 200));
  fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); console.log('✓', ad);
}
