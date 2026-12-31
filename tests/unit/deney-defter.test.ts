import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PARKUR_BOLUMLERI, acilisSayfasi, bolumFonu, bolumListesi, bilimCumlesi, defterCoz, parkurSonucuEkle, sayfalar, type DefterKaydi } from '../../deney/src/defter/kayit';
import { defterSesMetinleri } from '../../deney/src/defter/sozler';
import { masaSayfalari } from '../../deney/src/ceren/defter';
import { DEVRELER, panoKaydiTemiz, panoSayfaGirdileri } from '../../deney/src/pano/devreler';
import { BOYA, volkanKaydiTemiz, volkanSayfaGirdileri } from '../../deney/src/volkan/karisim';
import { TOPLAM_BOLUM } from '../../deney/src/parkur/bolumler';
import { PARCALAR, acikParcalar, bitenBolumler, raflar } from '../../deney/src/dolap/parcalar';
import { bolumYildizi } from '../../deney/src/dolap/yildiz';

// Deneyler · Deney Defteri ve Parça Dolabı (1.2 planı madde 4 ve 9; yönetici 25 Kasım 2026)
const bos: DefterKaydi = { parkur: {} };
const girdi = (biten: number[], defter = bos) => ({ bitenBolumler: biten, defter, volkanRenkleri: [], volkanVar: false });

describe('Deney Defteri', () => {
  it('her bitirilen parkur bölümü bir sayfa: bilim cümlesi, yıldız, kurulan yol; bitmeyen sayfa boş', () => {
    let k = parkurSonucuEkle(bos, { bolum: 2, yildiz: 2, yerlesen: ['k2-kaykay'], deneme: 0, zil: 'zil' });
    k = defterCoz(JSON.stringify(k));
    const l = sayfalar(girdi([1, 2], k));
    // Oyun Odası'nın altı bölümü hep durur (biten iki bölümün ikinci hâl sayfaları da açılır); Mutfak (7–12) çizimleri gelince
    // ya da bölüm bitince
    expect(l.map((s) => s.id)).toEqual(['parkur-1', 'parkur-101', 'parkur-2', 'parkur-102', 'parkur-3', 'parkur-4', 'parkur-5', 'parkur-6']);
    expect(sayfalar({ ...girdi([3, 7], k), bolumVar: (no) => no <= 9 }).map((s) => s.id)).toEqual(['parkur-1', 'parkur-2', 'parkur-102', 'parkur-3', 'parkur-103', 'parkur-4', 'parkur-5', 'parkur-6', 'parkur-7', 'parkur-8', 'parkur-9']);
    const sayfa = (id: string) => l.find((s) => s.id === id);
    expect(sayfa('parkur-1')).toMatchObject({ dolu: true, yildiz: 1, yol: [] });
    expect(sayfa('parkur-2')).toMatchObject({ dolu: true, yildiz: 2, yol: ['k2-kaykay'] });
    expect(sayfa('parkur-3')).toMatchObject({ dolu: false, yildiz: 0 });
    expect(l[acilisSayfasi(l)].id).toBe('parkur-2');
    for (const s of l) expect(s.bilim.metin.length, s.id).toBeGreaterThan(5);
  });

  it('ikinci hâl: ilk hâl bitince ilkinin arkasında kendi sayfası (boş); bitince dolu ve kendi yıldızıyla', () => {
    const k = parkurSonucuEkle(bos, { bolum: 102, yildiz: 3, yerlesen: ['parca-trambolin'], deneme: 0, zil: 'zil' });
    const ids = sayfalar(girdi([1, 2, 102], k)).map((s) => s.id);
    expect(ids.slice(0, 5)).toEqual(['parkur-1', 'parkur-101', 'parkur-2', 'parkur-102', 'parkur-3']);
    const l = sayfalar(girdi([1, 2, 102], k));
    expect(l.find((s) => s.id === 'parkur-101')).toMatchObject({ dolu: false, yildiz: 0 });
    expect(l.find((s) => s.id === 'parkur-102')).toMatchObject({ dolu: true, yildiz: 3, yol: ['parca-trambolin'], baslik: 'Kaykay: Kaykay yok' });
    // ilk hâli bitmemiş bölümün ikinci hâl sayfası yok
    expect(ids).not.toContain('parkur-103');
  });

  it("Ceren'in Deney Masası: bitirilen her deney parkurdan sonra bir sayfa (bilim cümlesi, kaydı, kaç kez)", () => {
    const masa = masaSayfalari(JSON.stringify({ buz: 2, 'batar-yuzer': 1, yabanci: 3 }));
    const l = sayfalar({ ...girdi([1], bos), masa });
    const m = l.filter((s) => s.tur === 'masa');
    expect(m.map((s) => s.id)).toEqual(masa.map((x) => `masa-${x.id}`));
    expect(m.length).toBe(2);
    for (const s of m) {
      expect(s.dolu).toBe(true);
      expect(s.bilim.metin.length, s.id).toBeGreaterThan(10);
      expect(existsSync(`assets/deney/ses/${s.bilim.ses}.mp3`) || existsSync(`assets/deney/ceren/ses/${s.bilim.ses}.mp3`), s.bilim.ses).toBe(true);
    }
    expect(m.find((s) => s.id === 'masa-buz')?.kez).toBe(2);
    // parkur sayfalarından sonra gelir
    expect(l.findIndex((s) => s.tur === 'masa')).toBeGreaterThan(l.findIndex((s) => s.id === 'parkur-6'));
  });

  it("Deney Masası ikinci hâli: deneyin sayfasının hemen arkasında kendi sayfası (kendi adı, bilim kaydı, kaç kez); işaretli", () => {
    const masa = masaSayfalari(JSON.stringify({ buz: 2, 'batar-yuzer': 1 }), JSON.stringify({ buz: 1, 'batar-yuzer': 4, miknatis: 2 }));
    const m = sayfalar({ ...girdi([1], bos), masa }).filter((s) => s.tur === 'masa');
    const ids = m.map((s) => s.id);
    expect(ids.indexOf('masa-buz-2')).toBe(ids.indexOf('masa-buz') + 1);
    expect(ids.indexOf('masa-batar-yuzer-2')).toBe(ids.indexOf('masa-batar-yuzer') + 1);
    // ikinci hâli olmayan deneyin hal2 kaydı sayfa açmaz
    expect(ids.some((x) => x.startsWith('masa-miknatis'))).toBe(false);
    const bz2 = m.find((s) => s.id === 'masa-buz-2')!;
    expect(bz2).toMatchObject({ hal: 2, baslik: 'Buz yarışı: tuz ve ılık su', kez: 1, resim: 'bz-cikartma' });
    expect(m.find((s) => s.id === 'masa-buz')!.hal).toBeUndefined();
    for (const s of m.filter((x) => x.hal === 2)) {
      expect(s.bilim.metin.length, s.id).toBeGreaterThan(10);
      expect(existsSync(`assets/deney/ceren/ses/${s.bilim.ses}.mp3`), s.bilim.ses).toBe(true);
    }
    // kimlikler tekil
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('Mucit Panosu: biten her devre bir sayfa; ardından sıradaki tek devre boş; resim ve bilim kaydı devrenin türünden', () => {
    const bos2 = sayfalar({ ...girdi([1], bos), pano: panoSayfaGirdileri(panoKaydiTemiz({ biten: [] })) }).filter((s) => s.tur === 'pano');
    // panoyu hiç oynamamış çocuğa boş pano sayfası yok
    expect(bos2).toEqual([]);
    const biten = [DEVRELER[0].id, DEVRELER[2].id];
    const p = sayfalar({ ...girdi([1], bos), pano: panoSayfaGirdileri(panoKaydiTemiz({ biten, gunler: [] })) }).filter((s) => s.tur === 'pano');
    expect(p.map((s) => s.id)).toEqual([`pano-${DEVRELER[0].id}`, `pano-${DEVRELER[1].id}`, `pano-${DEVRELER[2].id}`]);
    expect(p.map((s) => s.dolu)).toEqual([true, false, true]);
    for (const s of p) {
      expect(['su-carki', 'ampul-yanik'], s.id).toContain(s.resim);
      expect(existsSync(`assets/deney/pano/${s.resim}.webp`), s.resim).toBe(true);
      expect(existsSync(`assets/deney/defter/ses/${s.bilim.ses}.mp3`), s.bilim.ses).toBe(true);
    }
    expect(existsSync('assets/deney/defter/ses/df-c-pano-bos.mp3')).toBe(true);
  });

  it('Köpüren Volkan: her karışım kendi sayfası (genel Volkan sayfasının arkasında); sıradaki ara renk boş; kayıtlar diskte', () => {
    const vr = (renkler: string[], eski: string[] = []) => volkanSayfaGirdileri(volkanKaydiTemiz({ renkler }), eski).map((v) => ({ ...v, boya: BOYA[v.renk] }));
    // hiç karışım yoksa sayfa yok
    expect(sayfalar({ ...girdi([1], bos), volkanRenk: vr(['kirmizi']) }).filter((s) => s.tur === 'volkan-renk')).toEqual([]);
    const l = sayfalar({ ...girdi([1], bos), volkanRenkleri: ['mor'], volkanVar: true, volkanRenk: vr(['turuncu'], ['mor']) });
    const ids = l.map((s) => s.id);
    const v = l.filter((s) => s.tur === 'volkan-renk');
    expect(ids.indexOf(v[0].id)).toBe(ids.indexOf('volkan') + 1);
    expect(v.filter((s) => s.dolu).map((s) => s.id).sort()).toEqual(['volkan-mor', 'volkan-turuncu']);
    expect(v.filter((s) => !s.dolu)).toHaveLength(1);
    for (const s of v) {
      expect(s.resim).toBe('cikartma');
      expect(s.boya, s.id).toMatch(/^#[0-9a-f]{6}$/);
      expect(existsSync(`assets/deney/defter/ses/${s.bilim.ses}.mp3`), s.bilim.ses).toBe(true);
    }
    expect(existsSync('assets/deney/volkan/cikartma-kopuk.webp')).toBe(true);
    expect(existsSync('assets/deney/defter/ses/df-c-volkan-bos.mp3')).toBe(true);
  });

  it('bölüm listesi parkurun bölüm sayısını izler (Çatı Katı 19–24 eklenince kendiliğinden); fon adı bölümün kendi verisinden', () => {
    const l = bolumListesi();
    expect(l.map((b) => b.no)).toEqual(Array.from({ length: TOPLAM_BOLUM }, (_, i) => i + 1));
    expect(bolumFonu(13)).toBe('bahce-fon-13');
    expect(bolumFonu(7)).toBe('mutfak-fon-7');
    for (const b of l) expect(b.ad.length, String(b.no)).toBeGreaterThan(2);
  });

  it("Çatı Katı'nın bilim cümleleri parkurun kendi sözleri ve kayıtları (c-bilim-19…24)", () => {
    for (let no = 19; no <= 24; no++) {
      const b = bilimCumlesi(no);
      expect(b.ses).toBe(`c-bilim-${no}`);
      expect(b.metin.length, String(no)).toBeGreaterThan(10);
      expect(existsSync(`assets/deney/parkur/ses/${b.ses}.mp3`), b.ses).toBe(true);
    }
  });

  it('en iyi yıldız kalır; daha kötü bir koşu sayfayı bozmaz', () => {
    let k = parkurSonucuEkle(bos, { bolum: 3, yildiz: 2, yerlesen: ['k3-yay'], deneme: 0, zil: 'zil' });
    k = parkurSonucuEkle(k, { bolum: 3, yildiz: 1, yerlesen: ['k3-yay', 'k3-pota'], deneme: 4, zil: 'zil' });
    expect(k.parkur[3]).toMatchObject({ yildiz: 2, yerlesen: ['k3-yay'] });
  });

  it('bozuk ya da yabancı kayıt atılır', () => {
    expect(defterCoz('{')).toEqual(bos);
    expect(defterCoz(JSON.stringify({ parkur: { 99999: { yildiz: 3 }, 2: { yildiz: 7, yerlesen: ['a', 1], deneme: -3 } } })).parkur)
      .toEqual({ 2: { bolum: 2, yildiz: 3, yerlesen: ['a'], deneme: 0, zil: false } });
  });

  it('volkan sayfası yalnız volkan oynandıysa', () => {
    expect(sayfalar(girdi([])).some((s) => s.tur === 'volkan')).toBe(false);
    const v = sayfalar({ ...girdi([]), volkanRenkleri: ['mor', 'mor', 'yesil'], volkanVar: true }).at(-1)!;
    expect(v).toMatchObject({ tur: 'volkan', dolu: true, renkler: ['mor', 'yesil'] });
  });

  it("sayfa resimleri ve bilim kayıtları diskte (Mutfak'ın tarif kartı gelene dek yeni parçası)", () => {
    expect(PARKUR_BOLUMLERI.map((b) => b.no)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]);
    for (const { no, yedek } of PARKUR_BOLUMLERI) {
      if (no <= 6) expect(existsSync(`assets/deney/parkur/tarif-${no}.webp`), `tarif-${no}`).toBe(true);
      else expect(yedek, `${no}`).toMatch(no <= 12 ? /^m-/ : /^b-/);
      const ses = bilimCumlesi(no).ses;
      expect(existsSync(ses.startsWith('df-') ? `assets/deney/defter/ses/${ses}.mp3` : `assets/deney/parkur/ses/${ses}.mp3`), ses).toBe(true);
    }
  });
});

describe('Parça Dolabı', () => {
  it('parça bölümü bitince dolaba girer; kayıt yalnız okunur ve bozuksa boş', () => {
    expect(acikParcalar([]).length).toBe(0);
    expect(acikParcalar([1]).map((x) => x.id)).toEqual(['top', 'rampa', 'trambolin', 'huni', 'domino', 'zil']);
    expect(acikParcalar(Array.from({ length: 24 }, (_, i) => i + 1))).toHaveLength(PARCALAR.length);
    expect(PARCALAR).toHaveLength(34);
    expect(bitenBolumler(JSON.stringify({ acik: 3, yildiz: [2, 1, 2, 'x'] }))).toEqual([1, 2]);
    expect(bitenBolumler('bozuk')).toEqual([]);
  });

  it('her parçanın çizimi ve kareleri aynı tuvalde diskte; kimlikler tekil; Mutfak parçaları parkurun çizim adlarıyla', () => {
    expect(new Set(PARCALAR.map((x) => x.id)).size).toBe(PARCALAR.length);
    const mutfak = readFileSync('deney/src/parkur/mutfak.ts', 'utf8');
    const bahce = readFileSync('deney/src/parkur/bahce.ts', 'utf8');
    const cati = readFileSync('deney/src/parkur/cati.ts', 'utf8');
    for (const x of PARCALAR) {
      // Mutfak'ın çizimleri Astra'nın Mutfak paketinde: adı parkurun kullandığı adla aynı olmalı
      if (x.bolum >= 19) { expect(cati, x.cizim).toContain(`'${x.cizim}'`); continue; }
      if (x.bolum >= 13) { expect(bahce, x.cizim).toContain(`'${x.cizim}'`); continue; }
      if (x.bolum >= 7) { expect(mutfak, x.cizim).toContain(`'${x.cizim}'`); continue; }
      expect(existsSync(`assets/deney/parkur/${x.cizim}.webp`), x.cizim).toBe(true);
      for (const k of x.kareler) expect(existsSync(`assets/deney/parkur/${k}.webp`), k).toBe(true);
    }
    expect(raflar().map((r) => r[0].bolum)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 14, 15, 17, 19, 20, 21, 22, 24]);
  });

  it('bölüm yıldızı: bitirdi 1, ilk denemede 2, ikisi birden ya da gizli zil 3', () => {
    expect(bolumYildizi({ ilkDeneme: false, azParca: false, gizliZil: false })).toBe(1);
    expect(bolumYildizi({ ilkDeneme: true, azParca: false, gizliZil: false })).toBe(2);
    expect(bolumYildizi({ ilkDeneme: true, azParca: true, gizliZil: false })).toBe(3);
    expect(bolumYildizi({ ilkDeneme: false, azParca: false, gizliZil: true })).toBe(3);
  });
});

describe('Defter ve dolap sözleri', () => {
  it('her söz ayrı kayıt, kısa, diskte; Ceren df-c, Kino df-k', () => {
    const l = defterSesMetinleri();
    expect(new Set(l.map((s) => s.id)).size).toBe(l.length);
    for (const s of l) {
      expect(s.kim, s.id).toBe(s.id.startsWith('df-k-') ? 'kino' : 'ceren');
      expect(s.metin.split(/\s+/).length, s.id).toBeLessThanOrEqual(8);
      expect(existsSync(`assets/deney/defter/ses/${s.id}.mp3`), s.id).toBe(true);
    }
  });
});
