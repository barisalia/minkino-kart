import { describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import * as O from '../../alfabe/src/hece-oyuncak-secim';
import { resimliSozcukler } from '../../alfabe/src/sozcuk-kaynagi';
import { kilitliMi } from '../../src/engine/erisim';

// Hece Evleri "Yutan Evler": saf kurallar (alfabe/src/hece-oyuncak-secim.ts).
const kayit = (id: string) => existsSync('assets/alfabe/ses/' + id + '.mp3');
const cizimVar = (yol: string) => existsSync('assets/' + yol + '.webp');
// sozcuk-kaynagi.ts yalnız kaydın varlığını sorar; Ceren'in ekran kodu testte yüklenmez.
vi.mock('../../alfabe/src/konusma-dersi', () => ({ cerenKaydiVar: (id: string) => existsSync('assets/alfabe/ses/' + id + '.mp3') }));

const hepsi = [...O.BOLUMLER.kolay, ...O.BOLUMLER.zor];
const ucretsiz = O.harfAcikMi(id => kilitliMi(id, { etkin: true, premium: false }), { biten: [], son: 'n' });
const tumu = () => true;
const cikan = (hece: string, yer: O.Yer = 'sokak') => O.neCikar(hece[0], hece[1], yer);
const ozet = (c: O.Cikan) => (c.tur === 'parca' ? c.parca.cizim.split('/').pop() : c.tur === 'nesne' ? c.ad : '-');


describe('harf + ev = ne çıkar', () => {
  it('tasarımdaki tablo', () => {
    const satir = (seviye: O.Seviye, id: O.OyuncakId, harf: string) => O.bolumBul(seviye, id)!.evler.map(v => ozet(O.neCikar(harf, v, id))).join(' ');
    expect(satir('kolay', 'kale', 'k')).toBe('kale-on kedi-on Kiraz');
    expect(satir('kolay', 'kale', 'l')).toBe('Lale kale-arka Limon');
    expect(satir('kolay', 'kedi', 'd')).toBe('Davul deve-on kedi-arka');
    expect(satir('kolay', 'kuzu', 'k')).toBe('kale-on kuzu-on kedi-on');
    expect(satir('kolay', 'kuzu', 'z')).toBe('- kuzu-arka -');
    expect(satir('zor', 'kuzu', 'k')).toBe('kuzu-on - kedi-on');
    expect(satir('zor', 'kuzu', 'z')).toBe('kuzu-arka Zürafa -');
    expect(satir('kolay', 'gemi', 'g')).toBe('- gemi-on Gitar');
    expect(satir('kolay', 'gemi', 'm')).toBe('Masa - gemi-arka');
    expect(satir('kolay', 'deve', 'd')).toBe('Davul deve-on kedi-arka');
    expect(satir('kolay', 'deve', 'v')).toBe('Vazo deve-arka -');
    expect(satir('kolay', 'fare', 'f')).toBe('fare-on Fener -');
    expect(satir('kolay', 'fare', 'r')).toBe('Raket fare-arka Robot');
    expect(satir('zor', 'balina', 'b')).toBe('balina-on - Boya paleti');
    expect(satir('zor', 'balina', 'l')).toBe('Lale balina-orta Lolipop');
    expect(satir('zor', 'balina', 'n')).toBe('balina-arka - Nota');
    expect(ozet(cikan('li'))).toBe('Limon');
  });
  it('nesne kendi hecesiyle başlar', () => {
    for (const [hece, [ad]] of Object.entries(O.NESNELER)) expect(ad.toLocaleLowerCase('tr').startsWith(hece), hece).toBe(true);
  });
});

describe('bölümler', () => {
  it('kolayda 6, zorda 7 bölüm; her parçanın evi sokakta, küpü elde', () => {
    expect(O.BOLUMLER.kolay.map(b => b.id)).toEqual(O.OYUNCAK_SIRASI.slice(0, 6));
    expect(O.BOLUMLER.zor.map(b => b.id)).toEqual(O.OYUNCAK_SIRASI);
    for (const b of hepsi) {
      const p = O.OYUNCAKLAR[b.id].parcalar;
      expect(b.asamalar.flat().sort()).toEqual(p.map(x => x.vagon).sort());
      for (const x of p) {
        expect(b.evler).toContain(x.unlu);
        expect(O.neCikar(x.harf, x.unlu, b.id)).toMatchObject({ tur: 'parca', parca: x });
        const kup = b.kupler.find(k => k.harf === x.harf)!;
        expect(kup.konur).toContain(x.vagon);
        expect(kup.fazla).toBeFalsy();
      }
      expect(b.kupler.filter(k => k.fazla).map(k => k.harf)).toEqual(b.id === 'deve' && b.seviye === 'zor' ? ['k'] : []);
    }
  });
  it('uç yalnız kolay kalede sarkar; her oyuncağın çıkarma işi başka ve yalnız son parçada', () => {
    expect(hepsi.filter(b => b.ucSarkar)).toEqual([O.BOLUMLER.kolay[0]]);
    expect(new Set(O.BOLUMLER.zor.map(b => b.cikarma.is)).size).toBe(7);
    expect([0, 1].map(n => O.isleCikar(O.BOLUMLER.kolay[0], n))).toEqual([false, true]);
    expect([0, 1, 2].map(n => O.isleCikar(O.bolumBul('zor', 'balina')!, n))).toEqual([false, false, true]);
  });
  it('kolay farede evler her parçadan sonra yer değiştirir, öbürlerinde durur', () => {
    const fare = O.bolumBul('kolay', 'fare')!;
    const [a, b] = [O.evDizilisi(fare, 0), O.evDizilisi(fare, 1)];
    expect(a).toEqual(['a', 'e', 'o']);
    expect([...b].sort()).toEqual([...a].sort());
    a.forEach((v, i) => expect(b[i]).not.toBe(v));
    expect(O.evDizilisi(O.BOLUMLER.kolay[0], 1)).toEqual(['a', 'e', 'i']);
  });
});

describe('hoparlör ve yardım', () => {
  it('kolayda aranan hece, zorda önce sözcük sonra heceleri', () => {
    const [kolay, zor] = [O.BOLUMLER.kolay[0], O.BOLUMLER.zor[0]];
    expect(O.hoparlorSesleri(kolay, ['arka'], 1)).toEqual(['ev-l-e']);
    expect(O.hoparlorSesleri(kolay, ['on'], 1)).toEqual(['ev-k-a']);
    expect(O.hoparlorSesleri(O.bolumBul('kolay', 'kuzu')!, ['on', 'arka'], 1, 'z')).toEqual(['ev-z-u']);
    // Yerdeki küplerde: "ge" çıkmış (hangi vagona konduğu önemsiz), aranan "mi".
    expect(O.parcaHecesi(O.arananParca(O.bolumBul('zor', 'gemi')!, ['arka'])!)).toBe('mi');
    // Fazla küp tutulurken de gerçek parça aranır.
    expect(O.parcaHecesi(O.arananParca(O.bolumBul('zor', 'deve')!, ['on', 'arka'], 'k')!)).toBe('de');
    expect(O.hoparlorSesleri(zor, ['on', 'arka'], 1)).toEqual(['cumle-soz-kale']);
    expect(O.hoparlorSesleri(zor, ['on', 'arka'], 2)).toEqual(['ev-k-a', 'ev-l-e']);
  });
  it('yardım basamakları: hece, sallanan ev, görünen uç; üçten sonra artmaz', () => {
    const p = O.OYUNCAKLAR.kedi.parcalar[0];
    expect(O.yardim(0, p)).toEqual({ basamak: 0, sesler: [], evSallanir: false, ucGorunur: false });
    expect(O.yardim(1, p)).toEqual({ basamak: 1, sesler: ['ev-k-e'], evSallanir: false, ucGorunur: false });
    expect(O.yardim(2, p)).toEqual({ basamak: 2, sesler: ['ev-ipucu'], evSallanir: true, ucGorunur: false });
    expect(O.yardim(3, p)).toEqual({ basamak: 3, sesler: ['ev-k-e'], evSallanir: true, ucGorunur: true });
    expect(O.yardim(9, p).basamak).toBe(3);
  });
});

describe('trenin okunuşu', () => {
  it('doğru, ters, melez', () => {
    expect(O.treniOku([cikan('ka'), cikan('le')])).toEqual({ sonuc: 'dogru', oyuncak: 'kale', sesler: ['ev-k-a', 'ev-l-e', 'cumle-soz-kale'], bitisik: true });
    expect(O.treniOku(['ba', 'li', 'na'].map(h => cikan(h, 'balina')))).toMatchObject({ sonuc: 'dogru', oyuncak: 'balina' });
    expect(O.treniOku([cikan('mi'), cikan('ge')])).toMatchObject({ sonuc: 'ters', sesler: ['kopru-ters-mige'] });
    expect(O.treniOku([cikan('re'), cikan('fa')])).toMatchObject({ sonuc: 'ters', sesler: ['kopru-ters-refa'] });
    expect(O.treniOku([cikan('ka'), cikan('li')])).toEqual({ sonuc: 'melez', sesler: ['ev-k-a', 'ev-l-i'], bitisik: true });
    expect(O.treniOku([cikan('ke'), cikan('ve')])).toMatchObject({ sonuc: 'melez', sesler: ['ev-k-e', 'ev-v-e'] });
  });
  it('ayrı okunan çiftlerin hepsinde nesne var ve hecesi yerine adı okunur', () => {
    expect(O.treniOku([cikan('de'), cikan('li')])).toEqual({ sonuc: 'melez', sesler: ['ev-d-e', '15-label'], bitisik: false });
    for (const c of O.AYRI_OKUNAN) {
      const o = O.treniOku([cikan(c.slice(0, 2)), cikan(c.slice(2))]);
      expect(o.bitisik, c).toBe(false);
      expect(o.sesler.some(s => !s.startsWith('ev-')), c).toBe(true);
      expect(O.MELEZ_HECELER).not.toContain(c);
    }
  });
  // Trende yan yana durabilecek bütün diziler. Tek tek okundu; liste değişirse yeniden okunmalı.
  const oturan = (harf: string, evler: readonly string[], yer: O.Yer) => evler.map(v => O.neCikar(harf, v, yer)).filter(c => c.tur !== 'bos').map(c => c.hece);
  const diziler = (b: O.Bolum) => {
    let acik: { yazi: string; harfler: string }[] = [{ yazi: '', harfler: '' }];
    for (const { vagon } of O.OYUNCAKLAR[b.id].parcalar)
      acik = acik.flatMap(d => b.kupler.filter(k => k.konur.includes(vagon) && !d.harfler.includes(k.harf))
        .flatMap(k => oturan(k.harf, b.evler, b.id).map(h => ({ yazi: d.yazi + h, harfler: d.harfler + k.harf }))));
    return acik.map(d => d.yazi).sort().join(' ');
  };
  it('bölümlerde çıkabilecek diziler', () => {
    expect(Object.fromEntries(hepsi.map(b => [b.seviye + ' ' + b.id, diziler(b)]))).toEqual({
      'kolay kale': 'kala kale kali kela kele keli kila kile kili',
      'kolay kedi': 'kada kade kadi keda kede kedi kida kide kidi',
      'kolay kuzu': 'kazu kezu kuzu',
      'kolay gemi': 'gema gemi gima gimi',
      'kolay deve': 'dava dave deva deve diva dive',
      'kolay fare': 'fara fare faro fera fere fero',
      'zor kale': 'kala kale kali kela kele keli kila kile kili',
      'zor kedi': 'kada kade kadi keda kede kedi kida kide kidi',
      'zor kuzu': 'kezu kezü kuzu kuzü',
      'zor gemi': 'gema gemi gima gimi mage magi mige migi',
      'zor deve': 'dava dave deva deve diva dive kava kave keva keve kiva kive',
      'zor fare': 'fara fare faro fera fere fero rafa rafe refa refe rofa rofe',
      'zor balina': 'balana balano balina balino balona balono bolana bolano bolina bolino bolona bolono',
    });
  });
  it('Karışık Sokak’ta nesneli çiftler: harf başına oturan heceler değişmedi', () => {
    const say = (l: readonly string[]) => l.flatMap(h => oturan(h, O.SOKAK_EVLERI, 'sokak')).join(' ');
    expect(say(O.SOKAK_ON)).toBe('ka ke ki ku ge gi fa fe da de di');
    expect(say(O.SOKAK_ARKA)).toBe('la le li ma mi da de di ra re va ve zu');
  });
});

describe('Karışık Sokak', () => {
  it('36 melez hece', () => {
    expect(O.MELEZ_HECELER.join(' ')).toBe('kale kadi kazu kami kave kare kele kedi kezu kemi keve kere kule kudi kuzu kumi kuve kure ' +
      'gele gedi gezu gemi geve gere dele dedi dezu demi deve dere fale fadi fazu fami fave fare');
    expect(new Set(O.MELEZ_HECELER).size).toBe(36);
  });
  it('ücretsizde K ve L küpü; küpe dokununca sıradaki açık harf', () => {
    expect(O.sokakKupleri(ucretsiz)).toEqual({ on: ['k'], arka: ['l'] });
    expect(O.sokakKupleri(tumu)).toEqual({ on: O.SOKAK_ON, arka: O.SOKAK_ARKA });
    expect(O.siradakiHarf(O.SOKAK_ON, 'd')).toBe('k');
    expect(O.siradakiHarf(['k'], 'k')).toBe('k');
  });
  it('Zıpzıp yalnız zorda, üç turda bir ister; bütün oyuncak ve son melez istenmez', () => {
    expect(O.melezIstegi(2, 'kolay', tumu)).toBeUndefined();
    expect([0, 1, 3, 4].map(n => O.melezIstegi(n, 'zor', tumu))).toEqual([undefined, undefined, undefined, undefined]);
    for (let r = 0; r < 1; r += .05) {
      const [on, arka] = O.melezIstegi(2, 'zor', tumu, '', () => r)!;
      expect(on.oyuncak).not.toBe(arka.oyuncak);
      expect(O.melezIstegi(2, 'zor', ucretsiz, 'ke-le', () => r)!.map(O.parcaHecesi)).toEqual(['ku', 'le']);
    }
  });
});

describe('konuk küp', () => {
  it('sıra son konuktan sürer, biten harf atlanır, kapalı harf gelmez', () => {
    expect(O.siradakiKonuk([], tumu)).toBe('n');
    expect(O.siradakiKonuk([], tumu, 'n')).toBe('t');
    expect(O.siradakiKonuk([], tumu, 'b')).toBe('n');
    expect(O.siradakiKonuk(['na', 'ne'], tumu)).toBe('t');
    expect(O.siradakiKonuk(['na'], ucretsiz, 't')).toBe('n');
    expect(O.siradakiKonuk(['na', 'ne', 'ta', 'te'], ucretsiz, 'n')).toBe('t');
    expect(O.siradakiKonuk([], () => false)).toBeUndefined();
  });
  it('resimli sözcüklerden aynı heceyle başlayan çıkar, yoksa yalnız hece', () => {
    for (const yas of ['4', '5+'] as const) {
      const s = resimliSozcukler(yas);
      const cikanlar = Object.fromEntries(O.KONUK_SIRASI.map(h => [h, O.SOKAK_EVLERI.map(v => O.konukCikar(h, v, s).nesne?.ad ?? '-').join(' ')]));
      expect(cikanlar).toEqual({
        n: 'Nane - - -', t: 'Tavuk - - -', s: expect.stringMatching(/^Sa\S+ Sepet Simit Su$/), y: '- - - Yumurta', c: expect.stringMatching(/^- Ce\S+ - -$/),
        'ş': '- Şeker Şişe -', p: expect.stringMatching(/^Pa\S+ - - -$/), h: expect.stringMatching(/^Ha\S+ He\S+ - -$/),
        'ç': expect.stringMatching(/^- - Çi\S+ -$/), j: expect.stringMatching(/^(Jaguar|-) Jeton - -$/), b: expect.stringMatching(/^Bal\S+ - - -$/),
      });
      for (const h of O.KONUK_SIRASI) for (const v of O.SOKAK_EVLERI) for (const ses of O.konukCikar(h, v, s).sesler) expect(kayit(ses), ses).toBe(true);
    }
    expect(O.konukCikar('t', 'e', []).sesler).toEqual(['ev-t-e']);
  });
});

describe('kilit', () => {
  it('ücretsiz: kale, sokakta K ve L, konukta N ve T', () => {
    expect(O.UNSUZLER.filter(ucretsiz)).toEqual(['n', 't', 'l', 'k']);
    expect(hepsi.filter(b => !O.kapaliHarf(b, ucretsiz)).map(b => b.id)).toEqual(['kale', 'kale']);
    expect(O.kapaliHarf(O.bolumBul('kolay', 'kedi')!, ucretsiz)).toBe('d');
    expect(O.kapaliHarf(O.bolumBul('kolay', 'gemi')!, ucretsiz)).toBe('g');
    expect(O.KONUK_SIRASI.filter(ucretsiz)).toEqual(['n', 't']);
    expect(hepsi.every(b => !O.kapaliHarf(b, tumu))).toBe(true);
    expect(O.harfKilidi('ş')).toBe('alfabe/hece-evleri-ss');
  });
  it('M’ye önceden başlamış çocukta M açık kalır', () => {
    const kilitli = () => true;
    expect(O.harfAcikMi(kilitli, { biten: ['m'], son: 'n' })('m')).toBe(true);
    expect(O.harfAcikMi(kilitli, { biten: [], son: 'm' })('m')).toBe(true);
    expect(O.harfAcikMi(kilitli, { biten: ['k'], son: 'n' })('m')).toBe(false);
    expect(O.harfAcikMi(kilitli, { biten: ['g'], son: 'g' })('g')).toBe(false);
  });
  it('tur başı: sıradaki oyuncak, kale bitince sokak, hepsi bitince döner', () => {
    const bos = O.kaydiCoz(null);
    expect(O.turTrenleri('kolay', bos, ucretsiz)).toMatchObject({ bolum: { id: 'kale' }, kapali: undefined, sokak: false });
    expect(O.turTrenleri('kolay', O.bolumBitir(bos, 'kale'), ucretsiz)).toMatchObject({ bolum: { id: 'kedi' }, kapali: 'd', sokak: true });
    const dolu = { ...bos, bolum: [...O.OYUNCAK_SIRASI] };
    expect(O.turTrenleri('kolay', dolu, tumu, 'fare').bolum.id).toBe('kale');
    expect(O.turTrenleri('zor', dolu, tumu, 'fare').bolum.id).toBe('balina');
    expect(O.turTrenleri('zor', dolu, tumu).bolum.id).toBe('kale');
  });
});

describe('kayıt', () => {
  const bos = { bolum: [], heceler: [], sonMelez: '' };
  it('bozuk kayıt baştan başlar, tanınmayan atılır, sıra düzelir', () => {
    for (const k of [null, undefined, '', '{', '3', '[]', '"a"', 'null', '{"bolum":"kale","heceler":3,"sonMelez":[]}']) expect(O.kaydiCoz(k)).toEqual(bos);
    expect(O.kaydiCoz(JSON.stringify({ bolum: ['kedi', 'kale', 'kedi', 'x'], heceler: ['ta', 'na', 'na', 'ka', 'nü'], sonMelez: 'ke-ve', fazla: 1 })))
      .toEqual({ bolum: ['kale', 'kedi'], heceler: ['na', 'ta'], sonMelez: 'ke-ve' });
    const k = O.konukOkundu(O.bolumBitir(O.kaydiCoz(null), 'kale'), 'ne');
    expect(O.kaydiCoz(JSON.stringify(k))).toEqual(k);
  });
  it('son melez: nesneli de olur; boş, yeri yanlış ya da uydurma olmaz', () => {
    expect(O.melezCoz('ki-le')?.map(ozet)).toEqual(['Kiraz', 'kale-arka']);
    for (const m of ['ga-le', 'le-ka', 'ka', 'ka-le-na', 'xx-yy', '-', 'ka-']) expect(O.melezCoz(m), m).toBeUndefined();
  });
  it('eski biten listesine eklenir, hiçbir şey silinmez', () => {
    const k = O.kaydiCoz(null);
    expect(O.bitenHarfler(['j', 'm'], k)).toEqual(['m', 'j']);
    expect(O.bitenHarfler([], O.bolumBitir(k, 'kale'))).toEqual(['l', 'k']);
    expect(O.bitenHarfler([], O.konukOkundu(k, 'na'))).toEqual([]);
    expect(O.bitenHarfler([], O.konukOkundu(O.konukOkundu(k, 'na'), 'na'))).toEqual([]);
    expect(O.bitenHarfler([], O.konukOkundu(O.konukOkundu(k, 'na'), 'nu'))).toEqual(['n']);
  });
  it('altı kolay oyuncak ve konuklar 20 ünsüzün hepsini kapsar', () => {
    let k = O.kaydiCoz(null);
    for (const b of O.BOLUMLER.kolay) k = O.bolumBitir(k, b.id);
    for (const h of O.KONUK_SIRASI) for (const v of ['a', 'e']) k = O.konukOkundu(k, h + v);
    expect(O.bitenHarfler([], k)).toEqual(O.UNSUZLER);
  });
});

describe('dosyalar', () => {
  it('her ses kaydı var', () => {
    const idler = new Set([...Object.values(O.EV_SESI), ...O.OVGULER, O.TANITIM_SESI, 'ev-ipucu', 'hece-kulak-tekrar']);
    for (const o of Object.values(O.OYUNCAKLAR)) { idler.add(o.sozcuk); if (o.ters) idler.add(o.ters); }
    for (const n of Object.values(O.NESNELER)) idler.add(n[2]);
    for (const b of hepsi) for (const k of b.kupler) for (const v of b.evler) O.cikanSesleri(O.neCikar(k.harf, v, b.id)).forEach(s => idler.add(s));
    for (const h of [...O.SOKAK_ON, ...O.SOKAK_ARKA]) for (const v of O.SOKAK_EVLERI) O.cikanSesleri(O.neCikar(h, v, 'sokak')).forEach(s => idler.add(s));
    expect([...idler].filter(id => !kayit(id))).toEqual([]);
    for (const b of hepsi) for (const v of b.evler) expect(O.EV_SESI[v], v).toBeTruthy();
    for (const v of O.SOKAK_EVLERI) expect(O.EV_SESI[v], v).toBeTruthy();
    const efektler = [...Object.values(O.EFEKT), ...Object.values(O.OYUNCAKLAR).map(o => o.ses), ...hepsi.map(b => b.cikarma.ses)].filter(e => e !== 'korna' && e !== 'tokTok');
    expect(efektler.filter(e => !existsSync('assets/' + e + '.mp3'))).toEqual([]);
  });
  it('hazır çizimler var; yeni çizimlerin hepsi var', () => {
    const evler = [1, 2, 3, 4, 5, 6, 7, 8].flatMap(n => ['ev-' + n, 'kapi-' + n, 'kapi-' + n + '-yari', 'kapi-' + n + '-acik']).map(a => 'alfabe/hece-evleri/' + a);
    expect([...O.HAZIR_CIZIMLER, ...evler, ...Object.values(O.NESNELER).map(n => n[1])].filter(y => !cizimVar(y))).toEqual([]);
    expect(O.YENI_CIZIMLER).toHaveLength(19);
    expect(O.YENI_CIZIMLER.filter(y => !cizimVar(y))).toEqual([]);
    for (const b of hepsi) for (const y of O.bolumCizimleri(b)) expect(cizimVar(y), y).toBe(true);
    const yeni = (l: string[]) => l.filter(y => y.includes('hece-oyuncak')).map(y => y.split('/').pop()).sort().join(' ');
    const ortak = 'kup vagon zipzip-biner zipzip-biner-guler';
    expect(yeni(O.bolumCizimleri(O.BOLUMLER.kolay[0]))).toBe('kale-arka kale-on kedi-on ' + ortak);
    expect(O.bolumCizimleri(O.BOLUMLER.kolay[0])).toEqual(expect.arrayContaining(['alfabe/hece-evleri/kapi-4-acik', 'matematik/dolmus/ip', 'meyveler/limon']));
    expect(yeni(O.sokakCizimleri(ucretsiz))).toBe('kale-arka kale-on kedi-on kup kuzu-on vagon zipzip-biner zipzip-biner-guler');
    expect(O.sokakCizimleri(tumu).filter(y => !cizimVar(y))).toEqual([]);
    // Balina yalnız kendi bölümünde: öbür yeni çizimlerin hepsi sokakta çıkabilir.
    expect(O.YENI_CIZIMLER.filter(y => !O.sokakCizimleri(tumu).includes(y)).every(y => y.includes('balina'))).toBe(true);
    expect([O.evNo('a'), O.evNo('i'), O.evNo('ü')]).toEqual([1, 4, 8]);
  });
});
