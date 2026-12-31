/** 5–6 yaş: istenen renk. Küçük örnek kâğıdı masada durur, tutunca başını sallar, tutmayınca "olmadı" der gibi iki yana döner. Kâsede çıkan renk resmin hazır yarısının yanına damlatılır, ikisi yan yana görülür. */
import type { Rgb } from './kase';
import type { Kagit } from './kagit';
import { boyali, ornekYeri } from './masa';
import { Parca, ara, bekle, ekranOlcegi, gorsel, oynat, tazelenince, tuval, type Nokta } from './sahne';
import { efekt } from './ses';

const W = 262, H = 300, PAY = 26, DOLAP = 520;
class Ornek {
  private readonly p = new Parca('kagit-bos', W, H, 6, 'Örnek resim'); private readonly golge = gorsel('golge', 467, 5); private yuz?: HTMLElement; private hat?: HTMLElement; private var_ = false; private no = 0; private ciz?: () => void;
  constructor() {
    this.p.goster(false); this.golge.classList.add('gizli'); tazelenince(() => this.ciz?.());
    this.p.izle = ({ x, y, o }) => { const { y: Y, o: O } = ornekYeri(), g = 0.62 * O * Math.max(0, 1 - Math.abs(y - Y) / 170); this.golge.style.transform = `translate(${x - 233.5}px,${Y + (H / 2) * O - 58}px) scale(${g * (o / O)})`; };
    this.p.el.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (!this.var_) return; efekt('kagit'); void this.yaklas(); this.dokununca?.(); });
  }
  dokununca?: () => void;
  /** Kâğıttaki resmin küçüğü, istenen renklerde (`renkler`: parça sırasıyla). */
  kur(kagit: Kagit, renkler: readonly Rgb[]) {
    this.ciz = () => {
      const q = Math.max(1.2, Math.min(2.4, ekranOlcegi() * 1.3)), kat = (pay: number) => { const t = tuval((W + 2 * pay) * q, (H + 2 * pay) * q); Object.assign(t[0].style, { left: -pay + 'px', top: -pay + 'px', width: W + 2 * pay + 'px', height: H + 2 * pay + 'px' }); return t; };
      const [c, g] = kat(4), [b, m] = kat(PAY), [h, k] = kat(PAY); g.setTransform(q, 0, 0, q, 4 * q, 4 * q); kagit.kucuk(g, renkler, W, H); m.drawImage(c, (PAY - 4) * q, (PAY - 4) * q); m.globalCompositeOperation = 'source-in';
      for (const [r, renk] of [[17, '#ff2985'], [11, '#fff']] as const) { m.fillStyle = renk; m.fillRect(0, 0, b.width, b.height); for (let i = 0; i < 24; i++) k.drawImage(b, Math.cos((i / 12) * Math.PI) * r * q, Math.sin((i / 12) * Math.PI) * r * q); }
      h.className = 'hat'; this.hat?.remove(); this.p.el.prepend(h); this.hat = h; c.style.position = 'absolute'; (this.yuz ?? this.p.ic.firstElementChild)!.replaceWith(c); this.yuz = c;
    };
    this.ciz();
  }
  /** Masaya konur, sonra arkaya eğik durur. */
  async gelsin() { this.var_ = true; const ben = ++this.no, { x, y, o } = ornekYeri(); this.p.koy({ x, y: y + DOLAP, o: o * 1.25, a: 5 }); this.p.goster(true); this.golge.classList.remove('gizli'); await this.p.git({ y, o, a: -2.5 }, 560, 150); if (ben === this.no) efekt('kagit'); }
  async insin() { if (!this.var_) return; this.var_ = false; const ben = ++this.no; this.p.parla(false); await this.p.git({ y: ornekYeri().y + DOLAP, a: 4 }, 420, 60); if (ben !== this.no) return; this.p.goster(false); this.golge.classList.add('gizli'); }
  /** Ekran dönünce yeni yerine geçer. */
  yerles() { if (this.var_) this.p.koy(ornekYeri()); }
  /** "Buna bak": yanar ve zıplar. */
  bak() { if (!this.var_) return; const ben = ++this.no; this.p.parla(true); void this.p.zipla(46); void bekle(2300).then(() => { if (ben === this.no) this.p.parla(false); }); }
  /** Dokunan çocuğa yaklaşır, bir an büyük durur. */
  private async yaklas() { const ben = ++this.no, { x, y, o } = ornekYeri(); this.p.parla(false); await this.p.git({ x: x - 70, y: y - 70, o: o * 1.45, a: 0 }, 240); await bekle(1100); if (ben === this.no) await this.p.git({ x, y, o, a: -2.5 }, 300); }
  /** Renk tuttu: sevinip zıplar. */
  evet() { if (this.var_) void this.p.zipla(64); }
  /** Renk tutmadı: iki yana dönüp "olmadı" der. */
  hayir() { if (!this.var_) return; const { x } = ornekYeri(); void oynat(900, (p) => { const s = Math.sin(p * Math.PI * 6) * (1 - p * 0.55) * Math.min(1, (1 - p) * 5); this.p.koy({ x: x + s * 20, a: -2.5 + s * 9 }); }, (p) => p); }
}
export const ornek = new Ornek();

// --- istenen ile çıkan yan yana
const damlalar: Parca[] = [];
/** Kâseden kopan birer damla, istenen rengin yanına konar. Tutan sevinir, tutmayan başını sallar ve çocuk karar verene kadar orada durur. */
export async function yanYana(r: Rgb, bas: Nokta, yerler: readonly { n: Nokta; tuttu: boolean }[]) {
  damlaKalksin(); const l = yerler.map(() => { const d = new Parca('bulut-damla', 74, 98, 12, 'Damla'); d.acik(false); d.goster(false); boyali(d, r); return d; }); damlalar.push(...l); await bekle(50); efekt('sicra');
  await Promise.all(l.map(async (d, i) => {
    await bekle(i * 130); const { n, tuttu } = yerler[i]; let ox = bas.x, oy = bas.y; d.goster(true);
    await oynat(480, (p) => { const x = ara(bas.x, n.x, p), y = ara(bas.y, n.y, p) - 4 * 190 * p * (1 - p), a = p < 0.8 ? (Math.atan2(ox - x, y - oy) * 180) / Math.PI : d.durus.a * 0.7; d.koy({ x, y, a, o: ara(0.5, 1.2, p) }); ox = x; oy = y; }, (p) => p); d.koy({ a: 0 });
    if (tuttu) await d.zipla(30); else await oynat(620, (p) => { d.koy({ x: n.x + Math.sin(p * Math.PI * 5) * 13 * (1 - p), a: Math.sin(p * Math.PI * 5) * 12 * (1 - p) }); }, (p) => p);
  }));
}
/** Yeni boya dökülürken bekleyen damlalar kâğıttan akıp gider. */
export function damlaKalksin() { for (const d of damlalar.splice(0)) void d.git({ y: d.durus.y + 150, o: 0.05 }, 260).then(() => d.el.remove()); }
