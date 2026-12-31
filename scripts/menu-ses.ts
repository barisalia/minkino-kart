// Ana menüdeki kart adları (Dersler, Etkinlikler, Oyunlar, Kitaplar, Çizgi Filmler): Ceren Öğretmen'in klon sesi.
// Kaydı olmayan ad cihazın robot sesiyle okunur; menüye kart eklenince bir kez çalıştırın.
// Eksikleri listele: npx vite-node scripts/menu-ses.ts -- --bak
// Kaydet (PowerShell): . ./scripts/elevenlabs-ortam.ps1; npx vite-node scripts/menu-ses.ts -- [henüz menüde olmayan ad…]
// Her kayıt Scribe ile geri dinlenir; duyulan ad farklıysa en çok üç kez yeniden okutulur.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import { menuOyunlari } from '../uygulama/src/oyunlar';
import { bolumKartlari, deneyliKartlar, doktorluKartlar } from '../uygulama/src/menu-bolumleri';
import { KITAPLAR } from '../kitap/src/kitaplar';
import { normal } from '../src/audio/cumleler';

const HEDEF = -16, IMZA = 'ceren-klon|eleven_v4||tr', YOL = 'public/ses/manifest.json';
const oku = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const kartlar = doktorluKartlar(deneyliKartlar(menuOyunlari(true)));
// videolar.ts kapak resimlerini içe aktarır; adları metinden okunur
const filmler = [...fs.readFileSync('src/video/videolar.ts', 'utf8').matchAll(/baslik: '([^']+)'/g)].map((m) => m[1]);
const adlar = [
  ...(['ders', 'etkinlik', 'oyun'] as const).flatMap((b) => bolumKartlari(b, kartlar, true, false).map((k) => (k.ust ? `${k.ust} ${k.ad}` : k.ad))),
  'Etkinlik Kitapları',
  ...KITAPLAR.filter((k) => k.icerik && !(k as { gizli?: boolean }).gizli).map((k) => k.baslik),
  ...filmler,
  ...process.argv.slice(2).filter((a) => !a.startsWith('--')),
];
const manifest = oku(YOL);
const eksik = adlar.filter((ad) => !manifest.dosyalar[normal(ad)] || !fs.existsSync('public/ses/' + manifest.dosyalar[normal(ad)]));
console.log(adlar.length, 'ad ·', eksik.length, 'eksik:', eksik.join(' | '));
if (process.argv.includes('--bak') || !eksik.length) process.exit(0);

const olc = (f: string) => +(/Input Integrated:\s+(-?[\d.]+)/.exec(spawnSync(ffmpeg as unknown as string, ['-hide_banner', '-i', f, '-af', 'loudnorm=print_format=summary', '-f', 'null', '-'], { encoding: 'utf8' }).stderr)?.[1] ?? NaN);
const ANAHTAR = process.env.ELEVENLABS_API_KEY;
if (!ANAHTAR) throw new Error('Önce . ./scripts/elevenlabs-ortam.ps1');
const ses = oku('content/film2/sesler.json').sesler[oku('content/kitap-ses.json').kimler.ogretmen.ses], id: string = oku('content/elevenlabs-hesap.json').esleme[ses] ?? ses;
const sade = (t: string) => t.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü]/g, '');
async function duy(f: string): Promise<string> {
  const form = new FormData(); form.append('model_id', 'scribe_v1'); form.append('language_code', 'tur'); form.append('file', new Blob([fs.readFileSync(f)]), 'ad.mp3');
  const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': ANAHTAR! }, body: form });
  return r.ok ? ((await r.json()) as { text: string }).text : `(dinlenemedi ${r.status})`;
}
for (const ad of eksik) {
  const dosya = createHash('sha1').update(`${IMZA}|${normal(ad)}`).digest('hex').slice(0, 14) + '.mp3', f = 'public/ses/' + dosya, ham = f + '.ham.mp3';
  let duyulan = '';
  for (let deneme = 0; deneme < 3 && sade(duyulan) !== sade(ad); deneme++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`, {
      method: 'POST', headers: { 'xi-api-key': ANAHTAR, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: /[.!?]$/.test(ad) ? ad : ad + '.', model_id: 'eleven_v4', language_code: 'tr', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true } }),
    });
    if (!r.ok) throw new Error(`${ad}: ElevenLabs ${r.status} ${(await r.text()).replaceAll(id, '<ses>').slice(0, 200)}`);
    fs.writeFileSync(ham, Buffer.from(await r.arrayBuffer()));
    const kirp = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse';
    const s = spawnSync(ffmpeg as unknown as string, ['-y', '-hide_banner', '-loglevel', 'error', '-i', ham, '-af', `${kirp},volume=${(HEDEF - olc(ham)).toFixed(2)}dB,alimiter=limit=0.84:attack=2:release=60:level=disabled`, '-ac', '1', '-ar', '44100', '-b:a', '128k', f], { encoding: 'utf8' });
    if (s.status) throw new Error(ad + ' ' + s.stderr);
    fs.unlinkSync(ham);
    duyulan = await duy(f);
  }
  manifest.dosyalar[normal(ad)] = dosya; manifest.imzalar[normal(ad)] = IMZA;
  fs.writeFileSync(YOL, JSON.stringify(manifest));
  console.log(sade(duyulan) === sade(ad) ? '✓' : '≠', ad, dosya, olc(f), 'LUFS ·', duyulan);
}
