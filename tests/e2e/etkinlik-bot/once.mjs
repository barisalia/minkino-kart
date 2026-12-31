/** Önce Sonra: iPad'de sürükleyerek kum-su-kalıp, kum-kalıp-su, su-kum-kalıp; telefonda dokunarak öbür üç sıra; küçük tablette kale çıkmaz, tırmığa dokunmaz: oyun kendi biter, bayrak çamura dikilir; sonra kale yapılır, bayrak kaleye geçer. */
const X = { K: 850, S: 1370, B: 1890, T: 1360 }, Y0 = 1290;
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 20000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const bos = (s) => s.mesgul === '0', en = page.viewportSize().width, parmak = en >= 1100;
  const kullan = async (h) => { const a = await y.nokta(X[h], Y0); if (!parmak) { await page.mouse.click(...a); return; } const b = await y.nokta(1360, 850); await page.mouse.move(...a); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10); await page.waitForTimeout(40); } await page.mouse.up(); };
  const izle = async (ad) => { for (let i = 0; i < 40; i++) { if (bos(await d())) break; await an(ad, 230); } };
  for (let i = 0; i < 40 && !bos(await d()); i++) await an('acilis', 160); await bekle(bos); await an('bas', 300);
  const l = page.__sira ?? (process.env.SIRA ? [process.env.SIRA] : en >= 1100 ? ['KSB', 'KBS', 'SKB'] : en < 900 ? ['SBK', 'BKS', 'BSK'] : ['SKB']);
  const yap = async (sira, i) => {
    if (i) { await bekle((s) => bos(s) && s.sira.length === 3); await kullan('T'); await bekle((s) => bos(s) && s.sira === ''); }
    for (const [j, h] of [...sira].entries()) { await bekle(bos); await kullan(h); await bekle((s) => s.sira === sira.slice(0, j + 1), 4000); await izle(sira.slice(0, j + 1)); await bekle((s) => bos(s) && (j < 2 || s.once !== 'sec')); }
    if (sira === 'KSB' && (await d()).bayrak !== 'kale') throw new Error('kale çıktı, bayrak kalede değil');
  };
  for (const [i, sira] of l.entries()) await yap(sira, i);
  await bekle((s) => s.once === 'bitti', 20000); await y.bekleBit(); await an('bitti', 200);
  const son = await d(), beklenen = l.at(-1) === 'KSB' ? 'kale' : l.at(-1); if (son.bayrak !== beklenen) throw new Error(`bayrak ${beklenen} yerine ${son.bayrak}`);
  if (en === 1024 || page.__sonra) { await yap('KSB', 1); await an('sonradan-kale', 200); }
};
