import { efektCikisi, sesMotorunuAc } from '../../../src/audio/motor';
import { durum } from '../../../src/engine/ilerleme';

// Bir saksıdaki her büyüme basamağı için kısa, giderek yükselen su sesi.
export function damlaSesi(adim: number, carpma = false) {
  if (!durum.i.ayarlar.efekt) return;
  const ctx = sesMotorunuAc(), cikis = efektCikisi();
  if (!ctx || !cikis || ctx.state !== 'running') return;
  const t = ctx.currentTime, ton = ctx.createOscillator(), g = ctx.createGain();
  const f = [392, 440, 523.25, 587.33, 659.25, 784][adim % 6] * (carpma ? .65 : 1);
  ton.frequency.setValueAtTime(f * .78, t);
  ton.frequency.exponentialRampToValueAtTime(f, t + .036);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(carpma ? .035 : .075, t + .009);
  g.gain.exponentialRampToValueAtTime(.0001, t + (carpma ? .09 : .26));
  ton.connect(g); g.connect(cikis);
  ton.onended = () => { ton.disconnect(); g.disconnect(); };
  ton.start(t); ton.stop(t + .28);
}
