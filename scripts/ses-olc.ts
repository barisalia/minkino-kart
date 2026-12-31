/**
 * Konuşma kaydının ölçümü: 5 ms'lik karelerle başladığı ve bittiği yer, düzeyi, arada en uzun susma.
 * scripts/ingilizce-ses.ts kullanır; denemesi tests/unit/ses-olc.test.ts.
 */
export const HIZ = 44100;
const KARE_MS = 5;
/** Dosya sonundaki yalıtılmış tık: konuşmadan en az bu kadar sonra, en çok bu kadar uzun, dosya sonuna bu kadar yakın */
const TIK = { boslukMs: 100, boyMs: 45, kalanMs: 60, oran: 0.6 };

export interface Olcum { bas: number; son: number; konusmaMs: number; toplamMs: number; tepe: number; rmsDb: number; enUzunSusmaMs: number }

const db = (x: number) => 20 * Math.log10(Math.max(x, 1e-9));

export function olc(x: Float32Array): Olcum {
  const kare = Math.round(HIZ * KARE_MS / 1000);
  const n = Math.floor(x.length / kare);
  const rms = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let t = 0;
    for (let j = 0; j < kare; j++) t += x[i * kare + j] ** 2;
    rms[i] = Math.sqrt(t / kare);
  }
  const enYuksek = rms.reduce((a, b) => Math.max(a, b), 0);
  const esik = Math.max(0.0012, enYuksek * 0.015);
  // eşiği geçen kesintisiz parçalar [ilk kare, son kare]
  const parcalar: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    if (rms[i] <= esik) continue;
    const p = parcalar.at(-1);
    if (p && p[1] === i - 1) p[1] = i; else parcalar.push([i, i]);
  }
  if (!parcalar.length) throw new Error('kayıt sessiz');
  // ElevenLabs dosyanın en sonuna kimi zaman kısa bir tık bırakıyor. Konuşma sayılınca aradaki sessizlikle birlikte
  // kayıtta kalıyordu (YR-36: 82 kayıt). Sözcük sonundaki t, k, p patlaması bundan ayrılır: konuşmaya daha yakındır
  // ve dosyanın sonuna dayanmaz.
  if (parcalar.length > 1) {
    const [a, b] = parcalar.at(-1)!;
    const bosluk = (a - parcalar.at(-2)![1] - 1) * KARE_MS, boy = (b - a + 1) * KARE_MS, kalan = (n - 1 - b) * KARE_MS;
    const guc = Math.max(...rms.subarray(a, b + 1));
    if (bosluk >= TIK.boslukMs && boy <= TIK.boyMs && kalan <= TIK.kalanMs && guc <= enYuksek * TIK.oran) parcalar.pop();
  }
  let enUzun = 0;
  for (let i = 1; i < parcalar.length; i++) enUzun = Math.max(enUzun, parcalar[i][0] - parcalar[i - 1][1] - 1);
  const bas = parcalar[0][0] * kare, son = Math.min(x.length, (parcalar.at(-1)![1] + 1) * kare);
  let t = 0, tepe = 0;
  for (let i = bas; i < son; i++) { t += x[i] * x[i]; tepe = Math.max(tepe, Math.abs(x[i])); }
  return { bas, son, konusmaMs: Math.round(((son - bas) / HIZ) * 1000), toplamMs: Math.round((x.length / HIZ) * 1000), tepe, rmsDb: db(Math.sqrt(t / Math.max(1, son - bas))), enUzunSusmaMs: enUzun * KARE_MS };
}
