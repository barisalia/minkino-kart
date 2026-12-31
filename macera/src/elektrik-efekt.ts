/**
 * "Elektrikler Kesildi!" ışık ve karanlık:
 * - Gece: dünyanın üstünde sıcak lacivert karanlık (hiç tam siyah değil). Ortasında yumuşak kenarlı bir ışık deliği
 *   (fener). Delik yalnız transform ile kayar (her karede yerleşim okunmaz); yarıçapı nadiren değişir.
 * - Huzme: fenerin ışığı (ekranın altından ışık lekesine uzanan soluk koni); yalnız transform.
 * - GecePencere: arka plan resmindeki yuvarlak pencerenin camına gece göğünü ve karşı apartmanı (Zıpzıp'ın ışıklı
 *   penceresi) koyar; karanlığın üstündedir (kendisi zaten gece renginde).
 * - Balonlar: karakterlerin konuşma balonları ekran katmanında (karanlığın altında kalmasın).
 */
import { h, sure } from '../../src/ui/dom';
import { elAdres } from './elektrik-cizim';

/** Arka plan resmi (1024×1024) içindeki pencere: camın merkezi ve yarıçapı, perdelerin iç kenarları */
export const PENCERE = { x: 264, y: 244, r: 168 };

export class Gece {
  readonly el: HTMLElement;
  private maske: HTMLElement;
  private huzmeEl: HTMLElement;
  private ayEl: HTMLElement;
  /** delik merkezi (dünyanın kendi pikseli) */
  private x = 0;
  private y = 0;
  private hx = 0;
  private hy = 0;
  private r = 0;
  private huzmeAcik = false;
  /** dünyanın boyu (px, ölçeksiz) */
  private W = 1;
  private H = 1;

  constructor() {
    this.maske = h('i.el-gece-maske');
    this.huzmeEl = h('i.el-huzme');
    this.ayEl = h('i.el-ay-isigi');
    this.el = h('div.el-gece', { 'aria-hidden': 'true' }, this.maske, this.ayEl, this.huzmeEl);
  }

  /** Dünyanın ölçüsü (kurulumda ve ekran boyutu değişince) */
  olcu(W: number, H: number) {
    if (this.W > 1 && this.H > 1) {
      const rx = W / this.W;
      const ry = H / this.H;
      this.x *= rx;
      this.y *= ry;
      this.hx *= rx;
      this.hy *= ry;
    } else {
      this.x = this.hx = W / 2;
      this.y = this.hy = H / 2;
    }
    this.W = W;
    this.H = H;
    this.uygula();
  }

  /** Ay ışığı şeridi: pencereden (dünya %: x, y üstten, genişlik) yere */
  ay(x: number, yUst: number, w: number, zeminUst: number) {
    const s = this.ayEl.style;
    s.left = `${x - w / 2}%`;
    s.top = `${yUst}%`;
    s.width = `${w}%`;
    s.height = `${Math.max(5, zeminUst - yUst)}%`;
  }

  /** Karanlık açık/kapalı (opacity geçişi) */
  karanlik(acik: boolean, ms = 900) {
    this.el.style.transitionDuration = `${sure(ms)}ms`;
    this.el.classList.toggle('acik', acik);
  }
  /** Karanlığın koyuluğu: 'tam' (elektrik yok), 'fener' (fener yanıyor: oda biraz seçilir), 'los' (final, gece lambası) */
  seviye(s: 'tam' | 'fener' | 'los') {
    this.el.dataset.seviye = s;
  }
  /** Titreyen ışık (lamba gelirken): karanlık kısa kısa açılıp kapanır */
  titret() {
    this.el.animate(
      [{ opacity: 1 }, { opacity: 0.25, offset: 0.12 }, { opacity: 1, offset: 0.24 }, { opacity: 0.1, offset: 0.46 }, { opacity: 0.9, offset: 0.6 }, { opacity: 0.2, offset: 0.8 }, { opacity: 1 }],
      { duration: sure(900), easing: 'steps(1, end)' },
    );
  }

  /** Işık deliğinin yarıçapı (dünya px; 0: kapalı) */
  delik(r: number) {
    this.r = Math.max(0, r);
    this.maske.style.setProperty('--r', `${this.r.toFixed(0)}px`);
    this.el.classList.toggle('delikli', this.r > 0);
  }
  get yaricap() {
    return this.r;
  }
  /** Deliğin hedefi (dünya px); anlik: kaymadan */
  hedef(x: number, y: number, anlik = false) {
    this.hx = x;
    this.hy = y;
    if (anlik) {
      this.x = x;
      this.y = y;
      this.uygula();
    }
  }
  get merkez(): [number, number] {
    return [this.x, this.y];
  }
  get hedefi(): [number, number] {
    return [this.hx, this.hy];
  }
  /** Fenerin huzmesi (ekranın altından ışık lekesine) */
  huzme(acik: boolean) {
    this.huzmeAcik = acik;
    this.huzmeEl.classList.toggle('acik', acik);
    this.uygula();
  }

  /** Her karede: delik hedefe yumuşakça kayar (yalnız transform yazılır) */
  tik(dt: number) {
    const dx = this.hx - this.x;
    const dy = this.hy - this.y;
    if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3) return;
    const k = 1 - Math.exp(-dt * 14);
    this.x += dx * k;
    this.y += dy * k;
    this.uygula();
  }

  private uygula() {
    this.maske.style.transform = `translate(${(this.x - this.W / 2).toFixed(1)}px, ${(this.y - this.H / 2).toFixed(1)}px)`;
    if (this.huzmeAcik) {
      // koni ekranın alt ortasından (dünyada alt orta) deliğe
      const ox = this.W / 2;
      const oy = this.H + 40;
      const dx = this.x - ox;
      const dy = this.y - oy;
      const boy = Math.hypot(dx, dy);
      const aci = (Math.atan2(dx, -dy) * 180) / Math.PI;
      this.huzmeEl.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px) rotate(${aci.toFixed(2)}deg) scale(${Math.max(0.3, this.r / 120).toFixed(3)}, ${(boy / 100).toFixed(3)})`;
    }
  }
}

/** Karşı apartman (1000x900 tuval) camın kutusunda: genişliği ve sol, üst payı (camın eni 1) */
const BINA = { w: 1.25, sol: -0.1, ust: 0.36 };
const DOST_POZ = import.meta.glob<string>('../../assets/macera/dogumgunu/zipzip-{dur,saskin,sevin}.webp', { eager: true, query: '?url', import: 'default' });
const CAM = import.meta.glob<string>('../../assets/macera14/oda*-cam.webp', { eager: true, query: '?url', import: 'default' });
/** Zıpzıp'ın penceresi: sağ bloğun üst sırasındaki soldaki pencere (apartman tuvalinde) */
const DOST_CAM = { x: 522, y: 153, w: 153, h: 178 };

/**
 * Pencerenin camındaki gece (kutusu arka plan resminin sahnedeki yerine oturur): gök, karşı apartman, Zıpzıp'ın ışıklı
 * penceresi ve camın çıtası. Komşuların pencereleri ışıklar gelince yanar (.el-komsu).
 */
export class GecePencere {
  readonly el: HTMLElement;
  readonly dost: HTMLElement;
  readonly dostFener: HTMLElement;
  readonly bizimIsik: HTMLElement;
  constructor() {
    const { x, y, r } = PENCERE;
    const yuzde = (n: number) => `${((n / 1024) * 100).toFixed(2)}%`;
    const pay = (n: number) => `${(n * 100).toFixed(2)}%`;
    const resim = (ad: string, sinif: string) => h(`img.${sinif}` as 'img', { src: elAdres(ad), alt: '', draggable: 'false' });
    const binaKutu = `left:${pay(BINA.sol)};top:${pay(BINA.ust)};width:${pay(BINA.w)}`;
    const bina = resim('apartman', 'el-bina');
    const komsu = resim('apartman-isik', 'el-bina.el-komsu');
    bina.style.cssText = komsu.style.cssText = binaKutu;
    const cam = h('div.el-cam', { style: `left:${yuzde(x - r)};top:${yuzde(y - r)};width:${yuzde(2 * r)};height:${yuzde(2 * r)}` }, resim('gece-gok', 'el-gok'), bina, komsu);
    // Zıpzıp'ın penceresi (ayrı eleman: yanıp söner, Zıpzıp içinde)
    this.dostFener = h('i.el-dost-fener');
    const k = BINA.w / 1000;
    this.dost = h(
      'div.el-dost-pencere',
      { style: `left:${pay(BINA.sol + DOST_CAM.x * k)};top:${pay(BINA.ust + DOST_CAM.y * k)};width:${pay(DOST_CAM.w * k)};height:${pay(DOST_CAM.h * k)}`, 'data-el': 'dost' },
      h('i.el-dost-isik', { style: `background-image:url('${elAdres('apartman-isik')}')` }),
      h(
        'div.el-dost',
        { role: 'img', 'aria-label': 'Zıpzıp' },
        ...(['dur', 'saskin', 'sevin'] as const).map((poz) => h(`img.el-dost-${poz}` as 'img', { src: DOST_POZ[`../../assets/macera/dogumgunu/zipzip-${poz}.webp`] ?? '', alt: '', draggable: 'false' })),
      ),
      this.dostFener,
    );
    cam.append(this.dost);
    this.el = h('div.el-pencere', { 'data-el': 'pencere' }, cam);
    // bizim fenerin cama düşen ışığı (alkışla yanıp söner)
    this.bizimIsik = h('i.el-bizim-isik', { style: `--cx:${((x / 1024) * 100).toFixed(2)}%;--cy:${((y / 1024) * 100).toFixed(2)}%` });
    this.el.append(this.bizimIsik);
  }
  /** Camların biçimi oda çiziminden kesildi: gece yalnız camlarda görünür; perde, çerçeve ve çıta odanın kendi çizimidir */
  camBicimi(oda: 'oda' | 'oda-genis' | 'oda-dikey') {
    this.el.style.setProperty('--cam', `url("${CAM[`../../assets/macera14/${oda}-cam.webp`]}")`);
  }
  /** Resmin sahnedeki kutusu (dünya %: sol, üst, genişlik, yükseklik) */
  yerlestir(sol: number, ust: number, w: number, hh: number) {
    Object.assign(this.el.style, { left: `${sol}%`, top: `${ust}%`, width: `${w}%`, height: `${hh}%` });
  }
}

/** Ekran katmanında konuşma balonu (karanlığın altında kalmasın): hedefin tepesinde, kısa süre */
export function balonGoster(katman: HTMLElement, hedef: DOMRect, yazi: string, ms = 1300, ust = 0.02) {
  const k = katman.getBoundingClientRect();
  const x = hedef.left + hedef.width / 2 - k.left;
  const y = hedef.top + hedef.height * ust - k.top;
  const el = h('div.el-balon', { style: `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px` }, yazi);
  katman.append(el);
  // ekrandan taşmasın: balon katmanın (ve ekranın) içinde kalır, kenardan 8 px pay; kuyruğu yine hedefi gösterir
  const w = el.offsetWidth;
  const bh = el.offsetHeight;
  const sol = Math.max(0, -k.left);
  const sag = Math.min(k.width, innerWidth - k.left);
  if (w && sag - sol > w + 16) {
    const x2 = Math.max(sol + w / 2 + 8, Math.min(sag - w / 2 - 8, x));
    if (x2 !== x) {
      el.style.left = `${x2.toFixed(0)}px`;
      el.style.setProperty('--kuyruk', `${Math.max(-w / 2 + 18, Math.min(w / 2 - 18, x - x2)).toFixed(0)}px`);
    }
  }
  const ustSinir = Math.max(0, -k.top) + bh + 8;
  if (bh && y < ustSinir) el.style.top = `${ustSinir.toFixed(0)}px`;
  void el.offsetWidth;
  el.classList.add('acik');
  setTimeout(() => el.classList.remove('acik'), sure(ms));
  setTimeout(() => el.remove(), sure(ms) + 400);
  return el;
}
