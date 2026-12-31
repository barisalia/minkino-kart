/** Canlanma sahnesi (deniz, gök, çayır…): kitap kalitesinde arka plan + çizilmiş hareketli süsler + açılan kâğıt + ışık hüzmesi. */
import { h } from '../../src/ui/dom';
import type { Resim, Sahne } from './resimler';
import pirilti from '../../assets/canlan/sus/yildiz-pirilti-2.webp';

export const SAHNE_RESIM = import.meta.glob<string>('../../assets/sahne/*.webp', { eager: true, query: '?url', import: 'default' });
const CIZIM = import.meta.glob<string>('../../assets/canlan/sahne-sus/*.webp', { eager: true, query: '?url', import: 'default' });

/** x, y: süsün sol üst köşesi, w: eni (hepsi sahnenin yüzdesi); ms: hareketin süresi, bas: başlangıç kayması (sn); yol: kendi enine/boyuna göre gideceği yer */
interface Sus { ad: string; x: number; y: number; w: number; hareket: string; ms: number; bas?: number; yol?: string }
const sira = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
/** Soldan girip sağdan çıkan bulut */
const bulut = (ad: string, y: number, w: number, ms: number, bas: number): Sus => ({ ad, x: -w, y, w, hareket: 'cc-bulut', ms, bas: bas * ms, yol: `${((100 + w) / w) * 100}%` });
/** Resmin arkasında kalır: gökte bulut geçer, denizde kabarcık çıkar, çayırda papatya sallanır, gece yıldız kırpar, kar yağar */
const SUSLER: Record<Sahne, Sus[]> = {
  gok: [bulut('bulut-1', 25, 26, 34, -0.35), bulut('bulut-2', 56, 22, 26, -0.75)],
  yol: [bulut('bulut-2', 24, 22, 30, -0.6)],
  okyanus: [bulut('bulut-1', 27, 22, 36, -0.5)],
  cayir: [
    bulut('bulut-2', 27, 20, 38, -0.7),
    ...([[30, 88, 8, 2.6], [64, 90, 7, 3.1], [2, 80, 6.5, 2.9]] as const).map(([x, y, w, ms], i): Sus => ({ ad: 'papatya', x, y, w, hareket: 'cc-salla', ms, bas: -i })),
  ],
  deniz: sira(7, (i) => ({ ad: 'kabarcik', x: [22, 64, 41, 86, 9, 53, 75][i], y: 92, w: [4, 2.8, 5, 3.4, 3, 2.4, 4.4][i], hareket: 'cc-kabarcik', ms: 5 + (i % 4) * 0.9, bas: -i * 1.3, yol: `${-9000 / [4, 2.8, 5, 3.4, 3, 2.4, 4.4][i]}%` })),
  gece: sira(7, (i) => ({ ad: 'pirilti', x: [40, 62, 78, 12, 88, 30, 55][i], y: [12, 20, 34, 42, 48, 28, 6][i], w: [3.4, 2.6, 3.6, 2.8, 3, 2.2, 2.4][i], hareket: 'cc-pirilti', ms: 1.7 + (i % 3) * 0.4, bas: -i * 0.5 })),
  kar: sira(12, (i) => { const w = [5, 3.6, 4.4, 3.2][i % 4]; return { ad: `kar-tanesi-${(i % 2) + 1}`, x: (i * 37 + 4) % 97, y: -7, w, hareket: 'cc-kar', ms: 7 + (i % 5) * 0.8, bas: -i * 1.1, yol: `${11200 / w}%` }; }),
};

export function sahne(r: Resim): HTMLElement {
  const s = h(`div.cc-sahne.resimli.sahne-${r.sahne}`);
  s.style.setProperty('--sahne', `url("${SAHNE_RESIM[`../../assets/sahne/${r.sahne}.webp`]}")`);
  const sus = h('div.cc-sahne-sus', { 'aria-hidden': 'true' }, ...SUSLER[r.sahne].map((x) => h('img', {
    src: x.ad === 'pirilti' ? pirilti : CIZIM[`../../assets/canlan/sahne-sus/${x.ad}.webp`], alt: '', draggable: 'false',
    style: `--x:${x.x};--y:${x.y};--w:${x.w};--ad:${x.hareket};--ms:${x.ms}s;--bas:${x.bas ?? 0}s;--yol:${x.yol ?? '0%'};${/bulut|kar$/.test(x.hareket) ? '--egri:linear' : ''}`,
  })));
  // kamera yaklaşırken arka plan ayrı katmanda büyür (derinlik); canlanmadan önce kâğıt, canlanınca iki yana açılır, ortadan ışık hüzmesi çıkar
  s.append(h('div.cc-sahne-arka'), sus, h('div.cc-kapak', { 'aria-hidden': 'true' }, h('i'), h('i')), h('div.cc-isik', { 'aria-hidden': 'true' }));
  return s;
}
