/** 66 Açık, Kapalı: her kapağı önce yarım bırakır, sonra açar; kapatıp yeniden açar, öbürünü de bulur. */
const YER = { dolap: [[855, 800], [465, 800]], sandik: [[2128, 1140], [2128, 740]], pencere: [[1315, 640], [1795, 640]] };
const hal = (page, k) => page.evaluate((k) => { const e = document.querySelector(`#acik-sayfa [data-kap=${k}]`); return [e.dataset.hal ?? 'kapali', e.dataset.kim]; }, k);
export default async (page, y) => {
  const ac = async (k) => y.dek(async () => (await hal(page, k))[0] === 'acik', async () => y.tasi(await y.nokta(...YER[k][0]), await y.nokta(...YER[k][1])), 900);
  const kapat = async (k) => y.dek(async () => (await hal(page, k))[0] === 'kapali', async () => y.tasi(await y.nokta(...YER[k][1]), await y.nokta(...YER[k][0])), 900);
  for (const tur of [0, 1]) for (const k of Object.keys(YER)) {
    if (tur) await kapat(k); else { const [a, b] = YER[k]; await y.tasi(await y.nokta(...a), await y.nokta(a[0] + (b[0] - a[0]) * .3, a[1] + (b[1] - a[1]) * .3)); await page.waitForTimeout(900); }
    const kim = (await hal(page, k))[1]; await ac(k); await page.waitForTimeout(3600); if (!tur) y.once = { ...y.once, [k]: kim }; else if (y.once[k] === kim) throw new Error('aynı kişi çıktı: ' + kim);
  }
};
