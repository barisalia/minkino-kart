// Türkçe · oda sesi (yönetici ve denetçi, 26 Kasım: "uzun sessiz beklemeler var; 1 sn kuralı: boşta kıpırtı ve kısık ortam sesi").
// Ceren'in sınıfında duvar saatinin dikişsiz, çok kısık tıkırtısı ve ara sıra pencereden uzak bir kuş. Müzik değil; yeni ses
// üretilmedi: Minik Doktor'un bekleme odası kayıtları (kl-oda-ortam, −36,6 LUFS; kl-kus). Efekt kanalından çalar (efekt sesi
// kısıksa o da kısık); sayfa arka plandayken susar, dönünce sürer.
import { efektCikisi, sesMotorunuAc } from '../../src/audio/motor';

const dosya = import.meta.glob<string>('../../assets/doktor/klinik/ses/{kl-oda-ortam,kl-kus}.mp3', { eager: true, query: '?url', import: 'default' });
const adres = (ad: string) => dosya['../../assets/doktor/klinik/ses/' + ad + '.mp3'];
/** Konuşmanın (≈ −14 LUFS) çok altında. */
export const ORTAM_KAZANC = 0.4, KUS_KAZANC = 0.22;
export const KUS_ARASI = [12000, 22000] as const;

let kuruldu = false;
export function turkceOrtami(): void {
  if (kuruldu || typeof window === 'undefined') return;
  kuruldu = true;
  const ctx = sesMotorunuAc(), cikis = efektCikisi();
  if (!ctx || !cikis) return;
  const yukle = (ad: string) => { const u = adres(ad); return u ? fetch(u).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null) : Promise.resolve(null); };
  void Promise.all([yukle('kl-oda-ortam'), yukle('kl-kus')]).then(([oda, kus]) => {
    if (!oda) return;
    const g = ctx.createGain(); g.gain.value = 0; g.connect(cikis);
    const k = ctx.createBufferSource(); k.buffer = oda; k.loop = true; k.connect(g); k.start();
    const ac = () => { if (ctx.state === 'running' && !document.hidden) g.gain.setTargetAtTime(ORTAM_KAZANC, ctx.currentTime, 0.6); };
    const kapa = () => g.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    ac();
    ctx.addEventListener('statechange', ac);
    document.addEventListener('visibilitychange', () => (document.hidden ? kapa() : ac()));
    // Ara sıra uzaktan bir kuş (yalnız sayfa öndeyken).
    const kusSonra = () => setTimeout(() => {
      if (kus && !document.hidden && ctx.state === 'running') { const s = ctx.createBufferSource(), kg = ctx.createGain(); s.buffer = kus; kg.gain.value = KUS_KAZANC; s.connect(kg).connect(cikis); s.start(); }
      kusSonra();
    }, KUS_ARASI[0] + Math.random() * (KUS_ARASI[1] - KUS_ARASI[0]));
    kusSonra();
  });
}
