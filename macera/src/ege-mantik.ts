/**
 * "Şşş, Lokum Uyuyor!" oyun mantığı (DOM'suz, birim testli: tests/unit/macera-ege.test.ts): yaş ayarı, mama soğutma,
 * ninni notaları, beşik sallama. Ses algılama eşiklerine dokunulmaz (ekip/SES-SISTEMI.md): kolaylık yalnız oyunun
 * hızından ve kurallarından verilir.
 */
import NINNI_JSON from '../../assets/muzik/ninni.json';
import type { Nota } from './sarki';

/** 3-4 yaş grubu mu (5-6: büyük grup) */
export const kucukMu = (yas: number) => yas <= 4;

/** 5-6 yaşta sert üflenirse mama uçar, uçak daha uzun dolaşır, kuklayı sesin inceliği seçer, daha çok yıldız yanar */
export const egeAyar = (yas: number) => ({ yavasUfle: !kucukMu(yas), yildiz: kucukMu(yas) ? 5 : 7 });

/** Bu kadar saniye dokunulmazsa ipucu */
export const IPUCU_SURE = 5;

// ---------------------------------------------------------------- mama
/** Üfleme gücü bu değerin üstündeyse "sert" (5-6 yaş); algılama eşiği değil, oyunun yorumu (0.85 → 0.92) */
export const SERT_GUC = 0.92;
/** Bu kadar süre sert üflenirse mama kaşıktan fırlar (sn; 0.3 → 0.5). Bir kez fırlayınca bir daha fırlamaz. */
export const SERT_SURE = 0.5;
/** Buhar sönme hızı (saniyede): yavaş üflemede de dolar; kolaylık buradan (0.45 + 0.55g → 0.6 + 0.7g) */
export const buharSonme = (guc: number) => 0.6 + guc * 0.7;

// ---------------------------------------------------------------- ninni
/**
 * Ninni Gemini (Lyria) kaydıdır; notaları kayıttan ölçüldü (assets/muzik/ninni.json). Oyunda kayıt çalar; kayıt
 * çalınamazsa müzik kutusu bu notaları sırayla verir.
 */
interface NinniHece {
  hece: string;
  satir: number;
  basla_ms: number;
  bitir_ms: number;
  midi: number;
  vurus: number;
  tahmini?: boolean;
}
const NINNI_KAYIT = NINNI_JSON as { bpm: number; baslangic_ms: number; sure_ms: number; heceler: NinniHece[] };
/** Kayıttaki dize sayısı */
export const NINNI_DIZE = new Set(NINNI_KAYIT.heceler.map((x) => x.satir)).size;

/** Ninninin ilk `dize` dizesi, kayıttaki notalar ve zamanlarla (basMs: kayıttaki başlangıç, sureMs: sonraki heceye) */
export function ninni(dize = NINNI_DIZE): Nota[] {
  const vurusMs = 60000 / NINNI_KAYIT.bpm;
  const H = NINNI_KAYIT.heceler;
  const ilk = H[0].basla_ms;
  return H.filter((x) => x.satir < dize).map((x, i) => {
    const sonraki = H[i + 1];
    const son = sonraki && sonraki.satir === x.satir ? sonraki.basla_ms : x.bitir_ms;
    return { midi: x.midi, vurus: x.vurus, hece: x.hece, satir: x.satir, bas: (x.basla_ms - ilk) / vurusMs, basMs: x.basla_ms, sureMs: Math.max(120, son - x.basla_ms) };
  });
}
// ---------------------------------------------------------------- beşik sallama
/**
 * Beşiği parmakla sağa-sola sürükleme: her yön değişimi bir salınım (bir nota). Titreme sayılmasın diye yön
 * değişmeden önce en az `enAz` piksel gidilmiş olmalı.
 */
export class Salinim {
  private yon = 0;
  private yol = 0;
  sayi = 0;
  constructor(private enAz = 22) {}
  /** dx: bu hareketteki yatay kayma (px). Salınım tamamlandıysa true */
  hareket(dx: number): boolean {
    if (!dx) return false;
    const y = Math.sign(dx);
    if (y === this.yon || this.yon === 0) {
      this.yon = y;
      this.yol += Math.abs(dx);
      return false;
    }
    // yön değişti
    const tamam = this.yol >= this.enAz;
    this.yon = y;
    this.yol = Math.abs(dx);
    if (tamam) this.sayi++;
    return tamam;
  }
  sifirla() {
    this.yon = 0;
    this.yol = 0;
    this.sayi = 0;
  }
}

// ---------------------------------------------------------------- burun
/** Burnu tutma süresi (sn): parmak bu kadar basılı kalırsa hapşırık tutulur */
export const BURUN_TUT = 1.2;
