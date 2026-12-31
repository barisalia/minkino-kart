// 1.2 denetiminin iki görünür kusuru (25 Kasım 2026); ekran boyunu proje verir (ipad-yatay, telefon-yatay):
// 1) Dersler ekranında ilerlemesi olan adalar (Farm, Colors) iPad'de üst üste binen krem kutulara dönüşüyordu: iki kareli
//    sakinlere verilen sınıf başka bir ekranın krem kartıyla çakışıyordu. Seviye rozeti de ada adını örtüyordu.
// 2) Hikâye bandında sözcükler bitişik okunuyordu ("Kinohasaredballoon").
import { expect, test } from '@playwright/test';
import { hataTopla } from './yardimci';

const ANAHTAR = 'minkino-ingilizce-v1';

test('Dersler: ilerlemeli adaların sakinleri çizim olarak kalır, kart kutusuna dönüşmez; rozet adı örtmez', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./ingilizce/?test=1');
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({
    surum: 1, dersler: { 'ciftlik-1': 3, 'ciftlik-2': 3, 'ciftlik-3': 3, 'renkler-1': 1 },
    kelimeler: {}, cikartmalar: [], tekrar: { gun: '', adet: 0 }, gunler: [], tanisildi: true,
  })), ANAHTAR);
  await page.goto('./ingilizce/?test=1&ekran=adalar');
  const sakin = page.locator('.ing-ada[data-unite="ciftlik"] .ing-ada-sakin');
  await expect(sakin.first()).toBeVisible();
  await expect(page.locator('.ing-ada[data-unite="renkler"] .ing-ada-sakin').first()).toBeVisible();
  await page.waitForTimeout(900); // giriş hareketi biter

  const olcum = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.ing-ada-sahne')].map((sahne) => {
    const sb = sahne.getBoundingClientRect();
    return {
      ada: sahne.closest<HTMLElement>('.ing-ada')!.dataset.unite,
      resimler: [...sahne.querySelectorAll('img')].map((i) => {
        const cs = getComputedStyle(i), b = i.getBoundingClientRect();
        return { sinif: i.className, zemin: cs.backgroundColor, cerceve: cs.borderTopWidth, enOrani: b.width / sb.width, boyOrani: b.height / sb.height };
      }),
    };
  }));
  expect(olcum.length).toBeGreaterThanOrEqual(3);
  for (const { ada, resimler } of olcum) {
    for (const r of resimler) {
      expect(r.zemin, `${ada} ${r.sinif}`).toBe('rgba(0, 0, 0, 0)');
      expect(r.cerceve, `${ada} ${r.sinif}`).toBe('0px');
      // sakin, adanın sahne kutusunu doldurur ama taşmaz (nefes hareketi en çok %6 büyütür)
      expect(r.enOrani, `${ada} ${r.sinif}`).toBeLessThan(1.08);
      expect(r.boyOrani, `${ada} ${r.sinif}`).toBeLessThan(1.08);
    }
  }

  // komşu adaların etiketleri ayrı durur; seviye rozeti ada adının üstüne binmez
  const etiketler = await page.locator('.ing-ada-etiket').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
  for (let i = 0; i < etiketler.length; i++) for (let j = i + 1; j < etiketler.length; j++) {
    const a = etiketler[i], b = etiketler[j];
    const kesisir = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    expect(kesisir, `etiket ${i} / ${j}`).toBe(false);
  }
  const rozet = (await page.locator('.ing-ada[data-unite="ciftlik"] .ing-ada-seviye').boundingBox())!;
  const ad = await page.locator('.ing-ada[data-unite="ciftlik"] .ing-ada-etiket strong').evaluate((e) => {
    const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { top: b.top + b.height * 0.25, left: b.left };
  });
  // rozet adın yazı gövdesine (üst çeyreğin altına) inmez
  expect(rozet.y + rozet.height).toBeLessThanOrEqual(ad.top);
  expect(hatalar).toEqual([]);
});

test('Hikâye bandı: sözcükler arasında görünür boşluk var (en az .35em)', async ({ page }) => {
  const hatalar = hataTopla(page);
  // masal kendiliğinden akar (14 Aralık 2026); test kipinde sayfa ölçülemeden çevrilir, bu yüzden gerçek hızda açılır
  await page.goto('./ingilizce/?masal=renkler');
  const bant = page.locator('.ing-kur-bant strong').first();
  await expect(bant).toBeVisible({ timeout: 25000 });
  await page.waitForTimeout(1200); // bandın giriş hareketi ve sözcük yanması biter
  const { bosluklar, punto } = await bant.evaluate((st) => {
    // yerleşim ölçüsü (offset): söylenen sözcük o an büyüyor olabilir, büyüme boşluğu dar gösterir
    const soz = ([...st.children] as HTMLElement[]).filter((c) => !c.classList.contains('ing-bosluk')).map((c) => ({ top: c.offsetTop, left: c.offsetLeft, right: c.offsetLeft + c.offsetWidth }));
    // bant iki satıra kırılırsa yalnız aynı satırdaki komşular ölçülür
    return { bosluklar: soz.slice(1).flatMap((b, i) => (Math.abs(b.top - soz[i].top) < 4 ? [b.left - soz[i].right] : [])), punto: parseFloat(getComputedStyle(st).fontSize) };
  });
  expect(bosluklar.length).toBeGreaterThanOrEqual(3);
  for (const b of bosluklar) expect(b / punto).toBeGreaterThanOrEqual(0.35);
  expect(hatalar).toEqual([]);
});
