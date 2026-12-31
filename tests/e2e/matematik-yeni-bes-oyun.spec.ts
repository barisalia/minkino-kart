import { test, expect, type Page } from '@playwright/test';

// Yeni Matematik'in ilk paketi (Dolmuş, Mısır, Uçtu, Asansör, Köprü). Mısır dışındaki oyunlar iki seviyede yalnız yardım elinin
// gösterdiği hamlelerle oynanır: el bir kez bile yanlışı gösterirse sonuç "tam"dan şaşar ve test düşer.
// Geliştirme sunucusuna karşı: E2E_ADRES=http://localhost:5198/ npx playwright test -c playwright.gelistirme.config.ts tests/e2e/matematik-yeni-bes-oyun.spec.ts --project=telefon-yatay
test.describe.configure({ timeout: 130_000 });
// Yatay telefon, tek kat çözünürlük: üç katta çizim yavaşlayıp süreyi iki katına çıkarıyor.
test.use({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });

const KAYIT = 'minkino-yeni-matematik-tur';
const OYUNLAR = { dolmus: 'yeni/dolmus', misir: 'referans', uctu: 'yeni/uctu', asansor: 'yeni/asansor', kopru: 'yeni/kopru' };
const YANLIS = ['az', 'cok', 'sofor', 'bir', 'iki', 'peruk', 'sag', 'sol', 'esit', 'rampa', 'bosluk', 'bulut', 'mila', 'zipzip', 'polly'];

async function ac(p: Page, oyun: keyof typeof OYUNLAR, yas: number, el: number) {
  const hatalar: string[] = [];
  p.on('pageerror', e => hatalar.push(e.message));
  p.on('response', r => { if (r.status() >= 400) hatalar.push(r.status() + ' ' + r.url()); });
  await p.goto(`matematik/${OYUNLAR[oyun]}/index.html?yas=${yas}&lang=tr&el=${el}`);
  return hatalar;
}

/** Sahnenin durumu ve görünüyorsa elin yeri, hareketi, gösterdiği şey. */
const durum = (p: Page) => p.evaluate(() => {
  const s = document.getElementById('sahne')!, e = document.getElementById('el')!, r = s.getBoundingClientRect(), o = r.width / 1600;
  const [dx, dy] = e.style.getPropertyValue('--hedef').split(' ').map(v => parseFloat(v) * o);
  return { phase: s.dataset.phase, outcome: s.dataset.outcome || '', el: e.hidden ? null : { is: e.dataset.is, kim: e.dataset.kim, x: r.left + (parseFloat(e.style.left) + 39) * o, y: r.top + parseFloat(e.style.top) * o, dx, dy } };
});

/** Geri ve dinle düğmesi o an tam ekranda ve kendi köşesinde mi, sayfa kaymış mı? Her aşamada en az bir kez bakılır. */
async function yerinde(p: Page, asama: string) {
  const b = await p.evaluate(() => {
    const kutu = (id: string) => { const r = document.getElementById(id)!.getBoundingClientRect(); return r.width ? [r.left, r.top, innerWidth - r.right, innerHeight - r.bottom] : null; };
    // Kod kaydırmaya kalksa da sahne kaymamalı (odak, erişilebilirlik aracı, test aracı).
    for (const e of [document.documentElement, document.body]) { e.scrollLeft = 300; e.scrollTop = 300; }
    return { geri: kutu('geri'), dinle: kutu('dinle'), kay: [document.documentElement, document.body].flatMap(e => [e.scrollLeft, e.scrollTop]) };
  });
  expect(b.kay, asama + ': sayfa kaydı').toEqual([0, 0, 0, 0]);
  expect(Math.min(...b.geri!), asama + ': geri ekran dışında').toBeGreaterThanOrEqual(0);
  expect(b.geri![0], asama + ': geri köşesinde değil').toBeLessThan(40);
  if (b.dinle) {
    expect(Math.min(...b.dinle), asama + ': dinle ekran dışında').toBeGreaterThanOrEqual(0);
    expect(b.dinle[2], asama + ': dinle köşesinde değil').toBeLessThan(40);
  }
}

async function eliIzle(p: Page) {
  const sonuclar = new Set<string>(), son = Date.now() + 110_000;
  let asama = '';
  for (;;) {
    const d = await durum(p), simdi = d.phase + ' ' + d.outcome;
    if (simdi !== asama) await yerinde(p, asama = simdi);
    if (d.outcome) sonuclar.add(d.outcome);
    if (d.phase === 'ended') return sonuclar;
    if (Date.now() > son) throw new Error('Oyun bitmedi: ' + JSON.stringify(d));
    if (d.el) {
      await p.mouse.move(d.el.x, d.el.y);
      await p.mouse.down();
      if (d.el.is === 'surukle') for (let i = 1; i <= 6; i++) await p.mouse.move(d.el.x + d.el.dx * i / 6, d.el.y + d.el.dy * i / 6);
      await p.mouse.up();
      await p.waitForTimeout(200);
    }
    await p.waitForTimeout(50);
  }
}

for (const oyun of Object.keys(OYUNLAR) as (keyof typeof OYUNLAR)[]) for (const yas of [4, 6]) {
  if (oyun === 'misir') {
    test(`Mısır, ${yas} yaş, bölüm kaydı ve kademe sonu`, async ({ page: p }) => {
      const hatalar = await ac(p, oyun, yas, 0);
      const sahne = p.locator('#sahne');
      const bekle = async (no: number, durum = 'choose') => {
        await expect(p.locator(`#sahne[data-bolum="${no}"][data-phase="${durum}"]`)).toBeVisible({ timeout: 30000 });
      };
      const kur = async (...yuvalar: number[]) => {
        for (const i of yuvalar) {
          await p.locator(`#parcalar [data-slot="${i}"]`).click();
          await expect(sahne).toHaveAttribute('data-phase', /^(choose|pull)$/);
        }
        await p.locator('#kol').press('Enter');
      };
      await bekle(yas === 4 ? 1 : 4);
      await expect(p.locator('#lambalar, #ceren')).toHaveCount(0);
      await yerinde(p, 'Mısır');
      if (yas === 4) {
        await kur(1);
        await bekle(2);
        await p.reload();
        await bekle(2);
        await kur(0, 1);
        await bekle(3);
        for (let i = 0; i < 2; i++) await p.locator('#arabalar button').press('ArrowRight');
        await kur();
        await bekle(3, 'ended');
      } else {
        await kur(0, 3);
        await bekle(5);
        await kur(0);
        await bekle(5);
        await kur(1, 2);
        await bekle(5);
        await kur(3, 4);
        await bekle(6);
        await kur(2, 3);
        await bekle(6);
        await kur(0, 4);
        await bekle(6, 'ended');
      }
      await p.locator('#ileri').click();
      await bekle(yas === 4 ? 4 : 7);
      await expect(p.locator('#lambalar, #ceren')).toHaveCount(0);
      const ilerleme = await p.evaluate(k => JSON.parse(localStorage.getItem(k)!), 'minkino-misir-bolum-v1-' + (yas < 5 ? '2' : '5'));
      expect(ilerleme.lambalar.filter(Boolean)).toHaveLength(3);
      expect(hatalar).toEqual([]);
    });
    continue;
  }
  test(`${oyun}, ${yas} yaş: elin gösterdiğiyle hatasız biter, "bir daha" sağ alt köşede`, async ({ page: p }) => {
    const hatalar = await ac(p, oyun, yas, oyun === 'dolmus' ? 800 : 300);
    const sonuclar = await eliIzle(p);
    expect([...sonuclar].filter(s => YANLIS.includes(s))).toEqual([]);
    const k = (await p.locator('#tekrar').boundingBox())!, g = p.viewportSize()!;
    expect(k.x + k.width).toBeGreaterThan(g.width - 30);
    expect(k.y + k.height).toBeGreaterThan(g.height - 30);
    expect(k.width).toBeGreaterThanOrEqual(84);
    // Bitişte yalnız "bir daha" parlar; geri ve dinle hiç parlamaz.
    await expect(p.locator('#son .vurgu')).toHaveCount(1);
    await expect(p.locator('#geri .vurgu, #dinle .vurgu')).toHaveCount(0);
    await expect(p.locator('#sahne button:enabled')).toHaveCount(0);
    expect(hatalar).toEqual([]);
  });
}

test('Köprü: yanlış parça konunca el uyan parçayı gösterir', async ({ page: p }) => {
  await ac(p, 'kopru', 4, 300);
  await expect(p.locator('#sahne')).toHaveAttribute('data-phase', 'choose');
  await p.locator('.parca[data-kind="kare"]').click();
  await expect(p.locator('#kamyon')).toBeEnabled();
  await expect(p.locator('#el')).toBeVisible();
  const { el } = await durum(p), ucgen = (await p.locator('.parca[data-kind="ucgen"]').boundingBox())!;
  expect(el!.x).toBeGreaterThan(ucgen.x);
  expect(el!.x).toBeLessThan(ucgen.x + ucgen.width);
});

test('Son tur saklanır: her açılışta sıradaki takım gelir, bozuk kayıtta baştan başlar', async ({ page: p }) => {
  const tur = () => p.evaluate(k => JSON.parse(localStorage.getItem(k)!).asansor, KAYIT);
  const hatalar = await ac(p, 'asansor', 4, 9999);
  const hedef = p.locator('#sahne');
  await expect(hedef).toHaveAttribute('data-goal', '4');
  await p.reload();
  await expect(hedef).toHaveAttribute('data-goal', '3');
  await p.reload();
  await expect(hedef).toHaveAttribute('data-goal', '5');
  expect(await tur()).toBe(2);
  for (const bozuk of ['{bozuk', '[]', 'null', '{"asansor":"x"}', '{"asansor":99}']) {
    await p.evaluate(([k, v]) => localStorage.setItem(k, v), [KAYIT, bozuk]);
    await p.reload();
    await expect(hedef).toHaveAttribute('data-goal', '4');
    expect(await tur()).toBe(0);
  }
  expect(hatalar).toEqual([]);
});

test('Asansör, 6 yaş: pakette ve düğmelerde işlem işareti yok', async ({ page: p }) => {
  const hatalar = await ac(p, 'asansor', 6, 9999);
  await expect(p.locator('#sahne')).toHaveAttribute('data-phase', 'choose');
  await expect(p.locator('.benekler').first().locator('img')).toHaveCount(4);
  await expect(p.locator('.benekler').last().locator('img')).toHaveCount(3);
  await p.locator('#dugmeler button').nth(3).click(); // 10'dan geriye dizili: 7
  await expect(p.locator('#sahne')).toHaveAttribute('data-act', '2', { timeout: 20_000 });
  expect(await p.locator('#dugmeler .oklar').evaluateAll(k => k.map(e => e.querySelectorAll('img').length))).toEqual([5, 4, 3, 2, 1]);
  await expect(p.locator('img[src*="/arti."], img[src*="/eksi."]')).toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test('Köprü, 6 yaş: parçalar telefonda en az 60 piksel, karşıda Mino bekler', async ({ page: p }) => {
  await ac(p, 'kopru', 6, 9999);
  const parca = p.locator('.parca');
  await expect(p.locator('#sahne')).toHaveAttribute('data-phase', 'choose');
  for (const k of await parca.all()) expect((await k.boundingBox())!.width).toBeGreaterThanOrEqual(60);
  await expect(p.locator('#dost')).toBeVisible();
});

for (const oyun of Object.keys(OYUNLAR) as (keyof typeof OYUNLAR)[]) {
  test(`${oyun}: çocuk hiç dokunmazsa yönerge sesle bir kez yinelenir, sonrası seyrektir`, async ({ page: p }) => {
    await p.addInitScript(() => {
      const w = window as unknown as { sesler: [string, number][] }, asil = HTMLMediaElement.prototype.play;
      w.sesler = [];
      HTMLMediaElement.prototype.play = function () { w.sesler.push([this.src.split('/').pop()!.split('.')[0], performance.now()]); return asil.call(this); };
    });
    await ac(p, oyun, 4, 9999);
    const sesler = () => p.evaluate(() => (window as unknown as { sesler: [string, number][] }).sesler);
    await expect.poll(async () => (await sesler()).length, { timeout: 25_000 }).toBeGreaterThanOrEqual(2);
    const [ilk, ikinci] = await sesler();
    expect(ikinci[0]).toBe(ilk[0]);
    expect(ikinci[1] - ilk[1]).toBeGreaterThan(7500);
    await p.waitForTimeout(9000);
    expect((await sesler()).length).toBe(2);
  });
}

test('Köprü: parça yerine kayarken kamyona basılırsa parça oturunca kamyon kalkar', async ({ page: p }) => {
  await ac(p, 'kopru', 4, 9999);
  await expect(p.locator('#sahne')).toHaveAttribute('data-phase', 'choose');
  const orta = async (s: string) => { const r = (await p.locator(s).boundingBox())!; return [r.x + r.width / 2, r.y + r.height / 2] as const; };
  const ucgen = await orta('.parca[data-kind="ucgen"]'), kamyon = await orta('#kamyon');
  await p.mouse.click(...ucgen);
  await p.mouse.click(...kamyon);
  await expect(p.locator('#sahne')).toHaveAttribute('data-outcome', 'tam', { timeout: 2500 });
});

test('Yanlıştan sonra dört saniye kadar içinde yeniden dokunulur (Köprü, Asansör)', async ({ page: p }) => {
  // Süre sayfanın içinde ölçülür: test aracının gecikmesi karışmaz.
  const kapali = async (sec: string) => {
    const olc = p.evaluate(() => new Promise<number>(bitti => {
      const s = document.getElementById('sahne')!;
      let bas = 0;
      const z = setInterval(() => {
        if (!bas && s.dataset.phase === 'fly') bas = performance.now();
        if (bas && s.dataset.phase === 'retry') { clearInterval(z); bitti(performance.now() - bas); }
      }, 20);
    }));
    await p.locator(sec).first().click();
    return olc;
  };
  await ac(p, 'kopru', 4, 9999);
  await p.locator('.parca[data-kind="kare"]').click();
  expect(await kapali('#kamyon')).toBeLessThan(4600);
  await ac(p, 'asansor', 4, 9999);
  expect(await kapali('#dugmeler button')).toBeLessThan(4600);
});

test('Dolmuş, tablet: bitişte "bir daha" düğmesi hiçbir arkadaşın üstüne binmez', async ({ page: p }) => {
  await p.setViewportSize({ width: 1180, height: 820 });
  await ac(p, 'dolmus', 4, 800);
  await eliIzle(p);
  await p.waitForTimeout(600);
  const k = (await p.locator('#tekrar').boundingBox())!;
  for (const d of await p.locator('#yol .dost').all()) {
    const r = (await d.boundingBox())!;
    expect(r.x + r.width < k.x || r.y + r.height < k.y).toBe(true);
  }
});

for (const oyun of ['uctu', 'kopru', 'asansor'] as const) {
  test(`${oyun}, tablet: geri ve dinle baştan sona köşesinde, sahne kaymaz`, async ({ page: p }) => {
    await p.setViewportSize({ width: 1180, height: 820 });
    const hatalar = await ac(p, oyun, 4, 300);
    await eliIzle(p);
    expect(hatalar).toEqual([]);
  });
}
