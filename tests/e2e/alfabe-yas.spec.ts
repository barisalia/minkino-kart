import { test, expect } from '@playwright/test';

for (const [yas, grup] of [
  [2,'2-3'], [3,'2-3'], [4,'4'], [5,'5+'], [6,'5+'],
] as const) {
  test('menüde seçilen '+yas+' yaşın harf dersi açılır', async ({page})=>{
    await page.goto('./?test=1&yassor=1');
    await page.getByRole('button',{name:yas===6?'6 yaş ve üzeri':yas+' yaş',exact:true}).click();
    await page.getByRole('button',{name:'Dersler',exact:true}).click();
    await page.locator('[data-oyun="alfabe"]').click();
    await expect(page.locator('#atolye')).toHaveAttribute('data-yas',grup);
    await page.locator(':is(.at-harf,.hr-tas)[data-id="01"]').click();
    // Harf Geçidi, A dersinin yedinci basamağıdır.
    await expect(page.locator('.at-adim i')).toHaveCount(7);
    await expect(page.locator('#atolye')).toHaveAttribute('data-adim','5');
  });
}
