/**
 * Y11 "Zıpzıp'ın Hıçkırığı" · sözlerin kaydı (doktor/src/vaka-hickirik/veri.ts → SOZLER ve SOZLER_2; her sözün iki söyleyişi).
 * Zıpzıp (zh-) ve Kino (kh-) kendi klon sesleriyle (content/elevenlabs-hesap.json, scripts/ses-hesabi.ts). Her söz ayrı istek;
 * en çok üç alış; Scribe'ın duyduğu yazı metinle eşleşen ilk alış seçilir, eşleşmezse en yakını ve uyarı. Düzey öbür Doktor
 * kayıtlarıyla aynı (~ −17,3 LUFS). Var olan dosyaya dokunmaz. Müzik ve efekt üretmez.
 *
 *   . ./scripts/elevenlabs-ortam.ps1   (anahtar ortama; iş bitince $env:ELEVENLABS_API_KEY = $null)
 *   npx vite-node doktor/araclar/hickirik-ses.mts
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hesapSesi } from '../../scripts/ses-hesabi';
import { SES_ADLARI, SOZLER, SOZLER_2, type SozAdi } from '../src/vaka-hickirik/veri';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CIKTI = path.join(KOK, 'assets/doktor/hickirik/ses');
const API = 'https://api.elevenlabs.io/v1';
const filmSesleri = JSON.parse(fs.readFileSync(path.join(KOK, 'content/film2/sesler.json'), 'utf8').replace(/^﻿/, '')).sesler as Record<string, string>;
const SES = { zipzip: 'zCieqqNJvrBIGmXON5an', kino: filmSesleri.kino };
const AYAR = {
  zipzip: { stability: 0.45, similarity_boost: 0.85, style: 0.35, use_speaker_boost: true },
  kino: { stability: 0.47, similarity_boost: 0.85, style: 0.3, use_speaker_boost: true },
};
const ffmpeg: string = createRequire(import.meta.url)('ffmpeg-static');
const anahtar = process.env.ELEVENLABS_API_KEY;
if (!anahtar) throw new Error('ELEVENLABS_API_KEY yok (önce scripts/elevenlabs-ortam.ps1)');
fs.mkdirSync(CIKTI, { recursive: true });

const sade = (s: string) => s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü ]/g, ' ').replace(/\s+/g, ' ').trim();
const benzerlik = (a: string, b: string) => { const x = sade(a).split(' '), y = new Set(sade(b).split(' ')); return x.filter(k => y.has(k)).length / Math.max(1, x.length); };

async function seslendir(metin: string, kim: 'zipzip' | 'kino', deneme: number): Promise<Buffer> {
  const r = await fetch(`${API}/text-to-speech/${hesapSesi(SES[kim])}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': anahtar!, 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ text: (deneme ? '[cheerfully] ' : '') + metin, model_id: 'eleven_v4', language_code: 'tr', voice_settings: AYAR[kim] }),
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

const rapor: string[] = [];
for (const ad of SES_ADLARI) {
  const hedef = path.join(CIKTI, ad + '.mp3');
  if (fs.existsSync(hedef)) { console.log(`${ad}: var, geçildi`); continue; }
  const asil = (ad.endsWith('-2') ? ad.slice(0, -2) : ad) as SozAdi;
  const metin = ad.endsWith('-2') ? SOZLER_2[asil] : SOZLER[asil];
  const kim = ad.startsWith('kh-') ? 'kino' : 'zipzip';
  let enIyi: { mp3: Buffer; duyulan: string; puan: number } | null = null;
  for (let d = 0; d < 3; d++) {
    const ham = await seslendir(metin, kim, d);
    const duyulan = await duy(ham);
    // "Hık" içeren sözde hapşırık seslendirilmişse (Scribe: [hapşırma], sneeze) o alış kullanılmaz
    const yanlisSes = /hık/i.test(metin) && /hapşır|sneez/i.test(duyulan);
    const puan = yanlisSes ? -1 : sade(duyulan) === sade(metin) ? 2 : benzerlik(metin, duyulan);
    if (!enIyi || puan > enIyi.puan) enIyi = { mp3: ham, duyulan, puan };
    if (puan === 2) break;
  }
  const gecici = hedef + '.ham.mp3';
  fs.writeFileSync(gecici, enIyi!.mp3);
  execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', gecici, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-17.3:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '128k', hedef]);
  fs.rmSync(gecici);
  const satir = `${ad} (${kim}) · "${metin}" · duyulan "${enIyi!.duyulan.trim()}"${enIyi!.puan === 2 ? '' : ' · UYARI: birebir değil'}`;
  rapor.push(satir); console.log(satir);
}
fs.writeFileSync(path.join(KOK, 'output/doktor/hickirik-ses-rapor.txt'), rapor.join('\n') + '\n');
