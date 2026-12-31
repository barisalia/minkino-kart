/** Kelebeğin Kanadı: kelebek seçilir, sol kanat süslenir, sağ kanat kapatılır, sonra eksikler ayna gibi konur. */
export default async (page, y) => {
  const d = () => page.evaluate(() => window.__kel()), kart = (b) => y.kutu(`.kartlar [data-ad=${b}]`);
  await y.dek(async () => (await d()).asama === 'susle', async () => { const q = await d(); if (!q.mesgul) await y.bas(await y.nokta(...q.bos[page.__kelebek ?? 1])); }, 500);
  for (const [n, [b, x, z]] of (page.__desen ?? [['yildiz', -430, -230], ['kalp', -260, 90], ['ay', -330, 330]]).entries()) await y.dek(async () => (await d()).n > n, async () => { const q = await d(); if (!q.mesgul) await y.tasi(await kart(b), await y.nokta(q.orta[0] + x, q.orta[1] + z)); }, 500);
  await y.dek(async () => (await d()).asama === 'ayna', async () => { const [x, z] = (await d()).orta; await y.tasi(await y.nokta(x + 450, z - 100), await y.nokta(x - 300, z - 100)); }, 700);
  await y.dek(y.bitti, async () => { const q = await d(); if (!q.mesgul && q.eksik?.length) { const e = q.eksik[0]; await y.tasi(await kart(page.__yanlis?.() ?? e.b), await y.nokta(...e.yer)); } }, 400, 60000);
};
