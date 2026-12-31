import { baglam, efektCikisi } from '../../src/audio/motor';
import { kulak } from './kulak';

/** Tahta kapının kısa, tok sesi. Ortak efekt çıkışı sessiz ayarını uygular. */
export function tokmak(omur: AbortSignal) {
  const aktif = new Set<OscillatorNode>();
  omur.addEventListener('abort', () => {
    for (const ses of aktif) ses.stop();
    aktif.clear();
  },{once:true});
  return (i: number) => {
    const c = baglam(), cikis = efektCikisi();
    if (omur.aborted || !c || !cikis || c.state !== 'running') return;
    kulak.sustur(230);
    const t = c.currentTime;
    for (const [hz,duzey,sure] of [[185,.16,.18],[354,.09,.09],[1100,.042,.035]]) {
      const ses = c.createOscillator(), kazanc = c.createGain();
      ses.frequency.setValueAtTime(hz*(1+i*.08),t);
      ses.frequency.exponentialRampToValueAtTime(hz*.8,t+sure);
      kazanc.gain.setValueAtTime(0,t);
      kazanc.gain.linearRampToValueAtTime(duzey,t+.003);
      kazanc.gain.exponentialRampToValueAtTime(.0001,t+sure);
      ses.connect(kazanc).connect(cikis);
      aktif.add(ses);
      ses.onended = () => { aktif.delete(ses); ses.disconnect(); kazanc.disconnect(); };
      ses.start(t);
      ses.stop(t+sure+.01);
    }
  };
}
