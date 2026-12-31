// Deneyler · müzik (Barış'ın Gemini kayıtları; biz müzik üretmeyiz). İstek listesi: ekip/uygulama/1-2/MUZIK-ISTEK-DOKTOR-DENEY.md
// (DENEYLER-PLAN madde 8). Dosyalar assets/deney/muzik/<ad>.mp3: dn-lab (laboratuvar döngüsü, ~100 BPM), dn-parkur (parkur
// döngüsü, ~115 BPM). Dosya yoksa hiçbir şey çalmaz; oyun bugünkü gibi sürer. Yol Minik Doktor'unkiyle aynı (doktor/src/muzik.ts):
// - dikişsiz döngü: baş ve son sessizlik kırpılır (src/audio/dosya-muzik.ts donguBolgesi), loopStart/loopEnd ile döner;
// - düzey kendiliğinden: RMS ölçülür, sözün çok altına (−30 dBFS) getirilir;
// - konuşmada kısılır (parkur ve laboratuvarın ortak ses kanalı: parkur/ses.ts konusuyor);
// - uygulamanın müzik ayarına uyar; test kipinde sessiz (?sesli ile çalar).
import { TEST_MODU } from '../../src/ui/dom';
import { durum } from '../../src/engine/ilerleme';
import { donguBolgesi } from '../../src/audio/dosya-muzik';
import { duzeyKazanci, rmsDb, HEDEF_RMS, KONUSMA_KISMA } from '../../doktor/src/muzik-veri';
import { konusuyor } from './parkur/ses';

export const DENEY_PARCALARI = ['dn-lab', 'dn-parkur'] as const;
export type DeneyParca = (typeof DENEY_PARCALARI)[number];
const DOSYALAR = import.meta.glob<string>('../../assets/deney/muzik/*.mp3', { eager: true, query: '?url', import: 'default' });
const adres = (p: DeneyParca): string | undefined => DOSYALAR[`../../assets/deney/muzik/${p}.mp3`];
export const deneyMuzikVar = (p: DeneyParca): boolean => !!adres(p);

const SESSIZ = TEST_MODU && !new URLSearchParams(location.search).has('sesli');
let ctx: AudioContext | null = null, cikis: GainNode | null = null;
function baglam(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext(); cikis = ctx.createGain(); cikis.connect(ctx.destination);
    const uyandir = () => { if (ctx!.state === 'suspended') void ctx!.resume().catch(() => undefined); };
    document.addEventListener('pointerdown', uyandir, { capture: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) void ctx!.suspend().catch(() => undefined); else uyandir(); });
    const izle = () => {
      if (cikis) { const ayar = durum.i.ayarlar.muzik ? 1 : 0, kis = konusuyor() ? KONUSMA_KISMA : 1; cikis.gain.setTargetAtTime(ayar * kis, ctx!.currentTime, 0.12); }
      requestAnimationFrame(izle);
    };
    requestAnimationFrame(izle);
  }
  return ctx;
}

/** Ekranın döngüsü: yumuşak girer; dönen işlev yumuşak söndürür. Dosya yoksa boş işlev. */
export function deneyMuzigi(p: DeneyParca, gecis = 1.5): () => void {
  const u = adres(p);
  if (SESSIZ || !u) return () => {};
  let durdu = false, k: AudioBufferSourceNode | null = null, g: GainNode | null = null;
  void fetch(u).then((r) => r.arrayBuffer()).then((b) => baglam().decodeAudioData(b)).then((buffer) => {
    if (durdu) return;
    const kanallar = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
    const [bas, son] = donguBolgesi(kanallar);
    const c = baglam();
    k = c.createBufferSource(); k.buffer = buffer; k.loop = true; k.loopStart = bas / buffer.sampleRate; k.loopEnd = son / buffer.sampleRate;
    g = c.createGain(); g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(duzeyKazanci(rmsDb(kanallar, bas, son), HEDEF_RMS.dongu), c.currentTime + gecis);
    k.connect(g).connect(cikis!); k.start(0, bas / buffer.sampleRate);
  }).catch(() => undefined);
  return () => {
    if (durdu) return; durdu = true;
    if (!k || !g || !ctx) return;
    const t = ctx.currentTime, kk = k;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.8);
    setTimeout(() => { try { kk.stop(); } catch { /* bitti */ } }, 900);
  };
}
