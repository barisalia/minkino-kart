import { test, expect } from '@playwright/test';
import { premiumSayfasi } from './yardimci';

// Telefon oyunları yatay açılır. Masaüstündeki test tarayıcısı cihaz gibi kendiliğinden dönmez.
test.beforeEach(async ({ page, baseURL }) => {
  // Geliştirme sırasında paralel çalışan oyunların kaynak düzenlemeleri sayfayı yenilemesin.
  if (baseURL && new URL(baseURL).port === '5173') await page.routeWebSocket(/localhost:5173/, () => {});
  const size = page.viewportSize();
  if (size && size.height > size.width) await page.setViewportSize({ width: size.height, height: size.width });
});

test('English persists, respects age and switches back to Turkish without losing progress', async ({ page }) => {
  await page.goto('./?test=1&yassor=1');
  const age = page.locator('.ym-yas-katman');
  await age.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await age.getByRole('button', { name: 'Age 3', exact: true }).click();
  await expect(page.locator('.ym-yan .ym-etiket')).toHaveText(['Activities', 'Books', 'Games']);
  await expect(page.locator('.ym-yan .ym-kategori[aria-label="Activities"]')).toHaveAttribute('aria-pressed', 'true');
  const progress = await page.evaluate(() => localStorage.getItem('minkino-kartlar-v1'));
  await page.reload();
  await expect(page.locator('.ym-yan .ym-kategori')).toHaveCount(3);
  await expect(page.locator('.ym-panel .ym-kapak-ad')).toHaveText(['Math', 'Experiments', 'Music', 'Ready for School', 'Guess It!', 'Draw It to Life', 'Audio Adventures']);
  await page.getByRole('button', { name: 'Games', exact: true }).click();
  await expect(page.locator('.ym-panel .ym-kapak-ad')).toHaveText(['My Little Pets', 'Little Chef', 'Little Doctor']);
  await page.getByRole('button', { name: 'Books', exact: true }).click();
  await expect(page.locator('.ym-panel .ym-baslik')).toHaveText(['Kino Starts School', 'Kino Bakes Cookies', 'Kino Flies a Kite', 'Kino Goes to the Doctor']);
  await expect(page.getByRole('button', { name: 'Kino Starts School', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Türkçe', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await expect(page.locator('.ym-yan .ym-etiket')).toHaveText(['Dersler', 'Etkinlikler', 'Etkinlik Kitapları', 'Oyunlar', 'Hikâyeler', 'Çizgi Filmler']);
  await page.getByRole('button', { name: 'Dersler', exact: true }).click();
  for (const id of ['ingilizce','alfabe']) await expect(page.locator(`[data-oyun="${id}"]`)).toHaveCount(1);
  expect(await page.evaluate(() => localStorage.getItem('minkino-kartlar-v1'))).toBe(progress);
});

test('English book links cannot open a title outside the four-book shelf', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('minkino-dil', 'en'));
  for (const id of ['alisveris','ustkat','cadir','kumkale','dizim']) {
    await page.goto('./kitap/?kitap='+id+'&sayfa=1&test=1');
    const covers = page.locator('.kt-raf-kapak');
    await expect(covers).toHaveCount(4);
    expect(await covers.evaluateAll(nodes => nodes.map(n => n.getAttribute('data-kitap')))).toEqual(['okul','kurabiye','ucurtma','doktor']);
    await expect(covers.first()).toBeVisible();
  }
});

test('English Read to me loads a recording for every book on the shelf', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('minkino-dil', 'en'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const foreignAudio: string[] = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (path.includes('/ses/kitap/') && !path.includes('/ses/kitap/en/')) foreignAudio.push(path);
  });
  for (const id of ['okul','kurabiye','ucurtma','doktor']) {
    await page.goto('./kitap/');
    await page.locator('.kt-raf-kapak[data-kitap="'+id+'"]').click();
    const read = page.locator('.kt-mod-sec[data-mod="oku"]');
    await expect(read).toContainText('Read to me');
    const clip = page.waitForResponse(r => /\/ses\/kitap\/en\/[^/]+\/[^/]+\.mp3$/.test(new URL(r.url()).pathname));
    await read.click();
    expect((await clip).ok()).toBe(true);
    await expect(page.locator('.kt-mod')).toHaveAttribute('aria-pressed','true');
  }
  expect(foreignAudio).toEqual([]);
});

test('English skips Turkish-only pages and stale film selections', async ({ page, baseURL }) => {
  await page.addInitScript(() => {
    localStorage.setItem('minkino-dil', 'en');
    sessionStorage.setItem('minkino-menu-bolum', 'film');
  });
  const pages = ['alfabe/', 'ingilizce/index.html', 'izle/?video=kino-bisiklet', 'kino-ile-sen-sec/?bolum=firtina'];
  // Ayrı oynatıcı kabuğu yalnız geliştirme sunucusunda var.
  if (baseURL && new URL(baseURL).port === '5173') pages.push('kino-ile-sen-sec/oynat.htm?bolum=bir-gun');
  for (const url of pages) {
    await page.goto('./' + url, { waitUntil: 'commit' });
    await expect(page.locator('.ym-yan .ym-kategori')).toHaveCount(3, { timeout: 15000 });
    await expect(page.locator('.ym-panel[data-bolum="etkinlik"]')).toBeVisible();
    expect(new URL(page.url()).pathname).toMatch(/^\/(index\.html)?$/);
  }
});

test('Turkish-only games and films still open in Turkish', async ({ page }) => {
  for (const [url, selector] of [
    ['alfabe/', '#atolye [aria-label^="A harfi"]'],
    ['ingilizce/', '#ingilizce button:visible'],
    ['izle/', '#izle .iz-oynat'],
    ['kino-ile-sen-sec/', '#bolumler img[src]'],
  ]) {
    await page.goto('./' + url + '?test=1', { waitUntil: 'domcontentloaded' });
    await expect(page.locator(selector).first()).toBeVisible({ timeout: 15000 });
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  }
});

test('English cards show the right word for the picture and let the child play', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('minkino-dil', 'en'));
  await page.goto('./kartlar/?test=1&yas=6&tema=meyveler&tip=BUL&n=4');
  await expect(page.locator('.soru-metin')).toHaveText('Which word matches the picture?');
  const answer = page.locator('.secenek[data-dogru="1"]');
  await expect(answer).toHaveText('PEAR');
  await answer.click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('minkino-kartlar-v1') ?? '{}').album)).toContain('armut');
  await page.getByRole('button', { name: 'Back to packs' }).click();
  await expect(page.locator('.paket-ad')).toHaveText(['Animals', 'Fruit and Vegetables', 'Vehicles', 'Colors and Shapes', 'Numbers']);
});

test('English menu loads the recorded section title from the English library', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    localStorage.setItem('minkino-dil', 'en');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ surum: 1, yas: 4 }));
  });
  const manifest = page.waitForResponse('**/ses/en/manifest.json');
  await page.goto('./');
  const { dosyalar } = await (await manifest).json();
  expect(dosyalar.Math).toMatch(/\.mp3$/);
  const clip = page.waitForResponse('**/ses/en/' + dosyalar.Math);
  await page.getByRole('button', { name: 'Listen to Math' }).click({ timeout: 8000 });
  expect((await clip).ok()).toBe(true);
  await expect(page.locator('.mk-ses-yazisi')).toHaveCount(0);
});

test('English menu uses English speech when a recording is missing', async ({ page }) => {
  await page.route('**/ses/en/manifest.json', route => route.fulfill({ json: { dosyalar: {} } }));
  await page.addInitScript(() => {
    localStorage.setItem('minkino-dil', 'en');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ surum: 1, yas: 4 }));
    const lines: string[] = [];
    Object.assign(window, { lines });
    // A speech engine stub lets this test run without sound hardware.
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class {
      constructor(public text: string) {}
    } });
    Object.defineProperty(window, 'speechSynthesis', { value: {
      getVoices: () => [{ lang: 'tr-TR', name: 'Türkçe' }, { lang: 'en-GB', name: 'Premium', localService: true }, { lang: 'en-US', name: 'English' }], cancel: () => {}, speak: (u: SpeechSynthesisUtterance) => {
        if (u.text.trim()) lines.push(u.lang + ' ' + u.voice?.lang + ' ' + u.text);
        u.onend?.(new Event('end') as SpeechSynthesisEvent);
      },
    } });
  });
  const recordings: string[] = [];
  page.on('request', r => { if (r.url().includes('/ses/manifest.json')) recordings.push(r.url()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.getByRole('button', { name: 'Listen to Math' }).click({timeout: 8000});
  await expect.poll(() => page.evaluate(() => (window as Window & {lines?:string[]}).lines)).toContain('en-US en-US Math');
  expect(recordings).toEqual([]);
});

test('English instructions are captioned when the device lacks a US voice', async ({ page }) => {
  await page.route('**/ses/en/manifest.json', route => route.fulfill({ status: 404 }));
  await page.addInitScript(() => {
    localStorage.setItem('minkino-dil', 'en');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ surum: 1, yas: 4 }));
    Object.defineProperty(window, 'speechSynthesis', { value: {
      getVoices: () => [{ lang: 'tr-TR', name: 'Türkçe' }, { lang: 'en_GB', name: 'English UK' }], cancel: () => {},
    } });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.getByRole('button', { name: 'Listen to Math' }).click({ timeout: 8000 });
  const caption = page.locator('.mk-ses-yazisi');
  await expect(caption).toHaveText('Math');
  const overlapsTitle = await caption.evaluate(el => {
    const caption = el.getBoundingClientRect();
    const titles = Array.from(document.querySelectorAll('.ym-yan .ym-etiket'));
    return titles.some(label => {
      const r = label.getBoundingClientRect();
      return caption.bottom > r.top && caption.top < r.bottom && caption.left < r.right && caption.right > r.left;
    });
  });
  expect(overlapsTitle).toBe(false);
  await expect(page.locator('.mk-ses-yazisi')).toHaveCount(0);
});

test('English locked card explains, slides to Premium and preserves locks', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('minkino-dil', 'en'));
  await page.goto('./?test=1&uygulama=ios');
  await page.getByRole('button', { name: 'Games', exact: true }).click();
  await page.locator('[data-oyun="doktor"][data-kilitli]').click();
  await expect(page.locator('.ke-perde')).toContainText('Ask a grown-up to unlock this.');
  await expect(page.locator('.ke-perde')).toContainText('Slide to see Premium');
  await expect(page.locator('.ke-perde')).not.toContainText(/[ğüşıöçİĞÜŞÖÇ]/);
  await premiumSayfasi(page);
  await expect(page.locator('.ab-basla')).toHaveText('14-day free trial');
  await expect(page.locator('.ab-kart')).toContainText('Restore purchases');
  await expect(page.locator('.ab-perde')).not.toContainText(/cartoons|çizgi film|[ğüşıöçİĞÜŞÖÇ]/i);
  await expect(page.locator('[data-oyun="doktor"]')).toHaveAttribute('data-kilitli', '');
});

test('English Memory Match handles mismatches, results and a return to the album', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('minkino-dil', 'en'));
  await page.goto('./kartlar/?test=1&yas=3&tema=hayvanlar&ekran=hafiza');
  const game = page.locator('.hafiza-oyun');
  const cards = game.locator('.hafiza-kart');
  await expect(game).toHaveAttribute('data-hazir', '1');
  await expect(cards).toHaveCount(4);
  const pairs = await cards.evaluateAll(els => [...new Set(els.map(e => e.getAttribute('data-cift')!))]);
  expect(pairs).toHaveLength(2);
  const pair = (id: string) => game.locator('[data-cift="' + id + '"]');
  await pair(pairs[0]).first().click();
  await expect(pair(pairs[0]).first()).toHaveAttribute('aria-label', /^[A-Z][a-z]+$/);
  await pair(pairs[1]).first().click();
  await expect(game).toHaveAttribute('data-kilit', '0');
  await expect(game.getByRole('button', { name: 'Face-down card' })).toHaveCount(4);
  for (const id of pairs) {
    await expect(game).toHaveAttribute('data-kilit', '0');
    await pair(id).first().click();
    await pair(id).last().click();
  }
  await expect(page.locator('.ho-son-baslik')).toHaveText('You found them all!');
  await page.getByRole('button', { name: 'Packs', exact: true }).click();
  await page.locator('.temalar').getByRole('button', { name: 'Album' }).click();
  await expect(page.locator('.album-baslik')).toContainText('Animals');
  await expect(page.locator('.album-sayac')).toHaveText(/^2 \/ \d+$/);
  await expect(page.getByRole('tab')).toHaveCount(5);
});

test('English parent settings show the correct messages when a simulated store fails', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('minkino-dil', 'en'));
  await page.goto('./?test=1&ekran=ayarlar&uygulama=android&magaza=yok');
  await expect(page.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', /gizlilik\/#en$/);
  await expect(page.getByRole('link', { name: 'Terms of Use' })).toHaveAttribute('href', /sartlar\/#en$/);
  await page.locator('.ug-geri-yukle').click();
  await expect(page.locator('.ug-abone-durum')).toHaveText('No active subscription found on this account.');
  await page.locator('.ug-abone-dugme').click();
  await expect(page.locator('.ab-durum')).toHaveText('The store is unavailable. Check your connection and try again.');
  await expect(page.locator('.ab-tekrar')).toHaveText('Try again');
  await expect(page.locator('.ab-basla')).toBeDisabled();
  await expect(page.locator('.ab-basla')).toHaveText('Get Premium');
});

test('Music Room uses English controls and keeps the instruments without Turkish voices', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('minkino-dil', 'en'));
  const audio: string[] = [];
  // Vite geliştirmede ?import&url isteği yalnız dosya adresini veren bir JS modülü.
  page.on('request', r => {
    if (r.resourceType() !== 'script' && new URL(r.url()).pathname.endsWith('.mp3')) audio.push(r.url());
  });
  await page.goto('./muzik-odasi/?test=1');
  await expect(page).toHaveTitle('Music · Minkino');
  const room = page.locator('#oda');
  await expect(room).toHaveAccessibleName('Music Room');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('Mino’s drums').click({timeout: 15000});
  await expect(button('Snare drum')).toBeVisible({timeout: 15000});
  // Davul ve ksilofon kapıdan girince "dinle, sen çal" ile başlar. Serbest çalma, nota defteri ve "Start practicing"
  // 14 Aralık'ta ekrandan bilerek kalktı (ekip/uygulama/duzeltme-14/muzik.md).
  const status = page.locator('#durum');
  await expect(status).toHaveText('Listen first.');
  await expect(status).toHaveText('Your turn!', {timeout: 20000});
  await button('Snare drum').tap();
  await expect(button('Bass drum')).toBeVisible();
  await expect(button('Cymbal')).toBeVisible();
  await button('Back').click();
  await button('Kino’s xylophone').click();
  await expect(button('High C')).toBeVisible();
  await expect(button('G')).toBeVisible();
  await expect(status).toHaveText('Your turn!', {timeout: 20000});
  await button('Back').click();
  await button('Freeze Dance with Zıpzıp').click();
  await expect(page.locator('#hedefler').getByRole('button', { name: 'Goblet drum', exact: true })).toBeVisible();
  // Müzikli Heykel 23 Aralık'ta baştan kuruldu (ekip/muzik/DURUM.md): ilk iş darbukayla Bulut'u yürütmek.
  await expect(status).toHaveText('Tap the drum. Make Bulut walk.');
  expect(audio.some(url => url.includes('do5'))).toBe(true);
  expect(audio.filter(url => /hazirlik\/ses|mino_beste|kres_bando|ritim_sende|salincak-sozlu/.test(url))).toEqual([]);
});
