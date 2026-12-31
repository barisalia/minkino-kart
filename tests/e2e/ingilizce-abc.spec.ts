// Polly's ABC: ana ekrandan açılır; 5+ yaşta üç harf (tanıt, bul, eşleştir), 2–3 yaşta iki harf parçası. Test kipi.
import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

test.use({ viewport: { width: 844, height: 390 }, isMobile: false, hasTouch: true });
const tik = { force: true, timeout: 4000 } as const;
const iz = (p: Page) => p.evaluate(() => (window as unknown as { __abc?: string[] }).__abc ?? []);

async function ac(page: Page, yas: number) {
  await page.goto('./ingilizce/?test=1');
  await page.evaluate((y) => { localStorage.clear(); localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: y })); }, yas);
  await page.goto('./ingilizce/?test=1');
  await page.locator('.ing-abc-giris').click(tik);
  await expect(page.locator('.ing-abc-pano')).toBeVisible();
}

test('5+ yaş: üç harf tanıtılır, sesle başlayan resim bulunur, küçük harf eşleşir; yanlış seçim kilitlemez', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, 6);
  const pano = page.locator('.ing-abc-pano');
  let yanlisYapildi = false;
  for (let k = 0; k < 6; k++) {
    if (k % 2 === 0) await pano.locator('[data-parca="' + 'abc'[k/2] + '"]').tap();
    await expect(pano).toHaveAttribute('data-evre', k % 2 === 0 ? 'bul' : 'eslestir');
    await expect(pano).toHaveAttribute('data-bekliyor', 'true', { timeout: 15000 });
    const son = (await iz(page)).at(-1)!, [evre, harf] = son.split(' ');
    if (!yanlisYapildi) {
      const baska = (await pano.locator('[data-harf]').evaluateAll((l) => l.map((x) => (x as HTMLElement).dataset.harf!))).find((x) => x !== harf)!;
      await pano.locator(`[data-harf="${baska}"]`).click(tik);
      // Polly seçilen sesle sözcüğü ve ardından soruyu söyler; sonra yeniden dokunulabilir
      await expect(pano).toHaveAttribute('data-bekliyor', 'true', { timeout: 15000 });
      yanlisYapildi = true;
      expect((await iz(page)).at(-1)).toBe(son); // yanlış seçim ilerletmez
    }
    await pano.locator(`[data-harf="${harf}"]`).click(tik);
    await expect.poll(async () => (await iz(page)).at(-1), { timeout: 15000 }).not.toBe(son);
    expect(['bul', 'eslestir']).toContain(evre);
  }
  await ozet(page);
  await expect(pano).toHaveAttribute('data-evre', 'bitti', { timeout: 15000 });
  expect(await iz(page)).toEqual(['tanit a', 'bul a', 'eslestir a', 'tanit b', 'bul b', 'eslestir b', 'tanit c', 'bul c', 'eslestir c', 'hatirla', 'bitti']);
  // kaldığı yer kaydedildi: sonraki oturum D ile başlar
  await page.getByRole('button', { name: 'Sonraki harfler' }).click(tik);
  await expect.poll(async () => (await iz(page)).includes('tanit d'), { timeout: 15000 }).toBe(true);
  expect(hatalar).toEqual([]);
});

async function ozet(page: Page) {
  const pano = page.locator('[data-evre=hatirla]');
  const bulunanlar = new Set<string>();
  for (let i = 0; i < 3; i++) {
    await expect(pano).toHaveAttribute('data-bekliyor','true');
    const harf = (await pano.getAttribute('data-hedef'))!;
    bulunanlar.add(harf);
    await pano.locator('[data-harf="' + harf + '"]').tap();
    await expect(page.locator('.ing-abc-pano')).not.toHaveAttribute('data-hedef', harf);
  }
  expect(bulunanlar.size).toBe(3);
}

test('P → Q → R, tek örneği dinleme, iki hata ipucu ve üçlü hatırlamada yarıdan devam',async({page})=>{
  const hatalar=hataTopla(page);
  const url='./ingilizce/?test=1&yas=5%2B&ekran=abc';
  await page.addInitScript(()=>{
    const key='minkino-ingilizce-abc-v1';
    if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify({sonraki:15}));
  });
  const hazir=(evre:string)=>page.locator('[data-evre="'+evre+'"][data-bekliyor=true]');
  const sec=async(evre:string,id:string)=>hazir(evre).locator('[data-harf="'+id+'"]').tap();
  await page.goto(url);
  await page.locator('.ing-abc-ornek-sec[data-soz=pear]').tap();
  await page.reload();
  await expect(hazir('tanit').locator('.ing-abc-soz')).toHaveAccessibleName('pear');
  await page.locator('[data-parca=p]').tap();
  await sec('bul','p');
  await page.reload();
  await sec('eslestir','p');
  await expect(hazir('tanit').locator('.ing-abc-ornek-sec')).toHaveCount(1);
  await page.locator('[data-parca=q]').tap();
  const bul=hazir('bul');
  await expect(bul.locator('.ing-abc-ortulu')).toHaveCount(3);
  const sirasi=await bul.locator('[data-harf]').allTextContents();
  await bul.locator('[data-harf]:not([data-harf=q])').first().tap();
  await expect(bul.locator('.ing-abc-ipucu')).toHaveCount(0);
  await page.reload();
  await expect(bul.locator('[data-harf]')).toHaveText(sirasi);
  await bul.locator('[data-harf]:not([data-harf=q])').last().tap();
  await expect(bul.locator('.ing-abc-ipucu')).toHaveAccessibleName('quilt');
  await page.reload();
  await expect(bul.locator('.ing-abc-ipucu')).toHaveAccessibleName('quilt');
  await sec('bul','q');
  await sec('eslestir','q');
  await page.locator('[data-parca=r]').tap();
  await sec('bul','r'); await sec('eslestir','r');
  const son=hazir('hatirla');
  await expect(son.locator('[data-harf=p]')).toHaveAccessibleName('pear');
  const ilk=(await son.getAttribute('data-hedef'))!;
  await sec('hatirla',ilk);
  await expect(son).not.toHaveAttribute('data-hedef',ilk);
  const iki=(await son.getAttribute('data-hedef'))!;
  await page.reload();
  await expect(son).toHaveAttribute('data-hedef',iki);
  await sec('hatirla',iki);
  await sec('hatirla',[...'pqr'].find(x=>x!==ilk&&x!==iki)!);
  await page.locator('.ing-abc-devam').tap();
  await expect(page.locator('[data-parca=s]')).toBeVisible();
  expect(hatalar).toEqual([]);
});

test('tren yük sorusu ve sessiz eksik vagon ipucu çıkıp gelince korunur',async({page})=>{
  const url='./ingilizce/?test=1&yas=5%2B&ekran=abc&tren=1';
  await page.addInitScript(()=>localStorage.setItem('minkino-kartlar-v1',JSON.stringify({ayarlar:{konusma:false}})));
  await page.goto(url);
  await page.locator('.ing-tren-dugme[data-harf=q]').tap();
  const paket=page.locator('.ing-tren-paket');
  await expect(paket).toHaveCount(2);
  const once=await paket.allTextContents();
  await page.reload();
  await expect(paket).toHaveText(once);
  await expect(page.locator('.ing-tren-golge')).toHaveAttribute('src',/quilt\.webp$/);
  await page.locator('.ing-tren-paket[data-yuk=q]').tap();
  await page.evaluate(()=>localStorage.setItem('minkino-ingilizce-tren-v1-5+',JSON.stringify({
    harfler:[...'abcdefghijklmnopqrstuvwxyz'],soruTohumu:146, bitenSoru:1
  })));
  await page.reload();
  const bos=page.locator('.ing-tren-eksik');
  const eksik=await bos.getAttribute('data-harf');
  const yanlis=page.locator('.ing-tren-secim:not([data-harf="'+eksik+'"])');
  for(let i=0;i<2;i++){
    await yanlis.first().tap();
    await expect(page.locator('.ing-tren-secimler')).toHaveAttribute('data-kilit','false');
  }
  await expect(bos.locator('.ing-tren-iz')).toHaveText(eksik!.toUpperCase());
  await page.reload();
  await expect(bos.locator('.ing-tren-iz')).toHaveText(eksik!.toUpperCase());
  await page.locator('.ing-tren-secim[data-harf="'+eksik+'"]').tap();
  await expect(page.locator('.ing-tren-sayac')).toHaveText('3 / 3');
});

test('2–3 yaş sessiz derste sözcük ipucunu alıp trenden dönünce kendi yükünü kaybetmez',async({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('minkino-kartlar-v1',JSON.stringify({ayarlar:{konusma:false}}));
    localStorage.setItem('minkino-ingilizce-abc-v1',JSON.stringify({sonraki:15}));
  });
  await page.goto('./ingilizce/?test=1&yas=2-3&ekran=abc');
  await page.locator('.ing-abc-ornek-sec[data-soz=pear]').tap();
  await page.locator('[data-parca=p]').tap();
  await expect(page.locator('[data-parca=q]')).toBeVisible();
  await expect(page.locator('.ing-abc-yavas')).toBeHidden();
  const treneGit=()=>page.locator('.ing-abc-tren-kisayol').tap();
  await treneGit();
  await page.locator('.ing-tren-dugme[data-harf=p]').tap();
  await expect(page.locator('.ing-tren-yuk')).toHaveAttribute('src',/pear\.webp$/);
  await page.getByRole('button',{name:'Ana ekrana dön',exact:true}).tap();
  await page.locator('.ing-abc-giris').tap();
  const yanlis=page.locator('[data-parca]:not([data-parca=q])');
  for(let i=0;i<2;i++){
    await yanlis.tap();
    await expect(page.locator('.ing-abc-pano')).toHaveAttribute('data-bekliyor','true');
  }
  await expect(page.locator('.ing-abc-bos')).toHaveText('q');
  await page.locator('[data-parca=q]').tap();
  await expect(page.locator('[data-parca=r]')).toBeVisible();
  await treneGit();
  await expect(page.locator('.ing-tren-yuk')).toHaveAttribute('src',/pear\.webp$/);
  await expect(page.locator('.ing-tren-yukleme')).toHaveCount(0);
});

for (const [secim,diger] of [['pear','penguin'],['penguin','pear']]) {
  test('P seçimi ders, tren ve yeniden açılan hatırlama sorusunda aynı kalır · '+secim,async({page})=>{
    const hatalar=hataTopla(page);
    await page.addInitScript(()=>{
      localStorage.setItem('minkino-ingilizce-abc-v1',JSON.stringify({sonraki:15}));
    });
    const ders='./ingilizce/?test=1&yas=5%2B&ekran=abc';
    await page.goto(ders);
    await page.locator('.ing-abc-ornek-sec[data-soz="'+secim+'"]').tap();
    await expect(page.locator('.ing-abc-tren-kisayol')).toHaveAttribute('data-soz',secim);
    await page.locator('[data-parca=p]').tap();
    const ikinci=page.locator('[data-evre=bul] [data-harf=p]');
    await expect(ikinci).toHaveAccessibleName(diger);
    await ikinci.tap();
    await page.locator('[data-evre=eslestir] [data-harf=p]').tap();
    await expect(page.locator('[data-parca=q]')).toBeVisible();
    await page.locator('.ing-abc-tren-kisayol').tap();
    const vagon=(id:string)=>page.locator('.ing-tren-dugme[data-harf="'+id+'"]');
    await vagon('o').tap();
    await expect(page.locator('.ing-tren-yuk')).toHaveCount(0);
    await vagon('p').tap();
    const yuk=vagon('p').locator('.ing-tren-yuk');
    await expect(yuk).toHaveAttribute('src',new RegExp('/'+secim+'\\.webp$'));
    await vagon('o').tap();
    await page.locator('.ing-tren-paket[data-yuk=o]').tap();
    await expect(page.locator('.ing-tren-hatirla')).toBeVisible();
    await page.goto(ders+'&tren=1');
    const hatirla=page.locator('.ing-tren-hatirla');
    await expect(hatirla.locator('.ing-tren-paket')).toHaveCount(2);
    await expect(yuk).toHaveCount(0);
    await hatirla.locator('[data-soz="'+diger+'"]').tap();
    await expect(hatirla).toBeVisible();
    await hatirla.locator('[data-soz="'+secim+'"]').tap();
    await expect(yuk).toHaveAttribute('src',new RegExp('/'+secim+'\\.webp$'));
    await expect(vagon('o').locator('.ing-tren-yuk')).toHaveAttribute('src',/\/otter\.webp$/);
    await expect(page.locator('.ing-tren-sayac')).toHaveText('2 / 26');
    expect(hatalar).toEqual([]);
  });
}

test('2–3 yaş: iki parça, yanlışta bağımsız tekrar ve hatırlama', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, 3);
  for (const id of 'abc') {
    const taslar = page.locator('[data-parca]');
    await expect(taslar).toHaveCount(2);
    await page.locator('[data-parca]:not([data-parca="' + id + '"])').tap();
    await expect(page.locator('.ing-abc-pano')).toHaveAttribute('data-bekliyor','true');
    await page.locator('[data-parca="' + id + '"]').tap();
    await expect(page.locator('[data-parca="' + id + '"]')).toHaveCount(0);
  }
  await ozet(page);
  await expect(page.locator('.ing-abc-pano')).toHaveAttribute('data-evre', 'bitti', { timeout: 20000 });
  expect(await iz(page)).toEqual(['tanit a', 'tanit b', 'tanit c', 'hatirla', 'bitti']);
  expect(hatalar).toEqual([]);
});

test('Alphabet Train (5+): 26 vagon A→Z soldan sağa, hepsine dokununca tren çıkar; üç eksik vagon bulunur', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./ingilizce/?test=1');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 6 })); });
  await page.goto('./ingilizce/?test=1&ekran=abc&tren=1');
  const vagonlar = page.locator('.ing-tren-dugme');
  await expect(vagonlar).toHaveCount(26, { timeout: 20000 }); // ilk açılış yavaş bilgisayarda 5 saniyeyi aşabilir
  expect(await vagonlar.evaluateAll((l) => l.map((x) => (x as HTMLElement).dataset.harf).join(''))).toBe('abcdefghijklmnopqrstuvwxyz');
  // her vagona dokunulur, yükü seçilir; arada sorulan hatırlatma da cevaplanır. Üç yükte bir dolu vagonlar geçer (tren o an görünmez).
  // Süreye değil ekrana bakılır: hatırlatma yavaş bilgisayarda geç gelebilir, o an hangi soru açıksa o cevaplanır.
  const kisa = { timeout: 1500 };
  for (const h of 'abcdefghijklmnopqrstuvwxyz') {
    const vagon = page.locator(`.ing-tren-dugme[data-harf="${h}"]`), paket = page.locator(`.ing-tren-paket[data-yuk="${h}"]`);
    if (h === 'z') { await hatirlatmayiCevapla(page); await vagon.click({ timeout: 15000 }); break; } // son vagon kalkış işaretidir, yük sorusu gelmez
    await expect(async () => {
      await hatirlatmayiCevapla(page);
      if (!(await paket.count())) await vagon.click(kisa);
      await paket.click(kisa);
      await expect(vagon.locator('.ing-tren-yuk')).toHaveCount(1, kisa);
    }).toPass({ timeout: 30000, intervals: [100, 250] });
  }
  const tren = () => page.evaluate(() => (window as unknown as { __tren?: string[] }).__tren ?? []);
  for (let k = 0; k < 3; k++) {
    await expect.poll(async () => (await tren()).filter((x) => x.startsWith('eksik')).length, { timeout: 15000 }).toBeGreaterThan(k);
    if (!k) expect((await tren()).filter((x) => /^gezi( [a-z]){3}$/.test(x)).length).toBeGreaterThanOrEqual(5);
    const eksik = (await tren()).filter((x) => x.startsWith('eksik')).at(-1)!.split(' ')[1];
    await expect(page.locator('.ing-tren-secimler')).toHaveAttribute('data-kilit', 'false', { timeout: 15000 });
    await page.locator(`.ing-tren-secim[data-harf="${eksik}"]`).click(tik);
  }
  await expect.poll(tren, { timeout: 15000 }).toContain('bitti');
  expect((await tren()).filter((x) => x.startsWith('vagon'))).toHaveLength(26);
  expect(hatalar).toEqual([]);
});

/** Trenin araya koyduğu "hangi yüktü?" sorusu açıksa kayıttaki yükü seçer, kapanmasını bekler. */
async function hatirlatmayiCevapla(page: Page) {
  if (!(await page.locator('.ing-tren-hatirla').count())) return;
  const soz = await page.evaluate(() => JSON.parse(Object.entries(localStorage).find(([k]) => k.startsWith('minkino-ingilizce-tren-v1-'))![1] as string).soz as string);
  await page.locator(`.ing-tren-paket[data-soz="${soz}"]`).click({ timeout: 1500 });
  await expect(page.locator('.ing-tren-hatirla')).toHaveCount(0, { timeout: 1500 });
}
