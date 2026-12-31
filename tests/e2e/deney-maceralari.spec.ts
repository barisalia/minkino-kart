import { test, expect, type Page } from '@playwright/test';
import bolumler from '../../deney/src/maceralar/bolumler.json' with { type: 'json' };
import path from 'node:path';

const goruntuDizini = process.env.MINKINO_DENEY_GORUNTU;
test.beforeEach(async ({ page }, info) => {
  await page.setViewportSize(
    info.project.name.includes('ipad') ? { width: 1024, height: 768 } : { width: 932, height: 430 }
  );
  await page.addInitScript(() => {
    const ad = 'minkino-kartlar-v1',
      kayit = JSON.parse(localStorage.getItem(ad) ?? '{}');
    kayit.ayarlar = { ...kayit.ayarlar, seviye: 0 };
    localStorage.setItem(ad, JSON.stringify(kayit));
  });
});
async function goruntu(page: Page, ad: string) {
  if (!goruntuDizini) return;
  await page.evaluate(async () => {
    await Promise.all(
      Array.from(document.images)
        .filter((im) => im.getAttribute('src'))
        .map((im) => im.decode())
    );
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  });
  await page.screenshot({ path: path.join(goruntuDizini, ad + '.png') });
}

async function dokun(page: Page, id: string, n = 1) {
  const el = page.locator('[data-hedef="' + id + '"]');
  for (let i = 0; i < n; i++) await el.tap();
}
async function tasi(page: Page, id: string) {
  await dokun(page, id);
  await dokun(page, 'hedef-' + id);
}
async function oyunNoktasi(page: Page, x: number, y: number) {
  const alan = (await page.locator('.ma-tuval').boundingBox())!;
  return { x: alan.x + x * alan.width / 1000, y: alan.y + y * alan.height / 562.5 };
}
async function boyaPikseli(page: Page, x: number, y: number) {
  return page.locator('canvas.ma-tuval').evaluate((tuval: HTMLCanvasElement, [x, y]) =>
    Array.from(tuval.getContext('2d')!.getImageData(Math.floor(x * tuval.width / 1000), Math.floor(y * tuval.height / 562.5), 1, 1).data),
    [x, y]);
}

test('Süt boyası bırakıldığı yere düşer ve sabunla oradan uzaklaşır', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=mutfak&test=1');
  await page.getByRole('button', { name: 'Sütte renk dansı' }).tap();
  await page.locator('.ma-tahmin-sec').first().tap();
  await tasi(page, 'sutluk');
  await dokun(page, 'boya-mavi');
  const nokta = await oyunNoktasi(page, 425, 430);
  await page.touchscreen.tap(nokta.x, nokta.y);
  const maviMi = async (x: number, y: number) => {
    const [r,g,b] = await boyaPikseli(page,x,y);
    return b > r + 80 && b > g + 45;
  };
  await expect.poll(() => maviMi(425,430)).toBe(true);
  expect(await maviMi(461,420)).toBe(false);
  const maviMerkezX = () => page.locator('canvas.ma-tuval').evaluate((c: HTMLCanvasElement) => {
    const sx = c.width / 1000, sy = c.height / 562.5;
    const sol = Math.floor(320 * sx), en = Math.floor(360 * sx);
    const { data } = c.getContext('2d')!.getImageData(sol, Math.floor(381 * sy), en, Math.floor(109 * sy));
    let toplamX = 0, adet = 0;
    for (let i = 0; i < data.length; i += 4) {
      // Yalnız boyanın dolgu rengini ölç. Mavi porselen de kadraja giriyor.
      if (data[i] === 52 && data[i + 1] === 120 && data[i + 2] === 219 && data[i + 3] === 255) {
        toplamX += sol + ((i / 4) % en);
        adet++;
      }
    }
    return toplamX / adet / sx;
  });
  const ilkMerkez = await maviMerkezX();
  for (const id of ['boya-sari','boya-damlasi']) await tasi(page,id);
  await tasi(page,'damlalik');
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama','sonuc');
  expect(await maviMerkezX()).toBeLessThan(ilkMerkez - 10);
});
test('Mila’nın ışığı yarıda kalabilir, geri çevrilebilir ve ancak tam açılınca hediye olur', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=gokkusagi&test=1');
  await page.evaluate(() => localStorage.setItem('minkino-deney-maceralari-v1', JSON.stringify({gokkusagi:['prizma','kopru','cark','hortum']})));
  await page.reload();
  await page.getByRole('button',{name:'Bölüm finalini aç'}).tap();
  await page.locator('[data-hedef="hediye-ac"]').waitFor();
  const p = await oyunNoktasi(page,246,361), yarim = await oyunNoktasi(page,310,361), tam = await oyunNoktasi(page,390,361);
  await page.mouse.move(p.x,p.y);
  await page.mouse.down();
  await page.mouse.move(yarim.x,yarim.y,{steps:10});
  await expect.poll(async () => (await boyaPikseli(page,510,258))[3]).toBeGreaterThan(150);
  expect((await boyaPikseli(page,850,230))[3]).toBe(0);
  await page.mouse.move(p.x,p.y,{steps:8});
  await expect.poll(async () => (await boyaPikseli(page,510,258))[3]).toBe(0);
  await expect(page.locator('.ma-odul')).toHaveCount(0);
  await page.mouse.move(tam.x,tam.y,{steps:12});
  await page.mouse.up();
  await expect(page.locator('.ma-odul')).toBeVisible();
});
test('Pompa yatay sürüklemede boş kalır, tek tutuşta iki basışla ikinci uçuş açılır', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=uzay&test=1');
  await page.getByRole('button',{name:'Balon roketi',exact:true}).tap();
  await page.locator('.ma-tahmin-sec').first().tap();
  await page.locator('[data-hedef="hava"]').waitFor();
  const p=await oyunNoktasi(page,395,404), yan=await oyunNoktasi(page,455,404), alt=await oyunNoktasi(page,395,449);
  await page.mouse.move(p.x,p.y);
  await page.mouse.down();
  await page.mouse.move(yan.x,yan.y,{steps:5});
  await page.mouse.up();
  await expect(page.locator('[data-hedef="birak"]')).toHaveCount(0);
  await dokun(page,'hava');
  await dokun(page,'birak');
  await expect(page.locator('[data-hedef="hava"]')).toHaveCount(0);
  await page.locator('[data-hedef="hava"]').waitFor();
  await page.mouse.move(p.x,p.y);
  await page.mouse.down();
  await page.mouse.move(alt.x,alt.y,{steps:5});
  await expect(page.locator('[data-hedef="birak"]')).toHaveCount(0);
  await page.mouse.move(p.x,p.y,{steps:4});
  await page.mouse.move(alt.x,alt.y,{steps:6});
  await page.mouse.up();
  await dokun(page,'birak');
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama','sonuc');
});
async function yap(page: Page, id: string) {
  switch (id) {
    case 'prizma':
      await dokun(page, 'cevir', 3);
      break;
    case 'kopru':
      await tasi(page, 'havlu');
      await tasi(page, 'havlu');
      break;
    case 'cark':
      await dokun(page, 'cark', 4);
      break;
    case 'hortum':
      await dokun(page, 'hortum', 3);
      break;
    case 'buz-kapak':
      for (let j = 0; j < 2; j++) {
        await tasi(page, 'buz');
        await dokun(page, 'buz-kolu');
      }
      break;
    case 'yagmur':
      for (const ad of ['damla-sag', 'damla', 'damla-ust']) await tasi(page, ad);
      break;
    case 'ruzgar':
      await dokun(page, 'ruzgar', 2);
      break;
    case 'dongu':
      await dokun(page, 'durak-0');
      for (const ad of ['dongu-buhar', 'bulutcuk', 'dongu-yagis', 'dongu-dere']) await tasi(page, ad);
      break;
    case 'sut':
      for (const ad of ['sutluk', 'boya-damlasi', 'boya-sari', 'boya-mavi']) await tasi(page, ad);
      await tasi(page, 'damlalik');
      break;
    case 'lahana':
      await tasi(page, 'limon');
      await tasi(page, 'karbonat');
      break;
    case 'gaz':
      await tasi(page, 'sirke-surahisi');
      await tasi(page, 'mandalina-balonu');
      await dokun(page, 'kaldir');
      break;
    case 'karisim':
      for (const a of ['yag', 'tuz', 'kum']) await tasi(page, a);
      await dokun(page, 'karistir');
      break;
    case 'roket':
      await dokun(page, 'hava');
      await dokun(page, 'birak');
      await dokun(page, 'hava', 2);
      await dokun(page, 'birak');
      break;
    case 'evre':
      await dokun(page, 'yorunge', 4);
      await dokun(page, 'dolunay');
      break;
    case 'dusus':
      await dokun(page, 'birlikte');
      await dokun(page, 'pompa', 2);
      await dokun(page, 'birlikte');
      break;
    case 'parasut':
      await dokun(page, 'kanopi-0');
      await dokun(page, 'kanopi-1');
      break;
  }
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'sonuc', { timeout: 6000 });
}
for (const b of bolumler)
  test(b.ad + ' doğrudan maceralardan deftere', async ({ page }, info) => {
    const hatalar: string[] = [];
    page.on('pageerror', (e) => hatalar.push(e.message));
    // Girişten Maceralar düğmesi 27 Aralık 2026'da kalktı (deney/src/lab/main.ts:353); doğrudan ?ekran=maceralar açılır.
    await page.goto('/deney/index.html?ekran=maceralar&test=1');
    await page.getByRole('button', { name: b.ad, exact: true }).tap();
    await page.getByRole('button', { name: b.deneyler[0].ad, exact: true }).tap();
    for (const [j, d] of b.deneyler.entries()) {
      await goruntu(page, d.id + '-tahmin-' + info.project.name);
      await page
        .locator('.ma-tahmin-sec')
        .nth(j % 2)
        .tap();
      await expect(page.locator('[data-hedef]').first()).toBeVisible();
      await goruntu(page, d.id + '-bas-' + info.project.name);
      await yap(page, d.id);
      await goruntu(page, d.id + '-son-' + info.project.name);
      await page.getByRole('button', { name: j < 3 ? 'Sonraki deney' : 'Finale git', exact: true }).tap();
    }
    if (b.id === 'gokkusagi') await dokun(page, 'hediye-ac', 3);
    else if (b.id === 'bulut') await tasi(page, 'bulutcuk');
    else if (b.id === 'mutfak') {
      for (let k = 0; k < 3; k++) await tasi(page, 'limon');
    } else {
      await tasi(page, 'ay-modulu');
      await tasi(page, 'bayrak');
    }
    await expect(page.getByRole('button', { name: 'Çıkartmayı defterde gör' })).toBeVisible();
    await goruntu(page, b.id + '-final-' + info.project.name);
    await page.getByRole('button', { name: 'Çıkartmayı defterde gör' }).tap();
    await expect(page.locator('.df-sahne')).toContainText(b.ad);
    const izler = page.locator('.df-deney-izleri button');
    await expect(izler).toHaveCount(4);
    await goruntu(page, b.id + '-defter-' + info.project.name);
    await izler.nth(2).tap();
    await expect(page.locator('body')).toHaveAttribute('data-soz', 'ma-' + b.deneyler[2].id + '-bilim');
    await page.reload();
    await expect(izler).toHaveCount(4);
    await page.getByRole('button', { name: 'Deney maceralarına dön' }).tap();
    await expect(page.getByRole('button', { name: b.ad, exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Çıkartma sayfalarımı aç' })).toBeVisible();
    expect(hatalar).toEqual([]);
  });
test('Prizmada sağa sürükleme ve karşı tahminle tekrar', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto('/deney/index.html?ekran=maceralar&test=1');
  await page.getByRole('button', { name: 'Gökkuşağı', exact: true }).tap();
  await page.getByRole('button', { name: 'Işığı yakala', exact: true }).tap();
  await page.getByRole('button', { name: 'Beyaz', exact: true }).tap();
  const dugme = page.locator('[data-hedef="cevir"]');
  await expect(dugme).toBeVisible();
  const tuval = (await page.locator('.ma-tuval').boundingBox())!;
  const x = tuval.x + tuval.width * 0.45,
    y = tuval.y + tuval.height * 0.61;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + tuval.width * 0.11, y, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByRole('button', { name: 'Tahminim: Beyaz' })).toBeVisible();
  await page.getByRole('button', { name: 'Tekrar dene' }).tap();
  await page.getByRole('button', { name: 'Birçok renk', exact: true }).tap();
  await yap(page, 'prizma');
  const kayit = await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-deney-maceralari-v1')!));
  expect(kayit.gokkusagi).toEqual(['prizma']);
});
test('Dört deney farklı sırada biterse defter tek sayfa açar', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&test=1');
  await page.evaluate(() =>
    localStorage.setItem(
      'minkino-deney-maceralari-v1',
      JSON.stringify({ gokkusagi: ['cark', 'hortum', 'kopru', 'cark', 'eski-id'] })
    )
  );
  await page.getByRole('button', { name: 'Gökkuşağı', exact: true }).tap();
  await expect(page.locator('.ma-tamam')).toHaveCount(3);
  await page.getByRole('button', { name: 'Işığı yakala', exact: true }).tap();
  await page.locator('.ma-tahmin-sec').first().tap();
  await yap(page, 'prizma');
  expect(
    await page.evaluate(() => localStorage.getItem('minkino-deney-maceralari-v1-cikartma-gokkusagi'))
  ).toBeNull();
  await page.reload();
  await page.getByRole('button', { name: 'Gökkuşağı', exact: true }).tap();
  await page.getByRole('button', { name: 'Bölüm finalini aç', exact: true }).tap();
  await dokun(page, 'hediye-ac', 3);
  await page.getByRole('button', { name: 'Çıkartmayı defterde gör' }).tap();
  await expect(page.locator('.df-deney-izleri button')).toHaveCount(4);
});
test('Ücretsiz giriş; kilitli deney Premium sayfasını açar', async ({ page }) => {
  await page.setViewportSize({ width: 932, height: 430 });
  await page.goto('/deney/index.html?test=1&uygulama=ios');
  for (const b of bolumler) {
    await page.getByRole('button', { name: b.ad, exact: true }).tap();
    await expect(page.locator('.ma-deney.ma-kilit')).toHaveCount(3);
    await page.locator('.ma-deney').first().tap();
    await expect(page.locator('.ma-tahmin-sec')).toHaveCount(2);
    await page.getByRole('button', { name: 'Geri', exact: true }).tap();
    await page.getByRole('button', { name: 'Geri', exact: true }).tap();
  }
  await page.getByRole('button', { name: bolumler[0].ad, exact: true }).tap();
  await page.locator('.ma-deney').nth(1).tap();
  await expect(page.locator('.mk-kilit-katmani .ab-perde')).toBeVisible();
});

async function ruzgarAc(page: Page) {
  await page.goto('/deney/index.html?ekran=maceralar');
  await page.getByRole('button', { name: 'Bulut Fabrikası', exact: true }).tap();
  await page.getByRole('button', { name: 'Üfle ve döndür', exact: true }).tap();
  await page.locator('.ma-tahmin-sec').first().tap();
}
async function sesDonanimiGerekli(page: Page) {
  await page.goto('/deney/index.html?ekran=maceralar&test=1');
  const destek = await page.evaluate(
    () =>
      typeof AudioContext !== 'undefined' &&
      typeof navigator.mediaDevices?.getUserMedia === 'function' &&
      typeof AudioContext.prototype.createMediaStreamDestination === 'function'
  );
  test.skip(
    !destek,
    'Bu tarayıcı derlemesinde Web Audio / MediaStream bulunmuyor. Ses gerektirmeyen yol ayrıca oynanıyor.'
  );
}
test('Mikrofon izni verilmezse yelpazeyle bitirilebilir', async ({ page }) => {
  await sesDonanimiGerekli(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        document.documentElement.dataset.izin = 'soruldu';
        throw new DOMException('Test izni kapalı', 'NotAllowedError');
      },
    });
  });
  await ruzgarAc(page);
  await expect(page.locator('html')).not.toHaveAttribute('data-izin', 'soruldu');
  await dokun(page, 'ufle');
  await expect(page.locator('html')).toHaveAttribute('data-izin', 'soruldu');
  await expect(page.locator('[data-hedef="ufle"]')).toHaveCount(0);
  await yap(page, 'ruzgar');
});
test('Bekleyen mikrofon izni sahneden çıkınca açılan izi kapatır', async ({ page }) => {
  await sesDonanimiGerekli(page);
  await page.addInitScript(() => {
    // Denetimde donanıma erişilmez. Bu akış tarayıcının kendi sessiz test kaynağıdır.
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        document.documentElement.dataset.izin = 'bekle';
        await new Promise<void>((resolve) =>
          document.addEventListener('test-izin-ver', () => resolve(), { once: true })
        );
        const a = new AudioContext();
        const stream = a.createMediaStreamDestination().stream;
        const iz = stream.getAudioTracks()[0],
          durdur = iz.stop.bind(iz);
        iz.stop = () => {
          durdur();
          document.documentElement.dataset.iz = iz.readyState;
          void a.close();
        };
        return stream;
      },
    });
  });
  await ruzgarAc(page);
  await dokun(page, 'ufle');
  await expect(page.locator('html')).toHaveAttribute('data-izin', 'bekle');
  await page.getByRole('button', { name: 'Geri', exact: true }).tap();
  await page.evaluate(() => document.dispatchEvent(new Event('test-izin-ver')));
  await expect(page.locator('html')).toHaveAttribute('data-iz', 'ended');
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'bolum');
});

test('İki üfleme çarkı döndürür ve iki mikrofon izi de kapanır', async ({ page }) => {
  await sesDonanimiGerekli(page);
  await page.addInitScript(() => {
    let kapanan = 0;
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        const baglam = new AudioContext(),
          hedef = baglam.createMediaStreamDestination();
        await baglam.resume();
        const ses = baglam.createOscillator(),
          guc = baglam.createGain();
        guc.gain.value = kapanan ? 0.3 : 0.06;
        ses.connect(guc).connect(hedef);
        ses.start(baglam.currentTime + 0.25);
        ses.stop(baglam.currentTime + 1.25);
        const iz = hedef.stream.getAudioTracks()[0],
          durdur = iz.stop.bind(iz);
        iz.stop = () => {
          durdur();
          if (iz.readyState === 'ended') document.documentElement.dataset.kapanan = String(++kapanan);
          void baglam.close();
        };
        return hedef.stream;
      },
    });
  });
  await ruzgarAc(page);
  await dokun(page, 'ufle');
  await expect(page.locator('html')).toHaveAttribute('data-kapanan', '1', { timeout: 9000 });
  await dokun(page, 'ufle');
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'sonuc', { timeout: 9000 });
  await expect(page.locator('html')).toHaveAttribute('data-kapanan', '2');
});

test('Mikrofon donanımı bulunmayan ekranda yelpazeyle iki rüzgâr denenir', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: undefined })
  );
  await ruzgarAc(page);
  await expect(page.locator('[data-hedef="ufle"]')).toHaveCount(0);
  await yap(page, 'ruzgar');
});

test('Ceren tekrar dinlenince veya uygulama arka plana geçince mikrofon kapanır, yelpaze çalışır', async ({ page }) => {
  await sesDonanimiGerekli(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        const ctx = new AudioContext();
        const stream = ctx.createMediaStreamDestination().stream;
        const iz = stream.getAudioTracks()[0];
        const durdur = iz.stop.bind(iz);
        document.documentElement.dataset.dinleme = iz.readyState;
        iz.stop = () => {
          durdur();
          document.documentElement.dataset.dinleme = iz.readyState;
          void ctx.close();
        };
        return stream;
      },
    });
  });
  await ruzgarAc(page);
  await dokun(page, 'ufle');
  await expect(page.locator('html')).toHaveAttribute('data-dinleme', 'live');
  await page.getByRole('button', { name: 'Ceren Öğretmen’i tekrar dinle' }).tap();
  await expect(page.locator('html')).toHaveAttribute('data-dinleme', 'ended');
  await dokun(page, 'ufle');
  await expect(page.locator('html')).toHaveAttribute('data-dinleme', 'live');
  // Yerel kabuk bu olayı WebView'in görünürlüğü değişmeden de gönderebilir.
  await page.evaluate(() =>
    window.dispatchEvent(new CustomEvent('minkino:arkaplan', { detail: { arkada: true } }))
  );
  await expect(page.locator('html')).toHaveAttribute('data-dinleme', 'ended', { timeout: 1500 });
  await page.evaluate(() =>
    window.dispatchEvent(new CustomEvent('minkino:arkaplan', { detail: { arkada: false } }))
  );
  await yap(page, 'ruzgar');
});

test('Sağdan kurulan köprü önce mavi su taşır, iki köprü ortayı yeşile çevirir', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&test=1');
  await page.getByRole('button', { name: 'Gökkuşağı', exact: true }).tap();
  await page.getByRole('button', { name: 'Yürüyen su', exact: true }).tap();
  await page.getByRole('button', { name: 'Mor', exact: true }).tap();
  await dokun(page, 'havlu');
  await dokun(page, 'hedef-havlu-sag');
  const camRengi = () =>
    page.locator('canvas').evaluate((el) => {
      const [r, g, b, a] = el
        .getContext('2d')!
        .getImageData(el.width / 2, (381 * el.height) / 562.5, 1, 1).data;
      if (a < 180) return 'boş';
      return g > r && g > b ? 'yeşil' : b > r + 40 && b >= g ? 'mavi' : 'başka';
    });
  await expect.poll(camRengi, { timeout: 8000 }).toBe('mavi');
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'dene');
  await tasi(page, 'havlu');
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'sonuc', { timeout: 10000 });
  await expect.poll(camRengi).toBe('yeşil');
  await page.reload();
});

test('Havada tutulan kâğıt su taşımaz, bırakılınca aynı köprüden mavi su akar', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=gokkusagi&test=1');
  await page.getByRole('button', { name: 'Yürüyen su', exact: true }).tap();
  await page.getByRole('button', { name: 'Mor', exact: true }).tap();
  await dokun(page, 'havlu');
  await dokun(page, 'hedef-havlu-sag');
  const bos = await boyaPikseli(page, 500, 390);
  const tepe = await oyunNoktasi(page, 580, 245);
  const yukari = await oyunNoktasi(page, 580, 148);
  await page.mouse.move(tepe.x, tepe.y);
  await page.mouse.down();
  await page.mouse.move(yukari.x, yukari.y, { steps: 8 });
  // Köprü yerinde kalsaydı ilk damlalar bu sürede ortadaki bardağa ulaşırdı.
  await page.waitForTimeout(2800);
  expect(await boyaPikseli(page, 500, 390)).toEqual(bos);
  await page.mouse.up();
  await expect.poll(async () => {
    const [r, g, b, a] = await boyaPikseli(page, 500, 390);
    return a > 180 && b > r + 40 && b >= g;
  }, { timeout: 8000 }).toBe(true);
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'dene');
});

test('Çıkartmadan seçilen deneye gidilir ve aynı gözleme geri dönülür', async ({ page }) => {
  const b = bolumler[0];
  await page.addInitScript(
    ({ id, deneyler }) => {
      localStorage.setItem('minkino-deney-maceralari-v1', JSON.stringify({ [id]: deneyler }));
      localStorage.setItem('minkino-deney-maceralari-v1-cikartma-' + id, '1');
    },
    { id: b.id, deneyler: b.deneyler.map((d) => d.id) }
  );
  await page.goto('/deney/index.html?ekran=defter&macera=gokkusagi&test=1');
  const kart = page.getByRole('button', { name: 'Yürüyen su deneyini dinle' });
  await kart.tap();
  await page.getByRole('button', { name: 'Bu deneyi yeniden yap' }).tap();
  await expect(page).toHaveTitle(/Yürüyen su/);
  await expect(page.locator('.ma-tahmin-sec')).toHaveCount(2);
  await page.getByRole('button', { name: 'Geri', exact: true }).tap();
  await expect(kart).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.df-bilim')).toContainText('yeşil oldu');
});

test('Abonelik bitmişse saklanan ilerleme premium finale doğrudan erişim sağlamaz', async ({ page }) => {
  const b = bolumler[0];
  await page.addInitScript(
    (deneyler) => {
      localStorage.setItem('minkino-deney-maceralari-v1', JSON.stringify({ gokkusagi: deneyler }));
    },
    b.deneyler.map((d) => d.id)
  );
  await page.goto('/deney/index.html?ekran=maceralar&test=1&uygulama=ios');
  await page.getByRole('button', { name: b.ad, exact: true }).tap();
  await page.getByRole('button', { name: 'Bölüm finalini aç' }).tap();
  await expect(page.locator('.mk-kilit-katmani .ab-perde')).toBeVisible();
  await expect(page.locator('[data-hedef="hediye-ac"]')).toHaveCount(0);
  expect(
    await page.evaluate(() => localStorage.getItem('minkino-deney-maceralari-v1-cikartma-gokkusagi'))
  ).toBeNull();
});

test('Ortak mandal iki paraşütü birlikte bırakır, çocuk sonucu tekrar deneyebilir', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&test=1');
  await page.getByRole('button', { name: 'Uzay Üssü', exact: true }).tap();
  await page.getByRole('button', { name: 'Yumuşak iniş', exact: true }).tap();
  await page.locator('.ma-tahmin-sec').first().tap();
  await dokun(page, 'cift-mandal');
  await expect(page.locator('[data-hedef="kanopi-0"],[data-hedef="kanopi-1"]')).toHaveCount(0);
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'sonuc', { timeout: 9000 });
  await dokun(page, 'cift-mandal');
  await expect(page.locator('[data-hedef="cift-mandal"]')).toHaveCount(0);
  await expect(page.locator('[data-hedef="cift-mandal"]')).toHaveCount(1, { timeout: 7000 });
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-deney-maceralari-v1')!).uzay)
  ).toEqual(['parasut']);
});

test('Klavyeyle köprüler iki yönden kurulabilir ve tahmin gerçek sonuçla saklanır', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=gokkusagi&test=1');
  const kopru = page.getByRole('button', { name: 'Yürüyen su', exact: true });
  await kopru.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Yeşil', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  const kagit = page.locator('[data-hedef="havlu"]');
  await expect(kagit).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-hedef="hedef-havlu"]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-hedef="hedef-havlu-sag"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(kagit).toBeFocused();
  // İkinci kâğıdın tek yeri kaldı: seçilince kendisi gider (14 Aralık).
  await page.keyboard.press('Enter');
  const tahminim = page.getByRole('button', { name: 'Tahminim: Mor. Gözlemim: Yeşil.' });
  await expect(tahminim).toBeFocused({ timeout: 10000 });
  expect(await page.evaluate(() => localStorage.getItem('minkino-deney-maceralari-v1-tahmin-kopru'))).toBe(
    'purple'
  );
});

test('Süt tabağına iptal edilen sürükleme boya eklemez, boyalar farklı sırada eklenebilir', async ({
  page,
}) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=mutfak&test=1');
  await page.getByRole('button', { name: 'Sütte renk dansı' }).tap();
  await page.locator('.ma-tahmin-sec').last().tap();
  await tasi(page, 'sutluk');
  const tekrar = page.getByRole('button', { name: 'Ceren Öğretmen’i tekrar dinle' });
  await expect(tekrar).toHaveAttribute('aria-description', /Hangisinden başlamak/);
  await tekrar.tap();
  await expect(tekrar).toHaveAttribute('aria-description', /Üç rengi de tabağa/);
  const mavi = page.locator('[data-hedef="boya-mavi"]');
  await expect(mavi).toBeVisible();
  const kutu = (await mavi.boundingBox())!;
  await page.mouse.move(kutu.x + kutu.width / 2, kutu.y + kutu.height / 2);
  await page.mouse.down();
  await mavi.dispatchEvent('pointercancel', { pointerId: 1, pointerType: 'mouse', isPrimary: true });
  await page.mouse.up();
  await expect(mavi).toBeVisible();
  for (const ad of ['boya-sari', 'boya-mavi']) await tasi(page, ad);
  await expect(page.locator('[data-hedef="damlalik"]')).toHaveCount(0);
  await tasi(page, 'boya-damlasi');
  await dokun(page, 'damlalik');
  await dokun(page, 'hedef-damlalik-sag');
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'sonuc');
  await expect(page.getByRole('button', { name: 'Tahminim: Uzaklaşır. Gözlemim: Uzaklaşır.' })).toBeVisible();
});

test('Telefon tablet ölçüsüne dönerken toplanmış damlalar ve kaydedilmiş deney korunur', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=bulut&test=1');
  await page.getByRole('button', { name: 'Birleşen damlalar' }).tap();
  await page.locator('.ma-tahmin-sec').last().tap();
  await tasi(page, 'damla');
  await page.setViewportSize({ width: 1180, height: 820 });
  await expect(page.locator('[data-hedef="damla"]')).toHaveCount(0);
  await tasi(page, 'damla-ust');
  await tasi(page, 'damla-sag');
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'sonuc');
  await page.setViewportSize({ width: 667, height: 375 });
  await expect(page.getByRole('button', { name: 'Tahminim: Küçük. Gözlemim: Büyük.' })).toBeVisible();
  const tus = page.getByRole('button', { name: 'Sonraki deney' });
  await tus.tap();
  await expect(page).toHaveTitle(/Üfle ve döndür/);
});

test('Buzlu kapak açılınca bulut dağılır, kapanınca aynı kavanozda geri döner', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=bulut&test=1');
  await page.getByRole('button', { name: 'Kavanozda bulut' }).tap();
  await page.locator('.ma-tahmin-sec').last().tap();
  await yap(page, 'buz-kapak');
  const sisMiktari = () =>
    page.locator('.ma-tuval').evaluate((c) => {
      const en = c.width / 1000,
        boy = c.height / 562.5;
      const { data } = c.getContext('2d')!.getImageData(397 * en, 239 * boy, 99 * en, 48 * boy);
      let acik = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i] > 182 && data[i + 1] > 215 && data[i + 2] > 225 && data[i + 3] > 200) acik++;
      return acik;
    });
  await expect.poll(sisMiktari).toBeGreaterThan(200);
  const soguk = await sisMiktari();
  await tasi(page, 'kavanoz-kapak');
  await expect.poll(sisMiktari, { timeout: 10000 }).toBeLessThan(soguk * 0.25);
  await expect(page.getByRole('button', { name: 'Buzlu kapağı yeniden kapat', exact: true })).toBeVisible();
  await tasi(page, 'kavanoz-kapak');
  await expect.poll(sisMiktari, { timeout: 10000 }).toBeGreaterThan(soguk * 0.9);
  await expect(page.locator('.ma-tahminim')).toHaveAttribute(
    'aria-label',
    'Tahminim: Berrak kavanoz. Gözlemim: Bulut.'
  );
});

test('Bölüm bağlantısı premium deneyi açmaz ve kapıdan aynı karta dönülür', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=uzay&deney=evre&test=1&uygulama=ios');
  const ay = page.getByRole('button', { name: "Ay'ın ışığı", exact: true });
  await expect(ay).toHaveAttribute('aria-description', /Premium/);
  await ay.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(ay).toBeFocused();
  await expect(page.locator('.ma-deney.ma-kilit')).toHaveCount(3);
  await expect(page.locator('.ma-tahmin-sec')).toHaveCount(0);
});

test('Hortum yükseldikçe yay önce soluk görünür, sonuçtan sonra alçaltınca kaybolur', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=gokkusagi&test=1');
  await page.getByRole('button', { name: 'Bahçe gökkuşağı' }).tap();
  await page.locator('.ma-tahmin-sec').first().tap();
  await page.locator('[data-hedef="hortum"]').waitFor();
  const kirmiziYay = () => page.locator('canvas.ma-tuval').evaluate((c: HTMLCanvasElement) => {
    const en = c.width / 1000, boy = c.height / 562.5;
    const { data } = c.getContext('2d')!.getImageData(455 * en, 194 * boy, 285 * en, 130 * boy);
    let alfa = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 232 && data[i+1] < 100 && data[i+2] < 105)
        alfa = Math.max(alfa, data[i+3]);
    }
    return alfa;
  });
  const tut = await oyunNoktasi(page, 360, 400);
  const kaldir = async (y: number) => {
    const hedef = await oyunNoktasi(page, 400, y);
    await page.mouse.move(hedef.x, hedef.y, { steps: 8 });
  };
  await page.mouse.move(tut.x, tut.y);
  await page.mouse.down();
  await kaldir(290);
  await expect.poll(kirmiziYay).toBeGreaterThan(45);
  expect(await kirmiziYay()).toBeLessThan(148); // sonuç 0,58 parlaklıkta sayılır (0,58 × 255); burada yay 0,55'te durur
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'dene');
  await kaldir(232);
  await expect.poll(kirmiziYay).toBeGreaterThan(215);
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'sonuc');
  await page.mouse.up();
  await page.mouse.move(tut.x, tut.y);
  await page.mouse.down();
  await kaldir(375);
  await expect.poll(kirmiziYay).toBeLessThan(5);
  await page.mouse.up();
});

test('Kenardan çevrilen renk çarkı açılır, göbeği tutulunca renkleri geri gelir', async ({ page }) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=gokkusagi&test=1');
  await page.getByRole('button', { name: 'Dönen renkler' }).tap();
  await page.locator('.ma-tahmin-sec').first().tap();
  const tuval = page.locator('.ma-tuval');
  const alan = page.locator('[data-hedef="cark"]');
  await expect(alan).toBeVisible();
  const r = (await alan.boundingBox())!;
  const x = r.x + r.width / 2,
    y = r.y + r.height / 2;
  const aciklik = () =>
    tuval.evaluate((c: HTMLCanvasElement) => {
      const k = c.getContext('2d')!;
      const veri = k.getImageData(c.width * 0.54, c.height * 0.425, c.width * 0.01, c.height * 0.015).data;
      let acik = 0;
      for (let i = 0; i < veri.length; i += 4) if (Math.min(veri[i], veri[i + 1], veri[i + 2]) > 198) acik++;
      return (4 * acik) / veri.length;
    });
  for (let i = 0; i < 2; i++) {
    await page.mouse.move(x - r.width * 0.35, y);
    await page.mouse.down();
    await page.mouse.move(x - r.width * 0.22, y - r.height * 0.29, { steps: 5 });
    await page.mouse.move(x + r.width * 0.15, y - r.height * 0.36, { steps: 5 });
    await page.mouse.up();
  }
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'sonuc');
  await expect.poll(aciklik).toBeGreaterThan(0.7);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(650); // Çocuk göbeği tutup çarkı frenliyor.
  await page.mouse.up();
  await expect.poll(aciklik).toBeLessThan(0.3);
});

test('Düşüş tüpünde ters yöndeki çekiş pompalamaz, iki yukarı çekiş havasız deneyi açar', async ({
  page,
}) => {
  await page.goto('/deney/index.html?ekran=maceralar&macera=uzay&test=1');
  await page.getByRole('button', { name: 'Düşüş yarışı' }).tap();
  await page.locator('.ma-tahmin-sec').first().tap();
  await dokun(page, 'birlikte');
  const kol = page.locator('[data-hedef="pompa"]');
  await expect(kol).toBeVisible();
  const r = (await kol.boundingBox())!;
  const cek = async (yon: number) => {
    const x = r.x + r.width / 2,
      y = r.y + r.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + yon * r.height * 0.43, { steps: 9 });
    await page.mouse.up();
  };
  await cek(1);
  await cek(-1);
  await expect(kol).toBeVisible();
  await expect(page.locator('[data-hedef="birlikte"]')).toHaveCount(0);
  await cek(-1);
  await page.getByRole('button', { name: 'Havasız kapta tüyü ve topu bırak' }).tap();
  await expect(page.locator('#sahne')).toHaveAttribute('data-asama', 'sonuc');
});

test('Haritada defter düğmesi alttaki iki kartın alanını örtmez; tek geri düğmesi var', async ({ page }, info) => {
  if (!info.project.name.includes('ipad')) await page.setViewportSize({ width: 568, height: 320 });
  await page.addInitScript(() => {
    localStorage.setItem('minkino-deney-maceralari-v1', JSON.stringify({
      gokkusagi: ['prizma', 'kopru', 'cark', 'hortum'], uzay: ['roket'],
    }));
    localStorage.setItem('minkino-deney-maceralari-v1-cikartma-gokkusagi', '1');
  });
  await page.goto('/deney/index.html?ekran=maceralar&test=1');
  const kartlar = page.locator('.ma-kart');
  const altDugmeler = page.locator('.ma-deftere-git');
  await expect(kartlar).toHaveCount(4);
  await expect(altDugmeler).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Geri', exact: true })).toHaveCount(1);
  const kartAlt = await kartlar.evaluateAll(els => Math.max(...els.map(el => el.getBoundingClientRect().bottom)));
  const dugmeUst = await altDugmeler.evaluateAll(els => Math.min(...els.map(el => el.getBoundingClientRect().top)));
  expect(dugmeUst - kartAlt).toBeGreaterThanOrEqual(4);
});
