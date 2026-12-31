/** 62 Kim Çıktı?: yumurtaları tıklatır, ilk yavruyu bir kez yanlış anneye götürür, sonra hepsini kavuşturur; dev yumurtayı açar. */
const YAVRU = { tavuk: 'civciv', kaplumbaga: 'kaplumbagacik', timsah: 'timsahcik' }, ANNE = { tavuk: [600, 800], kaplumbaga: [1330, 800], timsah: [2090, 760] };
/** Ekranda bu çizimi gösteren kişinin sahnedeki x'i. */
const yeri = (page, ad) => page.evaluate((ad) => { const e = [...document.querySelectorAll('#acik-sayfa .kisi > img')].find((q) => q.src.endsWith(`/${ad}.webp`) && q.style.opacity === '1' && q.parentElement.style.visibility !== 'hidden' && !q.parentElement.classList.contains('tutuldu')); return e ? parseFloat(e.parentElement.style.left) : null; }, ad);
export default async (page, y) => {
  let ilk = true;
  for (const h of ['timsah', 'tavuk', 'kaplumbaga']) {
    await y.dek(async () => (await yeri(page, YAVRU[h] + '-dur')) !== null, async () => { for (const p of [`yumurta-${h}`, `yumurta-${h}-catlak`]) { const x = await yeri(page, p); if (x) { await y.bas(await y.nokta(x, 1250)); return; } } }, 500, 40000);
    const gotur = async (a) => { const x = await yeri(page, YAVRU[h] + '-dur'); if (x) await y.tasi(await y.nokta(x, 1250), await y.nokta(...ANNE[a])); };
    if (ilk) { ilk = false; await y.dek(async () => (await y.opak('/tavuk-'))[0] === 'tavuk-sasar', () => gotur('tavuk'), 500, 30000); }
    await y.dek(async () => (await y.opak(`/${h}-`)).includes(`${h}-sarilir`), () => gotur(h), 600, 40000);
  }
  await y.dek(async () => (await yeri(page, 'lokum-cikar')) !== null, async () => y.bas(await y.nokta(1360, 1100)), 600, 40000);
};
