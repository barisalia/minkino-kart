/**
 * Boya Karıştır · Bukalemunun karnı (saf mantık): çocuk kâğıdın arkasını boyar, bukalemun boya yalayarak aynı renge gelir.
 * Oran sayılmaz, her boya bir kez yalanır: aynı boyalar her zaman aynı rengi verir.
 */
import { ANA_BOYALAR, type AnaBoya } from './renkler';
import { sonuc, type Boya } from './tezgah';

/** ayni: bu boya karnında var · tuttu: kâğıtla aynı renk · yolda: bir boya daha gerekir · yanlis: o renkte bu boya yok, hapşırınca çıkar */
export type Yalayis = 'ayni' | 'tuttu' | 'yolda' | 'yanlis';

export class Karin {
  ic: Boya = [];
  constructor(readonly arka: Boya) {}
  yala(b: AnaBoya): Yalayis {
    if (this.ic.includes(b)) return 'ayni';
    this.ic = [...this.ic, b]; if (sonuc(this.ic).id === sonuc(this.arka).id) return 'tuttu';
    return this.arka.includes(b) ? 'yolda' : 'yanlis';
  }
  /** Hapşırır: yalnız son (yanlış) boya çıkar, doğru yalanan kalır. */
  hapsir(): AnaBoya | undefined { const son = this.ic[this.ic.length - 1]; this.ic = this.ic.slice(0, -1); return son; }
  /** Kâğıdın rengi için yalanacak boyalar. */
  get eksik(): AnaBoya[] { return ANA_BOYALAR.filter((b) => this.arka.includes(b) && !this.ic.includes(b)); }
}
