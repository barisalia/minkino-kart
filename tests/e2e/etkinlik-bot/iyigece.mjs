/** 68 İyi Geceler: bütün komik yolları dener (karanlıkta pijama, gündüz kıyafetiyle yatak, çikolatalı yastık, karanlıkta fırça), sonra uyutur. */
const FIRCA = [640, 455], PIJAMA = [480, 950], KENDI = [950, 1000], YATAK = [1800, 1100], LAMBA = [1272, 520], AYI = [440, 520];
export default async (page, y) => {
  const durum = () => page.evaluate(() => { const s = document.querySelector('#acik-sayfa .sahne'), g = (e) => [...e.querySelectorAll('img:not(.yer-golge)')].find((r) => r.style.opacity === '1')?.src.split('/').pop().replace('.webp', ''); const k = [...s.querySelectorAll('.kisi')].filter((e) => e.style.visibility !== 'hidden').map(g); return { h: s.dataset.gece, k: k.join(' '), kay: new DOMMatrix(getComputedStyle(s.querySelector('.dunya')).transform).e }; });
  const bekle = async (ne) => { for (let i = 0; i < 150; i++) { const d = await durum(); if (d.h === 'hazir' && d.k.includes(ne)) return; await page.waitForTimeout(100); } throw new Error(`beklenen: ${ne}, olan: ${JSON.stringify(await durum())}`); };
  const kay = (await durum()).kay, sol = ([a, b]) => y.nokta(a + kay, b), lamba = async () => { await y.bas(await y.nokta(...LAMBA)); await page.waitForTimeout(500); };
  const ver = async (a, b) => { await y.tasi(await a, await y.nokta(...b)); await page.waitForTimeout(400); };
  await bekle('gun-ciko'); await lamba(); await page.waitForTimeout(1300); await ver(sol(PIJAMA), KENDI); await bekle('kafada'); await page.waitForTimeout(1500); await lamba(); await bekle('gun-ciko');
  await ver(y.nokta(...KENDI), YATAK); await bekle('gun-ciko'); await ver(sol(PIJAMA), KENDI); await bekle('pij-ciko');
  await ver(y.nokta(...KENDI), YATAK); await bekle('pij-ciko'); await lamba(); await ver(sol(FIRCA), KENDI); await bekle('pij-ciko'); await lamba();
  await y.bas(await sol(FIRCA)); await page.waitForTimeout(500); await y.bas(await y.nokta(...KENDI)); await page.waitForTimeout(400); await bekle('pij-temiz');
  await ver(y.nokta(...KENDI), YATAK); await bekle('uyanik'); await page.waitForTimeout(2500); await lamba(); await bekle('tekgoz'); await page.waitForTimeout(900); await ver(sol(AYI), YATAK); await bekle('sarilir');
};
