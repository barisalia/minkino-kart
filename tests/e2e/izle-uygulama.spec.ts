import { expect, test, type Page } from '@playwright/test';
import { hataTopla, premiumSayfasi } from './yardimci';

// Oynatıcının kendi davranışı. Görüntü ve ses tarafında gerçek ağa hiç gidilmez.
type Deneme = { baslat: number; dur: number; basa: number; kur: number; hazir?: () => void; hata?: () => void; eski?: [() => void, () => void]; bitir?: () => void };
type Ortam = Window & { deneme: Deneme };
const oku = (page: Page) => page.evaluate(() => {
  const {baslat,dur,basa,kur} = (window as unknown as Ortam).deneme;
  return {baslat,dur,basa,kur};
});
const arka = (p: Page, arkada: boolean) => p.evaluate(a => {
  window.dispatchEvent(new CustomEvent('minkino:arkaplan',{detail:{arkada:a}}));
},arkada);
const hazir = (p: Page) => p.evaluate(() => (window as unknown as Ortam).deneme.hazir!());

test.beforeEach(async ({page}) => {
  await page.routeWebSocket(u => u.port === '5173' && u.searchParams.has('token'), () => {});
  await page.route(/https?:\/\/[^/]*youtube[^/]*\//, r => r.abort());
  await page.addInitScript(() => {
    const d: Deneme = { baslat:0, dur:0, basa:0, kur:0 };
    (window as unknown as Ortam).deneme = d;
    class Player {
      constructor(_yer: Element, ayar: {events:{onReady:()=>void;onError:()=>void;onStateChange:(e:{data:number})=>void}}) {
        d.kur++;
        if (d.hazir && d.hata) d.eski = [d.hazir, d.hata];
        d.hazir = ayar.events.onReady;
        d.hata = ayar.events.onError;
        d.bitir = () => ayar.events.onStateChange({data:0});
      }
      playVideo() { d.baslat++; }
      pauseVideo() { d.dur++; }
      seekTo() { d.basa++; }
    }
    Object.assign(window, { YT: { Player, PlayerState:{ENDED:0,PLAYING:1} } });
  });
});

test('Kilitli filmde Premium sayfası açılır, oynatıcı kurulmaz', async ({page}) => {
  const hatalar = hataTopla(page);
  await page.goto('./izle/?test=1&uygulama=ios&video=babanin-piknik-paketi');
  await page.locator('.iz-oynat').tap({ force: true });
  const ab = await premiumSayfasi(page);
  await ab.getByRole('button', { name: 'Kapat', exact: true }).tap();
  await expect(ab).toHaveCount(0);
  await expect(page.locator('.iz-oynat')).toBeVisible();
  expect((await oku(page)).kur).toBe(0);
  expect(hatalar).toEqual([]);
});

for (const [ad, sorgu] of [
  ['ücretsiz', 'uygulama=ios&video=kino-bisiklet'],
  ['üyelikli', 'uygulama=android&premium=1&video=babanin-piknik-paketi'],
  ['mağazasız', 'uygulama=ios&anahtar=yok&video=babanin-piknik-paketi'],
]) test('Çizgi film · '+ad+' · hazırlık ve izleme sırasında durdur, dokununca devam et', async ({page}) => {
  const hatalar = hataTopla(page);
  await page.goto('./izle/?test=1&'+sorgu);
  const dugme = page.locator('.iz-oynat');
  await dugme.tap({ force: true });
  await expect.poll(async () => (await oku(page)).kur).toBe(1);
  await arka(page,true);
  await hazir(page);
  await arka(page,false);
  expect((await oku(page)).baslat).toBe(0);
  await dugme.tap({ force: true });
  await expect(dugme).toBeHidden();
  expect((await oku(page)).baslat).toBe(1);
  const once = await oku(page);
  await arka(page,true);
  await arka(page,false);
  await expect(dugme).toBeVisible();
  expect((await oku(page)).dur).toBeGreaterThan(once.dur);
  expect((await oku(page)).baslat).toBe(1);
  await dugme.tap({ force: true });
  expect((await oku(page)).baslat).toBe(2);
  expect((await oku(page)).basa).toBe(once.basa);
  await page.evaluate(() => (window as unknown as Ortam).deneme.bitir!());
  await expect(dugme).toBeVisible();
  await dugme.tap({ force: true });
  expect((await oku(page)).basa).toBe(once.basa+1);
  expect((await oku(page)).kur).toBe(1);
  expect(hatalar).toEqual([]);
});

test('Çizgi film · hazır sinyali gelmezse tekrar dene, eski yanıtları yok say', async ({page}) => {
  const hatalar = hataTopla(page);
  await page.clock.install();
  await page.goto('./izle/?test=1&uygulama=ios&video=kino-bisiklet');
  const dugme = page.locator('.iz-oynat');
  const bulut = page.locator('.iz-bulut');
  await dugme.tap({ force: true });
  await expect.poll(async () => (await oku(page)).kur).toBe(1);
  await page.clock.fastForward(15_500);
  await expect(bulut).toBeVisible({timeout:2000});
  await expect(dugme).toBeEnabled();

  await dugme.tap({ force: true });
  await expect.poll(async () => (await oku(page)).kur).toBe(2);
  await page.evaluate(() => (window as unknown as Ortam).deneme.eski![0]());
  expect((await oku(page)).baslat).toBe(0);
  await expect(dugme).toBeDisabled();

  await hazir(page);
  await page.evaluate(() => (window as unknown as Ortam).deneme.eski![1]());
  await page.clock.fastForward(16_000);
  await expect(dugme).toBeHidden();
  await expect(bulut).toBeHidden();
  expect((await oku(page)).baslat).toBe(1);
  expect(hatalar).toEqual([]);
});

test('Çizgi film · ilk dokunma üyelik cevabından erken gelirse kilit göstermez', async ({page}) => {
  const hatalar = hataTopla(page);
  let birak!: () => void;
  const bekle = new Promise<void>(coz => { birak = coz; });
  await page.route('**/src/abonelik/sahte.ts*', async r => { await bekle; await r.continue(); });
  await page.goto('./izle/?test=1&uygulama=android&premium=1&video=babanin-piknik-paketi', {waitUntil:'domcontentloaded'});
  const dugme = page.locator('.iz-oynat');
  try {
    await dugme.tap({ force: true });
    await expect(dugme).toBeDisabled();
    await expect(page.locator('.ab-perde')).toHaveCount(0);
  } finally {
    birak();
  }
  await expect.poll(async () => (await oku(page)).kur).toBe(1);
  await hazir(page);
  await expect(dugme).toBeHidden();
  expect((await oku(page)).baslat).toBe(1);
  expect(hatalar).toEqual([]);
});
