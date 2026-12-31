/**
 * Kare paketi: bir klibin bütün webp kareleri tek dosyada. Bellekte sıkışık durur; yalnız çalan yerin çevresindeki
 * kareler çözülür (çözülmüş hâli yüzlerce MB olurdu).
 */
import bilgi from '../../assets/resim/boya-karistir/paketler.json';
import { adlar, bekle, tazelenince } from './sahne';

const dosyalar = adlar(import.meta.glob<string>('../../assets/resim/boya-karistir/*.paket', { eager: true, query: '?url', import: 'default' }));
export type KlipAdi = Exclude<keyof typeof bilgi, 'gecis' | 'uzak' | 'cikis' | 'sicra' | 'kasik' | 'dokme' | 'kulak' | 'kulakIc' | 'yuz' | 'bukalemunYer'>;
export { bilgi };

export class Paket {
  readonly w: number; readonly h: number; readonly x: number; readonly y: number; readonly uzunluk: number;
  private readonly katman: number;
  private readonly bas: number[] = [0];
  private veri?: Uint8Array<ArrayBuffer>;
  /** Dosya akarken inen bayt: ilk kare, paketin tamamı beklenmeden çözülür. */
  private gelen = 0;
  private bekleyen: { n: number; f: () => void }[] = [];
  private yukleme?: Promise<void>;
  private readonly acik = new Map<number, { v?: ImageBitmap[]; p: Promise<void> }>();
  constructor(readonly ad: KlipAdi, private readonly sinir = 16) {
    const b = bilgi[ad]; this.w = b.w; this.h = b.h; this.x = b.x; this.y = b.y; this.katman = b.katman;
    this.uzunluk = b.boy.length / b.katman;
    for (const n of b.boy) this.bas.push(this.bas[this.bas.length - 1] + n);
    tazelenince(() => this.birak());
  }
  yukle() {
    return this.yukleme ??= fetch(dosyalar[this.ad]).then(async (r) => {
      if (!r.ok) throw new Error(this.ad + ' ' + r.status);
      this.gelen = 0; const oku = r.body?.getReader();
      if (!oku) { this.veri = new Uint8Array(await r.arrayBuffer()); return this.geldi(this.veri.length); }
      this.veri = new Uint8Array(this.bas[this.bas.length - 1]);
      for (;;) { const { done, value } = await oku.read(); if (done) break; this.veri.set(value, this.gelen); this.geldi(value.length); }
      if (this.gelen < this.veri.length) throw new Error(this.ad + ' yarım indi');
    }).catch(async () => { await bekle(1200); this.yukleme = undefined; this.birakBekleyen(); }); // bağlantı kopmuşsa az sonra yeniden dener
  }
  get indi() { return !!this.veri && this.gelen >= this.bas[this.bas.length - 1]; }
  private geldi(n: number) { this.gelen += n; this.birakBekleyen(this.gelen); }
  /** `n` bayta kadar bekleyenler yürür; yükleme düştüyse hepsi bırakılır, isteyen yeniden ister. */
  private birakBekleyen(n = Infinity) { const l = this.bekleyen; this.bekleyen = l.filter((b) => b.n > n); for (const b of l) if (b.n <= n) b.f(); }
  private gelince(n: number) { return this.gelen >= n && this.veri ? Promise.resolve() : new Promise<void>((f) => { this.bekleyen.push({ n, f }); void this.yukle(); }); }
  iste(i: number): Promise<void> {
    if (i < 0 || i >= this.uzunluk) return Promise.resolve();
    const var_ = this.acik.get(i);
    if (var_) { this.acik.delete(i); this.acik.set(i, var_); return var_.p; }
    const k: { v?: ImageBitmap[]; p: Promise<void> } = { p: Promise.resolve() };
    const son = this.bas[(i + 1) * this.katman];
    k.p = this.gelince(son).then(async () => {
      if (!this.veri || this.gelen < son) { this.acik.delete(i); return; }
      const v = await Promise.all(Array.from({ length: this.katman }, (_, j) => {
        const n = i * this.katman + j;
        return createImageBitmap(new Blob([this.veri!.slice(this.bas[n], this.bas[n + 1])], { type: 'image/webp' }));
      }));
      if (this.acik.get(i) === k) k.v = v; else v.forEach((b) => b.close());
    }).catch(() => { if (this.acik.get(i) === k) this.acik.delete(i); }); // çözülemeyen kare bir sonraki istekte yeniden çözülür
    this.acik.set(i, k);
    for (const [n, e] of this.acik) {
      if (this.acik.size <= this.sinir) break;
      if (e.v) { e.v.forEach((b) => b.close()); this.acik.delete(n); }
    }
    return k.p;
  }
  /** Klip bitince çözülmüş kareleri bırakır (sıkışık hâli kalır). */
  birak() { for (const e of this.acik.values()) e.v?.forEach((b) => b.close()); this.acik.clear(); }
  /** Çözülmüş kare (yoksa undefined, çözülmesi başlar). Katmanlı klipte [boya, çizgi]. */
  al(i: number) { void this.iste(i); return this.acik.get(i)?.v; }
}
