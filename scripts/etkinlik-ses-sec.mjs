// Yanlış duyulan cümleler için birkaç deneme kaydeder, yazıya döküp metne en yakın olanı seçer.
// . ./scripts/elevenlabs-ortam.ps1; node scripts/etkinlik-ses-sec.mjs secim.json cikti-klasoru (boş, yeni)   →  { "ad": ["söyletilecek yazı (boşsa replikteki)", "duyulması gereken (boşsa replikteki)", enUzunSaniye?] }
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import ffmpeg from 'ffmpeg-static';
const oku = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')), is = oku(process.argv[2]), CIKTI = process.argv[3];
const kaynak = fs.readFileSync('scripts/etkinlik-ses.mjs', 'utf8'), KIM = Function(`const process={env:{}};${/const KIM=\{[\s\S]*?\};/.exec(kaynak)[0]};return KIM`)();
const sesler = oku('content/film2/sesler.json').sesler, kimler = oku('content/kitap-ses.json').kimler, esleme = oku('content/elevenlabs-hesap.json').esleme, kimlik = (k) => { const id = sesler[k === 'ogretmen' ? kimler.ogretmen.ses : k]; return esleme[id] ?? id; };
const satir = Object.fromEntries(fs.readFileSync('etkinlik/replikler.md', 'utf8').split(/\r?\n/).map((s) => /^\|\s*([\w-]+)\s*\|\s*(\w+)\s*\|[^|]*\|\s*([^|]+?)\s*\|/.exec(s)).filter(Boolean).map((e) => [e[1], [e[2], e[3]]]));
const sade = (s) => s.replace(/\[[^\]]+\]/g, '').toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '').replace(/(.)\1+/g, '$1'), bas = { 'xi-api-key': process.env.ELEVENLABS_API_KEY };
const uzak = (a, b) => { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let c = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const e = d[j]; d[j] = Math.min(e + 1, d[j - 1] + 1, c + (a[i - 1] !== b[j - 1])); c = e; } } return d[b.length] / Math.max(1, b.length); };
const git = async (yol, o) => { for (let i = 1; ; i++) { const r = await fetch('https://api.elevenlabs.io/v1/' + yol, o()); if (r.ok) return r; if (i > 4 || (r.status !== 429 && r.status < 500)) throw new Error(yol + ' ' + r.status); await new Promise((q) => setTimeout(q, 1500 * i)); } };
const uzunluk = (f) => { const d = /Duration: \d+:(\d+):([\d.]+)/.exec(spawnSync(ffmpeg, ['-i', f]).stderr + ''); return +d[1] * 60 + +d[2]; };
const G = process.env.TEMP + '/etkinlik-deneme'; fs.mkdirSync(G, { recursive: true });
const adlar = Object.keys(is); let n = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (n < adlar.length) {
  const ad = adlar[n++], [kim, metin] = satir[ad], [soyle, duy, enUzun] = is[ad]; let iyi = null;
  for (let d = 0; d < 5; d++) {
    const b = Buffer.from(await (await git(`text-to-speech/${kimlik(KIM[kim])}?output_format=mp3_44100_128`, () => ({ method: 'POST', headers: { ...bas, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: soyle || metin, model_id: 'eleven_v4', language_code: 'tr', voice_settings: { stability: [.5, .7, .4, .85, .6][d], similarity_boost: .8, style: .3, use_speaker_boost: true } }) }))).arrayBuffer()), f = `${G}/${ad}-${d}.mp3`; fs.writeFileSync(f, b);
    const fd = new FormData(); fd.append('model_id', 'scribe_v2'); fd.append('language_code', 'tr'); fd.append('tag_audio_events', 'false'); fd.append('file', new Blob([b], { type: 'audio/mpeg' }), 'k.mp3');
    const t = ((await (await git('speech-to-text', () => ({ method: 'POST', headers: bas, body: fd }))).json()).text ?? '').trim(), sn = uzunluk(f), p = uzak(sade(t), sade(duy || metin)) + (enUzun && sn > enUzun ? (sn - enUzun) * .5 : 0);
    if (!iyi || p < iyi.p) iyi = { p, t, b, d, sn }; if (p === 0) break;
  }
  fs.writeFileSync(`${CIKTI}/${ad}.mp3`, iyi.b); console.log(iyi.p === 0 ? 'tam ' : 'YAKIN', ad, '|', duy || metin, '|', iyi.t, '|', iyi.p.toFixed(2), 'deneme', iyi.d + 1, iyi.sn.toFixed(2)); } }));
