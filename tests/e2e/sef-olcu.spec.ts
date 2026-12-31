import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

// 19 Kasım 2026 Şef ölçümünde bulunan sorunların denetimi:
// tepside sıfıra düşen tabaklar, siparişi verenle masadaki müşterinin ayrışması, raftan sessiz açılan tezgâh,
// katlama adımındaki yanlış yönerge ve telefonda 44 px altı dokunma hedefleri.
test.beforeEach(async ({ page }, info) => {
  // Ortak geliştirme sunucusunda başka oyunların sıcak yenilemesi akışı ortada değiştirmesin.
  if (new URL(info.project.use.baseURL!).port === '5173') await page.routeWebSocket((u) => u.port === '5173', () => {});
});

const kutu = async (p: Page, secici: string) => (await p.locator(secici).first().boundingBox())!;

async function rafCorbasi(p: Page) {
  await p.locator('button[data-tarif=corba]').tap();
  await p.locator('[data-istasyon=dolap]').tap();
  for (const id of ['domates', 'havuc', 'patates']) await p.locator(`[data-sebze="${id}"]`).tap();
  await p.locator('[data-git=tahta]').tap();
  for (const id of ['domates', 'havuc', 'patates']) {
    // Sıradaki sebze tahtaya kendiliğinden gelir.
    for (let n = 1; n <= 4; n++) {
      await expect(p.locator('.kesiyor')).toHaveCount(0);
      await p.locator(`[data-kes="${id}"]`).press('Enter');
      await expect.poll(() => p.evaluate((m) => JSON.parse(localStorage.getItem('minkino-sef-v1')!).siparisler.corba.kesimler[m], id)).toBe(n);
    }
    await p.getByRole('button', { name: 'Parçaları tabağa al' }).tap();
  }
  await p.locator('[data-git=ocak]').tap();
  for (const id of ['domates', 'havuc', 'patates']) await p.locator(`[data-aktar="${id}"]`).press('Enter');
  for (let i = 0; i < 3; i++) await p.locator('.karistirma').press('Enter');
  for (let i = 0; i < 2; i++) {
    await p.locator('[data-porsiyon-al]').tap();
    await p.locator('[data-porsiyon-birak]').tap();
  }
  await p.locator('[data-git=servis]').tap();
  await p.locator('[data-sus=kruton]').tap();
  await p.locator('[data-sun]').tap();
  await p.locator('[data-zil]').tap();
}

async function pizzaYap(p: Page) {
  await p.locator('.siparis-karti[data-tarif=pizza]').tap();
  const hamur = p.getByRole('button', { name: 'Merdaneyi ileri geri yuvarla' });
  for (let i = 0; i < 4; i++) await hamur.press('Space');
  await expect(p.locator('.firin-oyunu')).toHaveAttribute('data-asama', 'sos');
  const sos = p.getByRole('button', { name: 'Sosu hamurun üzerine yay' });
  for (let i = 0; i < 6; i++) await sos.press('Enter');
  await expect(p.locator('.firin-oyunu')).toHaveAttribute('data-asama', 'malzeme');
  await p.locator('.pz-malzeme').first().press('Enter');
  await expect(p.getByRole('button', { name: 'Malzemeyi pizzaya yerleştir' })).toBeFocused();
  await p.keyboard.press('Enter');
  await p.getByRole('button', { name: 'Fırına git', exact: true }).press('Enter');
  await p.getByRole('button', { name: 'Tepsiyi fırına sür' }).press('Space');
  await p.getByRole('button', { name: 'Pizzayı fırından çıkar' }).press('Enter');
  await p.getByRole('button', { name: 'Pizzayı servis tabağına koy' }).press('Enter');
}

test('Raftan açılan Menemen tezgâhında müşteri siparişini kendi kaydıyla söyler', async ({ page }) => {
  await page.goto('./sef/');
  await page.getByRole('button', { name: 'Sonraki tarif rafı' }).tap();
  const ses = page.waitForResponse((r) => r.url().includes('/musteri-sesi/mino-restoran-biberli-menemen') && r.ok());
  await page.getByRole('button', { name: 'Menemen tezgâhını aç' }).tap();
  await ses;
  await expect(page.locator('.mn-tezgah')).toBeVisible();
});
