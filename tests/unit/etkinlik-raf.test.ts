import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { durakBul, Kaydirma, lastik } from '../../etkinlik/src/kaydirma';
import sokak from '../../etkinlik/src/sokak.json';
import { DUKKAN, duzen, HIZ, KITAPLAR, KITAPLIK, okunusu, ONDEKILER, onYeri, oyunlari } from '../../etkinlik/src/raf-veri';

/** Sahnenin ekranda görünen eni: iPad 1180×820, eski iPad 1024×768, telefon ve geniş ekran. */
const EKRAN = { ipad: 2202, 'eski ipad': 2040, telefon: 2720 };
const B = DUKKAN.kitap, sol = (x: number): number => x + B.orta - B.en / 2;

describe('kitapçı sokağı', () => {
  for (const [ad, V] of Object.entries(EKRAN)) for (const n of [1, 2, 3, 4, 7, 13]) it(`${ad}, ${n} kitap: her kitap bir durakta tam durur, hep en az bir tam kitap ve komşusu görünür`, () => {
    const d = duzen(V, n), pay = (i: number, x: number): number => Math.max(0, Math.min(sol(d.x[i]) + B.en, x + V) - Math.max(sol(d.x[i]), x)) / B.en;
    expect(d.durak[0]).toBeLessThan(sol(d.x[0])); expect(new Set(d.durak).size).toBe(d.durak.length); expect(d.durak.at(-1)).toBe(d.son); expect([...d.durak].sort((a, b) => a - b)).toEqual(d.durak);
    for (let i = 0; i < n; i++) expect(d.durak.some((x) => pay(i, x) === 1)).toBe(true);
    for (const x of d.durak) { const l = d.x.map((_, i) => pay(i, x)); expect(l.filter((p) => p === 1).length).toBeGreaterThanOrEqual(Math.min(n, 2)); }
    // Soldan kesik kitap hiçbir durakta görünmez.
    for (const x of d.durak) for (let i = 0; i < n; i++) if (sol(d.x[i]) < x) expect(pay(i, x), `durak ${x}, kitap ${i}`).toBeLessThan(.02);
    // Birbirine çok yakın iki durak yalnız aradaki kitap başka türlü tam görünmüyorsa kalır.
    for (let i = 1; i < d.durak.length - 1; i++) if (d.son - d.durak[i] < 300) expect(d.durak.some((x) => x !== d.durak[i] && pay(i, x) === 1)).toBe(false);
  });
  it('öndeki eşya kendi durağında yerine oturur; en kısa ekranda bile kitabın ve oyuncak rafının altında kalır', () => {
    for (const V of Object.values(EKRAN)) duzen(V, 13).durak.forEach((q, i) => { for (const e of ONDEKILER[i % ONDEKILER.length]) expect(onYeri(q, e.x) - q * HIZ.on + q - Math.round(q / DUKKAN.en) * DUKKAN.en).toBeCloseTo(e.x, 3); });
    const enAlt = 1420 - 12; // yatay telefonda sahnenin görünen altı
    for (const e of ONDEKILER.flat()) { expect(enAlt - e.h, e.resim).toBeGreaterThanOrEqual(DUKKAN.kitap.yer); expect(e.x - e.w / 2, e.resim).toBeGreaterThan(1120); expect(e.x + e.w / 2, e.resim).toBeLessThan(1490); } // kapı kolu ile çiçek kasası arası
  });
  it('canlanan kapağın her katmanı yerinde, yazı en üstte ve durgun', () => { for (const k of KITAPLIK) { expect(k.katmanlar!.at(-1), k.kitap).toMatchObject({ resim: k.kitap + '-yazi', hareket: 'dur' }); for (const m of k.katmanlar!) expect(existsSync(`assets/etkinlik/raf/${m.resim}.webp`), m.resim).toBe(true); } });
  it('listedeki her sokak çizimi yerinde; ana dükkân hep var', () => { expect(sokak).toContain('dukkan-mavi'); for (const a of sokak) expect(existsSync(`assets/etkinlik/sokak/${a}.webp`), a).toBe(true); });
  it('bırakılan sokak hızına göre bir durağa oturur', () => {
    const l = [0, 100, 200, 300];
    expect(durakBul(40, 0, l)).toBe(0); expect(durakBul(60, 0, l)).toBe(100); expect(durakBul(10, .7, l)).toBe(200); expect(durakBul(110, -.65, l)).toBe(0); expect(durakBul(300, 2, l)).toBe(300); expect(durakBul(0, -2, l)).toBe(0);
    expect(durakBul(680, 9, [0, 1200, 2080])).toBe(1200); expect(durakBul(550, 9, [0, 1200, 2598])).toBe(1200); // sert itiş dükkân atlatmaz
  });
  it('yavaş cihazda geç işlenen itiş hızını korur: parmağın kendi saatine bakılır', () => {
    const g = globalThis as Record<string, unknown>, eski = [g.requestAnimationFrame, g.cancelAnimationFrame]; g.requestAnimationFrame = () => 1; g.cancelAnimationFrame = () => {};
    try {
      const hedef = (birakma: number): number => { const k = new Kaydirma(() => {}, () => {}); Object.assign(k, { durak: [0, 1360], son: 1360, V: 2720 }); let h = -1; k.git = (x: number) => { h = x; }; for (let i = 1; i <= 4; i++) k.cek(i * 100, i * 16); k.birak(birakma); return h; };
      expect(hedef(80)).toBe(1360); expect(hedef(400)).toBe(0); // parmak 80 ms'den uzun durduysa itiş değildir
    } finally { [g.requestAnimationFrame, g.cancelAnimationFrame] = eski; }
  });
  it('uçta çektikçe ağırlaşır', () => { expect(lastik(100, 2000)).toBeLessThan(50); expect(lastik(1000, 2000)).toBeLessThan(lastik(500, 2000) * 2); expect(lastik(-100, 2000)).toBe(-lastik(100, 2000)); });
  it('her kitabın kapağı, yaşı ve oyunları vardır; bir oyun iki kitapta durmaz', () => {
    const l = KITAPLAR.flatMap(oyunlari); expect(new Set(l).size).toBe(l.length); expect(new Set(KITAPLAR).size).toBe(KITAPLAR.length);
    for (const k of KITAPLIK) { expect(oyunlari(k.kitap).length).toBeGreaterThan(k.kitap === 'y2-baslangic' ? 1 : 3); expect(k.kitap.startsWith(`y${k.yas}-`)).toBe(true); expect(okunusu(k)).toMatch(/^\d yaş \S/); for (const a of [k.kitap, 'yas-' + k.yas]) expect(existsSync(`assets/etkinlik/raf/${a}.webp`), a).toBe(true); } // 2 yaş kitabı iki oyunla açıldı (26 Aralık), yenileri geldikçe dolar
  });
});
