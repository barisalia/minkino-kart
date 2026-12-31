/** Her vaka için kısa bir dokunuş sesi. Doğru harekette yükselen beş ses
 * aynı diziden seçilir. Bitişte daha uzun bir kuyruk duyulur. */
const renkler: Readonly<Record<string, readonly [number, number, number]>> = {
  // temel frekans (Hz), başlangıç perdesi çarpanı, sönme süresi (sn)
  karin: [261.63, 0.78, 0.15],   // yuvarlak, alçak
  bocek: [523.25, 0.76, 0.09],   // kanat kıpırtısı
  kanat: [392, 1.12, 0.15],
  kuzu: [329.63, 1.38, 0.10],    // yumuşak pıt
  cingirak: [440, 1.01, 0.22],   // çınlayan metal
  hickirik: [349.23, 0.54, 0.13], // kabarcık
};
const dizi = [0, 2, 4, 7, 9] as const;

export function tiniPlani(oyun: string, oran: number) {
  const [temel, bas, sure] = renkler[oyun] ?? [392, 1, 0.12];
  const ilerleme = Number.isFinite(oran) ? Math.max(0, Math.min(1, oran)) : 0;
  const ses = dizi[Math.floor(ilerleme * (dizi.length - 1))];
  const hz = temel * 2 ** (ses / 12);
  return { hz, ilk: hz * bas, sure: sure + (ilerleme === 1 ? 0.08 : 0), ust: oyun === 'cingirak' ? 2.72 : 2 };
}
