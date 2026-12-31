/**
 * Albüm defterinin ölçüleri (saf hesap; birim testi: tests/unit/album-yerlesim.test.ts). Çizim (assets/kartlar/album/sayfa-*.webp)
 * tek halkalık dilimdir: üst 250, halka aralığı 239, alt 95; sol 200, sağ 90 px. Boy hep tam halka sayısına denk gelir,
 * halkalar esnemez. Kartlar yaprağa sığmıyorsa küçülmek yerine sonraki yaprağa geçer.
 */
export const DILIM = { ust: 250, aralik: 239, alt: 95, sol: 200, sag: 90 } as const;
/** Yaprağın kartlara açık yeri: halka deliğinin sağı, krem yaprağın iç kenarları (çizim px) */
const IC = { ust: 194, sol: 190, sag: 46, alt: 54 };
export const YUVA_ORANI = 1.2;

export interface DefterOlcusu {
  en: number;
  boy: number;
  /** ekran px / çizim px */
  olcek: number;
  halka: number;
  sutun: number;
  sira: number;
  sayfa: number;
  yuva: number;
  ara: number;
  /** Çevirme düğmeleri defterin yanında mı, altında mı */
  yanda: boolean;
  /** Çizim dilimlerinin ekrandaki kalınlığı */
  kenar: { ust: number; sag: number; alt: number; sol: number };
  ic: { ust: number; sol: number; sag: number; alt: number };
}

export function defterOlc(W: number, H: number, adet: number, dugme = 64): DefterOlcusu {
  const yanda = W > H * 1.15;
  const enAz = Math.min(W, H) > 480 ? 104 : yanda ? 68 : 80;
  let son!: DefterOlcusu;
  for (let sayfa = 1; sayfa <= Math.max(1, adet); sayfa++) {
    const cok = sayfa > 1;
    let en = W - (cok && yanda ? 2 * (dugme + 8) : 0);
    const h = H - (cok && !yanda ? dugme + 8 : 0);
    const kaba = Math.min(en / 1300, h / 1300);
    const pay = (DILIM.ust + DILIM.alt) / DILIM.aralik;
    const halka = Math.max(3, Math.round(h / (DILIM.aralik * kaba) - pay));
    const aralik = 2 * Math.floor(h / (halka + pay) / 2);
    const olcek = aralik / DILIM.aralik;
    // dilimler tam ekran pikseline oturur: ek yerinde ince çizgi kalmaz
    const cift = (n: number) => 2 * Math.round((n * olcek) / 2);
    const kenar = { ust: cift(DILIM.ust), sag: cift(DILIM.sag), alt: cift(DILIM.alt), sol: cift(DILIM.sol) };
    const boy = kenar.ust + kenar.alt + halka * aralik;
    en = W - 4 * Math.ceil((W - Math.min(en, boy * 2.3)) / 4);
    const ara = Math.max(6, Math.round(22 * olcek));
    const ic = { ust: IC.ust * olcek + ara, sol: IC.sol * olcek + ara, sag: IC.sag * olcek + ara, alt: IC.alt * olcek + ara };
    const iw = en - ic.sol - ic.sag;
    const ih = boy - ic.ust - ic.alt;
    const tane = Math.ceil(adet / sayfa);
    let yuva = 0;
    let sutun = 1;
    let sira = tane;
    for (let c = 1; c <= tane; c++) {
      const r = Math.ceil(tane / c);
      const w = Math.min((iw - (c - 1) * ara) / c, (ih - (r - 1) * ara) / r / YUVA_ORANI, 190);
      if (w > yuva + 0.5) [yuva, sutun, sira] = [w, c, r];
    }
    yuva = Math.floor(yuva);
    son = { en, boy, olcek, halka, sutun, sira, sayfa: Math.max(1, Math.ceil(adet / (sutun * sira))), yuva, ara, yanda, ic, kenar };
    if (yuva >= enAz) return son;
  }
  return son;
}
