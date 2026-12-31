/**
 * Dikenli Pati · Zıpzıp'ın söz çeşitlemeleri (1.2 planı C-11: "hastanın sözü ve tepkileri dönüşümlü"). Her söz Zıpzıp'ın
 * klon sesiyle (content/elevenlabs-hesap.json) ayrı istekle üretilir; en çok üç alış, Scribe'ın duyduğu yazı metinle
 * eşleşen ilk alış seçilir. Düzey öbür Zıpzıp kayıtlarıyla aynı (~ −17 LUFS). Var olan dosyaya dokunmaz.
 *
 *   . ./scripts/elevenlabs-ortam.ps1   (anahtar ortama; iş bitince Remove-Item Env:ELEVENLABS_API_KEY)
 *   npx vite-node doktor/araclar/zipzip-ses.mts
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hesapSesi } from '../../scripts/ses-hesabi';
import { SOZ_CESITLERI } from '../src/vaka/veri';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CIKTI = path.join(KOK, 'assets/doktor/vaka/ses');
const API = 'https://api.elevenlabs.io/v1';
const ZIPZIP = 'zCieqqNJvrBIGmXON5an';
const ffmpeg: string = createRequire(import.meta.url)('ffmpeg-static');
const anahtar = process.env.ELEVENLABS_API_KEY;
if (!anahtar) throw new Error('ELEVENLABS_API_KEY yok (önce scripts/elevenlabs-ortam.ps1)');

const sade = (s: string) => s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü ]/g, ' ').replace(/\s+/g, ' ').trim();

async function seslendir(metin: string, deneme: number): Promise<Buffer> {
  const r = await fetch(`${API}/text-to-speech/${hesapSesi(ZIPZIP)}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': anahtar!, 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ text: (deneme ? '[cheerfully] ' : '') + metin, model_id: 'eleven_v4', language_code: 'tr', voice_settings: { stability: 0.45, similarity_boost: 0.85, style: 0.35, use_speaker_boost: true } }),
  });
  if (!r.ok) throw new Error(`TTS ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}
async function duy(mp3: Buffer): Promise<string> {
  const form = new FormData();
  form.append('model_id', 'scribe_v2'); form.append('language_code', 'tr');
  form.append('file', new Blob([new Uint8Array(mp3)], { type: 'audio/mpeg' }), 'kayit.mp3');
  const r = await fetch(`${API}/speech-to-text`, { method: 'POST', headers: { 'xi-api-key': anahtar! }, body: form });
  if (!r.ok) throw new Error(`STT ${r.status}`);
  return ((await r.json()) as { text?: string }).text ?? '';
}

for (const [ad, metin] of Object.entries(SOZ_CESITLERI.metinler)) {
  const hedef = path.join(CIKTI, ad + '.mp3');
  if (fs.existsSync(hedef)) { console.log(`${ad}: var, geçildi`); continue; }
  let secilen: Buffer | null = null, son = '';
  for (let d = 0; d < 3 && !secilen; d++) {
    const ham = await seslendir(metin, d);
    son = await duy(ham);
    if (sade(son) === sade(metin)) secilen = ham;
    else console.log(`  ${ad} alış ${d + 1}: "${son.trim()}" duyuldu`);
    if (!secilen && d === 2) secilen = ham;
  }
  const gecici = hedef + '.ham.mp3';
  fs.writeFileSync(gecici, secilen!);
  execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', gecici, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-17.3:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '128k', hedef]);
  fs.rmSync(gecici);
  console.log(`${ad}: yazıldı · duyulan "${son.trim()}"`);
}
