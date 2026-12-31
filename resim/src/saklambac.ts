/** Bukalemunun saklambacı: çocuk kâğıdın arkasını dilediği renge boyadı; şimdi o rengin içindeki boyaları bulup bukalemuna yalatır. */
import { ANA_BOYALAR, Karin, sonuc, type AnaBoya, type Boya } from './boya-karistir';
import type { Bukalemun } from './bukalemun';
import { BUKALEMUN, KARELER } from './canli-kareleri';
import { BOYA, kavanoz, parlat, rafAgzi, rafYeri, renkOf } from './masa';
import { bekle, herKare, oynat, type Nokta } from './sahne';
import { duyuldu, efekt, kalaniBirak, konusuyor, renkSozu, soyle, sozVar, type Soz } from './ses';

const BEYAZ = [255, 255, 255] as const;
/** Gözlerin kâğıtta kaydığı köşeler (bukalemunun yerine göre) ve küçüldüğü ölçü. */
const KOSE: readonly Nokta[] = [{ x: 100, y: 60 }, { x: -100, y: -210 }, { x: 105, y: -190 }, { x: -105, y: 80 }], UZAKTA = 0.72;
let kez = 0, yala2 = 0;

export class Saklambac {
  readonly karin: Karin; asama: 'gecis' | 'yala' | 'bul' = 'gecis'; mesgul = true;
  private kuyruk?: AnaBoya; private yanlis = 0; private bos = 0; private ipucuSayisi = 0; private hatirlatma = 0; private erken = false; private bit = () => {}; private readonly birak: () => void;
  readonly bitti = new Promise<void>((f) => { this.bit = f; });
  /** `sicrat`: bir damla boyayı Kino'nun burnuna uçurur. */
  constructor(private readonly b: Bukalemun, readonly arka: Boya, private readonly kucuk: boolean, private readonly sicrat: (r: ReturnType<typeof renkOf>, n: Nokta) => Promise<void>) {
    this.karin = new Karin(arka); this.birak = herKare((_, dt) => this.adim(dt));
  }
  /** "Bir boya daha": çalan sözün bitmesini bekler; çocuk o arada yeni boya yalattıysa söylenmez. Oturumda en çok dört kez. */
  private async birDaha() { const { ic } = this.karin; if (yala2 >= 4) return; while (sozVar()) { await bekle(60); if (ic !== this.karin.ic) return; } if (this.mesgul || this.asama !== 'yala' || ic !== this.karin.ic) return; yala2++; void soyle('yala2'); }
  async basla() {
    efekt('canlan'); void soyle('canlandi-bukalemun', 'ayni-yap', ...(duyuldu.has('yala') ? [] : (['yala'] as Soz[]))); await this.b.oynatKlip(KARELER.bukalemun!.ozel!); this.bosta();
  }
  private bosta() { this.asama = 'yala'; this.mesgul = false; this.bos = 0; this.ipucuSayisi = this.hatirlatma; this.isik(); const k = this.kuyruk; this.kuyruk = undefined; if (k) void this.kavanoz(k); }
  /** Yanılan çocukta yalnız işe yarayan kavanozlar parlar. */
  private isik() { const { ic, eksik } = this.karin; parlat(...(this.yanlis >= (this.kucuk ? 1 : 2) ? eksik : ANA_BOYALAR.filter((x) => !ic.includes(x)))); }

  async kavanoz(x: AnaBoya) {
    if (this.asama !== 'yala') { if (this.asama === 'bul') { void kavanoz.get(x)!.salla(); this.b.kipir(); } return; } if (this.mesgul) { if (!this.karin.ic.includes(x)) this.kuyruk = x; return; } this.bos = 0;
    const once = this.karin.ic, s = this.karin.yala(x); if (s === 'ayni') { void kavanoz.get(x)!.salla(); return void soyle('ayni-yala'); }
    this.mesgul = true; kalaniBirak(); parlat(); const { ic } = this.karin, agiz = rafAgzi(x); await this.b.yala(() => agiz, () => { efekt('dok'); void kavanoz.get(x)!.salla(); }, BOYA[x]);
    if (once.length) void soyle(renkSozu(sonuc(ic).id)); await this.b.renklen(BOYA[x], renkOf(ic), s === 'yanlis' ? 680 : undefined);
    if (s === 'tuttu') return this.saklan(); if (s === 'yanlis') await this.olmadi(); this.bosta(); if (s === 'yolda') void this.birDaha();
  }
  private async sozBitsin(ms: number) { for (let t = 0; t < ms && sozVar(); t += 60) await bekle(60); }
  /** İlk yanlışta gözlerini yumar, saklandığını sanır, Kino onu görür; sonrakilerde boya hemen burnunu gıdıklar. Hapşırınca son boya çıkar, Kino'nun burnuna uçar. Üç saniyeyi geçmez. */
  private async olmadi() {
    const [a, arala, b] = BUKALEMUN.saklan, [h, patla, son] = BUKALEMUN.hapsir, ilk = !this.yanlis++, x = this.karin.ic[this.karin.ic.length - 1]; this.kuyruk = undefined;
    if (ilk) await this.b.oynatKlip([a, b, 26], { i: arala, f: () => void soyle('goruyorum') }, true);
    await this.b.oynatKlip([ilk ? h + 3 : h + 12, son - 3, 27], { i: patla, f: () => {
      efekt('hapsu'); this.karin.hapsir(); const { ic } = this.karin; void this.b.bosal(ic.length ? renkOf(ic) : [...BEYAZ]); void this.sicrat(BOYA[x], this.b.agiz); if (!ilk) void soyle('kulak-kikir');
    } });
    if (this.kuyruk === x) this.kuyruk = undefined; // sabırsızca yeniden basılan aynı yanlış boya yalanmaz, ışıklar görünür
  }
  /** Aynı renk oldu: çizgisi de kaybolur, gözleri kâğıtta başka yere kayar. */
  private async saklan() {
    this.asama = 'gecis'; parlat(); await this.sozBitsin(1700); await oynat(620, (p) => this.b.gizle(p)); this.erken = false; void soyle('nereye'); await bekle(500); const { b } = this, d = KOSE[kez++ % KOSE.length];
    await b.git({ x: b.x + d.x, y: b.y + d.y, w: b.w * UZAKTA }, this.kucuk ? 1500 : 1100); b.kipir(); this.asama = 'bul'; this.mesgul = false; this.bos = 0; b.hat.yak(true); if (this.erken) void this.bulundu();
  }
  /** Dokunulan yer gözlere yakınsa bukalemun bulunur. */
  dokun(n: Nokta) {
    if (this.asama === 'yala') { if (!this.mesgul) this.b.kipir(); return; } const g = this.b.goz, yakin = Math.hypot(n.x - g.x, n.y - g.y) < 150;
    if (this.asama === 'gecis') { if (yakin && !this.karin.eksik.length) this.erken = true; return; } // gözler kayarken yakalayan çocuk da bulmuş sayılır
    if (yakin) return void this.bulundu(); efekt('kagit'); this.b.kipir(); this.bos = Math.max(this.bos, 2600);
  }
  private async bulundu() {
    this.asama = 'gecis'; const { b } = this, k = KARELER.bukalemun!; b.hat.yak(false); void soyle('buldun'); efekt('canlan'); await oynat(320, (p) => b.gizle(1 - p)); await b.oynatKlip(k.ozel!); this.birak(); this.bit();
  }
  /** Duran çocuk: önce bukalemun diliyle gösterir, sonra el; en sonunda söz. Bulunmayan gözler kendini gösterir. */
  private adim(dt: number) {
    if (this.mesgul || konusuyor() || this.asama === 'gecis') { this.bos = 0; return; } this.bos += dt; const { asama, bos } = this;
    if (asama === 'bul') { if (bos > 9500) void this.bulundu(); return; }
    if (bos > (this.kucuk ? 4200 : 7000) && this.ipucuSayisi === this.hatirlatma) { this.ipucuSayisi++; const g = this.karin.eksik[0], { x, y } = rafAgzi(g), b = bos; this.mesgul = true; parlat(g); void kavanoz.get(g)!.salla(); void this.b.ipucu({ x, y: y - 70 }).then(() => { this.mesgul = false; this.bos = b; this.isik(); const k = this.kuyruk; this.kuyruk = undefined; if (k) void this.kavanoz(k); }); }
    else if (bos > 12000) { this.hatirlatma = this.ipucuSayisi; this.bos = 0; void soyle(...this.soz()); }
  }
  /** Elin göstereceği yer. */
  el(): Nokta | undefined {
    if (this.mesgul) return; if (this.asama === 'bul') { const g = this.b.goz; return this.bos > 2600 ? { x: g.x, y: g.y + 44 } : undefined; } // el gözlerin altında durur, üstünü kapatmaz
    return this.asama === 'yala' && this.bos > (this.kucuk ? 6200 : 10000) ? rafYeri(this.karin.eksik[0]) : undefined;
  }
  soz(): Soz[] { return this.asama === 'bul' ? ['nereye'] : !this.karin.eksik.length ? [] : this.karin.ic.length ? ['yala2'] : ['ayni-yap', 'yala']; }
}
