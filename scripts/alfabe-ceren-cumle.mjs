// Türkçe (alfabe) için Ceren'in tek cümlelik kayıtları: ElevenLabs'te Ceren'in klon sesiyle üretir, Scribe ile geri dinleyip
// metinle karşılaştırır, baştaki ve sondaki sessizliği kırpar; assets/alfabe/ses/<id>.mp3 ve alfabe/ses-metinleri.json'a yazar.
// Ağız zamanları için ardından: node scripts/alfabe-agiz-zamanlari.mjs
// Kullanım (PowerShell): . ./scripts/elevenlabs-ortam.ps1; node scripts/alfabe-ceren-cumle.mjs <kayitlar.json>
//   kayitlar.json: { "<id>": "<metin>", ... }. Anahtar yalnız ortamdan okunur, hiçbir yere yazılmaz.
// İsteğe bağlı 3. ve 4. argüman: kayıt klasörü ve metin dosyası (varsayılan assets/alfabe/ses, alfabe/ses-metinleri.json).
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';

const ANAHTAR = process.env.ELEVENLABS_API_KEY;
if (!ANAHTAR) throw new Error('ELEVENLABS_API_KEY gerekli (. ./scripts/elevenlabs-ortam.ps1).');
const API = 'https://api.elevenlabs.io/v1';
const istek = JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^﻿/, ''));

// Ceren'in sesi: Hece Evleri kayıtlarıyla aynı çözüm (kitap-ses.json → öğretmen; hesap eşlemesi varsa klon).
const sesler = JSON.parse(readFileSync('content/film2/sesler.json', 'utf8').replace(/^﻿/, '')).sesler;
const kitap = JSON.parse(readFileSync('content/kitap-ses.json', 'utf8').replace(/^﻿/, ''));
// 5. argüman: konuşan (kitap-ses.json → kimler; varsayılan öğretmen = Ceren). Ör. kino.
const KIM = process.argv[5] ?? 'ogretmen';
if (!kitap.kimler[KIM] && !sesler[KIM]) throw new Error('konuşan yok: ' + KIM);
let SES = sesler[kitap.kimler[KIM]?.ses ?? KIM];
try { SES = JSON.parse(readFileSync('content/elevenlabs-hesap.json', 'utf8')).esleme[SES] ?? SES; } catch { /* eşleme yok */ }

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
async function inatla(f) { for (let d = 1; ; d++) { try { return await f(); } catch (e) { if (d >= 4) throw e; await bekle(1500 * d * d); } } }
const seslendir = (metin) => inatla(async () => {
  const r = await fetch(`${API}/text-to-speech/${SES}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': ANAHTAR, 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ text: metin, model_id: 'eleven_v4', language_code: process.env.SES_DILI ?? 'tr', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.4, use_speaker_boost: true } }),
  });
  if (!r.ok) throw new Error('TTS ' + r.status);
  return Buffer.from(await r.arrayBuffer());
});
const yaziyaDok = (b) => inatla(async () => {
  const fd = new FormData();
  fd.append('model_id', 'scribe_v1'); fd.append('language_code', process.env.SES_DILI ?? 'tr'); fd.append('tag_audio_events', 'false');
  fd.append('file', new Blob([b], { type: 'audio/mpeg' }), 'k.mp3');
  const r = await fetch(`${API}/speech-to-text`, { method: 'POST', headers: { 'xi-api-key': ANAHTAR }, body: fd });
  if (!r.ok) throw new Error('Scribe ' + r.status);
  return (await r.json()).text ?? '';
});
// Harf adları: Scribe ünsüzün adını ("ne", "be") tek harf olarak yazar ("N", "B"); ikisi de aynı söz sayılır.
const HARF_ADI = { be: 'b', ce: 'c', çe: 'ç', de: 'd', fe: 'f', ge: 'g', he: 'h', je: 'j', ke: 'k', le: 'l', me: 'm', ne: 'n', pe: 'p', re: 'r', se: 's', şe: 'ş', te: 't', ve: 'v', ye: 'y', ze: 'z' };
const sozler = (s) => s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşüâî ]/g, ' ').replace(/â/g, 'a').replace(/î/g, 'i').split(/\s+/).filter((w) => w && !/^(hi){2,}$|^hee$|^cup$/.test(w)).map((w) => HARF_ADI[w] ?? w); // gülüş ve cup sesi yazıya dökülmez
/** Duyulan metin yazılanla aynı mı: sözcüklerin en az %90'ı sırayla eşleşmeli. */
function uyar(yazilan, duyulan) {
  const a = sozler(yazilan), b = sozler(duyulan); let j = 0, tutan = 0;
  for (const s of a) { const k = b.indexOf(s, j); if (k >= 0) { tutan++; j = k + 1; } }
  return tutan / a.length >= 0.9;
}
function kirp(girdi, cikti) {
  const c = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-i', girdi,
    '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,afade=t=in:d=0.06,areverse,adelay=60',
    '-ar', '44100', '-ac', '1', '-b:a', '128k', cikti], { encoding: 'utf8' });
  if (c.status !== 0) throw new Error('ffmpeg: ' + c.stderr);
}

const KLASOR = process.argv[3] ?? 'assets/alfabe/ses';
const metinYolu = process.argv[4] ?? 'alfabe/ses-metinleri.json';
import { existsSync, mkdirSync } from 'node:fs';
mkdirSync(KLASOR, { recursive: true });
if (!existsSync(metinYolu)) writeFileSync(metinYolu, '{}' + String.fromCharCode(10));
const metinHam = readFileSync(metinYolu, 'utf8'), satirSonu = metinHam.includes('\r\n') ? '\r\n' : '\n';
const metinler = JSON.parse(metinHam.replace(/^﻿/, ''));
const gecici = mkdtempSync(path.join(os.tmpdir(), 'ceren-'));
let eksik = 0;
try {
  for (const [id, metin] of Object.entries(istek)) {
    let tamam = false;
    for (let deneme = 1; deneme <= 3 && !tamam; deneme++) {
      const ses = await seslendir(metin), duyulan = await yaziyaDok(ses);
      if (!uyar(metin, duyulan)) { console.log(`yeniden ${id} (${deneme}): "${duyulan}"`); continue; }
      const ham = path.join(gecici, id + '.mp3');
      writeFileSync(ham, ses);
      kirp(ham, path.join(KLASOR, id + '.mp3'));
      metinler[id] = metin;
      tamam = true;
      console.log(`tamam  ${id}: "${duyulan}"`);
    }
    if (!tamam) { eksik++; console.log(`OLMADI ${id}`); }
  }
} finally { rmSync(gecici, { recursive: true, force: true }); }
writeFileSync(metinYolu, (JSON.stringify(metinler, null, 2) + '\n').replace(/\n/g, satirSonu));
console.log(eksik ? `${eksik} kayıt olmadı` : 'hepsi tamam');
