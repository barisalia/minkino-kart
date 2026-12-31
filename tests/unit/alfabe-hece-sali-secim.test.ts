import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { bozukDizilisler, KOPRU_DISI, tersSesi } from '../../alfabe/src/hece-koprusu-secim';
import { adSesi, heceler as panoHeceleri, panoResmi, parcaSesi } from '../../alfabe/src/pano-sozcukleri';
import { havuzSozcukleri } from '../../alfabe/src/sozcuk-havuzu';
import {
  BOLUMLER, bolumBitti, bolumSeferleri, bolumSonuSesleri, degerlendir, degerlendirUnlu, dizilisler, EN_COK_KASA, gozSayisi, guvenliMi, harfleriBilinir,
  hedefBul, heceSesi, ILK_UYARLAMA, ipucu, kasaOkunusu, kayitNormallestir, KOLAY_CIFTLER, salUydur, seferBasiSesleri, seferKur, seferSonrasi, SES_KLASORU, SESLER, sozcuk,
  SOZCUKLER, sozcukKuruldu, tekrarSesleri, unluIpucu, uyarla, yardim, type Sefer, type Ses, type Seviye,
} from '../../alfabe/src/hece-sali-secim';

// "Dede'nin Karışık Salı"nın kuralları (alfabe/src/hece-sali-secim.ts).
/** Tekrarlanabilir rastgele (mulberry32). */
const tohum = (a: number) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ABC = new Set('abcçdefgğhıijklmnoöprsştuüvyz');
const SEVIYELER: Seviye[] = ['kolay', 'zor'];
const dosya = (s: Ses) => SES_KLASORU[s.yer] + s.ad + '.mp3';
const sesVar = (s: Ses) => expect(existsSync(dosya(s)), dosya(s)).toBe(true);
const no = (f: Sefer, ...h: string[]) => h.map(x => f.kasalar.find(k => k.hece === x)!.no);
const heceleri = (f: Sefer, nolar: readonly (number | null)[]) => nolar.map(n => n === null ? null : f.kasalar[n].hece);
const kur = (sv: Seviye, bolum: number, sira: number, t = 1, ek = 0) => seferKur(sv, BOLUMLER[sv][bolum - 1][sira - 1], ek, tohum(t));
/** Tablonun ve sonraki 12 bölümün, uyarlamanın her basamağıyla kurulan seferleri. */
function* butunSeferler(): Generator<Sefer> {
  for (const sv of SEVIYELER) for (let bolum = 1; bolum <= 18; bolum++) for (let t = 1; t <= 12; t++) {
    const r = tohum(bolum * 100 + t);
    for (const tanim of bolumSeferleri(sv, bolum, { gorulen: {}, bilinen: ABC, rastgele: r })) for (let ek = -2; ek <= 2; ek++) yield seferKur(sv, tanim, ek, r);
  }
}
const SEFERLER = [...butunSeferler()];
/** Çocuğun kurabileceği bütün dolu dizilişler (kasa no). */
const dolular = (f: Sefer) => f.hedefler.flatMap(h => dizilisler(f.kasalar.map(k => String(k.no)), gozSayisi(f, h)).map(d => ({ hedef: h, sal: d.map(Number) })));

describe('sözcükler', () => {
  it('heceler, sözcük kaydı ve hece kaydı Pano ile aynı; hiçbiri köprü yasağında değil', () => {
    for (const x of SOZCUKLER) {
      expect(panoHeceleri[x.id], x.id).toEqual(x.heceler);
      expect(x.adSesi.ad).toBe(adSesi(x.id));
      expect(KOPRU_DISI.has(x.ad), x.ad).toBe(false);
      expect(panoResmi(x.id), x.id).toBeTruthy();
      for (const h of x.heceler) expect(heceSesi(h).ad).toBe(parcaSesi(h));
    }
  });
  it('Kolay sözcüklerinin resmi 2–3 yaşta da görünür', () => {
    const kucuk = new Set(havuzSozcukleri('2-3').map(x => x.id)), hepsi = new Set(havuzSozcukleri('5+').map(x => x.id));
    for (const x of SOZCUKLER.filter(y => y.seviyeler.includes('kolay'))) if (hepsi.has(x.id)) expect(kucuk.has(x.id), x.ad).toBe(true);
  });
  it('sözcük, hece, kendi sesi ve bütün ters dizilişler kayıtlı', () => {
    for (const x of SOZCUKLER) {
      sesVar(x.adSesi);
      if (x.kendiSesi) sesVar(x.kendiSesi);
      [...x.heceler, ...x.yabancilar].forEach(h => sesVar(heceSesi(h)));
      for (const d of bozukDizilisler(x.heceler)) { sesVar({ yer: 'ses', ad: tersSesi(d) }); expect(guvenliMi(d), d.join('')).toBe(true); }
    }
    Object.values(SESLER).forEach(sesVar);
  });
});

describe('bölüm tablosu', () => {
  it('iki seviyede altışar bölüm, üçer sefer; Kolay hep iki heceli', () => {
    for (const sv of SEVIYELER) {
      expect(BOLUMLER[sv]).toHaveLength(6);
      for (const b of BOLUMLER[sv]) {
        expect(b).toHaveLength(3);
        const idler = b.flatMap(t => t.hedefler);
        expect(new Set(idler).size, idler.join()).toBe(idler.length);
        if (sv === 'kolay') for (const id of idler) expect(sozcuk(id).heceler).toHaveLength(2);
      }
    }
    expect(new Set(SEVIYELER.flatMap(sv => BOLUMLER[sv].flat().map(t => t.is))))
      .toEqual(new Set(['topla', 'sec', 'duzelt', 'eksik', 'akinti', 'dinle', 'unlu', 'serbest']));
  });
  it('tasarımdaki kasa ve seçenek sayıları', () => {
    expect(kur('kolay', 1, 1).kasalar).toHaveLength(2);
    expect(kur('kolay', 1, 2).kasalar).toHaveLength(4);
    expect(kur('kolay', 3, 1).su).toHaveLength(2);
    expect(kur('kolay', 4, 2).su).toHaveLength(3);
    expect(kur('kolay', 6, 1).kasalar).toHaveLength(4);
    expect(kur('zor', 2, 3).su).toHaveLength(3);
    expect(kur('zor', 5, 3).kasalar).toHaveLength(5);
    expect(kur('zor', 6, 1).kasalar).toHaveLength(5);
    expect(kur('kolay', 4, 3)).toMatchObject({ is: 'sec', akinti: true });
    expect(kur('zor', 4, 1).sessiz).toBe(true);
  });
  it('6. bölümden sonra işler döner, sözcükler en az görülenlerden, bölümde tekrar yok', () => {
    for (const sv of SEVIYELER) {
      let gorulen: Record<string, number> = {};
      const r = tohum(7);
      for (let bolum = 7; bolum <= 40; bolum++) {
        const b = bolumSeferleri(sv, bolum, { gorulen, bilinen: ABC, rastgele: r });
        const kalip = BOLUMLER[sv][3 + (bolum - 7) % 3];
        expect(b.map(t => [t.is, t.yabanci, t.hedefler.length])).toEqual(kalip.map(t => [t.is, t.yabanci, t.hedefler.length]));
        const idler = b.flatMap(t => t.hedefler);
        expect(new Set(idler).size).toBe(idler.length);
        for (const id of idler) gorulen = { ...gorulen, [id]: (gorulen[id] ?? 0) + 1 };
      }
      for (const x of SOZCUKLER.filter(y => y.seviyeler.includes(sv))) expect(gorulen[x.id], sv + ' ' + x.ad).toBeGreaterThan(0);
    }
  });
  it("Zor'da harfleri bilinen sözcük öne gelir", () => {
    const bilinen = new Set('zürafa');
    expect(harfleriBilinir('29', bilinen)).toBe(true);
    for (let t = 1; t < 10; t++) expect(bolumSeferleri('zor', 7, { gorulen: { 29: 50 }, bilinen, rastgele: tohum(t) })[0].hedefler).toEqual(['29']);
  });
});

describe('kasaların üretimi', () => {
  it('aynı rastgele aynı seferi, başka rastgele başka seferi verir', () => {
    expect(kur('kolay', 6, 1, 5)).toEqual(kur('kolay', 6, 1, 5));
    expect(new Set(Array.from({ length: 30 }, (_, t) => heceleri(kur('kolay', 1, 2, t), kur('kolay', 1, 2, t).su).join())).size).toBeGreaterThan(5);
  });
  it('başlangıçta ne suda ne salda hazır sözcük vardır; şans hep aynı gelse de', () => {
    const sabit = [0, .5, .999].flatMap(v => SEVIYELER.flatMap(sv => BOLUMLER[sv].flat().map(t => seferKur(sv, t, 0, () => v))));
    for (const f of [...SEFERLER, ...sabit]) for (const id of f.hedefler) {
      const ad = sozcuk(id).heceler.join('-');
      expect(('-' + heceleri(f, f.su).join('-') + '-').includes('-' + ad + '-'), f.is + ' ' + ad).toBe(false);
      if (f.unlu) { if (f.unlu.bosluklar.length > 1) expect(f.unlu.harfler.join('')).not.toContain(f.unlu.bosluklar.map(b => b.dogru).join('')); }
      else expect(heceleri(f, f.sal).join('-')).not.toBe(ad);
    }
  });
  it('her kasa ya suda ya salda; en çok 5 kasa; aynı hece iki kez yok; yabancı kasa hedefin hecesi değil', () => {
    for (const f of SEFERLER) {
      expect([...f.su, ...f.sal.filter(n => n !== null)].sort()).toEqual(f.kasalar.map(k => k.no));
      expect(f.kasalar.length).toBeLessThanOrEqual(EN_COK_KASA);
      expect(new Set(f.kasalar.map(k => k.hece)).size).toBe(f.kasalar.length);
      for (const k of f.kasalar) {
        expect(sozcuk(k.id).heceler[k.dilim]).toBe(k.hece);
        expect(sozcuk(k.id).heceler).toHaveLength(k.parca);
        expect(k.yabanci).toBe(!f.hedefler.includes(k.id));
      }
      if (f.is === 'eksik') { expect(f.sal.filter(n => n === null)).toHaveLength(1); expect(f.su.length).toBeGreaterThanOrEqual(2); }
      if (f.is === 'duzelt') expect(f.sal).not.toContain(null);
    }
  });
  it('istenen sayıda yabancı kasa her zaman bulunur', () => {
    for (const x of SOZCUKLER.filter(y => y.seviyeler.length)) for (let t = 0; t < 20; t++) for (const yabanci of [1, 2, 3]) {
      const f = seferKur(x.seviyeler[0], { is: 'topla', hedefler: [x.id], yabanci }, 0, tohum(t));
      expect(f.kasalar, x.ad).toHaveLength(Math.min(EN_COK_KASA, x.heceler.length + yabanci));
    }
  });
  it('her sefer bitirilebilir: yardım elini izleyen çocuk bütün sözcükleri kurar', () => {
    for (const bas of SEFERLER) {
      let f: Sefer | undefined = bas, kurulan = 0;
      if (bas.unlu) {
        const levhalar: (string | null)[] = bas.unlu.bosluklar.map(() => null);
        for (let i = unluIpucu(bas, levhalar); i; i = unluIpucu(bas, levhalar)) { expect(bas.unlu.harfler).toContain(i.harf); levhalar[bas.unlu.bosluklar.findIndex(b => b.goz === i!.goz)] = i.harf; }
        const s = degerlendirUnlu(bas, levhalar);
        expect(s.tur).toBe('dogru');
        expect(seferSonrasi(bas, s, bas.sal)).toBeUndefined();
        continue;
      }
      while (f) {
        const hedef = hedefBul(f, f.su.at(-1)), sal: (number | null)[] = salUydur(f, f.sal, hedef);
        for (let k = 0; k < 4; k++) {
          const i = ipucu(f, sal, hedef);
          if (!i) break;
          const eski = sal.indexOf(i.kasa);
          if (eski >= 0) sal[eski] = sal[i.goz];
          sal[i.goz] = i.kasa;
        }
        const s = degerlendir(f, sal, hedef);
        expect(s).toMatchObject({ tur: 'dogru', id: hedef });
        kurulan++;
        f = seferSonrasi(f, s, sal);
      }
      expect(kurulan).toBe(bas.hedefler.length);
    }
  });
  it('uyarlama kasa ekler ve çıkarır; Serbest değişmez, Ünlü en az bir çeldirici levha tutar', () => {
    expect([-2, -1, 0, 1, 2].map(ek => kur('kolay', 6, 1, 3, ek).kasalar.length)).toEqual([2, 3, 4, 5, 5]);
    expect(kur('kolay', 1, 3, 3, 2).kasalar).toHaveLength(4);
    expect([-2, -1, 0, 2].map(ek => kur('zor', 3, 1, 3, ek).unlu!.harfler.length)).toEqual([2, 2, 3, 3]);
  });
});

describe('çocuğun kurabileceği sözler', () => {
  it('hiçbiri kaba, ayıp ya da yanlış sayılan gerçek bir sözcük değil', () => {
    const gercek = new Set(havuzSozcukleri('5+').map(x => x.ad.toLocaleLowerCase('tr')).concat(SOZCUKLER.map(x => x.ad)));
    for (const f of SEFERLER.filter(x => !x.unlu)) for (const { hedef, sal } of dolular(f)) {
      const s = degerlendir(f, sal, hedef);
      if (s.tur === 'dogru') continue;
      expect(guvenliMi([s.dizi]), s.dizi).toBe(true);
      expect(gercek.has(s.dizi), s.dizi).toBe(false);
    }
  });
  it('Ünlü seferlerinin bütün sözleri tek tek okundu', () => {
    const sozler = new Set(SEFERLER.filter(f => f.unlu).flatMap(f => dizilisler(f.unlu!.harfler, f.unlu!.bosluklar.length).map(l => degerlendirUnlu(f, l).dizi)));
    expect([...sozler].sort()).toEqual(['fare', 'fere', 'fure', 'kalebek', 'kelebek', 'kulebek', 'lale', 'lalu', 'lela', 'lelu', 'lula', 'lule']);
  });
  it('şüpheli bulunanlar süzgeçte kalır', () => {
    for (const d of [['ho', 'dük'], ['ho', 'dek'], ['a', 'mi'], ['do', 'ma', 'liz'], ['pop', 'ö'], ['ör', 'dü'], ['ör', 'mek'], ['ro', 'bot'], ['zeb', 'u'], ['ör', 'ge']]) expect(guvenliMi(d), d.join('')).toBe(false);
    const ciftler = KOLAY_CIFTLER.map(c => c.join());
    for (const c of ['19,duduk', '19,horoz', '19,ekmek', 'horoz,duduk', 'ari,08']) expect(ciftler).not.toContain(c);
    expect(ciftler.length).toBeGreaterThan(15);
  });
  it('her sonucun her sesi kayıtlı', () => {
    const sesler = new Map<string, Ses>();
    const ekle = (l: readonly Ses[]) => l.forEach(x => sesler.set(dosya(x), x));
    for (const f of SEFERLER) {
      ekle([...seferBasiSesleri(f), ...tekrarSesleri(f), ...f.kasalar.map(k => k.ses)]);
      if (f.unlu) for (const l of dizilisler(f.unlu.harfler, f.unlu.bosluklar.length)) { const s = degerlendirUnlu(f, l); ekle([...s.soz, ...s.efekt]); }
      else for (const { hedef, sal } of dolular(f)) { const s = degerlendir(f, sal, hedef); ekle([...s.soz, ...s.efekt]); }
    }
    [0, 3].forEach(n => ekle(bolumSonuSesleri(n)));
    expect(sesler.size).toBeGreaterThan(80);
    sesler.forEach(sesVar);
  });
});

describe('değerlendirme', () => {
  it('doğru: sözcük okunur, şey kendi sesini çıkarır', () => {
    const f = kur('kolay', 1, 1);
    expect(degerlendir(f, no(f, 'ör', 'dek'))).toMatchObject({ tur: 'dogru', kabul: true, id: '19', soz: [{ ad: 'pano-ad-19' }], efekt: [{ yer: 'ingilizce', ad: 'duck' }] });
  });
  it('ters: Ceren ters sözü söyler, ses tersten çalar, Dede güler; kendi sesi olmayan hoplar', () => {
    const f = kur('kolay', 1, 1);
    expect(degerlendir(f, no(f, 'dek', 'ör'))).toMatchObject({ tur: 'ters', kabul: false, dizi: 'dekör', soz: [{ ad: 'kopru-ters-dekör' }], efekt: [{ ad: 'duck', ters: true }, { ad: 'gul1' }] });
    const e = kur('kolay', 5, 1);
    expect(degerlendir(e, no(e, 'mek', 'ek')).efekt).toEqual([SESLER.hop, SESLER.kahkaha]);
  });
  it('karışık: üç hecenin beş yanlış dizilişi', () => {
    const f = kur('zor', 4, 2);
    for (const d of bozukDizilisler(['do', 'ma', 'tes'])) expect(degerlendir(f, no(f, ...d))).toMatchObject({ tur: 'karisik', soz: [{ ad: tersSesi(d) }], efekt: [{ ad: 'boing' }] });
  });
  it('yabancı: yalnız o kasa suya kayar, öbürü salda kalır', () => {
    const f = kur('kolay', 5, 1), y = f.kasalar.find(k => k.yabanci)!, [ek] = no(f, 'ek');
    const s = degerlendir(f, [y.no, ek]);
    expect(s).toMatchObject({ tur: 'yabanci', kabul: false, gozler: [0], efekt: [{ ad: 'pof' }] });
    expect(s.soz).toEqual([heceSesi(y.hece), heceSesi('ek')]);
    const sonra = seferSonrasi(f, s, [y.no, ek])!;
    expect(sonra.sal).toEqual([null, ek]);
    expect([...sonra.su].sort()).toEqual([no(f, 'mek')[0], y.no].sort());
  });
  it('eksik gözle sal ilerlemez', () => {
    const f = kur('kolay', 1, 1);
    expect(degerlendir(f, [null, ...no(f, 'ör')])).toMatchObject({ tur: 'eksik', kabul: false, gozler: [0], efekt: [{ ad: 'su' }] });
  });
  it('Seç: ilk konan kasa hedefi ve göz sayısını belirler, iki sözcük de kurtulunca biter', () => {
    const f = kur('zor', 3, 2);
    expect(gozSayisi(f, hedefBul(f, no(f, 'va')[0]))).toBe(2);
    expect(hedefBul(f, no(f, 'rüm')[0])).toBe('orumcek');
    const sal = no(f, 'ö', 'rüm', 'cek'), kalan = seferSonrasi(f, degerlendir(f, sal), sal)!;
    expect(kalan).toMatchObject({ hedefler: ['valiz'], sal: [null, null] });
    expect(kalan.kasalar.map(k => k.hece)).toEqual(['va', 'liz']);
    const son = no(kalan, 'va', 'liz');
    expect(seferSonrasi(kalan, degerlendir(kalan, son), son)).toBeUndefined();
  });
  it('Seç: hedef değişince göz sayısı uyar, kasa kaybolmaz', () => {
    const f = kur('zor', 3, 2), [va, liz, o] = no(f, 'va', 'liz', 'ö');
    expect(salUydur(f, [null, va, liz], 'valiz')).toEqual([liz, va]);
    expect(salUydur(f, [va, liz, o], 'valiz')).toEqual([va, liz]);
    expect(salUydur(f, [o, null], 'orumcek')).toEqual([o, null, null]);
    const sal = [va, liz, o], kalan = seferSonrasi(f, degerlendir(f, sal, 'valiz'), sal)!;
    expect(kalan.kasalar.map(k => k.hece)).toEqual(['ö', 'rüm', 'cek']);
    expect(kalan.su).toHaveLength(3);
  });
  it('Seç: ilk konan yabancıysa yanındaki arkadaşın kasası salda kalır', () => {
    const f = kur('kolay', 1, 2, 1, 1), y = f.kasalar.find(k => k.yabanci)!.no, [ho, roz] = no(f, 'ho', 'roz');
    expect(degerlendir(f, [y, roz], hedefBul(f, y))).toMatchObject({ tur: 'yabanci', id: 'horoz', gozler: [0] });
    expect(degerlendir(f, [roz, ho], 'fare')).toMatchObject({ tur: 'ters', id: 'horoz' });
  });
  it('yanlışta sal aynı diziyle döner; Düzelt’te sudaki kasa kaybolmaz', () => {
    const f = kur('kolay', 2, 1);
    expect(seferSonrasi(f, degerlendir(f, f.sal), f.sal)).toEqual(f);
    const [zeb, ra] = no(f, 'zeb', 'ra');
    expect(seferSonrasi(f, degerlendir(f, [zeb, null]), [zeb, null])).toMatchObject({ sal: [zeb, null], su: [ra] });
  });
  it('ters ve karışık dizide kasaların hepsi suya kayar, hiçbiri doğru sırada beklemez', () => {
    for (const [sv, b, x, h] of [['kolay', 1, 1, ['dek', 'ör']], ['zor', 2, 2, ['yan', 'sal', 'goz']]] as [Seviye, number, number, string[]][]) for (let tn = 0; tn < 20; tn++) {
      const f = kur(sv, b, x, tn), dizi = no(f, ...h), sonra = seferSonrasi(f, degerlendir(f, dizi), dizi)!;
      expect(sonra.sal.every(n => n === null)).toBe(true);
      expect(sonra.su).toHaveLength(f.kasalar.length);
      expect(heceleri(sonra, sonra.su)).not.toEqual(sozcuk(f.hedefler[0]).heceler);
    }
    for (let tn = 0; tn < 40; tn++) {
      const f = kur('kolay', 1, 2, tn), sal = no(f, 'fa', 're'), k = seferSonrasi(f, degerlendir(f, sal), sal)!;
      expect(k.su.map(n => k.kasalar.find(x => x.no === n)!.hece)).toEqual(['roz', 'ho']);
    }
  });
  it('Serbest: her dolu dizi kabul, iki geçiş; gerçek sözcük kasalarını götürür, komik dizi geri bırakır', () => {
    const f = kur('kolay', 1, 3);
    for (const { hedef, sal } of dolular(f)) expect(degerlendir(f, sal, hedef).kabul).toBe(true);
    const komik = no(f, 'a', 'çak'), s = degerlendir(f, komik);
    expect(s).toMatchObject({ tur: 'yabanci', efekt: [{ ad: 'gul1' }] });
    const iki = seferSonrasi(f, s, komik)!;
    expect(iki).toMatchObject({ gecis: 1, sal: [null, null] });
    expect(iki.su).toHaveLength(4);
    expect(seferSonrasi(iki, degerlendir(iki, komik), komik)).toBeUndefined();
    const ari = no(f, 'a', 'rı');
    expect(seferSonrasi(f, degerlendir(f, ari), ari)!.kasalar.map(k => k.hece)).toEqual(['u', 'çak']);
  });
  it('Ünlü: yanlış levhanın gözü geri zıplar, yanlış hece okunur', () => {
    const f = kur('zor', 3, 1);
    expect(degerlendirUnlu(f, ['u'])).toMatchObject({ tur: 'yanlis-unlu', dizi: 'fure', gozler: [0], soz: [{ ad: 'ev-f-u' }, { ad: 'ev-r-e' }], efekt: [{ ad: 'pof' }] });
    expect(degerlendirUnlu(f, [null]).tur).toBe('eksik');
    expect(degerlendirUnlu(f, ['a'])).toMatchObject({ tur: 'dogru', id: 'fare' });
    const l = kur('zor', 6, 2);
    expect(degerlendirUnlu(l, ['a', 'e'])).toMatchObject({ tur: 'dogru', soz: [{ ad: 'obur-kart-lale' }] });
    expect(degerlendirUnlu(l, ['e', 'a']).gozler).toEqual([0, 1]);
    expect(unluIpucu(l, ['a', 'u'])).toEqual({ harf: 'e', goz: 1 });
  });
});

describe('yardım, uyarlama, bölüm sonu', () => {
  it('yardım basamakları ve ipucu ilk yanlış gözü gösterir', () => {
    expect([1, 2, 3, 4].map(yardim)).toEqual(['yok', 'hopla', 'el', 'el']);
    const f = kur('zor', 4, 2), [d, m, t] = no(f, 'do', 'ma', 'tes');
    expect(ipucu(f, [d, t, m])).toEqual({ kasa: m, goz: 1 });
    expect(ipucu(f, [d, m, t])).toBeUndefined();
  });
  it('üst üste üç doğru +1, iki yanlış −1; Serbest ve eksik sayılmaz', () => {
    const f = kur('kolay', 1, 1), dogru = degerlendir(f, no(f, 'ör', 'dek')), ters = degerlendir(f, no(f, 'dek', 'ör')), eksik = degerlendir(f, [null, null]);
    const yuru = (l: typeof dogru[]) => l.reduce((u, s) => uyarla(u, f, s), ILK_UYARLAMA);
    expect(yuru([dogru, dogru, dogru]).ek).toBe(1);
    expect(yuru([dogru, dogru, ters, dogru]).ek).toBe(0);
    expect(yuru([ters, eksik, ters]).ek).toBe(-1);
    expect(yuru(Array(30).fill(dogru)).ek).toBe(2);
    expect(yuru(Array(30).fill(ters)).ek).toBe(-2);
    expect(uyarla(ILK_UYARLAMA, kur('kolay', 1, 3), dogru)).toBe(ILK_UYARLAMA);
  });
  it('sessiz kasa yalnız en az üç sözcüğün harfleri bilinince', () => {
    const f = kur('zor', 4, 1);
    expect(kasaOkunusu(f, new Set('zürafa'))).toBe('dokununca');
    expect(kasaOkunusu(f, ABC)).toBe('oturunca');
    expect(kasaOkunusu(kur('zor', 1, 1), ABC)).toBe('dokununca');
  });
  it('sesler: ilk açılış, Dinle tekrarı, bölüm sonu', () => {
    expect(seferBasiSesleri(kur('kolay', 1, 1), true)).toEqual([SESLER.ilkAcilis]);
    expect(seferBasiSesleri(kur('kolay', 1, 3))).toEqual([]);
    expect(tekrarSesleri(kur('kolay', 6, 1)).map(x => x.ad)).toEqual(['hece-kulak-tekrar', 'pano-ad-zebra']);
    expect(bolumSonuSesleri(3)[0]).toBe(SESLER.ucSozcuk);
    expect(bolumSonuSesleri(4)[0]).toBe(SESLER.bolumSonu);
  });
});

describe('kayıt', () => {
  it('bozuk kayıt baştan başlar, sağlam parça korunur', () => {
    for (const ham of [null, '', '{', '[]', '7', 'x'.repeat(5000)]) expect(kayitNormallestir(ham)).toEqual({ bolum: 1, gorulen: {} });
    expect(kayitNormallestir('{"bolum":-3,"gorulen":{"19":2,"fare":-1,"kedi":4,"ari":"3","horoz":1.5}}')).toEqual({ bolum: 1, gorulen: { 19: 2 } });
    expect(kayitNormallestir('{"bolum":9,"gorulen":null}')).toEqual({ bolum: 9, gorulen: {} });
  });
  it('sözcük ve bölüm yazılıp geri okunur', () => {
    const k = bolumBitti(sozcukKuruldu(sozcukKuruldu({ bolum: 1, gorulen: {} }, '19'), '19'));
    expect(kayitNormallestir(JSON.stringify(k))).toEqual({ bolum: 2, gorulen: { 19: 2 } });
  });
});

describe('çizimler', () => {
  const HAZIR = [
    ...Array.from({ length: 10 }, (_, i) => 'etkinlik/cam/dede-kahkaha-' + (i + 1)), 'etkinlik/cam/dede-bakar', 'etkinlik/cam/dede-sasar',
    'matematik/dolmus/mila-dur', ...[0, 1, 2, 3, 4, 5].map(i => 'matematik/dolmus/mila-alkis-' + i), 'etkinlik/once/mila-sasar',
    ...[0, 1, 2].map(i => 'alfabe/hece-koprusu/halka-' + i), 'alfabe/resimde-bul-3/01/sicrama',
    ...['irmak', 'sal', 'yelken', 'kasa-genis', 'kasa-dar', 'kapak-genis', 'kapak-dar', 'tutamak', 'levha'].map(a => 'alfabe/hece-sali/' + a),
  ];
  it('çizimlerin hepsi yerinde', () => {
    for (const a of HAZIR) expect(existsSync('assets/' + a + '.webp'), a).toBe(true);
  });
});
