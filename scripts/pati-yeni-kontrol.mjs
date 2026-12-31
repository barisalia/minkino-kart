import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from '@playwright/test';

const browser = await chromium.launch({channel: 'msedge', headless: true, args: ['--mute-audio']});
const page = await browser.newPage({viewport: {width: 844, height: 390}, reducedMotion: 'reduce'});
const url = (process.env.PATI_TEST_URL || 'http://127.0.0.1:5182') + '/pati/index.html';
const store = 'pati-yeni-ilerleme-v1';
const screenshots = 'tests/screens/pati-yeni';
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
page.setDefaultTimeout(6500);

function control(action, key) {
  const selector = '[data-act="' + action + '"]' + (key ? '[data-key="' + key + '"]' : '');
  return page.locator(selector).first();
}
const click = (action, key) => control(action, key).click();
const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), store);
const visibleCoins = async () => Number(await page.locator('.cuzdan b').textContent());
async function wallet(amount) {
  await page.waitForFunction(([key, expected]) => JSON.parse(localStorage.getItem(key))?.para === expected, [store, amount]);
  if (await page.locator('.cuzdan').count()) assert.equal(await visibleCoins(), amount, 'Cüzdan ile kayıt aynı olmalı');
}
async function snap(name) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, img => img.decode()));
  });
  await page.locator('.cerceve').screenshot({path: screenshots + '/' + name + '.png'});
}
async function openDog() {
  await page.goto(url);
  await click('pet', 'kopek');
}
async function openTools() {
  if (!await control('use', 'mama').isVisible()) await click('drawer');
}
async function score(action, expected) {
  await page.waitForFunction(([key, act, value]) => (JSON.parse(localStorage.getItem(key))?.defter?.kopek?.[act] || 0) === value, [store, action, expected]);
}
async function enterBath(action) {
  await openDog();
  await click('banyo');
  await page.locator('.sayfa-banyo').waitFor();
  if (!await control('use', action).isVisible()) await click('drawer');
  await click('use', action);
  await page.locator('.dok-yuzey[data-ready="true"]').waitFor();
}
async function sweepCoat({capture = false, until} = {}) {
  const dog = await page.locator('.buyuk').boundingBox();
  const center = {x: dog.x + dog.width * .5, y: dog.y + dog.height * .52};
  await page.mouse.move(center.x, center.y);
  await page.mouse.down();
  for (let row = 1; row < 18; row++) {
    const y = dog.y + dog.height * row / 18;
    const left = dog.x + dog.width * .06, right = dog.x + dog.width * .94;
    await page.mouse.move(row % 2 ? left : right, y);
    await page.mouse.move(row % 2 ? right : left, y, {steps: 5});
    if (capture && row === 10) {
      await page.mouse.move(center.x, y);
      await snap('elle-tarama');
    }
    if (until && await until()) break;
  }
  await page.mouse.up();
}
async function brush() {
  await enterBath('firca');
  const surface = page.locator('.dok-yuzey');
  await surface.click();
  await page.getByRole('button', {name: 'Bakıma geri dön', exact: true}).click();
  await page.locator('.banyo-tepki.cekindi').waitFor();
  await score('firca', 0);
  await enterBath('firca');
  const coverage = () => page.locator('.dok-ilerleme').evaluate(meter => meter.value);
  await sweepCoat({until: async () => await coverage() >= 42});
  const percent = await coverage();
  assert.ok(percent >= 42 && percent < 84);
  await page.getByRole('button', {name: 'Bitir', exact: true}).click();
  await score('firca', Math.round(percent * 5 / 100));
  await enterBath('firca');
  await sweepCoat({capture:true});
  if (await page.locator('.dok-bitir').count()) await page.locator('.dok-bitir').click();
  await page.locator('.sayfa-bakim .bakim-onayi').waitFor();
  await score('firca', 5);
  assert.ok((await saved()).hayvanlar.kopek.bakimlar.includes('firca'));
}
async function playBall() {
  await openTools();
  await click('use', 'oyun');
  await page.locator('.elde-oyuncak').click();
  await score('oyun', 10);
}
async function buyEquipment(id, price) {
  await page.goto(url);
  await click('magaza');
  await click('raf-tab', 'esya');
  assert.equal(await control('urun-al', 'sampuan').count(), 0, 'Şampuan banyoda ücretsiz kullanılmalı');
  const coins = await visibleCoins();
  await click('urun-al', id);
  await wallet(coins - price);
  assert.equal((await saved()).canta[id], 1);
  assert.ok(await control('urun-al', id).isDisabled());
}
async function wash() {
  await enterBath('sampuan');
  const rinse = page.getByRole('button', {name: 'Durula', exact: true});
  assert.ok(await rinse.isDisabled(), 'Köpük sürmeden durulama açılamaz');
  await sweepCoat();
  assert.ok(await page.locator('.dok-kopuk').count() > 0);
  await rinse.click();
  await sweepCoat({until: async () => !await page.locator('.dok-yuzey').count()});
  await page.locator('.sayfa-bakim .bakim-onayi').waitFor();
  await score('sampuan', 10);
  assert.ok((await saved()).hayvanlar.kopek.bakimlar.includes('sampuan'));
}
async function serve(id, action, points) {
  if (!await page.locator('.yemek-rafi').isVisible()) await click('use', 'mama');
  await page.locator('[data-act=food][data-food="' + id + '"]').click();
  await click('give');
  await page.waitForFunction(([key, food]) => !JSON.parse(localStorage.getItem(key)).canta[food], [store, id]);
  await page.waitForFunction(() => document.querySelector('.bakim-rafi [data-act=use]') && !document.querySelector('.bakim-rafi fieldset:disabled'));
  await score(action, points);
}
/** Gece olunca ay düğmesi uyanık dostları sırayla açar; herkes yatınca gün biter. */
async function endDay() {
  const {gun, para} = await saved();
  await page.evaluate(key => { const d = JSON.parse(localStorage.getItem(key)); d.sabah = Date.now() - 181000; localStorage.setItem(key, JSON.stringify(d)); }, store);
  await page.goto(url);
  await page.locator('#pati[data-vakit=gece]').waitFor();
  await click('gece');
  for (let i = 0; i < 5 && !await page.locator('.gelir-listesi').count(); i++) {
    await click('yatir');
    await page.locator('.hareket-uyu').waitFor();
    await click('gece');
  }
  const income = Number((await control('uyu').innerText()).match(/\+(\d+)/)[1]);
  await click('uyu');
  await wallet(para + income);
  assert.equal((await saved()).gun, gun + 1);
  return income;
}

await mkdir(screenshots, {recursive: true});
await page.addInitScript(()=>{Math.random=()=>.65;});
try {
  await page.goto(url);
  assert.equal(await visibleCoins(), 7, 'Yeni oyun 7 jetonla başlamalı');
  await snap('menu');
  await click('magaza');await click('raf-tab','hayvan');
  await click('aile', 'kedi');
  await click('incele', 'kedi');
  assert.equal(await control('satin-al').count(), 0);
  await control('bakima-don').waitFor();

  await openDog();
  await click('use', 'mama');
  assert.equal(await page.locator('[data-act=food]').count(), 0, 'Boş çantada tüketilecek yiyecek olmamalı');
  const preferred = await page.locator('[data-istek]').getAttribute('data-istek');
  const ordinary = preferred === 'biskuvi' ? 'tavuk' : 'biskuvi';
  // Mama kabından açılan raf yalnız köpeğin yemeklerini gösterir, istediği başta ve kalplidir.
  await click('erzak');
  assert.equal(await page.locator('.urun-kart').first().getAttribute('data-key'), preferred);
  assert.equal(await page.locator('.urun-kart:has(.rafta-istek)').count(), 1);
  assert.equal(await control('urun-al', 'kedi-lokmasi').count(), 0);
  await snap('market');
  // Seçilen yemekle sofraya kendiliğinden dönülür.
  await click('urun-al', ordinary);
  await page.locator('.yemek-rafi [data-food="' + ordinary + '"]').waitFor();
  await serve(ordinary, 'mama', 5);
  await click('use', 'mama');
  await click('erzak');
  await click('urun-al', preferred);
  await page.locator('.yemek-rafi [data-food="' + preferred + '"]').waitFor();
  await serve(preferred, 'mama', 10);
  await wallet(5);

  // Ona göre olmayan yemek ana mağazadan alınırsa mide ağrısı yapar, şurup iyileştirir.
  const wrong = 'kedi-lokmasi';
  await page.goto(url);
  await click('magaza');
  await click('raf-tab', 'yiyecek');
  assert.equal(await page.locator('[data-act=urun-al]').count(), 20);
  await click('urun-al', wrong);
  await wallet(4);
  await openDog();
  await serve(wrong, 'yanlis', -5);
  assert.equal((await saved()).hayvanlar.kopek.hastaGun, 1);
  await click('tedavi');
  await wallet(1);
  assert.equal((await saved()).hayvanlar.kopek.hastaGun, 0);

  await brush();
  await wash();
  await openDog();
  await playBall();
  await openDog();
  await playBall();
  await wallet(1);
  const income = await endDay();
  // Bakım 35: 10 yemek − 5 + 5 tarama + 10 yıkama + 10 oyun + 5 uyku. Gelir: 18 bakım + 10 yaşam + 2 tür.
  assert.equal(income, 30);
  const beforeAdoption = (await saved()).para;
  await page.goto(url);
  await click('magaza');await click('raf-tab','hayvan');
  await click('aile', 'kedi');
  await click('incele', 'kedi');
  await click('satin-al');
  await wallet(beforeAdoption - 18);
  assert.ok((await saved()).hayvanlar.kedi);
  await page.reload();
  await click('pet', 'kopek');
  await click('next');
  assert.equal(await page.locator('header h1').textContent(), 'Gümüş Tekir');
  await snap('bakim');

  await buyEquipment('kurdele', 4);
  await openDog();
  await openTools();
  await click('use', 'kurdele');
  await page.getByRole('img', {name: 'Papyon', exact: true}).waitFor();
  await page.reload();
  assert.equal((await saved()).canta.kurdele, 1);
  assert.ok((await saved()).hayvanlar.kedi, 'Dost ve eşya sahipliği aynı kayıtta kalmalı');
  assert.ok((await saved()).hayvanlar.kopek.kurdele);
  await page.clock.install();
  await openDog();
  const beforeTime = await saved();
  for (let i = 0; i < 19; i++) {
    await page.clock.runFor(5000);
    await page.evaluate(key => navigator.locks.request(key, () => {}), store);
  }
  const afterTime = await saved();
  assert.equal(afterTime.para, beforeTime.para, 'Süre tek başına cüzdanı değiştirmemeli');
  assert.deepEqual(afterTime.defter, beforeTime.defter);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 844);
  assert.deepEqual(errors, []);
  console.log('Yatay telefonda yiyecek seçimi, stok, mide ağrısı ve şurup, banyo tepkileri, top oyunu, günlük puan, tek seferlik tahsilat, sahiplenme ve papyon doğrulandı.');
} finally {
  await browser.close();
}
