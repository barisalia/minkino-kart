/**
 * Mino'nun yandan yürüyüşü: çizilmiş altı kare (iki adım). YuruyenMino önden Mino'yu ve profili birlikte tutar;
 * yürürken yana döner, durunca bacakların bitiştiği karede toparlanıp önden çizime döner.
 */
import { h, TEST_MODU } from '../ui/dom';
import { Mino, minoKaresi } from './mino';

const YURU = [0, 1, 2, 3, 4, 5].map((i) => `yuru-${i}`);
/** Bacakların bitişik olduğu kareler (geçiş): yürüyüş burada başlar ve burada durur */
const BITISIK = [1, 4];

let yukleme: Promise<boolean> | null = null;
/** Yürüyüş karelerini önceden çözer */
export function minoProfilYukle(): Promise<boolean> {
  yukleme ??= Promise.all(
    YURU.map((ad) => {
      const r = new Image();
      r.src = minoKaresi(ad);
      return r.decode();
    }),
  ).then(
    () => true,
    () => false,
  );
  return yukleme;
}

export class MinoProfil {
  readonly el: HTMLElement;
  /** kareler çözüldü mü (yüklenemezse false) */
  readonly hazir: Promise<boolean>;
  private kareler: HTMLElement[];
  private kac = BITISIK[0];
  private raf = 0;
  private son = 0;
  private biriken = 0;
  private hiz = 0;
  private dursun: (() => void) | null = null;

  constructor() {
    this.kareler = YURU.map((ad) => h('img', { src: minoKaresi(ad), alt: '', draggable: 'false' }));
    this.el = h('div.mino-profil', { 'aria-hidden': 'true' }, h('div.mino-profil-kareler', {}, ...this.kareler));
    this.kareler[this.kac].classList.add('acik');
    this.hazir = minoProfilYukle().then(async (v) => {
      if (v) await Promise.all(this.kareler.map((r) => (r as HTMLImageElement).decode().catch(() => undefined)));
      return v;
    });
    this.adim = this.adim.bind(this);
  }

  /** Yürümeye başla (ya da hızını değiştir); adimHizi: döngü / sn (bir döngü = iki adım) */
  yuru(adimHizi = 1.6) {
    this.dursun = null;
    const duruyordu = !this.hiz;
    this.hiz = adimHizi;
    if (!duruyordu) return;
    this.son = performance.now();
    this.biriken = 0;
    this.raf = requestAnimationFrame(this.adim);
  }

  /** Bacaklar bitişince durur; dönen söz durunca çözülür */
  dur(): Promise<void> {
    if (!this.hiz) return Promise.resolve();
    if (TEST_MODU) {
      this.kapat();
      return Promise.resolve();
    }
    return new Promise((coz) => (this.dursun = coz));
  }

  kapat() {
    cancelAnimationFrame(this.raf);
    this.hiz = 0;
  }

  private adim(simdi: number) {
    this.biriken += Math.min(0.1, (simdi - this.son) / 1000) * this.hiz * YURU.length;
    this.son = simdi;
    while (this.biriken >= 1) {
      if (this.dursun && BITISIK.includes(this.kac)) {
        this.kapat();
        this.dursun();
        this.dursun = null;
        return;
      }
      this.biriken--;
      this.kareler[this.kac].classList.remove('acik');
      this.kac = (this.kac + 1) % YURU.length;
      this.kareler[this.kac].classList.add('acik');
    }
    this.raf = requestAnimationFrame(this.adim);
  }
}

/** Önden Mino + yandan Mino. Oyun yalnız yuru() ve dur() çağırır; yön yon ile verilir. */
export class YuruyenMino {
  readonly el: HTMLElement;
  readonly mino: Mino;
  readonly profil = new MinoProfil();
  private profilHazir = false;

  constructor(mino = new Mino()) {
    this.mino = mino;
    this.el = h('div.mino-yuruyen', {}, this.mino.el, this.profil.el);
    void this.profil.hazir.then((v) => (this.profilHazir = v));
  }

  /** Yan dönüp yürür. adimHizi: döngü / sn. Kareler henüz çözülmediyse false döner (çağıran önden sektirir). */
  yuru(adimHizi = 1.6): boolean {
    if (!this.profilHazir) return false;
    this.profil.yuru(adimHizi);
    this.el.classList.add('yandan');
    return true;
  }

  /** Durur; bacaklar toparlanınca önden çizime döner */
  dur() {
    if (this.el.classList.contains('yandan')) void this.profil.dur().then(() => this.el.classList.remove('yandan'));
  }

  /** Yön: 1 sağa, -1 sola */
  set yon(y: 1 | -1) {
    this.el.style.setProperty('--mino-yon', String(y));
  }

  kapat() {
    this.mino.kapat();
    this.profil.kapat();
  }
}
