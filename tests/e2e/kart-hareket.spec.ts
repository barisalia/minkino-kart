import { test, expect, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

test.beforeEach(async ({ page }) => {
  await page.routeWebSocket(u => u.port === '5173' && u.searchParams.has('token'), () => {});
});

const goruntule = async (page: Page, id: string, dosya = id) => {
  const dugme = page.locator('.ym-icerik[data-oyun="' + id + '"]');
  await dugme.scrollIntoViewIfNeeded();
  const ses = dugme.locator('..').locator('.ym-ses');
  await ses.tap();
  const video = dugme.locator('.ym-ani-goster video');
  await expect(video).toHaveCount(1);
  await expect(page.locator('.ym-panel video')).toHaveCount(1);
  await expect(video).toHaveJSProperty('muted', true);
  await expect(video).toHaveJSProperty('playsInline', true);
  await expect(video).toHaveCSS('pointer-events','none');
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(.05);
  const sonuc = await video.evaluate((v: HTMLVideoElement) => {
    const etiket = v.parentElement!.lastElementChild!;
    return [v.currentSrc.split('/').pop(),v.videoWidth >= 640, v.duration >= 2.5, etiket.scrollWidth <= etiket.clientWidth + 1];
  });
  expect(sonuc).toEqual([dosya+'.mp4',true,true,true]);
};

test('Hareketli kartlar · tek sessiz oynatım, yaş sorusu ve gerçek giriş', async ({page}) => {
  test.setTimeout(75000);
  const hata = hataTopla(page);
  await page.goto('./?test=1&yassor=1');
  await expect(page.locator('video')).toHaveCount(0);
  await page.locator('.ym-yas-kart[aria-label="4 yaş"]').tap();
  await expect(page.locator('.ym-an.ym-ani-goster')).toHaveCount(1);
  for (const id of ['deney','resim','ingilizce']) await goruntule(page,id);
  await page.locator('.ym-yan [aria-label="Etkinlikler"]').tap();
  for (const id of ['macera']) await goruntule(page,id);
  await page.locator('.ym-yas').tap();
  await expect(page.locator('video')).toHaveCount(0);
  await page.locator('.ym-yas-kart[aria-label="4 yaş"]').tap();
  await page.locator('.ym-yan [aria-label="Oyunlar"]').tap();
  await goruntule(page,'sef');
  await expect(page.locator('[data-oyun="doktor"] video')).toHaveCount(0);
  await page.locator('[data-oyun="doktor"]').tap();
  await expect(page).toHaveURL(/\/doktor\//);
  expect(hata).toEqual([]);
});

test('Hareketli kartlar · azaltılmış harekette video yüklenmez, İngilizce sürüm kendi planını açar', async ({page}) => {
  const hata = hataTopla(page);
  await page.addInitScript(()=> {
    localStorage.setItem('minkino-dil','en');
    localStorage.setItem('minkino-kartlar-v1',JSON.stringify({yas:4}));
  });
  await page.emulateMedia({reducedMotion:'reduce'});
  const indirilen: string[] = [];
  page.on('request',r=>{ if(r.resourceType()==='media' && r.url().includes('/kart-hareket/')) indirilen.push(r.url()); });
  await page.goto('./?test=1');
  await page.locator('[data-oyun="matematik"]').locator('..').locator('.ym-ses').tap();
  await page.waitForTimeout(1950);
  await expect(page.locator('video')).toHaveCount(0);
  expect(indirilen).toEqual([]);
  await page.emulateMedia({reducedMotion:'no-preference'});
  // İngilizce menüde Resim kartı yoktur (menu-bolumleri.ts → bolumKartlari).
  await goruntule(page,'deney');
  await expect(page.locator('.ym-an span')).toHaveText('Experiments');
  await page.locator('.ym-yan .ym-kategori').nth(2).tap();
  await goruntule(page,'sef');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('video')).toHaveCount(0);
  expect(hata).toEqual([]);
});

// Capacitor, WebView görünürlüğü değişmeden önce de bu bildirimi verebilir.
test('Uygulama arka plandayken video durur, dönüşte yalnız görünen kart oynar', async ({page}) => {
  const hata = hataTopla(page);
  const arka = (arkada: boolean) => page.evaluate(a => {
    window.dispatchEvent(new CustomEvent('minkino:arkaplan', { detail: { arkada: a } }));
  }, arkada);
  await page.goto('./?test=1&yassor=1');
  await page.locator('.ym-yas-kart[aria-label="4 yaş"]').tap();
  await goruntule(page,'resim');
  await arka(true);
  await expect(page.locator('video')).toHaveCount(0);
  await page.locator('[data-oyun="resim"]').locator('..').locator('.ym-ses').tap();
  await page.waitForTimeout(1900);
  await expect(page.locator('video')).toHaveCount(0);
  await arka(false);
  await goruntule(page,'resim');
  expect(hata).toEqual([]);
});

test('Dar ekranda her kapağın ortası ve ses simgesi ayrı ayrı dokunulabilir', async ({page}, info) => {
  test.setTimeout(90000);
  const hatalar = hataTopla(page);
  // Kilit rozeti de açılsın. Satın alma sağlayıcısı yalnız test kipindeki yerel taklittir.
  await page.goto('./?test=1&uygulama=ios');
  const boyutlar = info.project.name === 'telefon-yatay'
    ? [[320,568],[375,667],[390,844],[430,932],[568,320],[667,375]]
    : [[525,800],[526,800],[600,800],[768,1024],[1024,768],[1180,820]];
  for (const [width,height] of boyutlar) {
    await page.setViewportSize({width,height});
    // Boy değişince düğmeler yer değiştirir; dokunuş yerleşim oturduktan sonra gelsin.
    await page.evaluate(async () => { await document.fonts.ready; await new Promise(r => setTimeout(r, 400)); });
    for (const ad of ['Dersler','Oyunlar','Etkinlikler','Etkinlik Kitapları','Hikâyeler','Çizgi Filmler']) {
      // Bölüm, kapakları çözülünce baştan kurulur (yatay-menu.ts → bolumeGec); eski panelin kartları ölçülmesin.
      await page.locator('.ym-panel').evaluate(e => e.setAttribute('data-eski',''));
      await page.getByRole('button',{name:ad,exact:true}).tap();
      await expect(page.locator('.ym-panel[data-eski]')).toHaveCount(0);
      const kartlar = page.locator('.ym-panel .ym-icerik-kap');
      await expect(kartlar.first()).toBeVisible();
      const tipler = ad === 'Etkinlik Kitapları' ? ['.ym-icerik'] : ['.ym-icerik', '.ym-ses'];
      const sorun = await kartlar.evaluateAll(async (kartlar, tipler) => {
        await new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
        const hata: string[] = [];
        for (const k of kartlar) {
          k.scrollIntoView({block:'center',behavior:'instant'});
          for (const tip of tipler) {
            const d = k.querySelector(tip)!;
            const r = d.getBoundingClientRect();
            const e = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
            if (r.width < 1 || r.height < 1 || !d.contains(e)) {
              hata.push([d.getAttribute('aria-label'),tip,e?.closest('button')?.className ?? 'yok'].join(' / '));
            }
          }
        }
        return hata;
      }, tipler);
      expect(sorun, width+'×'+height+' · '+ad).toEqual([]);
    }
  }
  expect(hatalar).toEqual([]);
});
