import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { YUZER } from '../../deney/src/deney-mantik';
import { AYIR, BIRAKMA, BUZ_YER, FON, KINO, LEGEN, SU_TABANI, SU_YUZEYI, buzAdimSozu, buzHali, byAkis, icinde, sudakiYer } from '../../deney/src/ceren/kurallar';

// Ceren'in Deney Masası (deney/src/ceren): akış, bilim ve yerleşim kuralları.
describe('Batar mı, yüzer mi? (masa)', () => {
  it('2–3 yaşta tahmin ve sürpriz yok; 4 yaş tahmin ve portakal; 5+ ayrıca ayırma', () => {
    const m = byAkis('minik'), d = byAkis('dort'), b = byAkis('bes');
    expect(m.adimlar.every((a) => !a.tahmin)).toBe(true);
    expect([m.surpriz, m.ayir, d.surpriz, d.ayir, b.surpriz, b.ayir]).toEqual([false, false, true, false, true, true]);
    for (const k of [m, d, b]) expect(new Set(k.adimlar.map((a) => YUZER[a.nesne])).size).toBe(2);
  });
  it('yüzen yüzeyde, batan dipte; yerler leğenin içinde', () => {
    expect(sudakiYer('elma', 0).y).toBeLessThan(SU_YUZEYI);
    expect(sudakiYer('tas', 0).y).toBeGreaterThan(SU_YUZEYI + 100);
    expect(sudakiYer('tas', 0).y).toBeLessThan(SU_TABANI);
    for (let i = 0; i < 6; i++) { const p = sudakiYer('elma', i); expect(icinde(p, LEGEN)).toBe(true); }
  });
  it('bırakma alanı, ayırma sepetleri ve Kino birbirine binmez; hepsi sahnede', () => {
    const k = [BIRAKMA, AYIR.batar, AYIR.yuzer];
    for (const a of k) expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= FON.w && a.y + a.h <= FON.h).toBe(true);
    expect(icinde({ x: AYIR.batar.x + 10, y: AYIR.batar.y + 10 }, BIRAKMA)).toBe(false);
    expect(icinde({ x: KINO.x + 20, y: KINO.y + 40 }, BIRAKMA)).toBe(false);
  });
});

describe('Buz nerede çabuk erir? (masa)', () => {
  it('ılık suda önce, güneşte sonra eriyor; gölge sonda hâlâ duruyor', () => {
    expect(buzHali('su', 3)).toBe('yok');
    expect(buzHali('gunes', 4)).toBe('su');
    expect(buzHali('golge', 4)).toBe('az');
  });
  it('Ceren her değişimi bir kez söyler; balık ılık sudaki buz eriyince', () => {
    const hepsi = [1, 2, 3, 4].flatMap(buzAdimSozu);
    expect(hepsi).toEqual(['bz-kuculuyor', 'bz-su-eridi', 'cm-balik', 'bz-gunes-eridi', 'bz-golge-duruyor']);
  });
  it('üç yer ayrı, sahnede', () => {
    const y = Object.values(BUZ_YER);
    for (let i = 0; i < y.length; i++) for (let j = i + 1; j < y.length; j++) expect(y[i].x + y[i].w <= y[j].x || y[j].x + y[j].w <= y[i].x).toBe(true);
  });
});

describe('Ceren kayıtları', () => {
  it('masanın her kaydı ve metni var', () => {
    const metin = JSON.parse(readFileSync('deney/src/ceren/sozler.json', 'utf8'));
    const kaynak = ['batar-yuzer', 'buz', 'renkler', 'miknatis', 'golge', 'tohum', 'rampa', 'muzik', 'main', 'sahne'].map((f) => readFileSync('deney/src/ceren/' + f + '.ts', 'utf8')).join('\n');
    const idler = [...new Set([...kaynak.matchAll(/soyle\('(cm-[a-z-]+)'\)/g)].map((m) => m[1]))];
    expect(idler.length).toBeGreaterThan(8);
    for (const id of idler) { expect(metin[id], id).toBeTruthy(); expect(existsSync('assets/deney/ceren/ses/' + id + '.mp3'), id).toBe(true); }
  });
});

import { masaSayfalari } from '../../deney/src/ceren/defter';
describe('Deney Defteri arayüzü (masa)', () => {
  it('bitirilen deneyler masa sırasıyla, bilim cümlesi ve kaydıyla', () => {
    const s = masaSayfalari(JSON.stringify({ buz: 2, 'batar-yuzer': 1, renkler: 0 }));
    expect(s.map((x) => [x.id, x.kez])).toEqual([['batar-yuzer', 1], ['buz', 2]]);
    for (const x of masaSayfalari(JSON.stringify(Object.fromEntries(['batar-yuzer', 'buz', 'renkler', 'miknatis', 'golge', 'tohum', 'rampa', 'muzik'].map((i) => [i, 1]))))) {
      expect(x.bilim.length, x.id).toBeGreaterThan(10);
      expect(existsSync('assets/deney/ses/' + x.ses + '.mp3') || existsSync('assets/deney/ceren/ses/' + x.ses + '.mp3'), x.ses).toBe(true);
    }
    expect(masaSayfalari('bozuk')).toEqual([]);
  });
});

import { ACILIS, BUZ2_ZAMANI, BUZ2_YER, BY2_SEPET, BY2_SIRA, IKINCI_HALLI, NEDEN, acilisSozu, balikliYer, buz2Hali, buzAdimSozleri, halSec, karistirTohum } from '../../deney/src/ceren/kurallar';
import { MASA_HAL2_ANAHTARI } from '../../deney/src/ceren/defter';
describe('Tekrar oynama (masa)', () => {
  it('ikinci hâl yalnız üç deneyde, her tek gelişte; açılış cümlesi gelişe göre döner', () => {
    expect(IKINCI_HALLI).toEqual(['batar-yuzer', 'buz', 'renkler']);
    expect([0, 1, 2, 3].map((g) => halSec('buz', g))).toEqual([1, 2, 1, 2]);
    expect(halSec('miknatis', 1)).toBe(1);
    for (const id of Object.keys(ACILIS) as (keyof typeof ACILIS)[]) expect(acilisSozu(id, 0)).not.toBe(acilisSozu(id, 1));
  });
  it('karıştırma gelişe bağlı ve tekrarlanabilir; öğe kaybolmaz', () => {
    const d = ['a', 'b', 'c', 'd', 'e'];
    expect(karistirTohum(d, 3)).toEqual(karistirTohum(d, 3));
    expect([...karistirTohum(d, 3)].sort()).toEqual(d);
    expect(new Set([0, 1, 2, 3, 4, 5].map((g) => karistirTohum(d, g).join(''))).size).toBeGreaterThan(2);
  });
  it('oyuncak tekne gelişe göre ılık suda ya da güneşte (canlı balık yok); Ceren onu o buz eriyince söyler; çizimsiz buhar', () => {
    expect(balikliYer(0)).toBe('su'); expect(balikliYer(1)).toBe('gunes');
    expect([1, 2, 3, 4].flatMap((a) => buzAdimSozleri(a, 'su'))).toEqual(['bz-kuculuyor', 'bz-su-eridi', 'cm-tekne', 'bz-gunes-eridi', 'bz-golge-duruyor']);
    expect([1, 2, 3, 4].flatMap((a) => buzAdimSozleri(a, 'gunes'))).toEqual(['bz-kuculuyor', 'bz-su-eridi', 'bz-gunes-eridi', 'cm-tekne', 'bz-golge-duruyor']);
    expect([1, 2, 3, 4].flatMap((a) => buzAdimSozleri(a, 'su', 'cm-buhar'))).toContain('cm-buhar');
    expect([1, 2, 3, 4].flatMap((a) => buzAdimSozleri(a, 'su', 'cm-buhar'))).not.toContain('cm-balik');
  });
  it('tuz yarışı gerçeğe uygun: ılık su birinci, tuzlu buz tuzsuzdan önce erir; üç yer ayrı', () => {
    const ilk = (y: keyof typeof BUZ2_ZAMANI) => BUZ2_ZAMANI[y].findIndex((h) => h === 'su' || h === 'yok');
    expect(ilk('su')).toBeLessThan(ilk('tuz'));
    expect(ilk('duz')).toBe(-1);
    expect(buz2Hali('duz', 4)).toBe('az');
    const y = Object.values(BUZ2_YER);
    for (let i = 0; i < y.length; i++) for (let j = i + 1; j < y.length; j++) expect(y[i].x + y[i].w <= y[j].x || y[j].x + y[j].w <= y[i].x).toBe(true);
  });
  it('tahmin sepetleri ve masadaki eşya sırası sahnede; sıra leğenin yerinde, sepetlere binmez', () => {
    for (const k of Object.values(BY2_SEPET)) expect(k.x >= 0 && k.y >= 0 && k.x + k.w <= FON.w && k.y + k.h <= FON.h).toBe(true);
    expect(BY2_SEPET.batar.x + BY2_SEPET.batar.w).toBeLessThan(BY2_SEPET.yuzer.x);
    for (let i = 0; i < 5; i++) { const p = BY2_SIRA(i, 5); expect(icinde(p, LEGEN), String(i)).toBe(true); expect(icinde(p, BY2_SEPET.batar) || icinde(p, BY2_SEPET.yuzer)).toBe(false); }
  });
  it('her deneyin "neden?" sorusu: iki seçenek, biri doğru; soru, açıklama ve açılışların kaydı var', () => {
    const metin = { ...JSON.parse(readFileSync('deney/src/sozler.json', 'utf8')), ...JSON.parse(readFileSync('deney/src/ceren/sozler.json', 'utf8')) };
    const kayit = (id: string) => existsSync('assets/deney/ceren/ses/' + id + '.mp3') || existsSync('assets/deney/ses/' + id + '.mp3');
    for (const [id, q] of Object.entries(NEDEN)) {
      expect(q.secenekler.filter((c) => c.dogru), id).toHaveLength(1);
      for (const s of [q.soru, q.aciklama]) { expect(metin[s], s).toBeTruthy(); expect(kayit(s), s).toBe(true); }
    }
    for (const s of [...Object.values(ACILIS).flat(), 'cm-neden-dogru', 'cm-neden-bak', 'cm-by2-bilim']) { expect(metin[s], s).toBeTruthy(); expect(kayit(s), s).toBe(true); }
  });
  it('Defter: ikinci hâl kendi sayfasını deneyin sayfasının arkasında açar', () => {
    expect(MASA_HAL2_ANAHTARI).toBe('minkino-ceren-masa-hal2-v1');
    const s = masaSayfalari(JSON.stringify({ buz: 3, renkler: 1 }), JSON.stringify({ buz: 1, miknatis: 2 }));
    expect(s.map((x) => [x.id, x.hal, x.kez])).toEqual([['buz', 1, 3], ['buz', 2, 1], ['renkler', 1, 1]]);
    expect(s[1].ad).not.toBe(s[0].ad);
    expect(s[1].bilim.length).toBeGreaterThan(10);
    expect(existsSync('assets/deney/ceren/ses/' + s[1].ses + '.mp3')).toBe(true);
    expect(masaSayfalari(JSON.stringify({ buz: 1 }))).toHaveLength(1);
  });
});

import { ONE_CIKAN, siradaki } from '../../deney/src/ceren/masa-on';
import { ZEMIN_Y, taban, zeminKutusu, BUZ_YER as BY_, BUZLUK, KUM_SAATI, SEMSIYE } from '../../deney/src/ceren/kurallar';
describe('Masa ön planı', () => {
  it('sıradaki deney: açıklardan bitirilmemiş ilki; hepsi bittiyse en az oynanan; açık yoksa yok', () => {
    expect(siradaki(['batar-yuzer', 'buz'], {})).toBe('batar-yuzer');
    expect(siradaki(['batar-yuzer', 'buz'], { 'batar-yuzer': 2 })).toBe('buz');
    expect(siradaki(['batar-yuzer', 'buz'], { 'batar-yuzer': 2, buz: 1 })).toBe('buz');
    expect(siradaki([], {})).toBeNull();
  });
  it('her deneyin ön planı masanın üstünde, iPad kırpmasının içinde (fon x 90–1582); batar-yüzer ve buz çizimleri hazır', () => {
    // Görünen sınır (çizimin saydam kenarı hariç; taban.json) sahnede ve iPad kırpmasının içinde.
    for (const [id, ps] of Object.entries(ONE_CIKAN)) for (const p of ps) {
      const t = taban(p.ad) ?? [1, 1, 0, 1, 0, 1, 0, 1];
      expect(p.k.x + p.k.w * t[2], id + ' ' + p.ad).toBeGreaterThanOrEqual(90);
      expect(p.k.x + p.k.w * t[3], id + ' ' + p.ad).toBeLessThanOrEqual(1590);
      expect(p.k.y + p.k.h * t[5], id + ' ' + p.ad).toBeLessThanOrEqual(941);
    }
    for (const id of ['batar-yuzer', 'buz'] as const) for (const p of ONE_CIKAN[id]) expect(existsSync('assets/deney/ceren/' + p.ad + '.webp'), p.ad).toBe(true);
  });
});

describe('Oturtma (masa)', () => {
  it('taban.json bütün çizimleri kapsıyor (yeni çizim gelince scripts/deney-taban.mjs)', () => {
    const { readdirSync } = require('node:fs') as typeof import('node:fs');
    for (const f of readdirSync('assets/deney/ceren').filter((f: string) => f.endsWith('.webp'))) expect(taban(f.replace('.webp', '')), f).toBeTruthy();
  });
  it('buzun bütün eşyaları aynı zemin çizgisinde: görünen alt kenar ZEMIN_Y', () => {
    const alt = (ad: string, k: { y: number; h: number }) => k.y + k.h * taban(ad)![5];
    for (const [ad, k] of [['bz-tabak', BY_.gunes], ['bz-tabak', BY_.golge], ['bz-ilik-su-kabi', BY_.su], ['bz-buzluk', BUZLUK], ['bz-kum-saati', KUM_SAATI], ['bz-semsiye', SEMSIYE]] as const) expect(alt(ad, k), ad).toBeCloseTo(ZEMIN_Y, 0);
    const k = zeminKutusu('bz-tabak', 500, 800, 200);
    expect(k.w * (taban('bz-tabak')![3] - taban('bz-tabak')![2])).toBeCloseTo(200, 3);
  });
});

import { C2_CIZIMLERI, C2_POZLARI } from '../../deney/src/ceren/hazir';
describe('C2 çizim adları briefle birebir', () => {
  it('hazir.ts listesi = Paket Deney-C2 briefindeki adlar (69); gelince eksiksiz bağlanır', () => {
    const m = readFileSync('CLAUDE-ASTRA-MESAJLAR.md', 'utf8');
    const i = m.indexOf('Paket Deney-C2 · Ceren'), j = m.indexOf('\n## ', i + 10);
    const brief = new Set([...m.slice(i, j).matchAll(/`([a-z0-9-]+)`/g)].map((x) => x[1]).filter((x) => /^(rk|mk|gl|th|rp|mz|kino|ceren)-/.test(x)));
    const kod = new Set<string>([...Object.values(C2_CIZIMLERI).flat(), ...C2_POZLARI]);
    expect([...brief].filter((x) => !kod.has(x))).toEqual([]);
    expect([...kod].filter((x) => !brief.has(x))).toEqual([]);
    expect(kod.size).toBe(69);
  });
});

import { CEREN_YUZ, DEFTER, KINO_YUZ, MK_ROZET, NEDEN_KART, RK_SECIM, ROZET_IKILI, TAHMIN, TH_GUNES } from '../../deney/src/ceren/kurallar';
describe('Hiçbir şey yüzün üstüne binmez', () => {
  it('tahmin rozetleri, renk seçimi, "neden?" kartları ve defter Ceren ile Kino’nun yüz bölgesine değmez', () => {
    const kes = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const kutular = { ...Object.fromEntries([0, 1].flatMap((i) => [['rozet' + i, ROZET_IKILI(i)], ['mk' + i, MK_ROZET(i)], ['neden' + i, NEDEN_KART(i)]])),
      ...Object.fromEntries([0, 1, 2].map((i) => ['secim' + i, RK_SECIM(i)])), tahminY: TAHMIN.yuzer, tahminB: TAHMIN.batar, defter: DEFTER, gunes: TH_GUNES };
    for (const [ad, k] of Object.entries(kutular)) { expect(kes(k, CEREN_YUZ), ad + ' Ceren').toBe(false); expect(kes(k, KINO_YUZ), ad + ' Kino').toBe(false); }
  });
});

describe('Efekt kütüphanesi', () => {
  it('masanın her efekti Deneyler’in var olan kayıtlı kütüphanesinden: dosyası mevcut (yeni efekt üretilmez)', () => {
    const s = readFileSync('deney/src/ceren/ses.ts', 'utf8');
    const blok = s.slice(s.indexOf('const EFEKT_DOSYASI = {'), s.indexOf('} as const;', s.indexOf('const EFEKT_DOSYASI = {')));
    const dosyalar = [...blok.matchAll(/(\w+): '([^']+)'/g)].map((m) => [m[1], m[2]] as const);
    expect(dosyalar.length).toBeGreaterThan(25);
    for (const [ad, yol] of dosyalar) expect(existsSync('assets/' + yol + '.mp3'), ad + ' → ' + yol).toBe(true);
    // Kodda çağrılan her efekt adı haritada var.
    const adlar = new Set(dosyalar.map(([a]) => a));
    const kaynak = ['batar-yuzer', 'buz', 'renkler', 'miknatis', 'golge', 'tohum', 'rampa', 'muzik', 'sahne', 'main'].map((f) => readFileSync('deney/src/ceren/' + f + '.ts', 'utf8')).join('\n');
    for (const m of kaynak.matchAll(/efekt\('(\w+)'/g)) expect(adlar.has(m[1]), m[1]).toBe(true);
  });
});

// Günün deneyi (yönetici, 26 Kasım: masada her gün aynı deney öne çıkıyordu).
import { DENEY_SIRASI, gununDeneyi, type MasaGunKaydi } from '../../deney/src/ceren/kurallar';
describe('Günün deneyi (masa ve Laboratuvar)', () => {
  const hepsi = [...DENEY_SIRASI];
  it('çocuk oynamasa da her gün henüz yapılmamış başka bir deney öne çıkar', () => {
    const gunler: MasaGunKaydi = {};
    const sec = (gun: string) => { const id = gununDeneyi(hepsi, {}, gunler, gun)!; gunler[gun] ??= { id, gelis: 0 }; return id; };
    expect([sec('2026-11-27'), sec('2026-11-28'), sec('2026-11-29')]).toEqual(['batar-yuzer', 'buz', 'renkler']);
    // Gün içinde sabit.
    expect(sec('2026-11-29')).toBe('renkler');
  });
  it('yapılan deney yeniden öne çıkmaz; bugünkü oynanınca sıradaki gelir', () => {
    const gunler: MasaGunKaydi = { '2026-11-27': { id: 'batar-yuzer', gelis: 0 } };
    expect(gununDeneyi(hepsi, { 'batar-yuzer': 1 }, gunler, '2026-11-27')).toBe('buz');
    expect(gununDeneyi(hepsi, { 'batar-yuzer': 1, buz: 1 }, gunler, '2026-11-28')).toBe('renkler');
  });
  it('hepsi yapıldıysa ikinci hâli sıradaki deney gelir, dünkü değil', () => {
    const bir = Object.fromEntries(hepsi.map((id) => [id, 1]));
    const gunler: MasaGunKaydi = { '2026-12-01': { id: 'batar-yuzer', gelis: 1 } };
    expect(gununDeneyi(hepsi, bir, gunler, '2026-12-02')).toBe('buz');
    expect(gununDeneyi(hepsi, { ...bir, buz: 2, renkler: 2 }, gunler, '2026-12-02')).toBe('batar-yuzer');
  });
  it('tek açık deney varsa o', () => {
    expect(gununDeneyi(['batar-yuzer'], {}, { '2026-11-27': { id: 'batar-yuzer', gelis: 0 } }, '2026-11-28')).toBe('batar-yuzer');
    expect(gununDeneyi([], {}, {}, '2026-11-28')).toBeNull();
  });
});
