import { durum } from '../../../src/engine/ilerleme';
import { efektCikisi, sesMotorunuAc } from '../../../src/audio/motor';
import { BARDAK_TONU, type Seviye } from '../deney-mantik';

/** Bardağa vuruş sesi: tonun kendisi ve oktav üstünde kısa bir çın (cam tınısı). */
export function bardakCal(seviye: Seviye, kus = false, sinyal?:AbortSignal) {
  if (!durum.i.ayarlar.efekt||sinyal?.aborted) return;
  const ctx = sesMotorunuAc(), cikis = efektCikisi();
  if (!ctx || ctx.state!=='running' || !cikis) return;
  const t0 = ctx.currentTime, f = BARDAK_TONU[seviye];
  for (const [carpan, guc, sure] of [[1, 0.22, 1.2], [2.01, 0.06, 0.5], [3.02, 0.025, 0.3]] as const) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f * carpan;
    if (kus) {
      o.frequency.setValueAtTime(f * carpan * .935, t0);
      o.frequency.linearRampToValueAtTime(f * carpan, t0 + .044);
    }
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(guc, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + (kus ? sure * .58 : sure));
    const durdur=()=>{
      // Masaya dönüldüğünde bardağın çınlaması bir sonraki deneyi örtmesin.
      const an=ctx.currentTime;
      g.gain.cancelScheduledValues(an);
      g.gain.setTargetAtTime(0,an,.006);
      o.stop(an+.035);
    };
    sinyal?.addEventListener('abort',durdur,{once:true});
    o.onended=()=>{sinyal?.removeEventListener('abort',durdur);o.disconnect();g.disconnect();};
    o.connect(g).connect(cikis); o.start(t0); o.stop(t0 + sure + 0.02);
  }
}


