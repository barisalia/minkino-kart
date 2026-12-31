/** Çocuğun yaptığı renklerin durduğu çanaklar ve fırçanın yıkandığı bardak: masanın sağ önünde, kâğıdın altında. */
import { CANAK, Palet, degdi, type Boya } from './boya-karistir';
import { karma, css, type Rgb } from './kase';
import { FYAT, KIL, batir, boyali, darRaf, kasikliDar, ekKap, fircaRengi, fircaUcu, kapEvi, rafOnu, renkOf, type Kap } from './masa';
import { Parca, ara, bekle, cikis, ekran, gorsel, oynat, resim, sagKenar, tazelenince, tuval, type Nokta } from './sahne';
import { efekt, efektDur } from './ses';

const CW = 110, CH = 85, BW = 92, BH = 164, ALT = 420, TEMIZ: Rgb = [124, 206, 252], AK: Rgb = [255, 255, 255];
/** Boyanın çanakta, suyun bardakta durduğu yer: parçanın ortasına göre. */
const BOYA_Y = -16, SU_Y = -27;
export type CanakKap = `c${0 | 1 | 2 | 3}`;
const canakKap = (i: number) => `c${i}` as CanakKap;

/** Hazır çizimin yalnız boyası renk değiştirir: `kat` boyanın kapladığı yerdir. */
class Renkli {
  readonly c: HTMLCanvasElement; private readonly g: CanvasRenderingContext2D; private readonly i = new Image(); private r?: Rgb;
  constructor(kat: string, w: number, h: number) { [this.c, this.g] = tuval(w, h); this.c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; this.i.src = resim[kat]; void this.i.decode().then(() => this.ciz()).catch(() => {}); tazelenince(() => this.ciz()); }
  renk(r?: Rgb) { this.r = r; this.ciz(); }
  private ciz() { const { g, c, i, r } = this; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); if (!r || !i.naturalWidth) return; g.drawImage(i, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = css(r); g.fillRect(0, 0, c.width, c.height); }
}

export class Canaklar {
  readonly palet = new Palet();
  /** Masada duruyor mu. */
  acik = false;
  bas: (k: CanakKap) => void = () => {}; suyaBas: () => void = () => {};
  private readonly kaplar: { p: Parca; boya: Renkli; var: boolean; no: number }[];
  private readonly bardak: Parca; private readonly suBoyasi = new Renkli('bardak-boya', 260, 465);
  /** Bardaktaki suya karışan boya; yoksa su temizdir. */
  su?: Boya; private bardakNo = 0; private yanan = '';
  constructor() {
    this.kaplar = Array.from({ length: CANAK }, (_, i) => {
      const boya = new Renkli('canak-boya', 330, 256), p = new Parca('canak', CW, CH, 8, 'Karıştırdığın renk', 'hat-canak', 14, (ic) => ic.append(boya.c)); p.el.dataset.canak = String(i); this.golgeli(p, CW * 0.52, CH);
      p.el.addEventListener('pointerdown', () => this.bas(canakKap(i))); p.goster(false); ekKap.set(canakKap(i), () => { const { x, y, o } = this.canakYeri(i), a = { x, y: y + BOYA_Y * o }; return { x: a.x + 4 * o, y: a.y + 24 * o, a: 24, o: 0.62 * Math.min(1.25, o), agiz: { ...a, w: 38 * o, h: 11 * o } }; }); return { p, boya, var: false, no: 0 };
    });
    this.bardak = new Parca('bardak', BW, BH, 8, 'Fırçayı yıka', 'hat-bardak', 14, (ic) => ic.append(this.suBoyasi.c)); this.bardak.el.dataset.parca = 'bardak'; this.golgeli(this.bardak, BW * 0.62, BH); this.bardak.goster(false);
    this.bardak.el.addEventListener('pointerdown', () => this.suyaBas());
    ekKap.set('su', () => { const { x, y, o } = this.bardakYeri(), a = { x, y: y + SU_Y * o }; return { x: x + 6 * o, y: a.y + 40 * o, a: 14, o: 0.6 * o, agiz: { ...a, w: 34 * o, h: 5 * o } }; });
  }
  /** Masada altında oval gölge; masanın altına inince onunla iner. */
  private golgeli(p: Parca, yari: number, h: number) {
    const g = gorsel('golge', 467, 5); g.classList.add('gizli'); p.izle = ({ x, y, o }) => { const dip = this.zemin(), s = ((yari * 2.1 * o) / 455) * Math.max(0, 1 - Math.max(0, dip - y - (h / 2) * o) / 130); g.classList.toggle('gizli', p.el.classList.contains('gizli')); g.style.transform = `translate(${x - 233.5}px,${Math.max(y + (h / 2) * o, dip) - 62}px) scale(${s})`; };
  }
  private zemin() { return rafOnu() - 4; }
  /** Fırçanın ucundan ekranın sağ kenarına kadar: önce bardak, sonra dört çanak. */
  private olcu() { const { telefon } = ekran(), bas = FYAT.x + 463 * FYAT.o + 14, sag = Math.min(sagKenar() - (telefon ? 46 : 14), telefon ? 2050 : 1900), bo = kasikliDar() ? 0.95 : telefon ? 1.1 : 0.92, x0 = bas + BW * bo + 10, adim = Math.min(darRaf() ? 174 : telefon ? 164 : 132, (sag - x0) / CANAK); return { bas, bo, x0, adim, co: (adim - 6) / CW }; }
  private canakYeri(i: number) { const { x0, adim, co } = this.olcu(); return { x: x0 + adim * (i + 0.5), y: this.zemin() - (CH / 2) * co, o: co, a: 0 }; }
  private bardakYeri() { const { bas, bo } = this.olcu(); return { x: bas + (BW / 2) * bo, y: this.zemin() - (BH / 2) * bo, o: bo, a: 0 }; }
  yerles() { if (!this.acik) return; this.bardak.koy(this.bardakYeri()); this.kaplar.forEach((k, i) => { if (k.var) k.p.koy(this.canakYeri(i)); }); }
  boyasi(k: CanakKap) { return this.palet.yerler[+k[1]]; }
  /** Fırça bu kabın içinde bekleyebilir mi. */
  hazir(k: Kap) { return this.acik && k !== 'su' && this.kaplar[+(k as CanakKap)[1]].var; }
  ustunde(k: CanakKap) { return this.kaplar[+k[1]].p; }
  suYeri(): Nokta { const { x, y, o } = this.bardakYeri(); return { x, y: y + SU_Y * o }; }
  bardakOyna() { return this.bardak.zipla(34); }

  private async gelsinTek(p: Parca, yer: { x: number; y: number; o: number; a: number }, ms = 420) { p.koy({ ...yer, y: yer.y + ALT }); p.goster(true); p.acik(true); await p.git(yer, ms); }
  /** Tur başında bardakla dolu çanaklar masanın altından gelir. */
  async gelsin() {
    if (this.acik) return; this.acik = true; this.bardakNo++; const l = [this.gelsinTek(this.bardak, this.bardakYeri())];
    this.kaplar.forEach((k, i) => { const b = this.palet.yerler[i]; if (!b) return; k.no++; k.var = true; k.boya.renk(renkOf(b)); l.push(bekle(70 * (i + 1)).then(() => this.gelsinTek(k.p, this.canakYeri(i)))); }); await Promise.all(l);
  }
  async insin() {
    if (!this.acik) return; this.acik = false; this.parla([], false); const l = [this.bardak, ...this.kaplar.filter((k) => k.var).map((k) => k.p)]; for (const k of this.kaplar) { k.var = false; k.no++; }
    await Promise.all(l.map(async (p) => { p.acik(false); await p.git({ y: p.durus.y + ALT }, 380); if (!this.acik) p.goster(false); }));
  }
  /** Yeni karışım: boş çanak gelir, boyadan bir damla ona uçar, çanak o renkle dolar. Rengi zaten varsa çanağı zıplar. */
  async ekle(b: Boya, nerden: Nokta) {
    const r = this.palet.ekle(b); if (!r || !this.acik) return; const k = this.kaplar[r.yer], yer = this.canakYeri(r.yer); if (!r.yeni) return void k.p.zipla(40);
    const no = ++k.no; if (k.var) { k.var = false; await k.p.git({ y: yer.y + ALT }, 260); if (no !== k.no) return; } k.boya.renk(undefined);
    const d = new Parca('bulut-damla', 74, 98, 14, 'Damla'); d.acik(false); d.goster(false); boyali(d, renkOf(b)); await this.gelsinTek(k.p, yer, 380); if (no !== k.no || !this.acik) return d.el.remove();
    const h = { x: yer.x, y: yer.y + BOYA_Y * yer.o - 10 }, ust = Math.min(nerden.y, h.y) - 190; d.koy({ ...nerden, o: 0.5 }); d.goster(true);
    await oynat(520, (p) => { const u = 1 - p; d.koy({ x: ara(nerden.x, h.x, p), y: u * u * nerden.y + 2 * u * p * ust + p * p * h.y, o: ara(0.5, 0.62, p) }); }, (p) => p); d.el.remove(); if (no !== k.no || !this.acik) return;
    k.var = true; k.boya.renk(renkOf(b)); efekt('sicra'); void oynat(300, (p) => k.p.koy({ ...this.canakYeri(r.yer), o: yer.o * (1 + 0.16 * Math.sin(p * Math.PI)) }), cikis);
  }
  /** Boyalı fırça bardakta çalkalanır: boyası suya geçer, fırça temiz çıkar. */
  async calkala(b: Boya) {
    const eski = this.suRengi(), r = renkOf(b); await batir('su', r); this.su = degdi(this.su, b); const yeni = this.suRengi(), { x, y, a, o, agiz } = kapEvi('su'); let temiz = false; efekt('karistir', true);
    await oynat(620, (p) => { fircaUcu({ x: x + Math.sin(p * Math.PI * 6) * 15 * o, y }, a + Math.sin(p * Math.PI * 6) * 9, o, agiz); this.suBoyasi.renk(karma(eski, yeni, Math.min(1, p * 1.5))); if (!temiz && p > 0.6) { temiz = true; fircaRengi(KIL); } }, (p) => p); efektDur('karistir');
  }
  private suRengi(): Rgb { return this.su ? karma(renkOf(this.su), AK, 0.12) : TEMIZ; }
  /** Kirli bardak iner, temiz suyla gelir. */
  async tazele() { if (!this.su) return; this.su = undefined; const no = ++this.bardakNo, p = this.bardak; await p.git({ y: p.durus.y + ALT }, 280); if (no !== this.bardakNo || !this.acik) return; this.suBoyasi.renk(undefined); await this.gelsinTek(p, this.bardakYeri(), 340); efekt('cam'); }
  /** Çanaklar kavanozlardan sonra sırayla yanar. `l`: yanacak çanaklar. */
  parla(l: readonly number[], su: boolean, once = 0) {
    const im = l.join() + su + once; if (im === this.yanan) return; this.yanan = im; this.kaplar.forEach((k, i) => k.p.parla(l.includes(i), l.length + once > 1 ? once + l.indexOf(i) : -1)); this.bardak.parla(su);
  }
  /** Masada duran çanaklar. */
  get duran() { return this.kaplar.flatMap((k, i) => (k.var ? [i] : [])); }
}
