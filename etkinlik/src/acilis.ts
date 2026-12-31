import { ingilizce } from '../../src/dil/tercih';
import { GOVDE } from './raf-veri';
import { kitap, type Kutu } from './sahne';

/**
 * Kitabın açılması: kapak raftan ortaya gelir, sırtından döner, sayfa büyüyüp ekranı doldurur. Kapanması bunun tersidir.
 * Kapak çiziminde ön yüzün yeri ON'dadır; sayfa hep o yüzün üstünde durur.
 */
const EN = GOVDE.w, BOY = GOVDE.h, ON = GOVDE.on;
const ara = (a: number, b: number, t: number): number => a + (b - a) * t;
const yumusak = (t: number): number => (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

export const kapanisKapagi = (ad: string): string => `../assets/etkinlik/raf/${ad}-kapanis.webp`;

export class Acilis {
  private readonly taban = new Image();
  private readonly kapak = new Image();
  /** bitti: kitabın son sayfasından kapanıyor, kapak yüzünde yazılı ön kapak yerine kapanış kapağı durur. */
  constructor(ad: string, public raf: Kutu, private sayfa: HTMLElement, bitti = false) {
    for (const r of [this.taban, this.kapak]) { r.src = ingilizce() || bitti && r === this.kapak ? kapanisKapagi(ad) : `../assets/etkinlik/raf/${ad}.webp`; r.alt = ''; r.className = 'acilis'; Object.assign(r.style, { width: EN + 'px', visibility: 'hidden' }); kitap.el.append(r); }
    this.kapak.style.clipPath = `inset(0 ${EN - ON.x - ON.w - 7}px ${BOY - ON.y - ON.h - 7}px 0)`;
    this.sayfa.style.transformOrigin = '0 0'; this.sayfa.style.zIndex = '71'; this.taban.style.zIndex = '70'; this.kapak.style.zIndex = '72';
  }
  async hazir(): Promise<void> { await Promise.all([this.taban.decode(), this.kapak.decode()]).catch(() => {}); }
  /** t: 0 rafta, 1 ortada kapalı, 2 açık ve ekranı dolduruyor. */
  kare(t: number): void {
    const W = kitap.w, H = kitap.h, u = Math.min(1, t), a = Math.max(0, t - 1), b = yumusak(Math.max(0, a - .35) / .65), h1 = Math.min(H * .84, W * .8 * BOY / EN), w1 = h1 * EN / BOY;
    const o0 = this.raf.w / EN, o1 = w1 / EN, o = ara(o0, o1, u), x = ara(this.raf.x, (W - w1) / 2, u), y = ara(this.raf.y, (H - h1) / 2, u) - Math.sin(Math.PI * u) * H * .06;
    // Ön yüzün ekrandaki kutusu. Önce kapak döner, sayfa ondan sonra bütün ekrana büyür: dönerken büyüyen kapağın başlığı ekranın üstünden kesilirdi.
    const f = { x: ara(x + ON.x * o, 0, b), y: ara(y + ON.y * o, 0, b), w: ara(ON.w * o, W, b), h: ara(ON.h * o, H, b) }, k = f.h / ON.h;
    const yer = `translate(${f.x - ON.x * k}px,${f.y - ON.y * k}px)`; this.taban.style.transform = `${yer} scale(${k})`; this.taban.style.visibility = 'visible';
    // Derinlik kısıtlı: bakana doğru dönen kenar büyüyünce kapağın üstü ekrandan taşıyordu (perspektif 2400 px, sayfa.css).
    const aci = Math.min(1, a / .72) * 112; this.kapak.style.transform = `${yer} scale3d(${k}, ${k}, ${Math.min(k, 320 / ON.w)}) rotateY(${-aci}deg)`; this.kapak.style.visibility = aci > 91 ? 'hidden' : 'visible';
    this.taban.style.transformOrigin = '0 0'; this.kapak.style.transformOrigin = '0 0';
    const s = f.h / H, yan = Math.max(0, (W * s - f.w) / 2 / s); this.sayfa.style.visibility = a > .001 ? 'visible' : 'hidden';
    this.sayfa.style.transform = `translate(${f.x - yan * s}px,${f.y}px) scale(${s})`; this.sayfa.style.clipPath = `inset(0 ${yan}px 0 ${yan}px)`;
  }
  git(b: number, son: number, ms: number): Promise<void> {
    const t0 = performance.now(); return new Promise((bitti) => {
      const adim = (): void => { const t = Math.min(1, (performance.now() - t0) / ms); this.kare(ara(b, son, yumusak(t))); if (t < 1) requestAnimationFrame(adim); else bitti(); }; adim();
    });
  }
  /** Kapanış kapağı en çok ms kadar durur, dokununca hemen geçer; kitap rafa uçarken ön kapağa döner. */
  async bekle(ms: number): Promise<void> {
    await new Promise<void>((q) => { const gec = (): void => { clearTimeout(z); removeEventListener('pointerdown', gec, true); removeEventListener('keydown', gec, true); q(); }, z = setTimeout(gec, ms); addEventListener('pointerdown', gec, true); addEventListener('keydown', gec, true); });
    this.kapak.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
  }
  kaldir(): void { this.taban.remove(); this.kapak.remove(); Object.assign(this.sayfa.style, { transform: '', transformOrigin: '', clipPath: '', zIndex: '' }); }
}
