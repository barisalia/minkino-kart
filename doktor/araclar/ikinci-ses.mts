/**
 * Minik Doktor Y2 (dis) ve Y5–Y10 · sözlerin ikinci söyleyişi (veri.ts → SOZLER_2; dosya assets/doktor/<vaka>/ses/<ad>-2.mp3).
 * Her hasta kendi sesiyle (content/elevenlabs-hesap.json; scripts/ses-hesabi.ts): Pamuk (Voice Design), Polly (İngilizce),
 * Lokum, Bulut (−1,5 yarım ses, formant korunur; 23 Kasım kaydındaki gibi), Mino. Her söz ayrı istek; en çok üç alış; Scribe'ın
 * duyduğu yazı metinle eşleşen ilk alış seçilir. Düzey, aynı sözün ilk söyleyişinin düzeyine eşitlenir. Var olan dosyaya
 * dokunmaz. Müzik ve efekt üretmez.
 *
 *   . ./scripts/elevenlabs-ortam.ps1   (iş bitince $env:ELEVENLABS_API_KEY = $null)
 *   npx vite-node doktor/araclar/ikinci-ses.mts [vaka …]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hesapSesi } from '../../scripts/ses-hesabi';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const API = 'https://api.elevenlabs.io/v1';
const ffmpeg: string = createRequire(import.meta.url)('ffmpeg-static');
const anahtar = process.env.ELEVENLABS_API_KEY;
if (!anahtar) throw new Error('ELEVENLABS_API_KEY yok (önce scripts/elevenlabs-ortam.ps1)');

const KINO = (JSON.parse(fs.readFileSync(path.join(KOK, 'content/film2/sesler.json'), 'utf8').replace(/^﻿/, '')).sesler as Record<string, string>).kino;
type Ses = { id: string; dil: 'tr' | 'en'; ayar: Record<string, number | boolean>; perde?: number };
const klon = { stability: 0.45, similarity_boost: 0.85, style: 0.35, use_speaker_boost: true };
const SESLER: Record<string, Ses> = {
  pa: { id: 'rkQPjgvei3JUQzhxFN6F', dil: 'tr', ayar: { stability: 0.5, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true } },
  po: { id: 'b8gbDO0ybjX1VA89pBdX', dil: 'en', ayar: { stability: 0.5, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true } },
  lo: { id: 'k4FgffsVVBqLkYX9lS2v', dil: 'tr', ayar: klon }, lk: { id: 'k4FgffsVVBqLkYX9lS2v', dil: 'tr', ayar: klon },
  bu: { id: 'ZyHU3tm4hc4VPnxh6jni', dil: 'tr', ayar: klon, perde: -1.5 },
  mn: { id: '12iZbH1fuWoWnJWOJZ1W', dil: 'tr', ayar: klon },
  kn: { id: KINO, dil: 'tr', ayar: { stability: 0.47, similarity_boost: 0.85, style: 0.3, use_speaker_boost: true } },
};
const VAKALAR = process.argv.slice(2).filter(a => a !== '--').length ? process.argv.slice(2).filter(a => a !== '--') : ['hapsu', 'kanat', 'karin', 'kuzu', 'bocek', 'cingirak'];

const sade = (s: string, dil: string) => s.toLocaleLowerCase(dil).replace(/[^a-zçğıöşü ]/g, ' ').replace(/\s+/g, ' ').trim();
const benzerlik = (a: string, b: string, dil: string) => { const x = sade(a, dil).split(' '), y = new Set(sade(b, dil).split(' ')); return x.filter(k => y.has(k)).length / Math.max(1, x.length); };
const duzey = (dosya: string): number => { const r = spawnSync(ffmpeg, ['-hide_banner', '-i', dosya, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }); const m = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(); return m ? +m[1] : -15; };

async function seslendir(metin: string, s: Ses, deneme: number): Promise<Buffer> {
  const r = await fetch(`${API}/text-to-speech/${hesapSesi(s.id)}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': anahtar!, 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ text: (deneme ? '[cheerfully] ' : '') + metin, model_id: 'eleven_v4', language_code: s.dil, voice_settings: s.ayar }),
  });
  if (!r.ok) throw new Error(`TTS ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}
async function duy(mp3: Buffer, dil: string): Promise<string> {
  const form = new FormData();
  form.append('model_id', 'scribe_v2'); form.append('language_code', dil);
  form.append('file', new Blob([new Uint8Array(mp3)], { type: 'audio/mpeg' }), 'kayit.mp3');
  const r = await fetch(`${API}/speech-to-text`, { method: 'POST', headers: { 'xi-api-key': anahtar! }, body: form });
  if (!r.ok) throw new Error(`STT ${r.status}`);
  return ((await r.json()) as { text?: string }).text ?? '';
}

/** uzatma sözleri (ikinci söyleyişi olmayan tek kayıtlar): Y6 Polly İngilizce sayar (Polly Doktor'da İngilizce konuşur) */
const EK: Record<string, Record<string, string>> = { kanat: { 'po-say-1': 'One!', 'po-say-2': 'Two!', 'po-say-3': 'Three!' } };
const rapor: string[] = [];
for (const v of VAKALAR) {
  for (const [ad, metin] of Object.entries(EK[v] ?? {})) {
    const hedef = path.join(KOK, `assets/doktor/${v}/ses/${ad}.mp3`);
    if (fs.existsSync(hedef)) continue;
    const s = SESLER[ad.split('-')[0]];
    let enIyi: { mp3: Buffer; duyulan: string; puan: number } | null = null;
    for (let d = 0; d < 3; d++) { const ham = await seslendir(metin, s, d); const duyulan = await duy(ham, s.dil); const puan = sade(duyulan, s.dil) === sade(metin, s.dil) ? 2 : 0; if (!enIyi || puan > enIyi.puan) enIyi = { mp3: ham, duyulan, puan }; if (puan === 2) break; }
    const gecici = hedef + '.ham.mp3'; fs.writeFileSync(gecici, enIyi!.mp3);
    execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', gecici, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-17:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '128k', hedef]);
    fs.rmSync(gecici); const satir = `${v}/${ad} · "${metin}" · duyulan "${enIyi!.duyulan.trim()}"${enIyi!.puan === 2 ? '' : ' · UYARI'}`; rapor.push(satir); console.log(satir);
  }
  const m = await import(`../src/vaka-${v === 'dis' ? 'dis' : v}/veri.ts`) as { SOZLER_2: Record<string, string> };
  const klasor = path.join(KOK, `assets/doktor/${v}/ses`);
  for (const [ad, metin] of Object.entries(m.SOZLER_2)) {
    const hedef = path.join(klasor, ad + '-2.mp3');
    if (fs.existsSync(hedef)) continue;
    const s = SESLER[ad.split('-')[0]];
    if (!s) throw new Error('ses yok: ' + ad);
    let enIyi: { mp3: Buffer; duyulan: string; puan: number } | null = null;
    for (let d = 0; d < 3; d++) {
      const ham = await seslendir(metin, s, d);
      const duyulan = await duy(ham, s.dil);
      const puan = sade(duyulan, s.dil) === sade(metin, s.dil) ? 2 : benzerlik(metin, duyulan, s.dil);
      if (!enIyi || puan > enIyi.puan) enIyi = { mp3: ham, duyulan, puan };
      if (puan === 2) break;
    }
    const gecici = hedef + '.ham.mp3';
    fs.writeFileSync(gecici, enIyi!.mp3);
    const hedefDuzey = duzey(path.join(klasor, ad + '.mp3'));
    const perde = s.perde ? `rubberband=pitch=${Math.pow(2, s.perde / 12).toFixed(4)}:formant=preserved,` : '';
    execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', gecici, '-af', `${perde}silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=${hedefDuzey.toFixed(1)}:TP=-1.5:LRA=11`, '-ar', '44100', '-b:a', '128k', hedef]);
    fs.rmSync(gecici);
    const satir = `${v}/${ad}-2 · "${metin}" · duyulan "${enIyi!.duyulan.trim()}" · hedef ${hedefDuzey} LUFS${enIyi!.puan === 2 ? '' : ' · UYARI: birebir değil'}`;
    rapor.push(satir); console.log(satir);
  }
}
fs.mkdirSync(path.join(KOK, 'output/doktor'), { recursive: true });
fs.appendFileSync(path.join(KOK, 'output/doktor/ikinci-ses-rapor.txt'), rapor.join('\n') + '\n');
