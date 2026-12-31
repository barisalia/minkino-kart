import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';
import { asama } from '../../canlan/src/rota';
import { izgara } from '../../canlan/src/gok-tahtasi';

test.beforeEach(async ({ page }) => {
  await page.routeWebSocket(u => u.port === '5173' && u.searchParams.has('token'), () => {});
});
const yildiz = (page: Page, x: number, y: number) => page.locator('.gy-nokta[data-p="' + x + ',' + y + '"]');
const adet = (page: Page, sayi: number) => expect(page.locator('.gy-ekran')).toHaveAttribute('data-adet', String(sayi));
const ac = async (page: Page, yas: number) => {
  await page.goto('./canlan/?onizleme=1&ekran=yildiz-rotasi&yas=' + yas);
  await page.locator('.yr-serbest').tap();
  await expect(page.locator('.gy-ekran')).toBeVisible();
};
async function merkez(page: Page, x: number, y: number): Promise<[number,number]> {
  const r = await yildiz(page, x, y).boundingBox();
  return [r!.x + r!.width / 2, r!.y + r!.height / 2];
}
for (const yas of [3,4,5]) {
  test('Gökyüzüm ' + yas + ' yaşta çiz, çal, sayfa değiştir, uygulamayı yeniden aç', async ({page}) => {
    const hatalar = hataTopla(page);
    const { sutun, satir } = izgara(asama(yas));
    await ac(page, yas);
    await expect(page.locator('.gy-nokta')).toHaveCount(sutun * satir);
    await expect(page.locator('.gy-cal')).toBeDisabled();
    await yildiz(page,0,0).tap();
    await yildiz(page,0,0).tap();
    await adet(page,1);
    await expect(page.locator('.gy-cal')).toBeDisabled();
    await yildiz(page,sutun-1,satir-1).tap();
    await yildiz(page,0,satir-1).tap();
    await yildiz(page,0,0).tap();
    await adet(page,4);
    const iz = page.locator('.gy-ag polyline');
    const sekil = await iz.getAttribute('points');
    await page.locator('.gy-cal').tap();
    await expect(page.locator('.gy-ag .yr-roket')).toBeVisible();
    await expect(page.locator('.gy-geri-al')).toBeDisabled();
    await yildiz(page,1,1).tap();
    await adet(page,4);
    await page.locator('.gy-sonra').tap();
    await expect(page.locator('.gy-ag .yr-roket')).toBeHidden();
    await adet(page,0);
    await yildiz(page,1,0).tap();
    await page.locator('.gy-once').tap();
    await expect(iz).toHaveAttribute('points',sekil!);
    await page.locator('.gy-sil').tap();
    await adet(page,0);
    await page.locator('.gy-geri-al').tap();
    await expect(iz).toHaveAttribute('points',sekil!);
    await page.locator('.gy-geri-al').tap();
    await adet(page,3);
    await page.reload();
    await page.locator('.yr-serbest').tap();
    await adet(page,3);
    await page.locator('.gy-once').tap();
    await adet(page,0);
    await page.locator('.gy-once').tap();
    await adet(page,1);
    await page.locator('.gy-don').tap();
    await expect(page.locator('.yr-mino')).toBeVisible();
    await expect(page.locator('.yr-ust .ses-dugme')).toHaveCount(1);
    expect(hatalar).toEqual([]);
  });
}

test('Yarıda kesilen sürükleme, hızlı çizgi ve dersteki komut birbirinden bağımsız', async ({page}) => {
  const hatalar = hataTopla(page);
  await page.goto('./canlan/?onizleme=1&ekran=yildiz-rotasi&yas=5');
  await page.locator('.yr-yon[data-yon="2"]').tap();
  await page.locator('.yr-serbest').tap();
  await yildiz(page,0,4).tap();
  await page.locator('.gy-tahta').evaluate(el => {
    el.addEventListener('pointerdown', e => {
      (el as HTMLElement).dataset.testId = String((e as PointerEvent).pointerId);
    }, { once:true });
  });
  await page.mouse.move(...await merkez(page,1,0));
  await page.mouse.down();
  await page.mouse.move(...await merkez(page,5,4), {steps:1});
  await adet(page,6);
  await page.locator('.gy-tahta').evaluate(el => {
    el.dispatchEvent(new PointerEvent('pointercancel', { pointerId:Number((el as HTMLElement).dataset.testId), bubbles:true }));
  });
  await page.mouse.up();
  await adet(page,1);
  await page.mouse.move(...await merkez(page,0,4));
  await page.mouse.down();
  await page.mouse.move(...await merkez(page,7,4), {steps:1});
  await page.mouse.up();
  await adet(page,8);
  await page.locator('.gy-cal').tap();
  await expect(page.locator('.gy-ag .yr-nota')).toHaveCount(1);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('minkino:geri', {cancelable:true})));
  await expect(page.locator('.gy-ekran')).toHaveCount(0);
  await expect(page.locator('.yr-firla')).toBeEnabled();
  await page.locator('.yr-firla').tap();
  await expect(page.locator('.yr-ekran')).toHaveAttribute('data-adim','1');
  await page.locator('.yr-serbest').tap();
  await adet(page,8);
  await page.keyboard.press('Escape');
  await expect(page.locator('.yr-ekran')).toHaveAttribute('data-adim','1');
  expect(hatalar).toEqual([]);
});

test('Hareket azaltıldığında klavyeyle çizilen yıldızlar roketi kaydırmadan çalar', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('minkino-dil', 'en'));
  await ac(page,4);
  await expect(page.locator('.gy-baslik')).toContainText('My sky');
  await yildiz(page,1,1).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await adet(page,2);
  await page.locator('.gy-cal').tap();
  await expect(page.locator('.gy-ag .yr-nota')).toHaveCount(1);
  await expect(page.locator('.gy-ag .yr-roket')).toBeHidden();
  await expect(page.locator('.gy-cal')).toHaveAttribute('aria-pressed','false');
  await page.keyboard.press('Backspace');
  await adet(page,1);
  await expect(page.locator('.gy-cal')).toBeDisabled();
});

for (const yas of [3,4,5]) {
  test('İkiz uçuş · ' + yas + ' yaş · kendi çiziminden eş bulma, iki roket, yeniden ve dönüş', async ({page}, info) => {
    const hatalar = hataTopla(page);
    const kucuk = info.project.name === 'telefon-yatay' && yas === 3;
    if (kucuk) {
      await page.setViewportSize({width:568,height:320});
      await page.addInitScript(() => localStorage.setItem('minkino-dil','en'));
    }
    if (info.project.name === 'ipad-yatay' && yas === 4) await page.setViewportSize({width:768,height:1024});
    await ac(page, yas);
    const {sutun, satir} = izgara(asama(yas));
    const w = sutun - 1;
    const yol = [[0,1],[1,0],[1,2],[0,3]].slice(0,satir-1);
    const gok = page.locator('.gy-ag');
    const oyun = page.locator('.gy-eslestir');
    await expect(page.locator('.gy-ikiz')).toBeHidden();
    for (const [x,y] of yol) await yildiz(page,x,y).tap();
    await adet(page,yol.length);
    const yazi = () => gok.locator('polyline').first().getAttribute('points');
    const kayit = () => page.evaluate(tur => localStorage.getItem('minkino-gokyuzum-v1-' + tur),asama(yas));
    const once = await kayit();
    await page.locator('.gy-ikiz').tap();
    await expect(oyun.locator('.gy-baslik')).toContainText(kucuk ? 'Twin flight' : 'İkiz uçuş');
    await expect(page.locator('.gy-sil')).toBeHidden();
    await yildiz(page, w, 0).tap();
    await expect(yildiz(page,w,1)).toHaveClass(/ikiz-bul/);
    await expect(yildiz(page,0,1)).toHaveClass(/ikiz-kaynak/);
    await page.keyboard.press('Backspace');
    for (const [x,y] of yol) {
      await expect(yildiz(page,x,y)).toHaveClass(/ikiz-kaynak/);
      await yildiz(page,w-x,y).tap();
      await expect(yildiz(page,w-x,y)).toHaveClass(/ikiz-es/);
    }
    await expect(gok.locator('.yr-roket:visible')).toHaveCount(2);
    await expect(gok.locator('.ikiz-yol')).toHaveAttribute('points', yol.map(([x,y])=>[w-x,y].join(',')).join(' '));
    const fark = await gok.evaluate(e => {
      const r = e.getBoundingClientRect();
      const [a,b] = [...e.querySelectorAll<HTMLElement>('.yr-roket')].map(g=>g.getBoundingClientRect());
      return Math.max(Math.abs(a.x+a.width/2 + b.x+b.width/2 - r.left-r.right),Math.abs(a.y+a.height/2 - b.y-b.height/2));
    });
    expect(fark).toBeLessThan(1);
    await expect(gok.locator('.yr-roket:visible')).toHaveCount(0, {timeout:7500});
    await page.locator('.gy-cal').tap();
    await expect(gok.locator('.yr-roket:visible')).toHaveCount(2);
    await page.locator('.gy-yine').tap();
    await expect(gok.locator('.yr-roket:visible')).toHaveCount(0);
    await expect(yildiz(page,0,1)).toHaveClass(/ikiz-kaynak/);
    await page.evaluate(() => { window.dispatchEvent(new CustomEvent('minkino:geri',{cancelable:true})); });
    await expect(oyun).toHaveCount(0);
    await expect(gok.locator('.yr-roket')).toHaveCount(1);
    expect(await yazi()).toBe(yol.map(p=>p.join(',')).join(' '));
    expect(await kayit()).toEqual(once);
    await ac(page,yas);
    await adet(page,yol.length);
    expect(await yazi()).toBe(yol.map(p=>p.join(',')).join(' '));
    expect(hatalar).toEqual([]);
  });
}

test('İkiz uçuş · orta sütun, yatay ayna, az hareket, klavye ve yarım turdan çıkış', async ({page}) => {
  const hatalar = hataTopla(page);
  await page.emulateMedia({reducedMotion:'reduce'});
  await ac(page,3);
  await yildiz(page,2,0).press('Enter');
  await yildiz(page,2,1).press('Enter');
  await page.locator('.gy-ikiz').press('Enter');
  const eksen = page.locator('.ikiz-eksen');
  await expect(eksen).toHaveAttribute('y1','1');
  await expect(eksen).toHaveAttribute('y2','1');
  await page.locator('.gy-ip').press('Enter');
  await expect(yildiz(page,2,2)).toHaveClass(/ikiz-bul/);
  await yildiz(page,2,2).press('Enter');
  await expect(page.locator('.gy-ag .yr-nota')).toHaveCount(2);
  await expect(page.locator('.gy-ag .yr-roket:visible')).toHaveCount(0);
  await page.locator('.gy-yine').press('Enter');
  await yildiz(page,2,2).press('Enter');
  await page.keyboard.press('Escape');
  await expect(page.locator('.gy-ikiz')).toBeVisible();
  await expect(page.locator('.gy-ikiz')).toBeFocused();
  await page.waitForTimeout(900);
  await expect(page.locator('.gy-cal')).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('.gy-ag .yr-nota')).toHaveCount(0);
  await adet(page,2);
  expect(hatalar).toEqual([]);
});
