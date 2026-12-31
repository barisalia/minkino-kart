import { test, expect, type Page } from '@playwright/test';

// Ücretsiz maceralar ve önceki Premium istasyonların uygulama girişleri.
test.describe.configure({ timeout: 90000 });

const abone = (p: Page, premium: boolean) => p.addInitScript((pr) => {
  localStorage.setItem('minkino-menu-yas', '4–5 yaş');
  if (pr) localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
  else localStorage.removeItem('minkino-abonelik-v1');
}, premium);
const rozet = (p: Page, id: string) => p.locator(`.ym-icerik-kap:has(.ym-icerik[data-oyun="${id}"]) .ym-kilit .mk-kilit`);
async function dersler(p: Page) {
  await p.goto('/?test=1&uygulama=ios');
  await p.getByRole('button', { name: 'Dersler', exact: true }).click();
  await expect(p.locator('.ym-icerik[data-oyun="deney"]')).toBeVisible({ timeout: 15000 });
}

test('abone olmayan çocuk menüden maceralara ulaşır, Parkur doğrudan girişte kilitlidir', async ({ page: p }) => {
  await abone(p, false);
  await dersler(p);
  // Kapak (yazılı yedek başlık yok) ve kilit rozeti
  await expect(p.locator('.ym-icerik[data-oyun="deney"] img')).toHaveCount(1);
  await expect(p.locator('.ym-icerik[data-oyun="deney"] .ym-baslik')).toHaveCount(0);
  await expect(rozet(p, 'deney')).toHaveCount(0);
  await p.locator('.ym-icerik[data-oyun="deney"]').click();
  await expect(p).toHaveURL(/deney/);
  await p.goto('/deney/?test=1&uygulama=ios');
  await expect(p.locator('.lb-istasyon')).toHaveCount(4, { timeout: 20000 });
  await p.goto('/deney/?ekran=parkur&test=1&uygulama=ios');
  await expect(p.locator('.ke-perde')).toBeVisible({ timeout: 15000 });
  await expect(p.locator('body')).toHaveAttribute('data-durum', 'kilitli');
  await expect(p.locator('.pk-nav')).toHaveCount(0);
});

// Menüde sahte mağaza açılışta durumu tazeler (abone kaydı sıfırlanır; doktor-kilit.spec.ts'teki gibi): abone durumu sayfaya
// doğrudan gelerek sınanır.
test('abone: uygulamada Deneyler kilit sormadan açılır, laboratuvar kurulur', async ({ page: p }) => {
  await abone(p, true);
  await p.goto('/deney/?test=1&uygulama=ios');
  await expect(p.locator('.lb-istasyon')).toHaveCount(4, { timeout: 20000 });
  await expect(p.locator('body')).not.toHaveAttribute('data-durum', 'kilitli');
  await expect(p.locator('.ke-perde, .ab-perde')).toHaveCount(0);
});

test('web sitesinde (uygulama değil) kilit yok: kart rozetsiz, sayfa açılır', async ({ page: p }) => {
  await p.setViewportSize({ width: 844, height: 390 }); // laboratuvar dikeyde telefonu yan çevirtir
  await abone(p, false);
  await p.goto('/?test=1');
  await p.getByRole('button', { name: 'Dersler', exact: true }).click();
  await expect(p.locator('.ym-icerik[data-oyun="deney"]')).toBeVisible({ timeout: 15000 });
  await expect(rozet(p, 'deney')).toHaveCount(0);
  await p.goto('/deney/');
  await expect(p.locator('.lb-istasyon')).toHaveCount(4, { timeout: 20000 });
  // Maceralar haritası girişten kalktı (deney/src/giris.ts); macera deneyi makineden, tek başına açılır.
  await p.goto('/deney/?ekran=acik&deney=evre');
  await expect(p.locator('.ma-tahmin-sec')).toHaveCount(2, { timeout: 20000 });
  await expect(p.locator('.ke-perde, .ab-perde')).toHaveCount(0);
});
