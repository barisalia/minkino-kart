import { expect, test, type Locator, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';
import type { Defter } from '../../sef/src/kayit';
import { TARIFLER, KESIM_HEDEFI, KARISTIRMA_HEDEFI, type TarifId } from '../../sef/src/tarif';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

type Nokta = { x: number; y: number };

async function merkez(el: Locator): Promise<Nokta> {
  await expect(el).toBeVisible();
  const rect = await el.boundingBox();
  if (!rect) throw new Error('Dokunulacak nesne görünmüyor');
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

// Parmakla oynanışı tarayıcının dokunma ve pointer olayları üzerinden sınar.
async function parmak(page: Page, noktalar: Nokta[], iptal = false) {
  const cihaz = await page.context().newCDPSession(page);
  try {
    await cihaz.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [noktalar[0]] });
    for (const nokta of noktalar.slice(1)) {
      await cihaz.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [nokta] });
    }
    await cihaz.send('Input.dispatchTouchEvent', { type: iptal ? 'touchCancel' : 'touchEnd', touchPoints: [] });
  } finally {
    await cihaz.detach();
  }
}

function duzYol(bas: Nokta, son: Nokta): Nokta[] {
  return Array.from({ length: 9 }, (_, i) => ({
    x: bas.x + (son.x - bas.x) * i / 8,
    y: bas.y + (son.y - bas.y) * i / 8,
  }));
}

async function tasi(page: Page, kaynak: Locator, hedef: Locator, iptal = false) {
  await parmak(page, duzYol(await merkez(kaynak), await merkez(hedef)), iptal);
}

async function defter(page: Page): Promise<Defter> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('minkino-sef-v1') ?? 'null'));
}

async function resimleriDogrula(page: Page) {
  const resimler = page.locator('#sef img:visible');
  await expect(resimler.first()).toBeVisible();
  // Yüklü makinede resimler 5 sn'yi aşabiliyor; kayıp resim yine 10 sn içinde yakalanır.
  await expect.poll(() => resimler.evaluateAll(liste => liste.every(e => {
    const resim = e as HTMLImageElement;
    return resim.complete && resim.naturalWidth > 0;
  })), { timeout: 10_000 }).toBe(true);
}

async function ekranda(page: Page, ad: string) {
  await expect(page.locator('.mutfak-sahnesi')).toHaveAttribute('data-ekran', ad);
  await resimleriDogrula(page);
}

async function istasyonAc(page: Page, ad: string) {
  await page.locator(`[data-istasyon="${ad}"]`).tap();
  await ekranda(page, ad);
}

async function geri(page: Page) {
  await page.getByRole('button', { name: 'Geri', exact: true }).tap();
}

async function karistirmaTuru(page: Page) {
  const alan = await page.locator('.karistirma').boundingBox();
  if (!alan) throw new Error('Kaşığa erişilemedi');
  const merkezNokta = await merkez(page.locator('.kap-alani'));
  const noktalar = Array.from({ length: 15 }, (_, i) => {
    const aci = i * Math.PI * 2 / 14;
    return {
      x: merkezNokta.x + Math.cos(aci) * alan.width * .24,
      y: merkezNokta.y + Math.sin(aci) * alan.height * .24,
    };
  });
  await parmak(page, noktalar);
}

test.beforeEach(async ({ page }, info) => {
  // Ortak geliştirme sunucusunda başka oyunların sıcak yenilemesi parmak
  // hareketinin ortasında sayfayı değiştirmesin. Derleme testinde HMR yoktur.
  if (new URL(info.project.use.baseURL!).port === '5173') {
    await page.routeWebSocket(url => url.port === '5173', () => {});
  }
  const viewport=info.project.use.viewport;
  if(viewport)await page.setViewportSize({width:Math.max(viewport.width,viewport.height),height:Math.min(viewport.width,viewport.height)});
});

async function sunumuTamamla(page: Page, id: TarifId) {
  await expect(page.locator('[data-zil]')).toHaveCount(0);
  const yemek = page.locator(`[data-sun="${id}"] .yemek-cizimi`);
  const alan = await yemek.boundingBox();
  if (!alan) throw new Error('Servis tabağı görünmüyor');
  const bitis = { x: alan.x + alan.width * .64, y: alan.y + alan.height * .32 };
  const secim=id==='salata'?'limon':'kruton';
  const sus = page.locator('[data-sus="'+secim+'"]');
  await parmak(page, duzYol(await merkez(sus), bitis));
  await expect(page.locator('[data-zil]')).toBeVisible();
  const yer = (await defter(page)).susler[id];
  expect(yer?.id).toBe(secim);
  expect(yer?.x).toBeGreaterThan(.6);
  await page.locator('[data-zil]').tap();
}

test('iki tarif arasında geçişte ilk sepet ve doğru seçilen sebzeler korunur', async ({ page }) => {
  await page.goto('./sef/?test=1');
  await page.locator('button[data-tarif="corba"]').tap();
  await istasyonAc(page, 'dolap');
  await page.locator('[data-sebze="havuc"]').tap();
  await expect(page.locator('.sepet-ic img')).toHaveCount(1);
  await geri(page);
  await geri(page);
  await page.locator('button[data-tarif="salata"]').tap();
  await istasyonAc(page, 'dolap');
  await page.locator('[data-sebze="marul"]').tap();
  await expect(page.locator('.sepet-ic img')).toHaveCount(1);
  await geri(page);
  await geri(page);
  await page.locator('button[data-tarif="corba"]').tap();
  await istasyonAc(page, 'dolap');
  await expect(page.locator('[data-sebze="havuc"]')).toHaveCount(0);
  await expect(page.locator('[data-sebze="marul"]')).toBeVisible();
  const kayit = await defter(page);
  expect(kayit.siparisler.corba?.alinan).toEqual(['havuc']);
  expect(kayit.siparisler.salata?.alinan).toEqual(['marul']);
});

test('serbest çorbanın sepeti ve masanın pürüzsüz çorbası birbirinden bağımsız kalır',async({page})=>{
  await page.goto('./sef/?test=1');
  await page.locator('button[data-tarif=corba]').tap();await istasyonAc(page,'dolap');
  await page.locator('[data-sebze=havuc]').tap();await geri(page);await geri(page);
  // "Müşteri masası" fiş arşivi panoda yok (15 Kasım ilk sürümde de); müşterinin masası ?giris=tepsiler&siparis= ile açılır.
  await page.goto('./sef/?test=1&giris=tepsiler&siparis=corba-sofrasi');await page.locator('[data-parca=corba]').tap();
  await expect(page.locator('.fis-kivam')).toHaveAttribute('data-istenen-kivam','puruzsuz');
  await istasyonAc(page,'dolap');await expect(page.locator('.sepette-sebze')).toHaveCount(0);
  await page.locator('[data-sebze=patates]').tap();await page.reload();
  // Dolap → mutfak → masa → pano: fiş arşivi kalktığı için panoya üç Geri ile dönülür.
  await geri(page);await geri(page);
  await page.getByRole('button',{name:'Geri',exact:true}).tap();
  await page.locator('button[data-tarif=corba]').tap();
  await expect(page.locator('.fis-kivam')).toHaveAttribute('data-istenen-kivam','taneli');
  await istasyonAc(page,'dolap');await expect(page.getByRole('button',{name:'Havuç rafa geri koy'})).toBeVisible();
  await expect(page.locator('[data-sebze=patates]')).toBeVisible();
  expect((await defter(page)).sakliTezgahlar['corba/corba-sofrasi'].siparis.alinan).toEqual(['patates']);
});
