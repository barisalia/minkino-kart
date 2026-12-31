import { expect, type Page } from '@playwright/test';

/**
 * Okuma bilmeyen çocuğun yolu: yalnız ekranda beliren el izlenir. Yeni Şef testleri düğme adı değil bu yolu sınar,
 * böylece ekrandaki düğme değişse de "çocuk sona varabiliyor mu" sorusu cevapsız kalmaz.
 */
export type Nokta = [number, number];
export const KAYIT = 'minkino-sef-v1';

/** Oyunu gerçek hızında açar; yalnız elin beş saniyelik bekleyişi kısalır (test kipinde el hiç çıkmaz). */
export async function gercekAc(page: Page) {
  await page.routeWebSocket(u => u.port === '5173', () => {});
  await page.addInitScript(() => {
    const asil = window.setTimeout;
    window.setTimeout = ((is: TimerHandler, ms?: number, ...x: unknown[]) => asil(is, ms === 5000 || ms === 2600 ? 400 : ms, ...x)) as typeof window.setTimeout;
  });
  await page.goto('sef/');
  await expect(page.locator('.siparis-karti').first()).toBeVisible({ timeout: 90_000 });
}

/** Kaydı değiştirip yeniden yükler; çıkarken oyunun kendi yazması araya girmesin. */
export async function kaydiKur(page: Page, degistir: (d: any) => void) {
  await page.evaluate(([k, is]) => {
    const d = JSON.parse(localStorage.getItem(k) ?? '{}');
    (new Function('d', 'return (' + is + ')(d)'))(d);
    const yaz = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {};
    yaz.call(localStorage, k, JSON.stringify(d));
  }, [KAYIT, degistir.toString()] as const);
  await page.reload();
}
export const kayit = (page: Page) => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '{}'), KAYIT);
/** Son servisin kazancı kayda geçti mi (jeton düğmesi 14 Aralık'ta ekrandan kalktı). */
export const kazanc = (page: Page, kac?: number) => expect.poll(async () =>
  Object.values<any>((await kayit(page)).tepsiler?.masalar ?? {}).map(m => m.sonKazanc).filter(n => n !== undefined && (kac === undefined || n === kac)).length).toBeGreaterThan(0);
export const gorunur = (page: Page, secici: string) => page.locator(secici).first().isVisible().catch(() => false);

async function elinYolu(page: Page): Promise<Nokta[] | null> {
  await page.waitForFunction(() => document.querySelector('.rehber-el,.istasyon-eli'), null, { timeout: 14_000 }).catch(() => {});
  return page.evaluate(() => {
    const istasyon = document.querySelector('.istasyon-eli');
    if (istasyon) {
      const r = istasyon.parentElement!.getBoundingClientRect();
      return [[r.x + r.width / 2, r.y + r.height / 2]] as [number, number][];
    }
    const el = document.querySelector('.rehber-el');
    const kareler = (el?.getAnimations()[0]?.effect as KeyframeEffect | undefined)?.getKeyframes();
    if (!el || !kareler) return null;
    const alan = el.parentElement!.getBoundingClientRect(), yol: [number, number][] = [];
    for (const k of kareler) {
      const s = String(k.transform).match(/-?[\d.]+/g)!.map(Number);
      const n: [number, number] = [alan.x + s[0], alan.y + s[1]], son = yol.at(-1);
      if (!son || Math.hypot(son[0] - n[0], son[1] - n[1]) > 2) yol.push(n);
    }
    return yol;
  });
}

/** Elin göstermediği, oyunun içindeki bir nesneye basar (geri, ses ve fiş sayılmaz). */
async function yanlisBas(page: Page, dogru: Nokta, sira: number) {
  const yer = await page.evaluate(([x, y, n]) => {
    const adaylar = [...document.querySelectorAll<HTMLButtonElement>('#sef button')].filter(b => {
      const r = b.getBoundingClientRect(), ad = b.getAttribute('aria-label') ?? '';
      if (b.disabled || r.width < 20 || !b.checkVisibility({ visibilityProperty: true })) return false;
      if (/^(Geri|Sesi)|dön$|dinle|siparişi$/.test(ad) || /-fis\b/.test(b.className)) return false;
      const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
      return !(x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) && b.contains(document.elementFromPoint(cx, cy));
    });
    const b = adaylar[n % Math.max(1, adaylar.length)];
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2] as [number, number];
  }, [...dogru, sira] as const);
  if (!yer) return false;
  await page.mouse.click(...yer);
  await page.waitForTimeout(450);
  return true;
}

interface Secenek { enCok?: number; yanlis?: boolean; yarida?: number; donus?: () => Promise<void>; adim?: (i: number) => Promise<void> }
/** Yalnız eli izleyerek `bitti` olana dek oynar; istenirse her yeni adımda önce yanlış yere basar, yarıda sayfayı yeniler. */
export async function izle(page: Page, bitti: () => Promise<boolean>, s: Secenek = {}) {
  let onceki = '', ayni = 0, bos = 0;
  // Her adımda bir kez yanlış basılır: aynı ekrana dönülünce yeniden denenirse çocuk ilerleyemezdi.
  const denenen = new Set<string>();
  const gunluk: string[] = [];
  for (let i = 0; i < (s.enCok ?? 80); i++) {
    if (await bitti()) return i;
    if (s.yarida === i) { await page.reload(); await expect(page.locator('#sef button:visible').first()).toBeVisible({ timeout: 90_000 }); s.yarida = undefined; await s.donus?.(); }
    await s.adim?.(i);
    const yol = await elinYolu(page);
    if (!yol) {
      // Adım geçişi sürüyor olabilir: kısa aralıklarla yeniden bakılır.
      expect(++bos, 'el hiç çıkmadı').toBeLessThan(4);
      await page.waitForTimeout(300); i--; continue;
    }
    bos = 0;
    // El yeni ekranla birlikte gelmiş olabilir: son ekrana basıp sonraki siparişe kaçılmasın.
    if (await bitti()) return i;
    const iz = JSON.stringify(yol.map(n => n.map(Math.round)));
    if (s.yanlis && !denenen.has(iz)) { denenen.add(iz); if (await yanlisBas(page, yol[0], denenen.size)) { i--; continue; } }
    ayni = iz === onceki ? ayni + 1 : 0; onceki = iz;
    expect(ayni, 'el aynı yerde, adım geçmiyor: ' + iz).toBeLessThan(10);
    gunluk.push(iz.slice(0, 40));
    if (yol.length === 1) await page.mouse.click(...yol[0]);
    else {
      await page.mouse.move(...yol[0]); await page.mouse.down();
      for (const n of yol.slice(1)) await page.mouse.move(...n, { steps: yol.length > 4 ? 5 : 14 });
      await page.waitForTimeout(60); await page.mouse.up();
    }
    await page.waitForTimeout(650);
  }
  throw new Error('sona varılmadı; son adımlar: ' + gunluk.slice(-14).join(' '));
}
