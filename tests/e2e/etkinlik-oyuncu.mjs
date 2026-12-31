/** Dijital Etkinlik Kitabı'nın 6–56. sayfalarını parmakla oynayan yardımcı: yerleri gerçek çizimden okur. */
import { readFileSync } from 'node:fs';
const A = '#acik-sayfa';
const YENI = ['pasta', 'tangram', 'harfa', 'yilan', 'hece', 'mama', 'kumiz', 'matruska', 'devecuce', 'bulut', 'kafiye', 'pazar', 'saat', 'kilim', 'kayak', 'kizak', 'hayvan', 'sakla', 'gidik', 'otur', 'teker', 'yumurta', 'nereye', 'ufle', 'hava', 'acik', 'seskutu', 'iyigece', 'sessiz', 'su', 'kukla', 'cee', 'file', 'erit', 'uyku', 'tahter', 'kime', 'yik', 'ayak', 'kay', 'kucak', 'birikinti', 'cek', 'limon', 'once', 'ters', 'cam', 'hamur', 'katla'];
/** 97'den sonrası: 2 yaş, Tatlı Adımlar. */
const Y2 = ['battaniye', 'pompa', 'soy', 'baloncuk', 'pati', 'tunel', 'salla', 'basamak', 'buyutec', 'elma', 'kartopu', 'civciv', 'giyin'];
export function oyuncu(page) {
  const nokta = (x, y) => page.evaluate(([x, y]) => {
    const e = document.querySelector('#acik-sayfa .sahne'), m = new DOMMatrix(getComputedStyle(e).transform), p = document.querySelector('#acik-sayfa .pencere').getBoundingClientRect(), d = document.getElementById('kitap').classList.contains('donuk'), a = x * m.a + m.e, b = y * m.a + m.f;
    return d ? [p.right - b, p.top + a] : [p.left + a, p.top + b];
  }, [x, y]);
  const kutu = async (s) => { const b = await page.locator(`${A} ${s}`).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2, b]; };
  const res = (ad) => `.sahne img[src$="/${ad}.webp"]`;
  const bas = (p) => page.mouse.click(p[0], p[1]);
  const tasi = async (a, b) => { await page.mouse.move(a[0], a[1]); await page.mouse.down(); await page.mouse.move(b[0], b[1], { steps: 7 }); await page.mouse.up(); };
  const tik = () => page.locator(`${A} .sahne > img[src$="/tik.webp"]`).count();
  const bitti = () => page.evaluate(() => document.body.dataset.durum === 'bitti');
  const dek = async (kosul, is, ara = 350, sure = process.env.SABIR ? 70000 : 25000) => { const t = Date.now(); while (!(await kosul())) { if (Date.now() - t > sure) throw new Error('ilerlemedi: ' + is); if (page.__dusun) { await page.__dusun(); if (await kosul()) break; } await is(); await page.waitForTimeout(ara); } };
  const opak = (p) => page.evaluate((p) => [...document.querySelectorAll('#acik-sayfa .sahne img')].filter((e) => e.src.includes(p) && e.style.opacity === '1' && getComputedStyle(e.parentElement).visibility !== 'hidden').map((e) => e.src.split('/').pop().replace('.webp', '')), p);
  const bekleBit = () => page.waitForSelector('body[data-durum=bitti]', { timeout: 30000 });
  const KAPI = { arda: [800, 300], lokum: [800, 780], kino: [1920, 780], mino: [1920, 300], kedi: [800, 1260], bulut: [1920, 1260] };
  const is = {
    6: async () => { let n = 0; for (const k of ['arda', 'lokum', 'kino', 'mino', 'kedi', 'bulut']) { n++; await dek(async () => (await tik()) >= n, async () => bas(await nokta(...KAPI[k]))); } },
    7: async () => {
      for (const [d, m] of [['ates', 'itfaiye'], ['ac', 'asci'], ['deniz', 'dalgic'], ['ay', 'astro']]) {
        await dek(async () => (await opak('/dert-'))[0] === 'dert-' + d, async () => {}); await page.waitForTimeout(700);
        for (const [b, y] of [['bas', 480], ['ust', 850], ['alt', 1200]]) await dek(async () => (await opak(`/${b}-`)).includes(`${b}-${m}`) || (await opak('/oldu-')).length > 0, async () => bas(await nokta(1780, y)), 380);
        await page.waitForFunction((d) => [...document.querySelectorAll('#acik-sayfa .sahne img')].some((e) => e.src.includes('oldu-' + d) && e.style.opacity === '1') || document.body.dataset.durum === 'bitti', d, { timeout: 15000 });
      }
    },
    8: async () => {
      const var_ = (k) => page.evaluate((k) => { const e = document.querySelector(`#acik-sayfa .sahne img[src$="/${k}.webp"]`); return e.style.opacity === '1' && e.parentElement.style.visibility !== 'hidden'; }, k);
      const vur = async (k) => { const b = await kutu(res(k)); await bas(b); };
      for (const l of [['g-g', 't-g', 'g-sg', 'g-s', 't-sg'], ['t-sg', 't-s', 'g-sg', 'g-s', 't-g']]) { for (const k of l) { await dek(async () => var_(k), async () => {}); await dek(async () => !(await var_(k)), () => vur(k), 420); } await page.waitForTimeout(900); await dek(async () => (await tik()) === 0 && (await var_('g-sg')), async () => {}); }
      await dek(async () => (await opak('-balik')).includes('g-sg-balik'), () => vur('g-sg'), 420);
    },
    9: async () => (await import('./etkinlik-bot/kopru.mjs')).default(page, y),
    10: async () => { let n = 0; for (const a of ['aski', 'sepet', 'saat', 'dal', 'robot', 'baba']) { n++; await dek(async () => (await tik()) >= n, async () => {
      // Parmak ışığın biraz sağ altında durur.
      const [x, y, b] = await kutu(res(a)), n0 = await nokta(1000, 700), n1 = await nokta(1125, 825), p = [x + n1[0] - n0[0], y + n1[1] - n0[1]]; void b; await page.mouse.move(Math.max(6, p[0] - 60), p[1] - 30); await page.mouse.down(); await page.mouse.move(p[0], p[1], { steps: 5 }); await page.waitForTimeout(900); await page.mouse.up(); }, 300); } },
    11: async () => {
      for (const [n, t] of [[0, [[6, 'cizme'], [7, 'cizme'], [8, 'palet']]], [1, [[4, 'paten'], [6, 'terlik'], [8, 'cizme']]], [2, [[4, 'palet'], [5, 'terlik'], [6, 'terlik'], [8, 'palet']]]]) {
        const giyili = (i) => page.evaluate((i) => { const s = document.querySelectorAll('#acik-sayfa .sahne img[src$="/bacak.webp"]')[i]; return s.style.clipPath !== ''; }, i);
        await dek(async () => !(await giyili(t[0][0])), async () => {}); await page.waitForTimeout(400);
        for (const [i, a] of t) await dek(() => giyili(i), async () => { const b = await page.locator(`${A} ${res('bacak')}`).nth(i).boundingBox(); await tasi(await kutu(`.kartlar [data-ad=${a}]`), [b.x + b.width / 2, b.y + b.height * .6]); }, 450);
        void n; if (n < 2) await page.waitForTimeout(3500);
      }
    },
    12: async () => {
      for (const f of ['sakiz', 'yumurta', 'kardan']) {
        const sira = () => page.evaluate(() => [...document.querySelectorAll('#acik-sayfa .sahne > div')].filter((e) => e.style.zIndex === '30').sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left)).map((e) => e.firstElementChild.src.split('/').pop().replace('.webp', '')));
        const yer = async (i) => { const l = await page.evaluate(() => [...document.querySelectorAll('#acik-sayfa .sahne > div')].filter((e) => e.style.zIndex === '30').sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left)).map((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })); return l[i]; };
        await dek(async () => (await sira())[0].startsWith(f), async () => {}, 350, 40000);
        for (let i = 0; i < 4; i++) await dek(async () => (await sira())[i] === f + (i + 1), async () => { const j = (await sira()).indexOf(f + (i + 1)); if (j >= 0) await tasi(await yer(j), await yer(i)); }, 500);
        await dek(async () => (await bitti()) || !(await sira())[0].startsWith(f), async () => bas(await kutu(res('oynat'))), 1200, 40000); await page.waitForTimeout(1600);
      }
    },
    13: async () => (await import('./etkinlik-bot/kelebek.mjs')).default(page, y),
    14: async () => {
      // 3. turda koyun susar; 4. turda çocuk kendi şarkısını yapar, sonra aynısını tekrarlar.
      for (const t of [['inek', 'horoz'], ['koyun', 'kurbaga', 'esek'], ['koyun'], ['kurbaga', 'esek', 'inek', 'horoz'], ['kurbaga', 'esek', 'inek', 'horoz']]) {
        await dek(async () => (await opak('/defne-'))[0] === 'defne-dinle', async () => {}, 200); await page.waitForTimeout(250);
        for (const a of t) { const b = await page.locator(`${A} ${res(a)}`).boundingBox(); await bas([b.x + b.width / 2, b.y + b.height / 2]); await page.waitForTimeout(560); }
        await page.waitForTimeout(300);
      }
    },
    15: async () => {
      let n = 0; for (const y of ['0110', '00003232', '23200030']) {
        const oda = () => page.locator(`${A} ${res('kirinti')}`).count(), k = [1, 2, 2][n]; await dek(async () => (await oda()) === k, async () => {}); await page.waitForTimeout(n ? 2600 : 500);
        const ok = async (i) => { const l = await page.evaluate(() => [...document.querySelectorAll('#acik-sayfa .sahne > div')].filter((e) => e.style.zIndex === '40').map((e) => { const r = e.firstElementChild.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })); return l[i]; };
        const dizi = () => page.evaluate(() => [...document.querySelectorAll('#acik-sayfa .sahne > div')].filter((e) => e.style.zIndex === '45').length);
        for (const [i, c] of [...y].entries()) await dek(async () => (await dizi()) > i, async () => bas(await ok(Number(c))), 200);
        await dek(async () => (await dizi()) === 0 || (await tik()) > n, async () => bas(await kutu(res('oynat'))), 900); n++;
      }
    },
    16: async () => {
      const K = { kirmizi: 860, sari: 1270, mavi: 1680 }; let n = 0;
      for (const [r, l] of [['turuncu', ['kirmizi', 'sari']], ['yesil', ['sari', 'mavi']], ['mor', ['kirmizi', 'mavi']], ['kahve', ['kirmizi', 'sari', 'mavi']]]) {
        const renk = () => page.evaluate(() => [...document.querySelectorAll('#acik-sayfa .kisi img')].filter((e) => e.style.opacity === '1' && !e.src.includes('leylek')).map((e) => e.src.split('/').pop().replace('.webp', ''))[0]);
        const yer = () => page.evaluate((r) => document.querySelector(`#acik-sayfa .sahne img[src$="/yer-${r}.webp"]`).style.visibility, r); await dek(async () => (await yer()) === 'visible' && (await renk()) === 'beyaz', async () => {}); await page.waitForTimeout(700);
        for (const a of l) { const o = await renk(); await dek(async () => (await renk()) !== o, async () => tasi(await nokta(K[a], 1360), await nokta(1200, 880)), 900); await page.waitForTimeout(500); }
        void n;
      }
    },
    17: async () => { let n = 0; for (const a of ['halter', 'karpuz', 'fil']) { n++; await dek(async () => (await tik()) >= n, async () => tasi(await kutu(res(a)), await nokta(1080, 900)), 1500); } },
    18: async () => {
      const uc = (g) => nokta(1360 + Math.cos(g * Math.PI / 180) * 580, 1010 + Math.sin(g * Math.PI / 180) * 580 * .74);
      for (const [n, g] of [60, 30, 120].entries()) { await dek(async () => (await page.locator(`${A} .sahne img[src$="/sucuk.webp"], ${A} .sahne img[src$="/mantar.webp"]`).count()) === [8, 8, 16][n] && (await tik()) === 0, async () => {}); await page.waitForTimeout(500);
        await dek(async () => (await tik()) > 0, async () => { const a = await page.evaluate(() => { const e = document.querySelector('#acik-sayfa .sahne img[src$="/bicak.webp"]'), m = new DOMMatrix(e.style.transform), b = e.offsetWidth * .27, c = e.offsetHeight * .285; return Math.atan2((m.f + c - 1010) / .74, m.e + b - 1360) * 180 / Math.PI; }); await tasi(await uc(a), await uc(g)); }, 2500); }
    },
    19: async () => { let n = 0; for (const [u, v] of [[.73, .33], [.34, 1], [.12, .64], [.73, .98]]) { n++; await dek(async () => (await page.locator(`${A} .sahne > ${res('sandik').slice(7)}`).count()) > n || (await bitti()), async () => bas(await nokta(1190 + u * 1150, 320 + v * 900)), 1500); } },
    20: async () => {
      const isik = async () => bas(await nokta(1965, 1150)), k = () => page.evaluate(() => [...document.querySelectorAll('#acik-sayfa .sahne img')].filter((e) => /\/[ky]-/.test(e.src) && e.style.opacity === '1').map((e) => e.src.split('/').pop().replace('.webp', '')).sort().join());
      for (let n = 0; n < 3; n++) {
        if (n === 2) await dek(async () => page.evaluate(() => { const e = document.querySelector('#acik-sayfa .sahne img[src$="/ambulans.webp"]'); return !!e && parseFloat(e.style.translate) > 1900; }), async () => {}, 150); else await page.waitForTimeout(n ? 5200 : 900);
        await dek(async () => (await tik()) > 0, async () => { if ((await k()) === 'k-yesil,y-kirmizi') await isik(); }, 500);
        if (n < 2) { await page.waitForTimeout(1400); await dek(async () => (await k()).startsWith('k-yesil'), isik, 900); }
      }
    },
  };
  is[21] = async () => {
    for (const [n, [gir, l]] of [[1, { '0,1': 1, '0,0': 3, '1,0': 0, '2,0': 0, '3,0': 0 }], [2, { '0,2': 0, '1,2': 1, '1,1': 3, '2,1': 1, '2,0': 3, '3,0': 0 }], [0, { '0,0': 0, '0,1': 1, '0,2': 2, '1,2': 0, '2,2': 1, '2,1': 1, '2,0': 3, '3,0': 0 }]].entries()) {
      await dek(async () => (await page.locator(`${A} .boru`).count()) === [5, 8, 11][n], async () => {}); await page.waitForTimeout(700);
      for (const [k, v] of Object.entries(l)) { const [c, r] = k.split(',').map(Number); await dek(async () => (await page.locator(`${A} .boru[data-yer="${k}"]`).getAttribute('data-don')) === String(v), async () => bas(await nokta(836 + (c + .5) * 262, 366 + (r + .5) * 262)), 160); }
      await dek(async () => (await tik()) > n, async () => bas(await nokta(635, 366 + (gir + .5) * 262)), 3000);
    }
  };
  is[22] = async () => {
    let n = 0; for (const [x, y] of [[830, 495], [490, 800], [735, 990], [985, 900], [600, 1250], [835, 1260]]) { n++; await dek(async () => (await tik()) >= n, async () => bas(await nokta(2720 - x, y)), 500); }
    for (const [a, x, y] of [['araba', 1140, 1300], ['kaktus', 735, 1050], ['sandalye', 1215, 1060], ['ayi', 600, 1220]]) { n++; await dek(async () => (await tik()) >= n, async () => { const e = page.locator(`${A} .sahne > img[src$="/${a}.webp"]`), b = await e.boundingBox(); if ((await e.evaluate((q) => q.style.visibility)) === 'visible') await tasi([b.x + b.width / 2, b.y + b.height / 2], await nokta(2720 - x, y)); }, 700); }
  };
  is[23] = async () => {
    for (const [a, x, y] of [['kalas', 1075, 570], ['trambolin', 1730, 1230], ['fan', 1945, 712]]) { await tasi(await kutu(res(a)), await nokta(x, y)); await page.waitForTimeout(450); }
    await dek(async () => (await tik()) > 0, async () => bas(await nokta(480, 800)), 4500);
  };
  is[24] = async () => {
    for (const [a, x] of [['dino', 1259], ['tavsan', 1414], ['havuc', 1156], ['fare', 1138]]) await dek(async () => (await page.evaluate((a) => { const e = document.querySelector(`#acik-sayfa .oyuncak[data-ad="${a}"]`); return e ? parseFloat(e.style.left) : 0; }, a).then((v) => Math.abs(v - x) < 1.5)), async () => { const e = page.locator(`${A} .oyuncak[data-ad="${a}"] img`).nth(1); if (!(await e.count())) return; const b = await e.boundingBox(), q = [b.x + b.width / 2, b.y + b.height / 2], t = await nokta(x, 1200), u = await nokta(x, 1300), yan = Math.abs(u[0] - t[0]) > Math.abs(u[1] - t[1]); await tasi(q, yan ? [q[0], t[1]] : [t[0], q[1]]); }, 900);
  };
  is[25] = async () => {
    // Kalanlar her ipucundan sonra ortaya toplanır: yer hep hayvanın kendisinden okunur (sahne dışı ya da gizli = gitti).
    for (const l of [['tilki', 'lokum', 'bulut'], ['kedi', 'kopek'], ['kedi', 'arda', 'kopek'], ['tilki'], ['bulut']]) { for (const a of l) { const e = page.locator(`${A} .kisi[data-ad="${a}"]`), x = () => e.evaluate((q) => (q.style.visibility === 'hidden' ? -999 : parseFloat(q.style.left))), burada = async () => { const v = await x(); return v > 0 && v < 2720; }; await dek(burada, async () => {}, 150); await dek(async () => !(await burada()), async () => bas(await nokta(await x(), 1180)), 500); } await page.waitForTimeout(300); }
  };
  is[26] = async () => {
    const X = { 'tas-buyuk': 500, b2: 790, 'tas-orta': 1060, 'tas-kucuk': 1850 }, gizli = (a) => page.locator(`${A} .sahne > img[src$="/${a === 'b2' ? 'tas-buyuk' : a}.webp"]`).nth(a === 'b2' ? 1 : 0).evaluate((e) => e.style.visibility === 'hidden');
    for (const [n, l] of [['tas-buyuk', 'tas-orta'], ['tas-buyuk', 'b2', 'tas-kucuk']].entries()) { for (const a of l) { await dek(async () => !(await gizli(a)), async () => {}, 200); await dek(() => gizli(a), async () => tasi(await nokta(X[a], 1415), await nokta(1500, 760)), 200); } await dek(async () => (await tik()) > n, async () => {}, 200); }
  };
  is[27] = async () => (await import('./etkinlik-bot/foto.mjs')).default(page, y);
  is[28] = async () => { for (const [i, t] of [.15, .5, 1.08, .5, .15].entries()) await dek(async () => (await tik()) > i, async () => { const [x, y] = await kutu(res('gunes')); await tasi([x, y], await nokta(720 + 1280 * t, 600)); }, 1300); };
  is[29] = async () => {
    const P = JSON.parse(readFileSync('etkinlik/src/vazo-parca.json', 'utf8')), B = JSON.parse(readFileSync('etkinlik/src/olcu.json', 'utf8')).vazo;
    for (const [ad, o] of [['vazo', .735], ['tabak', .72]]) for (let i = 0; i < P[ad].length; i++) {
      const e = page.locator(`${A} ${res(`${ad}-${i + 1}`)}`).last(), oku = () => e.evaluate((q) => ({ v: q.isConnected && q.style.visibility === 'visible' && q.classList.contains('yerde'), r: q.style.rotate, k: q.style.zIndex === '100', x: parseFloat(q.style.left) + parseFloat(q.style.width) / 2, y: parseFloat(q.style.top) + parseFloat(q.style.height) / 2 })), [w, h] = B[ad], [a, b] = P[ad][i];
      await dek(async () => (await oku()).v, async () => {}, 200); await dek(async () => (await oku()).r === '0deg', async () => { const q = await oku(); await bas(await nokta(q.x, q.y)); }, 320); await dek(async () => (await oku()).k, async () => { const q = await oku(); await tasi(await nokta(q.x, q.y), await nokta(1360 - w * o / 2 + a * w * o, 1135 - h * o + b * h * o + 40)); }, 400);
    }
  };
  is[30] = async () => {
    const G = ['kizgin', 'mutlu', 'korku', 'uzgun'], Z = ['uzgun', 'korku', 'mutlu', 'kizgin'], gizli = (a) => page.locator(`${A} .sahne > img[src$="/${a}.webp"]`).first().evaluate((e) => e.style.visibility === 'hidden');
    for (const [n, [g, a]] of [['uzgun', 'uzgun'], ['mutlu', 'mutlu'], ['kizgin', 'kizgin'], ['korku', 'korku'], ['korku', 'mutlu']].entries()) { for (const [k, x, y, hy] of [['goz-' + g, 1945, 490 + 250 * G.indexOf(g), 800], ['agiz-' + a, 2240, 490 + 250 * Z.indexOf(a), 1050]]) { await dek(async () => !(await gizli(k)), async () => {}, 150); await dek(() => gizli(k), async () => tasi(await nokta(x, y), await nokta(1330, hy)), 250); } await dek(async () => (await tik()) > n, async () => {}, 200); }
  };
  is[31] = async () => {
    const cek = async (x, y) => { const [a, b] = await kutu(res('miknatis')); await tasi([a, b], await nokta(x, y - 127)); }; let n = 0;
    for (const [x, y] of [[2180, 1020], [1850, 1250], [1500, 1300]]) { n++; await dek(async () => (await tik()) >= n, async () => cek(x, y), 600); }
    await dek(async () => page.evaluate(() => [...document.querySelectorAll('#acik-sayfa .sahne img[src$="/kum.webp"]')].some((e) => { const q = e.getBoundingClientRect(); return Math.min(q.width, q.height) < 3; })), async () => cek(1340, 1000), 700); await dek(async () => (await tik()) > 3, async () => cek(2050, 1350), 500);
  };
  is[32] = async () => {
    const E = { esek: [905, 1000], kopek: [615, 1290], kedi: [2135, 1300], horoz: [1085, 1320] }, sol = (a) => page.evaluate((a) => parseFloat([...document.querySelectorAll(`#acik-sayfa .sahne img[src$="/${a}.webp"]`)].find((e) => e.parentElement.style.width === '0px' || e.parentElement.style.width === '0').parentElement.style.left), a);
    for (const a in E) await dek(async () => Math.abs((await sol(a)) - E[a][0]) > 100, async () => tasi(await nokta(...E[a]), await nokta(1560, 900)), 500);
    await dek(async () => (await tik()) > 1, async () => { for (const p of [[1560, 1250], [1465, 930], [1405, 760], [1325, 580]]) { await bas(await nokta(...p)); await page.waitForTimeout(180); } }, 300);
  };
  is[33] = async () => { for (const [i, p] of [0, 1, 1, 0].entries()) await dek(async () => (await tik()) > i, async () => bas(await nokta(760 + 600 * p, 1150)), 400); };
  is[34] = async () => {
    const X = { tilki: [945, 1775], lokum: [690, 2030], misir: [470, 2240] }, Y = { tilki: 590, lokum: 540, misir: 930 }, oku = (a) => page.evaluate((a) => { const l = [...document.querySelectorAll(`#acik-sayfa .sahne img[src$="/${a === "lokum" ? "lokum-bekler" : a}.webp"]`)], e = l.find((q) => q.parentElement.classList.contains('sahne') && q.style.left), b = l.find((q) => !q.parentElement.classList.contains('sahne')); return { x: parseFloat(e.style.left) + parseFloat(e.style.width) / 2, v: e.style.visibility !== 'hidden', b: !!b && b.style.visibility === 'visible' }; }, a), kayik = () => page.evaluate(() => parseFloat(document.querySelector('#acik-sayfa .sahne img[src$="/kayik.webp"]').parentElement.parentElement.style.left));
    let k = 0; for (const a of ['lokum', '', 'tilki', 'lokum', 'misir', '', 'lokum']) { const x = [905, 1815][k]; if (a) await dek(async () => (await oku(a)).b, async () => tasi(await nokta(X[a][k], Y[a]), await nokta(x + 200, 1100)), 350); k = 1 - k; const git = async () => bas(await nokta(x - 190, 1255)); if (a) await dek(async () => { const q = await oku(a); return q.v && Math.abs(q.x - X[a][k]) < 20; }, git, 300); else await dek(async () => (await kayik()) === [905, 1815][k], git, 300); }
  };
  is[35] = async () => {
    const durus = () => page.evaluate(() => { const e = [...document.querySelectorAll('#acik-sayfa .sahne > div > img')].find((e) => e.style.opacity === '1'); return e.src.split('/').pop().replace('.webp', '') + (e.style.scale.startsWith('-1') ? '-' : ''); });
    for (const [i, d] of ['ok', 'top', 'flamingo', 'caydanlik-', 'caydanlik'].entries()) { await dek(async () => (await durus()) === d, async () => bas(await nokta(1010, 1150)), 200); await dek(async () => (await tik()) > i, async () => bas(await nokta(560, 1340)), 600); await page.waitForTimeout(500); }
  };
  is[36] = async () => {
    const Y = { 16: [560, 700], 12: [560, 1250], 8: [960, 1330] }, durur = (c) => page.evaluate(([c, x]) => [...document.querySelectorAll(`#acik-sayfa .sahne img[src$="/cark${c}.webp"]`)].some((e) => e.parentElement.style.left === x + 'px' && e.parentElement.style.zIndex === '50' && e.parentElement.style.visibility !== 'hidden'), [c, Y[c][0]]);
    for (const [n, [sira, yon]] of [[[16], [158]], [[8], [150]], [[8, 16], [165, 148]]].entries()) { let p = [1900, 690], once = 12; const l = sira.map((c, i) => { const a = yon[i] * Math.PI / 180, u = (once + c) * 14; p = [p[0] + Math.cos(a) * u, p[1] + Math.sin(a) * u]; once = c; return [c, p]; }); await dek(async () => (await tik()) > n, async () => { for (const [c, q] of l) if (await durur(c)) { await tasi(await nokta(...Y[c]), await nokta(...q)); await page.waitForTimeout(350); } }, 400); }
  };
  is[37] = async () => {
    for (const [n, l] of [[0, 0, 2, 2, 2, 0, 1], [2, 0, 1, 2, 0, 2, 1, 0, 2]].entries()) {
      const k = l.length; await dek(() => page.evaluate((k) => { const g = document.querySelector('#acik-sayfa .sahne img[src$="/arda-bagir.webp"]').parentElement; return g.querySelectorAll('img[src$="/sac.webp"]').length === k && g.querySelector('img[src$="/arda.webp"]').style.opacity === '1'; }, k), async () => {}, 200); await page.waitForTimeout(400);
      for (const [i, h] of l.entries()) for (let q = h; q < 2; q++) { const a = (-118 + 236 * i / (k - 1)) * Math.PI / 180; await bas(await nokta(1130 + Math.sin(a) * 400, 760 - Math.cos(a) * 400)); await page.waitForTimeout(160); } await dek(async () => (await tik()) > n, async () => {}, 200);
    }
  };
  is[38] = async () => { await dek(bitti, async () => { const h = await page.evaluate(() => window.__itf()); if (h && !h.mesgul) await tasi(await nokta(...h.a), await nokta(...h.b)); }, 400, 45000); };
  is[39] = async () => {
    const sol = () => page.evaluate(() => parseFloat(document.querySelector('#acik-sayfa .sahne img[src$="/kurbaga.webp"]').parentElement.style.left));
    for (const [adim, tas] of [[[2, 3], [2, 3]], [[2, 2, 3], [2, 3]], [[3, 3, -1], [-1, 3]]]) { await dek(async () => (await sol()) === 470, async () => {}, 200); let y = 0; for (const v of adim) { y += v; await dek(async () => (await sol()) === 470 + y * 222, async () => bas(await nokta(1360 + (tas.indexOf(v) - .5) * 460, 1290)), 250); } }
  };
  is[40] = async () => {
    const hazir = (i) => page.evaluate((i) => { const e = [...document.querySelectorAll('#acik-sayfa .sahne > img')].filter((e) => e.style.zIndex === '450')[i]; return !!e && e.style.visibility !== 'hidden'; }, i), adet = () => page.evaluate(() => [...document.querySelectorAll('#acik-sayfa .sahne > img')].filter((e) => e.style.zIndex === '450').length);
    for (const l of [[[0, 1980, 640], [2, 1400, 560], [3, 760, 620]], [[0, 1848, 620], [1, 1360, 620], [2, 720, 527], [3, 1360, 620], [4, 2112, 620], [5, 720, 727]]]) { const k = l.length === 3 ? 4 : 6, ara = Math.min(290, 1230 / k); await dek(async () => (await adet()) === k, async () => {}, 200); for (const [i, x, y] of l) await dek(async () => !(await hazir(i)), async () => tasi(await nokta(1120 + ara * (i + .5), 1320), await nokta(x, y)), 450); }
  };
  const y = { nokta, kutu, res, bas, tasi, tik, dek, opak, bitti, bekleBit };
  // 41. sayfadan sonrakilerin oynatıcısı kendi dosyasındadır.
  y.oyna = async (s) => { if (s > 40) await (await import(`./etkinlik-bot/${s === 96 ? 'kazak' : s > 96 ? Y2[s - 97] : YENI[s - 41]}.mjs`)).default(page, y); else await is[s](); await bekleBit(); };
  return y;
}
