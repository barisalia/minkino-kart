/** Çek Çek!: iPad'de küçük, kocaman, kuyruk (parmakla çekerek); telefonda önce kocaman, yalnız dokunarak; küçük tablette önce kuyruk, bir kez de yarıda bırakarak. */
const X = { kucuk: 2230, kocaman: 1620, kuyruk: 960 }, CEKIS = { kucuk: 1, kocaman: 3, kuyruk: 2 }, Y0 = 1150;
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 15000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const bos = (s) => s.mesgul === '0', en = page.viewportSize().width, parmak = en >= 900;
  const cek = async (t, yol = 330) => { const a = await y.nokta(X[t], Y0), b = await y.nokta(X[t], Y0 - yol); await page.mouse.move(...a); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(a[0] + (b[0] - a[0]) * i / 12, a[1] + (b[1] - a[1]) * i / 12); await page.waitForTimeout(45); if (i === 8) await an(t + '-cekiyor'); } await page.waitForTimeout(500); await page.mouse.up(); };
  const dokun = async (t) => { const a = await y.nokta(X[t], Y0); await page.mouse.click(...a); };
  await bekle(bos); await an('bas', 300); let ilk = en < 1100 && parmak;
  for (const t of en > 1100 ? ['kucuk', 'kocaman', 'kuyruk'] : parmak ? ['kuyruk', 'kucuk', 'kocaman'] : ['kocaman', 'kuyruk', 'kucuk']) for (let n = 0; n < CEKIS[t]; n++) {
    await bekle(bos); if (ilk) { ilk = false; for (const yol of [70, -250]) { await cek(t, yol); await page.waitForTimeout(800); const s = await bekle(bos); if (s.oldu || s.kez !== '0') throw new Error('kısa ya da ters çekiş saydı ' + JSON.stringify(s)); } }
    // Kısa sonuç, çekiş bırakılmadan bitebilir: "meşgul" anı değil, değişen durum da sayılır.
    const once = await d(); if (parmak) await cek(t); else await dokun(t); await bekle((s) => s.mesgul === '1' || s.kez !== once.kez || s.oldu !== once.oldu, 4000); await an(t + '-' + n, 500);
    await bekle((s) => s.cek !== 'sec' || (bos(s) && (n + 1 === CEKIS[t] ? s.oldu.split('+').includes(t) : s.kez === String(n + 1))), 15000);
  }
  await bekle((s) => s.cek !== 'sec'); for (let i = 0; i < 6; i++) await an('son', 400); await y.bekleBit(); await an('bitti', 100);
};
