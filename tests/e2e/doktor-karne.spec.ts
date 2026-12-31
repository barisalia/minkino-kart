import { expect, test, type Page } from '@playwright/test';
import { KAYIT_ANAHTARI, GORUNEN_VAKALAR, VAKA_HASTASI } from '../../doktor/src/klinik/veri';
import { KARNE_ANAHTARI } from '../../doktor/src/karne/veri';
import { canliYenilemeyiDurdur } from './doktor-vaka';
import { hataTopla } from './yardimci';

async function oda(page: Page) {
  await expect(page.locator('#doktor')).toHaveAttribute('data-oyun','klinik', { timeout: 45_000 });
  await expect(page.locator('#doktor')).toHaveAttribute('data-asama', /bekleme|doldu/, { timeout: 45_000 });
}
async function gir(page: Page, yas: number) {
  await canliYenilemeyiDurdur(page);
  await page.addInitScript(({ k, v }) => localStorage.setItem(k, JSON.stringify({s:1,iyilesen:v})),
    { k: KAYIT_ANAHTARI, v: [...GORUNEN_VAKALAR, 'zipzip-hickirik'] });
  const grup = yas === 3 ? '2-3' : yas === 4 ? '4' : '5+';
  await page.goto('./doktor/index.html?oyun=klinik&test&yas=' + encodeURIComponent(grup));
  await oda(page);
}
async function ac(page: Page, ad: 'karne' | 'canta' = 'karne') {
  await page.locator('.kl-' + ad + '-dugme').tap();
  await expect(page.locator('#doktor')).toHaveAttribute('data-oyun', ad === 'karne' ? 'karne' : 'serbest');
  await expect(page.locator('#doktor')).toHaveAttribute('data-durum', 'hazir', {timeout: 35_000});
}
const sekme = (page: Page, ad: string) => page.locator('.kr-sekme[data-sayfa="' + ad + '"]').tap();
const geri = (page: Page) => page.evaluate(() => !window.dispatchEvent(new CustomEvent('minkino:geri', {cancelable:true})));

test('Karnede damga, bant, hızlı sekme ve çantadan dönüş birbirinin kaydını bozmaz', async ({page}) => {
  const hatalar = hataTopla(page);
  await gir(page,4);
  await ac(page);
  await sekme(page,'lokum');
  await page.locator('.kr-bant-sec[data-bant="bant-kalp"]').tap();
  // Aynı animasyon karesindeki iki parmak. Eski sayfanın damgası yeni sayfayı değiştirmemeli.
  await page.evaluate(() => {
    for (const s of ['.kr-damga', '.kr-sekme[data-sayfa="polly"]']) {
      document.querySelector(s)!.dispatchEvent(new PointerEvent('pointerdown', {button:0,bubbles:true}));
    }
  });
  await expect(page.locator('#doktor')).toHaveAttribute('data-sayfa','polly');
  await page.locator('.kr-damga').tap();
  await expect(page.locator('.kr-damga-izi')).toHaveCount(1);
  await sekme(page,'lokum');
  await expect(page.locator('.kr-damga-izi')).toHaveCount(0);
  await page.locator('.kr-damga').tap();
  await expect(page.locator('.kr-damga-izi')).toHaveCount(1);
  expect(await geri(page)).toBe(true);
  await oda(page);
  await ac(page,'canta');
  await page.keyboard.press('Escape');
  await oda(page);
  await ac(page);
  await sekme(page,'lokum');
  await expect(page.locator('.kr-damga-izi')).toBeVisible();
  await expect(page.locator('.kr-bant')).toBeVisible();
  await page.locator('.vk-geri').tap();
  await oda(page);
  const kayit = await page.evaluate(k => JSON.parse(localStorage.getItem(k)!), KARNE_ANAHTARI);
  expect(kayit).toMatchObject({bant:{lokum:'bant-kalp'},canta:true,damga:['polly','lokum']});
  expect(hatalar).toEqual([]);
});

for (const ekran of ['karne','serbest']) test('Yükleme sırasında geri eski ekranı diriltmez · ' + ekran, async ({page}) => {
  const hatalar = hataTopla(page);
  await gir(page,4);
  await page.evaluate(ekran => {
    const kok = document.getElementById('doktor')!;
    const dinleyici = new MutationObserver(() => {
      if (kok.dataset.oyun !== ekran || kok.dataset.durum !== 'yukleniyor') return;
      dinleyici.disconnect();
      window.dispatchEvent(new CustomEvent('minkino:geri', {cancelable:true}));
    });
    dinleyici.observe(kok, { attributes:true, attributeFilter:['data-oyun','data-durum'] });
  },ekran);
  await page.locator(ekran === 'karne' ? '.kl-karne-dugme' : '.kl-canta-dugme').tap();
  await oda(page);
  await expect(page.locator('.kl-oda')).toBeVisible();
  await expect(page.locator('.kr-gorunum,.sb-gorunum')).toHaveCount(0);
  await ac(page);
  await expect(page.locator('.kr-gorunum')).toHaveCount(1);
  await page.locator('.vk-geri').tap();
  await oda(page);
  expect(hatalar).toEqual([]);
});

// Gerçek çizimlerle 10 çıkartmanın her biri, 3 tur. Uygulama kabuğundaki yaş ayarı geçerli.
for (const yas of [3,4,5]) test('Rafta ne eksik · ' + yas + ' yaşta bütün çıkartmalar', async ({ page }) => {
  test.setTimeout(285_000);
  const hatalar = hataTopla(page);
  await gir(page,yas);
  await ac(page);
  const raf = page.locator('.kr-raf');
  const ana = page.locator('#doktor');
  const vakalar = [...GORUNEN_VAKALAR, 'zipzip-hickirik'] as const;
  for (const [no,v] of vakalar.entries()) {
    await sekme(page,VAKA_HASTASI[v]);
    await expect(ana).toHaveAttribute('data-sayfa', VAKA_HASTASI[v]);
    const d = page.locator('.kr-oyna[data-vaka="' + v + '"]');
    await expect(d).toHaveAttribute('data-tamam','false');
    await d.tap({timeout:7000});
    for (let tur=0; tur<3; tur++) {
      await expect(raf).toHaveAttribute('data-tur',String(tur));
      await expect(raf).toHaveAttribute('data-evre','bul');
      await expect(page.locator('.kr-yuva')).toHaveCount(yas === 3 ? 2 : yas === 4 ? 3 : 4);
      const eksik = await page.locator('.kr-bos').evaluateAll(e => e.map(d => (d as HTMLElement).dataset.esya!));
      expect(eksik).toHaveLength(yas === 5 && tur ? 2 : 1);
      await expect(page.locator('.kr-golge')).toHaveCount(yas === 3 ? 1 : 0);
      const adlar = await page.locator('.kr-aday').evaluateAll(e => e.map(d => (d as HTMLElement).dataset.esya!));
      const al = (id: string) => page.locator('.kr-aday[data-esya="' + id + '"]');
      for (const [sira,id] of [...eksik].reverse().entries()) {
        if (no === 0 && (tur === 0 || sira === 1)) {
          await al(adlar.find(a => !eksik.includes(a))!).tap();
          await expect(raf).toHaveAttribute('data-evre','bul');
          await expect(page.locator('.kr-golge')).toHaveCount(eksik.length-sira);
        }
        if (no === 1 && tur === 0) {
          const r = await al(id).boundingBox();
          const h = await page.locator('.kr-bos').first().boundingBox();
          await page.mouse.move(r!.x+r!.width/2,r!.y+r!.height/2);
          await page.mouse.down();
          await page.mouse.move(h!.x+h!.width/2,h!.y+h!.height/2,{steps:6});
          await page.mouse.up();
        } else await al(id).tap({timeout:4500});
        if (sira+1 < eksik.length) {
          await expect(page.locator('.kr-bos')).toHaveCount(1);
          await expect(al(id)).toBeHidden();
        }
      }
    }
    await expect(raf).toHaveAttribute('data-evre','son');
    await expect(page.locator('.kr-ilerleme .dolu')).toHaveCount(3);
    if (no === 0) {
      await page.locator('.kr-tekrar').tap();
      await expect(raf).toHaveAttribute('data-tur','0');
      expect(await geri(page)).toBe(true);
    } else await page.locator('.kr-deftere').tap();
    await expect(d).toHaveAttribute('data-tamam','true');
    await expect(raf).toHaveCount(0);
  }
  await page.locator('.vk-geri').tap();
  await oda(page);
  await ac(page);
  await sekme(page,'zipzip');
  await expect(page.locator('.kr-oyna[data-tamam=true]')).toHaveCount(2);
  expect(hatalar).toEqual([]);
});

for (const yas of [3,4,5]) test('Rafımı kur · ' + yas + ' yaş · sırayı kur, geri al, hatırla ve bir sonraki açılışta kullan', async ({page}, info) => {
  test.setTimeout(115000);
  const hatalar = hataTopla(page);
  const dar = yas === 3 && info.project.name === 'telefon-yatay';
  if (dar) {
    await page.setViewportSize({width:568,height:320});
    await page.emulateMedia({ reducedMotion:'reduce' });
    await page.addInitScript(() => localStorage.setItem('minkino-dil','en'));
  }
  await gir(page,yas);
  const raf = page.locator('.kr-raf');
  const asama = (a: string) => expect(raf).toHaveAttribute('data-evre',a);
  const v = yas === 3 ? 'lokum' : yas === 4 ? 'polly' : 'mino-cingirak';
  const acRaf = async () => {
    await ac(page);
    await sekme(page,VAKA_HASTASI[v]);
    await page.locator('.kr-oyna[data-vaka="' + v + '"]').tap();
    await asama('bul');
  };
  const nesne = (id: string) => raf.locator('.kr-aday[data-esya="' + id + '"]');
  const ids = (sec: string) => raf.locator(sec).evaluateAll(hepsi => hepsi.map(e => (e as HTMLElement).dataset.esya!));
  const arka = (arkada: boolean) => page.evaluate(a =>
    window.dispatchEvent(new CustomEvent('minkino:arkaplan',{detail:{arkada:a}})),arkada);
  await acRaf();
  for (let i=0; i<3; i++) {
    await expect(raf).toHaveAttribute('data-tur',String(i));
    await asama('bul');
    for (const n of await ids('.kr-bos')) await nesne(n).tap();
  }
  await asama('son');
  await raf.locator('.kr-kur').tap();
  await asama('diz');
  await expect(raf.locator('.kr-numara')).toHaveCount(yas-1);
  const adaylar = await ids('.kr-aday');
  const sira = [...adaylar].reverse().slice(0,yas-1);
  expect(adaylar).toHaveLength(4);
  const ustunde = async () => {
    const hatali = await raf.locator('button:visible:enabled').evaluateAll(dugmeler => dugmeler.filter(d => {
      const b = d.getBoundingClientRect();
      const p = document.elementFromPoint(b.x+b.width/2, b.y+b.height/2);
      return b.width<44 || b.height<44 || b.x < 0 || b.y < 0 || b.right>innerWidth || b.bottom>innerHeight || !d.contains(p);
    }).map(d => d.className));
    expect(hatali).toEqual([]);
  };
  await ustunde();
  await nesne(adaylar[0]).tap();
  await raf.locator('.kr-duzelt').tap();
  await expect(raf.locator('.kr-yuva')).toHaveCount(0);
  await expect(raf.locator('.kr-aday:visible')).toHaveCount(4);
  const b = await nesne(sira[0]).boundingBox();
  await page.mouse.move(b!.x+b!.width/2,b!.y+b!.height/2);
  await page.mouse.down();
  await arka(true);
  await page.mouse.up();
  await arka(false);
  await expect(raf.locator('.kr-elde,.kr-yuva')).toHaveCount(0);
  for (const n of sira) await nesne(n).tap();
  await asama('hazir');
  await ustunde();
  await raf.locator('.kr-duzelt').tap();
  await asama('diz');
  await nesne(sira[sira.length-1]).tap();
  await asama('hazir');
  expect(await ids('.kr-yuva')).toEqual(sira);
  await raf.locator('.kr-onay').tap();
  await asama('bul');
  expect(await ids('.kr-bos')).toEqual(sira);
  await ustunde();
  await nesne(sira[1]).tap();
  await asama('bul');
  expect(await ids('.kr-bos')).toEqual(sira);
  expect(await ids('.kr-secim-ipucu')).toEqual([sira[0]]);
  for (const [i,n] of sira.entries()) {
    if (i) {
      await asama('bul');
      await raf.locator('.kr-ipucu:not([hidden])').tap();
      expect(await ids('.kr-secim-ipucu')).toEqual([n]);
      expect(await ids('.kr-bos')).toEqual(sira.slice(i));
    }
    if (!i) {
      const d = await nesne(n).boundingBox();
      const y = await raf.locator('.kr-yuva.kr-siradaki').boundingBox();
      await page.mouse.move(d!.x+d!.width/2,d!.y+d!.height/2);
      await page.mouse.down();
      await page.mouse.move(y!.x+y!.width/2,y!.y+y!.height/2,{steps:7});
      await page.mouse.up();
    } else await nesne(n).tap();
  }
  await asama('son');
  await ustunde();
  await raf.locator('.kr-kur').tap();
  await raf.locator('.kr-aday').first().tap();
  await expect(raf.locator('.kr-yuva')).toHaveCount(1);
  expect(await geri(page)).toBe(true);
  await page.locator('.vk-geri').tap();
  await oda(page);
  await acRaf();
  expect(await ids('.kr-yuva')).toEqual(sira);
  expect(hatalar).toEqual([]);
});
