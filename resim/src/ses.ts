/** Kino'nun sözleri ve efektler. Söz bitince çözülen Promise; yeni söz eskisini keser. */
import { durum } from '../../src/engine/ilerleme';
import { tumSesKapaliMi } from '../../src/audio/ses';
import { dikMi, yonDegisince } from '../../src/ui/yan-cevir';
import type metinler from '../ses-metinleri.json';
import type { KarisimId } from './boya-karistir';
import { adlar } from './sahne';

import { ingilizce } from '../../src/dil/tercih';
const sozler = ingilizce()
  ? adlar(import.meta.glob<string>('../ses/en/*.mp3', { eager: true, query: '?url', import: 'default' }))
  : adlar(import.meta.glob<string>('../ses/*.mp3', { eager: true, query: '?url', import: 'default' }));
if (ingilizce()) sozler['bir-daha'] = '../ses/en/kino/da3f9bdef923a7be7674.mp3';
export const kayitliSes = new Set(Object.keys(sozler));
const efektler = adlar(import.meta.glob<string>('../ses/efekt/*.mp3', { eager: true, query: '?url', import: 'default' }));
export type Soz = keyof typeof metinler;
export type Efekt = 'dok' | 'karistir' | 'firca' | 'sicra' | 'canlan' | 'kanat' | 'kagit' | 'cam' | 'dil' | 'hapsu';
/** Karışan rengin sözü; ara tonlarda "bambaşka bir renk çıktı" denir. */
const RENK: Partial<Record<KarisimId, Soz>> = { turuncu: 'turuncu', yesil: 'yesil', mor: 'mor', pembe: 'pembe', gok_mavisi: 'acik-mavi', limon: 'acik-sari', camur: 'kahve' };
export const renkSozu = (id: KarisimId): Soz => RENK[id] ?? 'yeni-ton';

const soz = new Audio();
let kes: (() => void) | undefined;
/** Çalan sözü (kaldığı yerden) başlatır; cihaz dikken bekletilir, yatınca çağrılır. */
let cal: (() => void) | undefined, bekci = 0;
yonDegisince((dik) => {
  if (!dik) return cal?.();
  clearTimeout(bekci); soz.pause(); havuz.forEach((a) => a.pause());
});
let sonSira: Soz[] = [], no = 0, cikildi = false;
export const konusuyor = () => !soz.paused && !soz.ended && soz.currentTime > 0;
/** Söz çalıyor ya da çalmak üzere (yüklenirken de doğru). */
export const sozVar = () => !!kes;
/** Şimdi söylenen cümleler. */
export const soylenen = (): readonly Soz[] => (kes ? sonSira : []);
/** Sonuna kadar (en az beşte dördü) duyulan cümleler: bir kez söylenecek söz yarıda kesildiyse hakkı yanmaz. */
export const duyuldu = new Set<Soz>();
/** Çalan cümle biter, sıradakiler söylenmez. */
export function kalaniBirak() { no++; }
export function sus() { no++; siradaki++; soz.pause(); kes?.(); kes = undefined; }

function tek(ad: Soz) {
  if (!kayitliSes.has(ad)) return Promise.resolve();
  return new Promise<void>((tamam) => {
    const kapali = cikildi || document.hidden || tumSesKapaliMi() || !durum.i.ayarlar.konusma;
    const bitir = () => { clearTimeout(son); if (cal === baslat) { cal = undefined; clearTimeout(bekci); } if (kapali || soz.ended || soz.currentTime > soz.duration * 0.8) duyuldu.add(ad); if (kes === bitir) { kes = undefined; soz.onended = soz.onerror = null; } tamam(); };
    let son = 0;
    const baslat = () => { clearTimeout(son); son = bekci = window.setTimeout(bitir, 9000); void soz.play().catch(() => { if (!dikMi()) bitir(); }); };
    kes = bitir;
    if (kapali) { window.setTimeout(bitir, 900); return; }
    soz.src = sozler[ad]; soz.volume = Math.min(1, durum.i.ayarlar.seviye);
    soz.onended = soz.onerror = bitir;
    cal = baslat; if (!dikMi()) baslat();
  });
}
/** Öğreten söz yarıda kesilmez: yeni söz onun bitmesini bekler; beklerken daha yenisi gelirse eskisi hiç söylenmez. */
const OGRETEN = new Set<Soz>(['giris', 'turuncu', 'yesil', 'mor', 'pembe', 'acik-mavi', 'acik-sari', 'yeni-ton', 'iki-renk', 'oran-fark', 'yeni-uc', 'baska-yol', 'iki-yol', 'kagit-bos', 'yika', 'canak-sec']);
let calan: Soz | undefined, siradaki = 0;
export const ogretiyor = () => !!kes && !!calan && OGRETEN.has(calan);
/** Sözleri sırayla söyler. Araya başka söz girerse kalanı söylenmez; hepsi söylendiyse true. */
export async function soyle(...sira: Soz[]) {
  if (kes && sira.length === 1 && sonSira.length === 1 && sonSira[0] === sira[0]) return false; // aynı cümle zaten söyleniyor
  const yer = ++siradaki; if (ogretiyor()) { no++; const s = calan; await new Promise<void>((f) => { const t = window.setInterval(() => { if (yer === siradaki && ogretiyor() && calan === s) return; clearInterval(t); f(); }, 50); }); if (yer !== siradaki || cikildi) return false; }
  sus(); const ben = no; sonSira = sira;
  for (const s of sira) { calan = s; await tek(s); if (ben !== no) return false; }
  return true;
}

const havuz = new Map<Efekt, HTMLAudioElement>();
export function efekt(ad: Efekt, dongu = false) {
  if (cikildi || document.hidden || dikMi() || tumSesKapaliMi() || !durum.i.ayarlar.efekt) return;
  let a = havuz.get(ad); if (!a) havuz.set(ad, a = new Audio(efektler[ad]));
  a.loop = dongu; a.volume = Math.min(1, durum.i.ayarlar.seviye * 0.6);
  if (dongu && !a.paused) return;
  if (!dongu) a.currentTime = 0;
  void a.play().catch(() => { /* ilk dokunuş bekleniyor */ });
}
export function efektDur(ad: Efekt) { havuz.get(ad)?.pause(); }
export function hepsiDur() { sus(); havuz.forEach((a) => a.pause()); }
/** Oyundan çıkılıyor: perde inerken sıradaki söz başlamaz. */
export function kapat() { cikildi = true; hepsiDur(); }
window.addEventListener('pageshow', () => { cikildi = false; });
export function hazirla() { for (const [ad, u] of Object.entries(efektler)) { const a = new Audio(u); a.preload = 'auto'; havuz.set(ad as Efekt, a); } }
