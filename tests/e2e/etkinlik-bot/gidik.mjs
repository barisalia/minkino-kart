/** 59 Gıdıkla!: tüyü önce her yerde gezdirir, sonra adı söylenen yeri bulur. */
const YERI = { kulak: [640, 890], gobek: [1290, 990], ayak: [2080, 1040] }, TUY = [2310, 560];
const poz = async (y) => (await y.opak('/arda-'))[0];
export async function gidikla(page, y, b) {
  await y.dek(async () => (await poz(y)) === 'arda-uyur', async () => {}, 200, 40000);
  await y.dek(async () => (await poz(y)) !== 'arda-uyur', async () => {
    await page.mouse.move(...(await y.nokta(...TUY))); await page.mouse.down();
    for (let i = 0; i < 9 && (await poz(y)) === 'arda-uyur'; i++) await page.mouse.move(...(await y.nokta(YERI[b][0] + (i % 2 ? 90 : -90), YERI[b][1] + (i % 3) * 20)), { steps: 5 });
    await page.mouse.up();
  }, 400, 40000);
  await y.dek(async () => (await poz(y)) === 'arda-uyur' || (await y.bitti()), async () => {}, 200, 40000);
}
export default async (page, y) => { for (const b of ['kulak', 'gobek', 'ayak', 'ayak', 'kulak', 'gobek']) await gidikla(page, y, b); };
