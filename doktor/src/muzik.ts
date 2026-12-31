// Minik Doktor · müzik (Barış'ın Gemini kayıtları; biz müzik üretmeyiz). İstek listesi: ekip/uygulama/1-2/MUZIK-ISTEK-DOKTOR-DENEY.md.
// Dosyalar assets/doktor/muzik/<ad>.mp3; dosya yoksa hiçbir şey çalmaz (derleme bozulmaz, oyun bugünkü gibi sürer).
// - Döngüler dikişsiz: baştaki ve sondaki sessizlik kırpılır (src/audio/dosya-muzik.ts donguBolgesi), loopStart/loopEnd ile döner.
// - Düzey kendiliğinden: her dosyanın RMS'i ölçülür, döngüler sözün (−14 LUFS) çok altına (RMS −30 dBFS), kısa kutlamalar
//   biraz üstüne (−22 dBFS) getirilir. Gemini'nin dosyası ne kadar yüksek gelirse gelsin aynı yere oturur.
// - Konuşma sırasında müzik kısılır (ducking: Doktor'un ses kanalındaki konusuyor()).
// - Uygulamanın müzik ayarına uyar (Anne Baba → Ses: müzik kapalıysa çalmaz). Test kipinde sessiz.
// Müzik, konuşma ve efektler aynı AudioContext'i ayrı ses çıkışlarıyla paylaşır.
import { TEST_MODU } from '../../src/ui/dom';
import { donguBolgesi } from '../../src/audio/dosya-muzik';
import { baglam as doktorBaglami, kanalDuzeyi, konusuyor, sozDurumu } from './ses';
import { DONGULER, HEDEF_RMS, KONUSMA_KISMA, duzeyKazanci, rmsDb, type Parca } from './muzik-veri';
export { PARCALAR, type Parca } from './muzik-veri';

const DOSYALAR = import.meta.glob<string>('../../assets/doktor/muzik/*.mp3', { eager: true, query: '?url', import: 'default' });
const adres = (p: Parca): string | undefined => DOSYALAR[`../../assets/doktor/muzik/${p}.mp3`];
export const muzikVar = (p: Parca): boolean => !!adres(p);

const SESSIZ = TEST_MODU && !new URLSearchParams(location.search).has('sesli');
let ctx: AudioContext | null = null, cikis: GainNode | null = null;
function baglam(): AudioContext {
  if (!ctx) {
    const c = ctx = doktorBaglami();
    const kanal = cikis = c.createGain();
    const duzey = () => kanalDuzeyi('muzik') * (konusuyor() ? KONUSMA_KISMA : 1);
    kanal.gain.value = duzey();
    kanal.connect(c.destination);
    const uygula = () => kanal.gain.setTargetAtTime(duzey(), c.currentTime, .12);
    sozDurumu.addEventListener('degis', uygula);
    document.addEventListener('visibilitychange', uygula);
  }
  return ctx;
}
interface Hazir { buffer: AudioBuffer; bas: number; son: number; kazanc: number; }
const tampon = new Map<Parca, Promise<Hazir | null>>();
function yukle(p: Parca): Promise<Hazir | null> {
  let s = tampon.get(p);
  if (!s) {
    const u = adres(p);
    s = !u || SESSIZ ? Promise.resolve(null) : fetch(u).then(r => r.arrayBuffer()).then(b => baglam().decodeAudioData(b)).then(buffer => {
      const kanallar = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
      const [bas, son] = donguBolgesi(kanallar);
      const hedef = (DONGULER as readonly string[]).includes(p) ? HEDEF_RMS.dongu : HEDEF_RMS.kisa;
      return { buffer, bas: bas / buffer.sampleRate, son: son / buffer.sampleRate, kazanc: duzeyKazanci(rmsDb(kanallar, bas, son), hedef) };
    }).catch(() => null);
    tampon.set(p, s);
  }
  return s;
}
/** önceden yükle (açılışta): ilk çalışta gecikme olmasın */
export const muzikleriYukle = (...p: Parca[]) => Promise.all(kanalDuzeyi('muzik') && !SESSIZ ? p.filter(muzikVar).map(yukle) : []);

/** döngü: yumuşak girer, durdurulunca yumuşak söner. Dosya yoksa boş işlev. */
export function muzikDongusu(p: Parca, gecis = 1.2): () => void {
  if (SESSIZ || !kanalDuzeyi('muzik') || !muzikVar(p)) return () => {};
  let durdu = false, k: AudioBufferSourceNode | null = null, g: GainNode | null = null;
  void yukle(p).then(h => {
    if (!h || durdu) return;
    const c = baglam();
    k = c.createBufferSource(); k.buffer = h.buffer; k.loop = true; k.loopStart = h.bas; k.loopEnd = h.son;
    g = c.createGain(); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(h.kazanc, c.currentTime + gecis);
    k.connect(g).connect(cikis!); k.start(0, h.bas);
  });
  return () => {
    if (durdu) return; durdu = true;
    if (!k || !g || !ctx) return;
    const t = ctx.currentTime, kk = k;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.8);
    setTimeout(() => { try { kk.stop(); } catch { /* bitti */ } }, 900);
  };
}
/** kısa parça (kutlama, yeni eşya): bir kez */
export function muzikCal(p: Parca): void {
  if (SESSIZ || !kanalDuzeyi('muzik') || !muzikVar(p)) return;
  void yukle(p).then(h => {
    if (!h) return;
    const c = baglam(); const k = c.createBufferSource(); k.buffer = h.buffer;
    const g = c.createGain(); g.gain.value = h.kazanc; k.connect(g).connect(cikis!); k.start(0, h.bas, h.son - h.bas);
  });
}
