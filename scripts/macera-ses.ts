/**
 * Sesli Maceralar'ın eksik karakter kayıtları (Mino, Ceren = nehir, Anne, Mila, Kino). seslendir.ts'ten farkı: yalnız bu
 * kişileri üretir, eski kayıtları silmez, anlatıcıya dokunmaz.
 *   . ./scripts/elevenlabs-ortam.ps1; npx vite-node scripts/macera-ses.ts           (--liste: üretmeden sayar)
 *   --yeniden "cümle|cümle": yazılan cümleleri baştan üretir
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { karakterCumleleri, normal } from '../src/audio/cumleler';
import { karakterUretimleri, manifestKimligi, uretimIsleri, type Seri2Sesleri, type SesManifest } from '../src/audio/karakter-ses';
import { hesapSesi } from './ses-hesabi';

const KISILER = ['mino', 'nehir', 'anne', 'lokumun-arkadasi', 'kino'];
const oku = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8'));
const ayar = oku('content/seslendirme.json');
const seri2: Seri2Sesleri = oku(ayar.seri2.kaynak);
const klasor = 'public/ses';
const manifestYolu = path.join(klasor, 'manifest.json');
const m: SesManifest = oku(manifestYolu);
const kisiler = Object.fromEntries(Object.entries(karakterUretimleri(ayar, seri2)).filter(([k]) => KISILER.includes(k)));
const ek = process.argv.indexOf('--yeniden');
const yeniden = new Set(ek < 0 ? [] : process.argv[ek + 1].split('|').map(normal));
for (const [k, u] of Object.entries(kisiler)) {
  m.karakterler ??= {};
  const kayit = (m.karakterler[k] ??= { ses_id: manifestKimligi(u), dosyalar: {}, imzalar: {} });
  kayit.imzalar ??= {};
  for (const c of yeniden) delete kayit.dosyalar[c];
}
const isler = uretimIsleri({
  ayar, sesId: ayar.ses_id, manifest: m, cumleler: [], karakterCumleleri: karakterCumleleri(), karakterler: kisiler,
  dosyaAdi: (c, imza) => createHash('sha1').update(`${imza}|${c}`).digest('hex').slice(0, 14) + '.mp3',
  dosyaVar: (f) => fs.existsSync(path.join(klasor, f)),
});
console.log(KISILER.map((k) => `${k} ${isler.filter((x) => x.karakter === k).length}`).join(', '), '·', isler.reduce((t, x) => t + x.metin.length, 0), 'harf');
if (process.argv.includes('--liste')) process.exit(0);
const anahtar = process.env.ELEVENLABS_API_KEY;
if (!anahtar) throw new Error('ELEVENLABS_API_KEY gerekli.');
let n = 0;
try {
  for (const is of isler) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${hesapSesi(is.sesId)}?output_format=${ayar.bicim}`, {
      method: 'POST',
      headers: { 'xi-api-key': anahtar, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: is.metin, model_id: is.model, language_code: is.dil, voice_settings: is.ayarlar }),
    });
    if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).replaceAll(hesapSesi(is.sesId), '<ses>').slice(0, 250)}`);
    const veri = Buffer.from(await r.arrayBuffer());
    if (veri.length < 2500) throw new Error(`Kayıt çok kısa: ${is.metin}`);
    const hedef = path.join(klasor, is.dosya);
    fs.mkdirSync(path.dirname(hedef), { recursive: true });
    fs.writeFileSync(hedef, veri);
    const kayit = m.karakterler![is.karakter!];
    kayit.dosyalar[is.metin] = is.dosya;
    kayit.imzalar![is.metin] = is.imza;
    n++;
  }
} finally {
  fs.writeFileSync(manifestYolu, JSON.stringify(m));
  console.log(`${n}/${isler.length} kayıt üretildi.`);
}
