import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

const ekran = '.ka:not(.cikiyor)';
const sec = (page: Page, id: string) => page.locator(ekran + ' [data-sec="' + id + '"]').tap();

async function sinirlar(page: Page) {
  const hata = await page.locator(ekran + ' button:visible, ' + ekran + ' .ka-gorev:visible').evaluateAll((els) =>
    els.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.top < -1 || r.left < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1 ||
        !el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }).map((el) => el.className));
  expect(hata).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await page.routeWebSocket((u) => u.port === '5173' && u.searchParams.has('token'), () => {});
});

for (const yas of [3, 4, 5]) {
  test('Kardan Arkadaş · yaş ' + yas + ' · albümden yapım, ses, geri alma ve kayıt', async ({page}) => {
    test.setTimeout(90000);
    const hatalar = hataTopla(page);
    await page.addInitScript((yas) => localStorage.setItem('minkino-kartlar-v1', JSON.stringify({yas})), yas);
    await page.goto('./giysin/?onizleme=1&ekran=album&album=kis');
    await page.locator('.ka-giris').tap();
    const ka = page.locator(ekran);
    await expect(ka).toHaveAttribute('data-yas', String(yas));
    await expect(page.locator('.gy-album')).toHaveCount(0);
    await sinirlar(page);
    await sec(page, 'orta');
    await expect(ka).toHaveAttribute('data-sira', '0');
    await expect(ka.locator('.ka-ipucu')).toHaveAttribute('data-sec', 'buyuk');
    const src = (await ka.locator('[data-sec=buyuk]').boundingBox())!;
    const dst = (await ka.locator('.ka-oyun').boundingBox())!;
    const el = await page.context().newCDPSession(page);
    const parmak = { x: src.x + src.width / 2, y: src.y + src.height / 2, id: 0 };
    const hedef = { x: dst.x + dst.width / 2, y: dst.y + dst.height * 0.8, id: 0 };
    for (const iptal of [true, false]) {
      await el.send('Input.dispatchTouchEvent',{ type:'touchStart', touchPoints:[parmak] });
      await el.send('Input.dispatchTouchEvent',{ type:'touchMove', touchPoints:[hedef] });
      await expect(ka.locator('.ka-surukle')).toHaveCount(1);
      if (iptal) {
        await el.send('Input.dispatchTouchEvent',{ type:'touchStart', touchPoints:[hedef,{...parmak,id:1}] });
        await el.send('Input.dispatchTouchEvent',{ type:'touchCancel', touchPoints:[] });
        await expect(ka).toHaveAttribute('data-sira','0');
      } else await el.send('Input.dispatchTouchEvent',{ type:'touchEnd', touchPoints:[] });
      await expect(ka.locator('.ka-surukle')).toHaveCount(0);
    }
    await el.detach();
    await expect(ka).toHaveAttribute('data-sira','1');
    await sec(page, 'orta');
    await page.evaluate(() => window.dispatchEvent(new Event('minkino:geri',{cancelable:true})));
    await page.locator('.gy-album .ka-giris').tap();
    await expect(ka).toHaveAttribute('data-sira','2');
    await sec(page, 'kucuk');
    await sinirlar(page);
    for (const id of ['atki', 'dal', 'havuc']) await sec(page, id);
    await sinirlar(page);
    await sec(page, 'yildiz');
    await expect(ka).toHaveAttribute('data-sira','6');
    await ka.locator('.ka-dinle').tap();
    await expect(ka.locator('.ka-kural .ka-yandi').first()).toBeVisible();
    for (const id of ['dugme', 'yildiz', 'dugme', 'yildiz'].slice(0, yas - 1)) await sec(page, id);
    await sec(page, 'sapka');
    await ka.locator('.ka-geri-al').tap();
    await expect(ka.locator('.ka-kus')).toHaveCount(0);
    await sec(page, yas === 4 ? 'sapka' : 'bere');
    await expect(ka.locator('.ka-foto')).toBeVisible();
    await sinirlar(page);
    const fark = await ka.evaluate((e) => {
      const r = e.querySelector('.ka-kus')!.getBoundingClientRect();
      const dal = e.querySelector('[data-parca=dal]:not(.ka-sol)')!.getBoundingClientRect();
      return Math.abs((r.top+r.height*443/500) - (dal.top+dal.height*.64));
    });
    expect(fark).toBeLessThan(4);
    await ka.locator('.ka-kus').tap();
    await expect(ka.locator('[data-dugme="0"].ka-yandi')).toBeVisible();
    await ka.locator('.ka-foto').tap();
    await expect(ka).toHaveAttribute('data-adim','album');
    await sinirlar(page);
    await ka.locator('.ka-geri').tap();
    await expect(page.locator('.ka-giris[data-hatira="1"] [data-dugme]')).toHaveCount(yas - 1);
    await page.reload();
    const kayit = await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-giysin-v1')!));
    expect(kayit.kar[yas].tur).toBe(1);
    expect(kayit.kar[yas].fotograf.at(-1)).toBe(yas === 4 ? 'sapka' : 'bere');
    expect(kayit.tur).toBe(0);
    expect(kayit.album).toEqual(['kis']);
    await page.locator('.ka-giris').tap();
    await expect(ka).toHaveAttribute('data-sira','0');
    await ka.locator('.ka-hatira').tap();
    await expect(ka.locator('[data-dugme]')).toHaveCount(yas - 1);
    await expect(ka.locator('[data-parca=' + (yas === 4 ? 'sapka' : 'bere') + ']')).toBeVisible();
    await ka.locator('.ka-tekrar').tap();
    await expect(ka).toHaveAttribute('data-sira','0');
    await expect(ka.locator('.ka-kus')).toHaveCount(0);
    expect(hatalar).toEqual([]);
  });
}

test('Kardan Arkadaş · kış finalinden giriş, küçük ekranda İngilizce ve azaltılmış hareket', async ({page}) => {
  test.setTimeout(75000);
  await page.addInitScript(() => localStorage.setItem('minkino-dil', 'en'));
  await page.setViewportSize({width:568,height:320});
  await page.emulateMedia({reducedMotion:'reduce'});
  const hatalar = hataTopla(page);
  await page.goto('./giysin/?test=1&ekran=disari&mevsim=kis&guvenli=0,18,12,18');
  const giris = page.locator('.gy-son .ka-giris');
  await expect(giris).toHaveAccessibleName('Snow Friend', {timeout:25000});
  await giris.tap();
  await expect(page.locator('.gy-son')).toHaveCount(0);
  await sinirlar(page);
  await expect(page.locator('.ka-kar i')).toHaveCount(0);
  await expect(page.locator('.ka-gorev')).toHaveText('Biggest first');
  await page.getByRole('button',{ name: 'Large snowball' }).press('Enter');
  await expect(page.locator(ekran)).toHaveAttribute('data-sira','1');
  expect(hatalar).toEqual([]);
});

for (const yas of [3, 4, 5]) {
  test('Kuşlarla çal · ' + yas + ' yaş · söyleneni tekrarla, kendi ezgini sakla, fotoğrafta yeniden dinle', async ({page}, info) => {
    test.setTimeout(85000);
    const hatalar = hataTopla(page);
    const kucuk = info.project.name === 'telefon-yatay' && yas === 3;
    const dikey = info.project.name === 'ipad-yatay' && yas === 4;
    if (kucuk) await page.setViewportSize({width:568,height:320});
    if (dikey) await page.setViewportSize({width:768,height:1024});
    if (kucuk) await page.emulateMedia({ reducedMotion: 'reduce' });
    const desen = ['dugme', 'yildiz', 'dugme', 'yildiz'].slice(0, yas - 1);
    const cevap = ['yildiz', 'yildiz', 'dugme', 'dugme'].slice(0, yas - 1);
    await page.addInitScript(({yas, desen, kucuk}) => {
      if (localStorage.getItem('minkino-giysin-v1')) return;
      if (kucuk) localStorage.setItem('minkino-dil','en');
      const ayarlar = kucuk ? { seviye: 0, konusma:false, efekt:false, muzik:false } : {konusma:false};
      localStorage.setItem('minkino-kartlar-v1', JSON.stringify({yas, ayarlar}));
      const adimlar = ['buyuk','orta','kucuk','havuc','atki','dal', ...desen,'bere'];
      localStorage.setItem('minkino-giysin-v1', JSON.stringify({album:['kis'],kar:{[yas]:{tur:0,adimlar}}}));
    }, { yas, desen, kucuk });
    const ka = page.locator(ekran);
    const asama = (adim: string) => expect(ka).toHaveAttribute('data-duet', adim, {timeout:8500});
    const cal = (d: string) => ka.locator('[data-nota=' + d + ']').tap();
    const arka = (arkada: boolean) => page.evaluate(arkada => {
      window.dispatchEvent(new CustomEvent('minkino:arkaplan', {detail:{arkada}}));
    }, arkada);
    await page.goto('./giysin/?onizleme=1&ekran=kar' + (kucuk ? '&guvenli=0,22,14,22' : ''));
    await ka.locator('.ka-foto').tap();
    await sinirlar(page);
    await ka.locator('.ka-sarki').tap();
    await asama('dinle');
    await expect(ka.locator('[data-nota=dugme]')).toBeDisabled();
    await expect(ka.locator('.ka-otuyor')).toBeVisible();
    await arka(true);
    await expect(ka.locator('.ka-otuyor')).toBeHidden();
    await arka(false);
    await asama('sende');
    await sinirlar(page);
    await cal('dugme');
    await cal('dugme');
    await expect(ka.locator('.ka-tamam')).toHaveCount(1);
    await expect(ka.locator('[data-nota=yildiz]')).toHaveClass(/ka-ipucu/);
    await ka.locator('.ka-duy').tap();
    await asama('sende');
    await expect(ka.locator('.ka-tamam')).toHaveCount(1);
    for (const d of desen.slice(1)) await cal(d);
    await asama('beste');
    await sinirlar(page);
    await expect(ka.locator('.ka-kus')).toHaveCount(2);
    const fark = await ka.evaluate((e) => {
      const r = e.querySelector('.ka-konuk')!.getBoundingClientRect();
      const dal = e.querySelector('[data-parca=dal].ka-sol')!.getBoundingClientRect();
      return Math.abs((r.top+r.height*443/500) - (dal.top+dal.height*.64));
    });
    expect(fark).toBeLessThan(4);
    await cal('dugme');
    await ka.locator('.ka-sil').tap();
    await expect(ka.locator('.ka-tamam')).toHaveCount(0);
    for (const d of cevap) await cal(d);
    await asama('ikisi');
    // Her nota yalnız 350 ms görünüyor. Aralıklı ekran sorgusu yerine görülen
    // bütün simgeleri ve kuşu, boyamadan önceki karede sırayla doğrula.
    const notalar = await ka.evaluate(ekran => new Promise<string[]>((bitir) => {
      const dizi: string[] = [];
      const son = performance.now() + 11000;
      let onceki: Element | null = null;
      function kare() {
        const simge = ekran.querySelector<HTMLImageElement>('.ka-otuyor:not([hidden]) img');
        if (simge && simge !== onceki && simge.getBoundingClientRect().width > 0) {
          const sol = simge.parentElement!.classList.contains('ka-sol-nota');
          dizi.push((sol ? 'sol-' : 'sag-') + (simge.src.includes('yildiz') ? 'yildiz' : 'dugme'));
          onceki = simge;
        }
        if (ekran.dataset.duet === 'bitti' || performance.now() >= son) bitir(dizi);
        else requestAnimationFrame(kare);
      }
      kare();
    }));
    expect(notalar).toEqual([...desen.map(d => 'sag-' + d), ...cevap.map(d => 'sol-' + d)]);
    await asama('bitti');
    await sinirlar(page);
    if (kucuk) await expect(ka.locator('.ka-eslik .ka-gorev')).toHaveText('Tune saved!');
    const kayit = () => page.evaluate(yas => JSON.parse(localStorage.getItem('minkino-giysin-v1')!).kar[yas],yas);
    expect((await kayit()).ezgi).toEqual(cevap);
    await ka.locator('.ka-yeni').tap();
    await cal('dugme');
    // Yarım ezgi eski tamlığı değiştirmez. Android geri önce fotoğrafa döner.
    await page.evaluate(() => { window.dispatchEvent(new CustomEvent('minkino:geri', {cancelable:true})); });
    await expect(ka).toHaveAttribute('data-adim','album');
    await expect(ka.locator('.ka-konuk')).toHaveCount(0);
    await page.reload();
    await ka.locator('.ka-hatira').tap();
    await ka.locator('.ka-sarki').tap();
    await asama('ikisi');
    await arka(true);
    await arka(false);
    await asama('bitti');
    expect((await kayit()).ezgi).toEqual(cevap);
    await ka.locator('.ka-konuk').tap();
    await expect(ka.locator('.ka-sol-nota img')).toHaveAttribute('src', /yildiz/);
    await ka.locator('.ka-geri').tap();
    await ka.locator('.ka-tekrar').tap();
    await sec(page, 'buyuk');
    await sec(page, 'orta');
    await sinirlar(page);
    await ka.locator('.ka-hatira').tap();
    await expect(ka.locator('.ka-tekrar')).toHaveAccessibleName(kucuk ? 'Continue building' : 'Kaldığın yerden devam et');
    await ka.locator('.ka-sarki').tap();
    await asama('ikisi');
    await ka.locator('.ka-geri').tap();
    await ka.locator('.ka-tekrar').tap();
    await expect(ka).toHaveAttribute('data-sira','2');
    expect((await kayit()).adimlar).toEqual(['buyuk','orta']);
    expect((await kayit()).ezgi).toEqual(cevap);
    await ka.locator('.ka-geri').tap();
    await expect(ka).toHaveCount(0);
    expect(hatalar).toEqual([]);
  });
}
