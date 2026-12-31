import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import harfler from '../../alfabe/src/harfler.json';
import { HARF_SIRASI, SES_GRUPLARI } from '../../alfabe/src/harf-sirasi';
import { HARITA_CIZIMLERI, KALE_YERI, TAS_YERLERI, bolgeTamam, siradakiTas, tamamlananBolge, tasDurumu } from '../../alfabe/src/harita-veri';
import { existsSync } from 'node:fs';
import { ESYALAR, ESYA_YERLERI, ODA_CIZIMLERI, odaDurumu } from '../../alfabe/src/oda-esyalari';

// Türkçe 1.2 (Barış'ın seçimi, 25 Kasım): okuma haritası "Kitabın içinde" ve koleksiyon odası "Ceren'in sınıfı".
const hepsiAcik = () => true;

describe('Okuma haritası', () => {
  it('bölge sonu yalnız az önce biten harf bölgesini tamamlayınca', () => {
    const ilk = [...SES_GRUPLARI[0]];
    expect(tamamlananBolge(ilk.at(-1), ilk)).toBe(0);
    expect(tamamlananBolge(ilk[0], ilk)).toBe(0);
    expect(tamamlananBolge(ilk.at(-1), ilk.slice(0, -1).concat(SES_GRUPLARI[1][0]))).toBe(-1);
    expect(tamamlananBolge(SES_GRUPLARI[1][0], [...ilk, SES_GRUPLARI[1][0]])).toBe(-1);
    expect(tamamlananBolge(undefined, ilk)).toBe(-1);
    expect(tamamlananBolge(HARF_SIRASI.at(-1), [...HARF_SIRASI])).toBe(4);
  });
  it('29 taşın her biri haritada; taşlar sahnenin içinde ve birbirine en az parmak boyu uzak', () => {
    expect(Object.keys(TAS_YERLERI).sort()).toEqual([...HARF_SIRASI].sort());
    const yerler = HARF_SIRASI.map((id) => TAS_YERLERI[id]);
    for (const p of yerler) { expect(p.x).toBeGreaterThan(6); expect(p.x).toBeLessThan(94); expect(p.y).toBeGreaterThan(8); expect(p.y).toBeLessThan(92); }
    // Sahne zeminin oranında (1672 × 941); telefonda ~800 px genişlik, ~450 px yükseklik (kaydırılır): 64 px ≈ x'te %8,
    // y'de %14. Komşu taşlar en az bir eksende bu kadar uzak (onaylı anahtar karedeki yerler).
    for (let i = 0; i < yerler.length; i++) for (let j = i + 1; j < yerler.length; j++) {
      const dx = Math.abs(yerler[i].x - yerler[j].x), dy = Math.abs(yerler[i].y - yerler[j].y);
      expect(dx >= 8 || dy >= 14, HARF_SIRASI[i] + '-' + HARF_SIRASI[j]).toBe(true);
    }
    // Yol bölge bölge: her ses grubu kendi sırasında, sıralar alttan yukarı.
    const satir = SES_GRUPLARI.map((g) => TAS_YERLERI[g[0]].y);
    for (let g = 1; g < 5; g++) expect(satir[g]).toBeLessThan(satir[g - 1]);
    expect(KALE_YERI.x).toBeGreaterThan(75);
    expect(KALE_YERI.y).toBeLessThan(satir[4]);
  });
  it('taş durumu: biten, kilitli, sıradaki (yarım ders önce), açık', () => {
    const acik = (id: string) => SES_GRUPLARI[0].includes(id) || SES_GRUPLARI[1].includes(id);
    const o = { biten: ['01', '17'], yarim: [] as string[], acik };
    expect(tasDurumu('01', o)).toBe('biten');
    expect(tasDurumu('06', o)).toBe('siradaki'); // E: bitmemiş ilk harf
    expect(tasDurumu('24', o)).toBe('acik');
    expect(tasDurumu('26', o)).toBe('kilitli'); // Ü: 3. grup, erişim yok
    expect(siradakiTas({ ...o, yarim: ['18'] })).toBe('18'); // yarım kalan O öne geçer
  });
  it('bölge rozeti yalnız grubun bütün harfleri bitince', () => {
    expect(bolgeTamam(0, SES_GRUPLARI[0].slice(0, 5))).toBe(false);
    expect(bolgeTamam(0, [...SES_GRUPLARI[0]])).toBe(true);
    expect(siradakiTas({ biten: [...HARF_SIRASI], yarim: [], acik: hepsiAcik })).toBeUndefined();
  });
});

describe('Haritanın düğmeleri (30 Aralık)', () => {
  it('her düğmenin simgesi var (yenisi ya da kesilmiş eskisi) ve albümün kapısı yok', () => {
    for (const ad of ['hece', 'evler', 'sinif', 'kurabiye'])
      expect(existsSync('assets/alfabe/harita/dugme-' + ad + '-0.webp') || existsSync('assets/alfabe/harita/simge-' + ad + '.webp'), ad).toBe(true);
    const m = readFileSync('alfabe/src/main.ts', 'utf8');
    for (const yasak of ['Albüm kartımı gör', 'Albümümü aç', 'at-album-ac', "'album-yapistir'", "'album-done'"]) expect(m, yasak).not.toContain(yasak);
  });
});

describe('Paket Türkçe-K1-P', () => {
  it('kodun beklediği bütün harita ve oda dosya adları brief’te yazılı', () => {
    const t = readFileSync('CLAUDE-ASTRA-MESAJLAR.md', 'utf8');
    const b = t.slice(t.lastIndexOf('Paket Türkçe-K1-P ·'));
    for (const ad of HARITA_CIZIMLERI) expect(b, ad).toContain('`' + ad + (ad === 'zemin' ? '.webp`' : '.webp`'));
    // ıstakoz (22 Aralık, ıslık düdükle karışıyordu) paketten değil, sözcük resimlerinden geldi.
    for (const ad of ODA_CIZIMLERI.filter((a) => a !== 'istakoz')) expect(b, ad).toContain(ad === 'zemin' || ad === 'kutu' ? '`' + ad + '.webp`' : '`' + ad + '`');
    for (const k of ['assets/alfabe/harita/', 'assets/alfabe/oda/', '1672 × 941']) expect(b, k).toContain(k);
  });
});

describe('Koleksiyon odası', () => {
  it('her harfe bir eşya; adı o harfle başlar (Ğ: dağ, ğ sonda); dosya adları benzersiz ve ASCII', () => {
    expect(ESYALAR.map((e) => e.id).sort()).toEqual(harfler.map((h) => h.id).sort());
    for (const e of ESYALAR) {
      const h = harfler.find((x) => x.id === e.id)!;
      expect(e.harf).toBe(h.upper);
      if (e.harf === 'Ğ') expect(e.ad.toLocaleLowerCase('tr')).toContain('ğ');
      else expect(e.ad.toLocaleUpperCase('tr').startsWith(e.harf), e.ad).toBe(true);
      expect(e.dosya).toMatch(/^[a-z-]+$/);
    }
    expect(new Set(ESYALAR.map((e) => e.dosya)).size).toBe(29);
    expect(ODA_CIZIMLERI).toContain('zemin');
  });
  it('her eşyanın yeri var; eşyalar birbirine binmez (telefonda 64 px), Ceren köşesine ve kutuya girmez', () => {
    const yerler = ESYALAR.map((e) => ESYA_YERLERI.get(e.id));
    for (const p of yerler) expect(p).toBeDefined();
    for (let i = 0; i < yerler.length; i++) for (let j = i + 1; j < yerler.length; j++) {
      const a = yerler[i]!, b = yerler[j]!;
      expect(Math.abs(a.x - b.x) >= 8 || Math.abs(a.y - b.y) >= 14, ESYALAR[i].ad + ' / ' + ESYALAR[j].ad).toBe(true);
    }
    for (const p of yerler as { x: number; y: number }[]) {
      expect(p.x < 27 && p.y > 54, 'Ceren köşesi').toBe(false);
      expect(p.x > 43 && p.x < 57 && p.y > 82, 'kutu').toBe(false);
    }
  });
  it('oda durumu: kazanılanlar öğrenme sırasıyla, bekleyenler gölge, yeni eşya kutudan', () => {
    const d = odaDurumu(['17', '01'], '17');
    expect(d.kazanilan.map((e) => e.harf)).toEqual(['A', 'N']);
    expect(d.bekleyen).toHaveLength(27);
    expect(d.yeni?.ad).toBe('Nota sehpası');
    expect(odaDurumu(['01'], '17').yeni).toBeUndefined();
  });
});
