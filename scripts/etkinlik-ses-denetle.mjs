// Dijital Etkinlik Kitabı kayıtlarını denetler: süre, ses yüksekliği, baştaki/sondaki/içteki boşluk ve Scribe ile yazıya döküp metinle karşılaştırma.
// . ./scripts/elevenlabs-ortam.ps1; node scripts/etkinlik-ses-denetle.mjs rapor.json [--yazi] [ad,ad | on-ek-,on-ek-]
import fs from 'node:fs'; import { spawn } from 'node:child_process'; import ffmpeg from 'ffmpeg-static';
const [cikti, ...kalan] = process.argv.slice(2), yazi = kalan.includes('--yazi'), sec = kalan.filter(a => a !== '--yazi').join(',').split(',').filter(Boolean);
const satir = fs.readFileSync('etkinlik/replikler.md', 'utf8').split(/\r?\n/).map(s => /^\|\s*([\w-]+)\s*\|\s*(\w+)\s*\|[^|]*\|\s*([^|]+?)\s*\|/.exec(s)).filter(e => e && !/^(Dosya|ad|-+)$/.test(e[1])).map(e => ({ ad: e[1], kim: e[2], metin: e[3] }))
  .filter(k => !sec.length || sec.some(q => q.endsWith('-') ? k.ad.startsWith(q) : k.ad === q));
const sade = s => s.replace(/\[[^\]]+\]/g, '').toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '');
const kos = f => new Promise((ok, ko) => { const c = spawn(ffmpeg, ['-hide_banner', '-nostats', '-i', f, '-af', 'silencedetect=noise=-45dB:d=0.12,ebur128=peak=true', '-f', 'null', '-']); let t = ''; c.stderr.on('data', d => t += d); c.on('error', ko); c.on('close', () => ok(t)); });
async function dok(f) { for (let i = 1; i < 6; i++) { const fd = new FormData(); fd.append('model_id', 'scribe_v2'); fd.append('language_code', 'tr'); fd.append('tag_audio_events', 'false'); fd.append('file', new Blob([fs.readFileSync(f)], { type: 'audio/mpeg' }), 'k.mp3');
  const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY }, body: fd }); if (r.ok) return (await r.json()).text ?? ''; if (r.status === 429 || r.status >= 500) { await new Promise(q => setTimeout(q, 1200 * i)); continue; } throw new Error('Scribe ' + r.status + ' ' + (await r.text()).slice(0, 150)); } throw new Error('Scribe yanıt vermedi'); }
async function bak(k) { const y = `etkinlik/ses/son/${k.ad}.mp3`, f = fs.existsSync(y) ? y : `etkinlik/ses/tr/${k.ad}.mp3`; if (!fs.existsSync(f)) return { ...k, yok: true }; const t = await kos(f), d = /Duration: \d+:(\d+):([\d.]+)/.exec(t), sn = +d[1] * 60 + +d[2];
  const b = [...t.matchAll(/silence_start: (-?[\d.]+)/g)].map(m => Math.max(0, +m[1])), s = [...t.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]), ar = b.map((x, i) => [x, s[i] ?? sn]);
  const oz = t.slice(t.lastIndexOf('Summary:')), I = +/I:\s+(-?[\d.]+)/.exec(oz)[1], tepe = +(/Peak:\s+(-?[\d.]+)/.exec(oz)?.[1] ?? 0);
  const bas = ar[0]?.[0] < .03 ? ar[0][1] : 0, son = ar.length && ar.at(-1)[1] > sn - .06 ? sn - ar.at(-1)[0] : 0, ic = Math.max(0, ...ar.filter(([x, y]) => x >= .03 && y <= sn - .06).map(([x, y]) => y - x));
  return { ...k, sn, I, tepe, bas: +bas.toFixed(2), son: +son.toFixed(2), ic: +ic.toFixed(2), hiz: +(k.metin.length / (sn - bas - son)).toFixed(1), ...(yazi ? { duyulan: (await dok(f)).trim() } : {}) }; }
const rapor = []; let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < satir.length) { const n = i++; rapor[n] = await bak(satir[n]); } }));
fs.writeFileSync(cikti, JSON.stringify(rapor, null, 1)); const v = rapor.filter(r => !r.yok), or = l => { const q = [...l].sort((a, b) => a - b); return [q[0], q[q.length >> 1], q.at(-1)].join(' / '); };
console.log(v.length, 'kayıt,', rapor.length - v.length, 'eksik'); for (const a of ['sn', 'I', 'tepe', 'bas', 'son', 'ic', 'hiz']) console.log(a.padEnd(5), or(v.map(r => r[a])));
if (yazi) { const h = v.filter(r => sade(r.duyulan) !== sade(r.metin)); console.log('farklı duyulan', h.length); for (const r of h) console.log(r.ad, '|', r.metin, '|', r.duyulan); }
