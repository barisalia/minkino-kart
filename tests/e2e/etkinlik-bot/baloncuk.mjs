/** Baloncuk!: tablette baloncuğu parmakla götürür, basılı tutup büyütür; telefonda yalnız dokunur, baloncuk kendi süzülür. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { d, bekle, an, bas, cek, bos, son, en } = el(page, y), tel = en < 900, YER = { ordek: [1130, 1280], kep: [1580, 1340], zipzip: [2080, 1150] }, yer = (s) => s.balon.split(',').map(Number); await bos(); await an('bas', 300); let ilk = !tel;
  for (const n of en < 1100 && !tel ? ['zipzip', 'kep', 'ordek'] : ['ordek', 'kep', 'zipzip']) {
    for (let k = 0; k < 6 && !(await d()).oldu.split('+').includes(n); k++) {
      await bekle((s) => s.durum === 'bos' && s.mesgul === '0'); const p = await y.nokta(560, 1150); await page.mouse.move(...p); await page.mouse.down(); await page.waitForTimeout(n === 'zipzip' && !tel && !ilk ? 1600 : 60); await an('ufler', 200); await page.mouse.up(); let s = await bekle((q) => q.durum !== 'ufler');
      if (ilk) { ilk = false; await page.waitForTimeout(500); s = await d(); await cek(yer(s), [1900, 700]); s = await d(); await cek(yer(s), [2050, 1000], { dur: 500 }); await an('burun', 200); await bekle((q) => q.durum === 'bos', 8000); continue; }
      if (!tel) { await page.waitForTimeout(400); s = await d(); if (s.durum === 'ucar') await cek(yer(s), YER[n], { adim: 16, dur: 500 }); }
      await bekle((q) => q.durum === 'dolu', 9000); await an(n + '-icinde', 1500); s = await d(); await bas(...yer(s)); await an(n + '-dustu', 450); await bekle((q) => q.durum === 'bos'); await an(n + '-yerde', 900);
    }
  }
  await bekle((s) => s.oyun === 'son' && s.mesgul === '0'); await an('suru', 700); for (let i = 0; i < 24; i++) { const s = await d(); if (!s.kucuk) break; await bas(...s.kucuk.split(' ')[0].split(',').map(Number)); await page.waitForTimeout(220); if (i === 4) await an('patlar'); } await son();
};
