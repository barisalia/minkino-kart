import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
// @ts-ignore düz mjs
import * as uctu from '../../matematik/yeni/uctu/plan.mjs';
// @ts-ignore düz mjs
import * as duraklar from '../../matematik/yeni/dolmus/duraklar.mjs';
// @ts-ignore düz mjs
import * as hatlar from '../../matematik/yeni/dolmus/hatlar.mjs';
// @ts-ignore düz mjs
import * as siparis from '../../matematik/yeni/asansor/siparis.mjs';
// @ts-ignore düz mjs
import { teslimat, yardim } from '../../matematik/yeni/asansor/katlar.mjs';

// Beyaz kedi Pamuk çıkınca (30 Aralık 2026) kadrolar değişti: her bölüm iki dilde ve iki seviyede çözülebilir kalmalı.
const kok = 'matematik/yeni/';
const oku = (f: string) => fs.readFileSync(kok + f, 'utf8');
const ses = (oyun: string, dil: string, ad: string) => fs.existsSync(`${kok}${oyun}/ses/${dil}/${ad}.mp3`);
const bas = (s: string) => s[0].toUpperCase() + s.slice(1);

type Set = { small: string; guest: string; rest: string[]; target?: string; cap?: number; is?: string; kino?: boolean; guestRides?: boolean };
const kg = uctu.agirlik as Record<string, number>;
const topla = (l: string[]) => l.reduce((n, a) => n + kg[a], 0);
/** Kişileri sol, sağ ya da kaldırım (`bosta`) olarak dağıtır; `olur` diyen dağılımlar döner. */
function dagit(kisiler: string[], bosta: boolean, olur: (sol: string[], sag: string[]) => boolean) {
  const cikan: string[][][] = [];
  const n = bosta ? 3 : 2;
  for (let m = 0; m < n ** kisiler.length; m++) {
    const g: string[][] = [[], [], []];
    kisiler.forEach((k, i) => g[Math.floor(m / n ** i) % n].push(k));
    if (olur(g[0], g[1])) cikan.push(g);
  }
  return cikan;
}
const denge = (s: Set) => dagit(s.rest, true, (sol, sag) => !sag.length && sol.length <= 2 && topla([s.small, ...sol]) === topla([s.guest, ...(s.kino ? ['kino'] : [])]));
const ucus = (s: Set, cap: number) => dagit([...s.rest, s.guest], true, (sol, sag) => !sol.length && sag.length <= cap && uctu.varis(topla(sag) - kg[s.small]) === s.target);
/** Türkçede ve İngilizce büyükte Kino, İngilizce küçükte yalnız `guestRides` olan misafir sağda hazır oturur. */
const beraber = (s: Set, sagda: string[]) => dagit([s.small, ...s.rest], false, (sol, sag) => sol.length <= 3 && sag.length + sagda.length <= 3 && topla(sol) === topla([...sagda, ...sag]));

describe('Uçtu Uçtu', () => {
  const adimlar = (uctu.oyunlar as (Set | Set[])[]).flatMap((b, i) => (Array.isArray(b) ? b : [b]).map(s => ({ no: i + 1, s })));
  it('on iki bölüm', () => expect(uctu.oyunlar).toHaveLength(12));
  it.each(adimlar)('Türkçe $no. bölüm: $s.is $s.small', ({ s }) => {
    const yol = s.is === 'gel' ? denge(s) : s.is === 'uc' ? ucus(s, s.cap!) : beraber(s, ['kino']);
    expect(yol.length).toBeGreaterThan(0);
    expect(new Set([s.small, s.guest, ...s.rest]).size).toBe(s.rest.length + 2);
    if (s.is === 'gel') expect(ses('uctu', 'tr', s.small + 'Cagir' + bas(s.guest))).toBe(true);
  });
  for (const seviye of ['kucuk', 'buyuk']) {
    it.each((uctu.ingilizce[seviye] as Set[]).map((s, i) => ({ i, s })))(`İngilizce ${seviye}, set %#: denge, uçuş, hep beraber`, ({ s }) => {
      const big = seviye === 'buyuk';
      expect(denge(s).length).toBeGreaterThan(0);
      expect(ucus(s, big ? 2 : 1).length).toBeGreaterThan(0);
      expect(beraber(s, big ? ['kino'] : s.guestRides ? [s.guest] : []).length).toBeGreaterThan(0);
      expect(ses('uctu', 'en', s.small + 'Cagir' + bas(s.guest))).toBe(true);
    });
  }
  it('uçma isteğinin kaydı yoksa cümlesi de yoktur; yalnız Mila ile kum havuzu sözsüzdür', () => {
    const kod = oku('uctu/oyun.js');
    const isteyen = [...adimlar.map(a => a.s).filter(s => s.is === 'uc'), ...uctu.ingilizce.kucuk, ...uctu.ingilizce.buyuk] as Set[];
    const sozsuz = new Set<string>();
    for (const s of isteyen) {
      const ad = s.small + bas(s.target!), var_ = new RegExp(`^ ${ad}:\\[`, 'm').test(kod);
      expect(ses('uctu', 'tr', ad) && ses('uctu', 'en', ad), ad).toBe(var_);
      if (!var_) sozsuz.add(ad);
    }
    expect([...sozsuz]).toEqual(['milaKum']);
  });
  it('her oturanın çizimi var', () => {
    const olcu = JSON.parse(oku('uctu/olcu.json'));
    const hepsi = [...adimlar.map(a => a.s), ...uctu.ingilizce.kucuk, ...uctu.ingilizce.buyuk] as Set[];
    for (const s of hepsi) for (const p of ['uc-yukari', 'sol-cosku', 'kum-a', 'kum-b', 'tepe', 'kay-a', 'yuva-gul', 'bulut-a']) expect(olcu[s.small + '-' + p]).toBeDefined();
    for (const ad of Object.keys(olcu)) expect(fs.existsSync(`assets/matematik/uctu/${ad}.webp`), ad).toBe(true);
  });
});

type Yer = Record<string, number>;
/** Oyunun kendi önerisini izler; kaç adımda bittiğini döner. */
function coz(kural: { durum: (y: Yer) => { sonuc: string }; tasi: (y: Yer, a: string, k: number) => Yer; oner: (y: Yer) => { ad: string; k: number } | undefined }, yer: Yer) {
  for (let i = 0; i < 20; i++) {
    if (kural.durum(yer).sonuc === 'tam') return i;
    const h = kural.oner(yer);
    if (!h) throw Error('Öneri yok: ' + JSON.stringify(yer));
    const y = kural.tasi(yer, h.ad, h.k);
    if (y === yer) throw Error('Hamle geçersiz: ' + JSON.stringify([yer, h]));
    yer = y;
  }
  throw Error('Bitmedi');
}

describe('Dolmuş', () => {
  for (const big of [false, true]) {
    const ad = big ? 'büyük' : 'küçük';
    it.each([0, 1, 2])(`Türkçe ${ad}, 1–3. duraklar, tur %i`, tur => {
      const r = duraklar.rota(big, tur) as { ic: string[]; inen: string[]; binen: string[] }[];
      for (const d of r) {
        const kalan = d.ic.filter(a => !d.inen.includes(a));
        // Kimse aynı durakta inip binmez, içeride de iki kez bulunmaz.
        expect(new Set([...d.ic, ...d.binen]).size).toBe(d.ic.length + d.binen.length);
        expect(d.inen.every(a => d.ic.includes(a))).toBe(true);
        if (d !== r[2]) expect(kalan.length + d.binen.length).toBeLessThanOrEqual(4);
      }
      const son = r[2], yer = Object.fromEntries([...son.ic.map(a => [a, 0]), ...son.binen.map(a => [a, 2])]) as Yer;
      expect(Object.keys(yer).length % 2).toBe(0);
      expect(coz(duraklar as never, yer)).toBeGreaterThan(0);
      // "Birlikte gitsin" şartı küçüklerin yönergesinde yok.
      if (!big) expect('lokum' in yer && 'mino' in yer).toBe(false);
    });
    it.each([4, 5, 8])(`Türkçe ${ad}, %i. bölüm: koltuklar`, no => {
      const k = hatlar.koltuk(no, big), yol = hatlar.siraBul(k.dizi, k.uygun) as number[];
      expect(yol.length).toBeGreaterThan(0);
      let a = k.dizi;
      for (let i = 0; i < yol.length; i += 2) a = hatlar.takas(a, yol[i], yol[i + 1]);
      expect(k.uygun(a)).toBe(true);
      const binen = k.bekle ?? [], oturan = k.dizi.filter(Boolean);
      expect(new Set([...oturan, ...binen]).size).toBe(oturan.length + binen.length);
      expect(oturan.length + binen.length).toBe(4);
    });
    it.each([7, 9, 11, 12])(`Türkçe ${ad}, %i. bölüm: iki dolmuş`, no => {
      const h = hatlar.hat(no, big);
      expect(coz(hatlar.kurallar(h), h.ilk)).toBeGreaterThan(0);
    });
    it.each([0, 1, 2])(`İngilizce ${ad}, tur %i: herkes adıyla var, yer yetiyor`, tur => {
      const { turlar, kadro } = duraklar.ingilizce[big ? 'buyuk' : 'kucuk'];
      const liste = kadro[tur] as string[];
      let icerde = 0, kullanilan = 0;
      (turlar[tur] as { in?: number; on?: number; off?: number; keep?: number }[]).forEach((d, i) => {
        if (!i) icerde = kullanilan = d.in ?? 0;
        icerde -= d.off ?? 0;
        expect(icerde).toBeGreaterThanOrEqual(0);
        icerde += d.on ?? 0;
        kullanilan += d.on ?? 0;
        expect(icerde).toBeLessThanOrEqual(8);
        if (d.keep !== undefined) expect(icerde).toBeGreaterThan(d.keep);
        else expect(icerde).toBeGreaterThan(0);
      });
      expect(kullanilan).toBeLessThanOrEqual(liste.length);
      expect(new Set(liste).size).toBe(liste.length);
    });
  }
  it('değişen yönergelerin (22, 24, 26, 28) eski kaydı yok', () => {
    for (const n of [22, 24, 26, 28]) expect(ses('dolmus', 'tr', 'd' + n)).toBe(false);
  });
});

describe('Asansör', () => {
  const kapi = (k: number) => (k - 1) % 4;
  for (const big of [false, true]) for (const tur of [0, 1, 2]) {
    it(`${big ? 'büyük' : 'küçük'}, tur ${tur}: on iki bölüm çözülür`, () => {
      const kat = big ? 10 : 5;
      for (const en of [false, true]) for (let i = 0; i < (en ? 3 : 6); i++) {
        const c = teslimat(big, tur, i, en);
        expect(c.goal).toBeGreaterThanOrEqual(1);
        expect(c.goal).toBeLessThanOrEqual(kat);
        if (c.act < 3) continue;
        let k = c.start;
        for (let n = 0; k !== c.goal && n < 20; n++) k += c.steps[yardim(c, k, kat)];
        expect(k).toBe(c.goal);
      }
      const yedi = siparis.siparis(7, big, tur), hedef = yedi.adres[0];
      const esler = Array.from({ length: kat }, (_, i) => i + 1).filter(k => k !== hedef && kapi(k) === kapi(hedef));
      // Küçükte kapı tektir; büyükte tam bir eşi vardır ve okun ters yönünde kalır.
      expect(esler).toHaveLength(big ? 1 : 0);
      if (big) expect(Math.sign(esler[0] - yedi.start)).toBe(-Math.sign(hedef - yedi.start));
      const sekiz = siparis.siparis(8, big, tur);
      expect(sekiz.adres[0] - sekiz.ilk).toBeGreaterThanOrEqual(1);
      expect(sekiz.adres[0] - sekiz.ilk).toBeLessThanOrEqual(big ? 5 : 3);
      // Paketler sahibinin eşyasıyla gösterilir: aynı işte iki paket aynı eşyayı taşımaz.
      for (const no of [9, 10, 11, 12]) { const k = siparis.siparis(no, big, tur).adres.map(kapi); expect(new Set(k).size, no + '. bölüm').toBe(k.length); }
      for (const no of [10, 12]) { const c = siparis.siparis(no, big, tur); expect(siparis.rota(c, c.start, c.adres).length).toBeGreaterThan(0); }
      const on1 = siparis.siparis(11, big, tur);
      expect(on1.plan.some((_: number, i: number) => siparis.program(on1, i).tam)).toBe(true);
    });
  }
  it('dost ve kapı işareti listeleri eşit', () => {
    const kod = oku('asansor/oyun.js'), say = (ad: string) => kod.match(new RegExp(`const ${ad}=\\[(.*)\\]`))![1].split(',').length;
    expect([say('friends'), say('marks')]).toEqual([4, 4]);
  });
});

describe('Kayıt ve metin', () => {
  it.each(['asansor', 'uctu', 'dolmus'])('%s: ekrandaki cümle kaydın metniyle aynı, Pamuk yok', oyun => {
    const kod = oku(oyun + '/oyun.js'), metin = JSON.parse(oku(oyun + '/ses/metinler.json').replace(/^\uFEFF/, ''));
    let n = 0;
    for (const [, ad, tr, en] of kod.matchAll(/^ (\w+):\['([^']*)','([^']*)'\],?$/gm)) {
      n++;
      expect([metin['tr/' + ad], metin['en/' + ad]], ad).toEqual([tr, en]);
      expect(ses(oyun, 'tr', ad) && ses(oyun, 'en', ad), ad).toBe(true);
    }
    expect(n).toBeGreaterThan(9);
    for (const f of fs.readdirSync(kok + oyun).filter(f => /\.(m?js|css|html)$/.test(f))) {
      expect(oku(oyun + '/' + f).replace(/'!\/assets[^']*'/g, ''), f).not.toMatch(/pamuk/i);
    }
  });
});
