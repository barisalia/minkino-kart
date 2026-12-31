/**
 * İkinci dalga vakaların sözleri: Y12 "Lokum'un Üşümesi" (usume), Y13 "Polly'nin Sakızı" (sakiz) ve Y14 "Pamuk'un Kontrol Günü" (kontrol). veri.ts → SOZLER ve SOZLER_2
 * (her sözün iki söyleyişi). Önek konuşanı seçer: lu- Lokum, pp- Polly (İngilizce), pk- Pamuk, ku-/kp-/kt- Kino. Her söz ayrı istek; en çok
 * üç alış; Scribe'ın duyduğu yazı metinle eşleşen ilk alış seçilir, eşleşmezse en yakını ve uyarı. Düzey öbür Doktor kayıtlarıyla
 * aynı (~ −17,3 LUFS). Var olan dosyaya dokunmaz. Müzik ve efekt üretmez.
 *
 *   . ./scripts/elevenlabs-ortam.ps1   (anahtar ortama; iş bitince $env:ELEVENLABS_API_KEY = $null)
 *   npx vite-node doktor/araclar/yeni-vaka-ses.mts -- usume sakiz
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hesapSesi } from '../../scripts/ses-hesabi';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const API = 'https://api.elevenlabs.io/v1';
const ffmpeg: string = createRequire(import.meta.url)('ffmpeg-static');
const anahtar = process.env.ELEVENLABS_API_KEY;
if (!anahtar) throw new Error('ELEVENLABS_API_KEY yok (önce scripts/elevenlabs-ortam.ps1)');

const KINO = (JSON.parse(fs.readFileSync(path.join(KOK, 'content/film2/sesler.json'), 'utf8').replace(/^﻿/, '')).sesler as Record<string, string>).kino;
type Ses = { ad: string; id: string; dil: 'tr' | 'en'; ayar: Record<string, number | boolean>; perde?: number };
const klon = { stability: 0.45, similarity_boost: 0.85, style: 0.35, use_speaker_boost: true };
const ONEK: Record<string, Ses> = {
  lu: { ad: 'Lokum', id: 'k4FgffsVVBqLkYX9lS2v', dil: 'tr', ayar: klon },
  pp: { ad: 'Polly', id: 'b8gbDO0ybjX1VA89pBdX', dil: 'en', ayar: { stability: 0.5, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true } },
  ku: { ad: 'Kino', id: KINO, dil: 'tr', ayar: { stability: 0.47, similarity_boost: 0.85, style: 0.3, use_speaker_boost: true } },
};
ONEK.kp = ONEK.ku; ONEK.kt = ONEK.ku;
// Y14: Pamuk (Y5'teki sesi)
ONEK.pk = { ad: 'Pamuk', id: 'rkQPjgvei3JUQzhxFN6F', dil: 'tr', ayar: { stability: 0.5, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true } };
// Y15: Bulut (klon; öbür Doktor sözleri gibi perde -1,5 yarım ses, Lokum'dan ayrılsın) · Y16: Mila (klon)
ONEK.bl = { ad: 'Bulut', id: 'ZyHU3tm4hc4VPnxh6jni', dil: 'tr', ayar: { stability: 0.45, similarity_boost: 0.85, style: 0.35, use_speaker_boost: true }, perde: -1.5 };
ONEK.ml = { ad: 'Mila', id: 'srpMpX0gd4MeawzKMJwC', dil: 'tr', ayar: { stability: 0.45, similarity_boost: 0.85, style: 0.35, use_speaker_boost: true } };
ONEK.kb = ONEK.ku; ONEK.km = ONEK.ku;
// kontrol ziyareti sözleri (Dikenli Pati, Y2, Y5): Zıpzıp, Mino, Pamuk kendi klonlarıyla; Kino (k-, kn-)
ONEK.z = { ad: 'Zıpzıp', id: 'zCieqqNJvrBIGmXON5an', dil: 'tr', ayar: { stability: 0.45, similarity_boost: 0.85, style: 0.35, use_speaker_boost: true } };
ONEK.mn = { ad: 'Mino', id: '12iZbH1fuWoWnJWOJZ1W', dil: 'tr', ayar: { stability: 0.45, similarity_boost: 0.85, style: 0.35, use_speaker_boost: true } };
ONEK.pa = { ad: 'Pamuk', id: 'rkQPjgvei3JUQzhxFN6F', dil: 'tr', ayar: { stability: 0.5, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true } };
ONEK.k = ONEK.ku; ONEK.kn = ONEK.ku;
// 5+ düşünme katmanı (vaka-kit/dusunme.ts): Kino'nun soru ve ipucu sözleri (kd-), her vakanın DUSUNME_SOZLER'inde
ONEK.kd = ONEK.ku;
// Y7 Lokum (lo-) ve Y9 Bulut (bu-): ilk alislar da bu betikle yenilenebilsin
ONEK.lo = ONEK.lu; ONEK.bu = ONEK.bl;
const VAKALAR = process.argv.slice(2).filter(a => a !== '--');
if (!VAKALAR.length) throw new Error('vaka: usume | sakiz');

const sade = (s: string, dil: string) => s.toLocaleLowerCase(dil).replace(/[^a-zçğıöşü ]/g, ' ').replace(/\s+/g, ' ').trim();
const benzerlik = (a: string, b: string, dil: string) => { const x = sade(a, dil).split(' '), y = new Set(sade(b, dil).split(' ')); return x.filter(k => y.has(k)).length / Math.max(1, x.length); };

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

for (const vaka of VAKALAR) {
  // Dikenli Pati'nin modülü doktor/src/vaka/ (klasörü assets/doktor/vaka/); öbürleri doktor/src/vaka-<ad>/
  const ham = await import(vaka === 'vaka' ? '../src/vaka/veri.ts' : `../src/vaka-${vaka}/veri.ts`) as { SOZLER: Record<string, string>; SOZLER_2?: Record<string, string>; SES_ADLARI?: readonly string[]; KONTROL_SOZLER?: Record<string, string>; KONTROL_SOZLER_2?: Record<string, string> };
  // kontrol ziyareti sözleri (KONTROL_SOZLER) asıl listeden ayrı tutulur; kayıt için birleştirilir
  const m0 = ham.KONTROL_SOZLER ? { SOZLER: { ...ham.SOZLER, ...ham.KONTROL_SOZLER }, SOZLER_2: { ...(ham.SOZLER_2 ?? {}), ...(ham.KONTROL_SOZLER_2 ?? {}) }, SES_ADLARI: undefined } : ham;
  // 5+ düşünme sözleri (DUSUNME_SOZLER) de ayrı tablodan; kayıt için birleştirilir (yalnız SOZLER'de olmayan adlar)
  const dus = (ham as { DUSUNME_SOZLER?: Record<string, string> }).DUSUNME_SOZLER;
  const m = dus ? { SOZLER: { ...m0.SOZLER, ...dus }, SOZLER_2: m0.SOZLER_2, SES_ADLARI: undefined } : m0;
  // SES_ADLARI vermeyen eski modüller: SOZLER ve (varsa) SOZLER_2'den türetilir; var olan dosyalara dokunulmaz
  const sesAdlari = m.SES_ADLARI ?? Object.keys(m.SOZLER).flatMap(a => (m.SOZLER_2 && a in m.SOZLER_2 ? [a, a + '-2'] : [a]));
  const cikti = path.join(KOK, `assets/doktor/${vaka}/ses`);
  fs.mkdirSync(cikti, { recursive: true });
  const rapor: string[] = [];
  // SOZ_SUZGEC=-kt- gibi: yalnız adında bu geçen sözler (eski modüllerde dosyası başka klasörde olan sözler yeniden kaydedilmesin)
  const suzgec = process.env.SOZ_SUZGEC;
  for (const ad of sesAdlari.filter(a => !suzgec || a.includes(suzgec))) {
    const hedef = path.join(cikti, ad + '.mp3');
    if (fs.existsSync(hedef)) { console.log(`${ad}: var, geçildi`); continue; }
    const asil = ad.endsWith('-2') ? ad.slice(0, -2) : ad;
    const metin = ad.endsWith('-2') ? m.SOZLER_2?.[asil] : m.SOZLER[asil];
    const s = ONEK[ad.split('-')[0]];
    if (!s || !metin) throw new Error(`${ad}: konuşan ya da metin yok`);
    let enIyi: { mp3: Buffer; duyulan: string; puan: number } | null = null;
    for (let d = 0; d < 3; d++) {
      const ham = await seslendir(metin, s, d);
      const duyulan = await duy(ham, s.dil);
      // titreyerek konuşma ya da "brr" ağlama/hapşırık gibi seslendirilmişse o alış kullanılmaz
      const yanlisSes = /\[[^\]]*(hapş|ağla|sneez|cry|sob)[^\]]*\]/i.test(duyulan);   // yalnız ses etiketi ([hapşırır], [ağlar]); "sapasağlam" sözcüğü sayılmaz
      const puan = yanlisSes ? -1 : sade(duyulan, s.dil) === sade(metin, s.dil) ? 2 : benzerlik(metin, duyulan, s.dil);
      if (!enIyi || puan > enIyi.puan) enIyi = { mp3: ham, duyulan, puan };
      if (puan === 2) break;
    }
    const gecici = hedef + '.ham.mp3';
    fs.writeFileSync(gecici, enIyi!.mp3);
    const perde = s.perde ? `rubberband=pitch=${Math.pow(2, s.perde / 12).toFixed(4)}:formant=preserved,` : '';
    execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', gecici, '-af', `${perde}silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-17.3:TP=-1.5:LRA=11`, '-ar', '44100', '-b:a', '128k', hedef]);
    fs.rmSync(gecici);
    const satir = `${ad} (${s.ad}) · "${metin}" · duyulan "${enIyi!.duyulan.trim()}"${enIyi!.puan === 2 ? '' : ` · UYARI: birebir değil (${enIyi!.puan.toFixed(2)})`}`;
    rapor.push(satir); console.log(satir);
  }
  fs.writeFileSync(path.join(KOK, `output/doktor/${vaka}-ses-rapor.txt`), rapor.join('\n') + '\n');
}
