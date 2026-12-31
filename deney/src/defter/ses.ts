import { ingilizce } from '../../../src/dil';
import { konus, konusuyorMu, sus as konusmayiDurdur } from '../../../src/audio/konusma';
import macera from '../maceralar/sozler.json';
import ceren from '../ceren/sozler.json';
import masa from '../sozler.json';
import parkur from '../parkur/sozler.json';
import cati from '../parkur/cati-sozler.json';
import { defterSesMetinleri } from './sozler';
let metinler: Record<string, string> | undefined;
// Deney Defteri ve Parça Dolabı'nın sözleri: defterin kendi kayıtları (assets/deney/defter/ses/df-*) ve parkurun bilim
// cümleleri (assets/deney/parkur/ses/c-bilim-*). Konuşma kanalından çalar; yeni söz eskisini keser. Test kipinde ses kaydı.
import { konusmaCikisi, muzikKis, sesMotorunuAc } from '../../../src/audio/motor';
import { durum } from '../../../src/engine/ilerleme';

import { sozMevcut, sozCoz } from '../soz-kaydi';
export const sozVar = sozMevcut;

const TEST = new URLSearchParams(location.search).has('test');
export const sozKaydi: { ad: string; t: number }[] = [];
const tamponlar = new Map<string, Promise<AudioBuffer | null>>();
function tampon(ad: string): Promise<AudioBuffer | null> {
  if (!durum.i.ayarlar.konusma || ingilizce()) return Promise.resolve(null);
  let p = tamponlar.get(ad);
  if (!p) {
    const ctx = sesMotorunuAc();
    if (!ctx) return Promise.resolve(null);
    p = sozCoz(ad,ctx);
    tamponlar.set(ad, p);
  }
  return p;
}
export function sozleriHazirla(adlar: readonly string[]) { for (const a of adlar) void tampon(a); }

let calan: AudioBufferSourceNode | null = null;
let sira = 0;
/** Söz sürüyor mu (canlı düğmeler o sırada kendiliğinden kıpırdamaz) */
export const konusuyor = () => !!calan || konusuyorMu();
/** Söz çalar; biterse (ya da yoksa kısa bir bekleyişten sonra) çözülür. Yeni söz eskisini keser. */
export async function soyle(ad: string): Promise<void> {
  const benim = ++sira;
  try { calan?.stop(); } catch { /* bitmiş */ }
  if (calan) muzikKis(false);
  calan = null;
  if (TEST) sozKaydi.push({ ad, t: performance.now() });
  document.body.dataset.soz = ad;
  if (!durum.i.ayarlar.konusma) return;
  if (ingilizce()) {
    metinler ??= { ...parkur, ...cati, ...masa, ...ceren, ...macera, ...Object.fromEntries(defterSesMetinleri().map(({id, metin}) => [id, metin])) };
    return konus(metinler[ad]);
  }
  const b = await tampon(ad);
  const ctx = sesMotorunuAc(), cikis = konusmaCikisi();
  if (benim !== sira) return;
  if (!b || !ctx || !cikis) { await new Promise((r) => setTimeout(r, TEST ? 50 : 900)); return; }
  await new Promise<void>((bitti) => {
    const k = ctx.createBufferSource();
    k.buffer = b;
    k.connect(cikis);
    muzikKis(true);
    k.onended = () => { if (calan === k) { calan = null; muzikKis(false); } bitti(); };
    calan = k;
    k.start();
  });
}
export function sus() { if (ingilizce()) konusmayiDurdur(); sira++; try { calan?.stop(); } catch { /* bitmiş */ } calan = null; muzikKis(false); }
