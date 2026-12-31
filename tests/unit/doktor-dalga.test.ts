// Minik Doktor · ikinci dalga ve ikinci levha (doktor/src/klinik/veri.ts): ilk pano dolmadan yeni dertler sıraya girmez,
// çıkartmaları ikinci levhada, isteğe bağlı çizimleri ilk 172'ye karışmaz.
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tedaviHazir } from '../../doktor/src/klinik/tedavi';
import {
  IKINCI_DALGA, IKINCI_DALGA_DOSYALAR, IKINCI_DALGA_TUVAL, KLINIK, KLINIK_DOSYALAR, PANO, PANO_YUVALARI, TUM_VAKALAR, VAKALAR, VAKA_HASTASI, VAKASI,
  GORUNEN_TUM_VAKALAR, GORUNEN_VAKALAR, acikVakalar, ardaGeldi, ardaOne, hastaninVakasi, ikinciDalgaDosyalari, kalkisKaresi, kayitOku, levha2Dolu, levhasi, panoDolu, pollySesOne, pollySuz, sira, vakaKareleri, type VakaAdi,
} from '../../doktor/src/klinik/veri';

const ilk = [...VAKALAR] as VakaAdi[];
const hepsi = [...TUM_VAKALAR] as VakaAdi[];

describe('ikinci dalga', () => {
  it.each([
    ['lokum-usume', 71, 19], ['pamuk-kontrol', 65, 11],
    ['bulut-bal', 72 + 2 * 9, 11], ['mila-polen', 78, 11],
  ] as const)('%s için odanın tamamlanması tek başına yetmez', (v, adet, ortak) => {
    const yollar: string[] = [];
    expect(tedaviHazir(v, (klasor, ad) => { yollar.push(klasor + '/' + ad); return true; })).toBe(true);
    expect(yollar.filter(y => y.startsWith(VAKASI[v] + '/'))).toHaveLength(adet);
    expect(yollar.filter(y => y.startsWith('vaka/'))).toHaveLength(ortak);
    if (v === 'bulut-bal') {
      const pozlar = [
        'bl-masa-sevinc-0', 'bl-masa-sevinc-1', 'bl-masa-son-0', 'bl-masa-son-1', 'bl-masa-son-2',
        'polaroid-mavi', 'polaroid-pembe', 'polaroid-sari', 'cikartma-bal',
      ];
      // Pembe bere temel çizimde. Sarı ve nane için her pozun ayrı dosyası var.
      for (const poz of pozlar) {
        for (const ek of ['', '-sari', '-nane']) expect(yollar).toContain(`bal/${poz}${ek}`);
      }
    }
    expect(tedaviHazir(v, klasor => klasor === 'vaka')).toBe(false);
    for (const eksik of yollar) {
      expect(tedaviHazir(v, (klasor, ad) => klasor + '/' + ad !== eksik), eksik).toBe(false);
    }
    const c = vakaKareleri(v);
    const adlar = ikinciDalgaDosyalari(v);
    expect(new Set(adlar).size).toBe(v === 'mila-polen' ? 23 : 15);
    expect(c.kalk).toEqual([v + '-sec', v + '-yuru-0']);
    expect(kalkisKaresi(c.sec, true)).toEqual({ ad: c.sec, ayna: false });
    expect(kalkisKaresi(c.kalk[1], false)).toEqual({ ad: c.yuru[0], ayna: false });
    expect(kalkisKaresi(c.kalk[1], true)).toEqual(v === 'mila-polen'
      ? { ad: 'mila-polen-yuru-sol-0', ayna: false } : { ad: c.yuru[0], ayna: true });
    for (const ad of c.kalk) expect(adlar).toContain(ad);
    if (v === 'mila-polen') expect(adlar.filter(ad => ad.startsWith('mila-polen-yuru-sol-'))).toHaveLength(8);
    expect(c.cik).toEqual(KLINIK.hasta[VAKA_HASTASI[v]].cik);
  });
  it('Zıpzıp hıçkırıkla döner; oyunu hickirik; ilk on vaka değişmedi', () => {
    expect(VAKALAR).toHaveLength(10);
    expect(IKINCI_DALGA).toEqual(['zipzip-hickirik', 'lokum-usume', 'polly-sakiz', 'pamuk-kontrol', 'bulut-bal', 'mila-polen', 'arda', 'polly-ses']);
    expect(VAKA_HASTASI['zipzip-hickirik']).toBe('zipzip');
    expect(VAKASI['zipzip-hickirik']).toBe('hickirik');
    expect(KLINIK_DOSYALAR).toHaveLength(172);
    for (const ad of IKINCI_DALGA_DOSYALAR) expect(KLINIK_DOSYALAR).not.toContain(ad);
  });
  it('odadaki çizimleri: on kare ve çıkartma; kalkış ve mutlu dönüş Zıpzıp\'ınkiler', () => {
    expect(ikinciDalgaDosyalari('zipzip-hickirik')).toHaveLength(11);
    expect(IKINCI_DALGA_DOSYALAR).toContain(KLINIK.pano2);
    for (const ad of IKINCI_DALGA_DOSYALAR) expect(IKINCI_DALGA_TUVAL[ad], ad).toBeDefined();
    expect(IKINCI_DALGA_TUVAL[KLINIK.pano2]).toEqual([PANO.g, PANO.y]);
    const c = vakaKareleri('zipzip-hickirik'), z = vakaKareleri('zipzip');
    expect(c.bekle).not.toEqual(z.bekle); expect(c.kalk).toEqual(z.kalk); expect(c.mutlu).toEqual(z.mutlu); expect(c.cik).toEqual(z.cik);
  });
  it('ilk pano dolmadan açılmaz; dolunca ve ikinci levha çizildiyse açılır', () => {
    // gizli hasta (Pamuk) açık vakalarda hiç yok; ikinci dalga onsuz açılır
    const gorunen = [...GORUNEN_VAKALAR];
    // Arda Öğretmen levhayı beklemez: iki arkadaş iyileşince gelir
    expect(acikVakalar(hepsi, ilk.slice(0, 1), true)).toEqual(gorunen);
    expect(acikVakalar(hepsi, ilk.slice(0, 9), true)).toEqual([...gorunen, 'arda']);
    expect(acikVakalar(hepsi, ilk, false)).toEqual([...gorunen, 'arda']);
    expect(acikVakalar(hepsi, ilk, true)).toEqual([...GORUNEN_TUM_VAKALAR]);
    expect(acikVakalar(hepsi, gorunen, true)).toEqual([...GORUNEN_TUM_VAKALAR]);
    expect(acikVakalar(ilk, ilk, true)).toEqual(gorunen);
  });
  it('açılınca Zıpzıp\'ın şimdiki vakası hıçkırık ve sıraya girer; iyileşince yeniden oynanır', () => {
    expect(hastaninVakasi('zipzip', hepsi, ilk)).toBe('zipzip-hickirik');
    expect(sira(hepsi, ilk)).toEqual(['zipzip-hickirik', 'lokum-usume']);
    expect(hastaninVakasi('zipzip', hepsi, [...ilk, 'zipzip-hickirik'])).toBe('zipzip-hickirik');
    expect(sira(hepsi, [...ilk, 'zipzip-hickirik'])).toEqual(['lokum-usume', 'pamuk-kontrol']);
    expect(sira(hepsi, [...ilk, 'zipzip-hickirik', 'lokum-usume', 'polly-sakiz'])).toEqual(['pamuk-kontrol', 'bulut-bal']);
    expect(sira(hepsi, [...ilk, 'zipzip-hickirik', 'lokum-usume', 'polly-sakiz', 'pamuk-kontrol'])).toEqual(['bulut-bal', 'mila-polen']);
    expect(sira(hepsi, [...ilk, 'zipzip-hickirik', 'lokum-usume', 'polly-sakiz', 'pamuk-kontrol', 'bulut-bal', 'mila-polen'])).toEqual(['arda', 'polly-ses']);
    expect(sira(hepsi, hepsi)).toEqual([]);
  });
  it('pano doluluğu ilk ona bakar; ikinci levha kendi vakalarına', () => {
    expect(panoDolu(hepsi, ilk)).toBe(true);
    expect(levha2Dolu(hepsi, ilk)).toBe(false);
    expect(levha2Dolu(hepsi, [...ilk, 'zipzip-hickirik'])).toBe(false);
    expect(levha2Dolu(hepsi, [...ilk, 'zipzip-hickirik', 'lokum-usume', 'polly-sakiz'])).toBe(false);
    expect(levha2Dolu(hepsi, [...ilk, 'zipzip-hickirik', 'lokum-usume', 'polly-sakiz', 'pamuk-kontrol'])).toBe(false);
    expect(levha2Dolu(hepsi, [...ilk, 'zipzip-hickirik', 'lokum-usume', 'polly-sakiz', 'pamuk-kontrol', 'bulut-bal', 'mila-polen', 'arda', 'polly-ses'])).toBe(true);
    expect(VAKA_HASTASI['bulut-bal']).toBe('bulut'); expect(VAKASI['mila-polen']).toBe('polen'); expect(PANO_YUVALARI['mila-polen']).toEqual(PANO_YUVALARI.polly);
    expect(levha2Dolu(hepsi, [...ilk, 'zipzip-hickirik', 'lokum-usume', 'polly-sakiz', 'bulut-bal', 'mila-polen', 'arda', 'polly-ses'])).toBe(true);   // Pamuk'un kontrol günü beklenmez
    expect(PANO_YUVALARI['bulut-bal']).toEqual(PANO_YUVALARI.mila); expect(VAKA_HASTASI['pamuk-kontrol']).toBe('pamuk'); expect(VAKASI['pamuk-kontrol']).toBe('kontrol');
    expect(PANO_YUVALARI['polly-sakiz']).toEqual(PANO_YUVALARI.bulut);
    expect(VAKASI['lokum-usume']).toBe('usume'); expect(VAKASI['polly-sakiz']).toBe('sakiz');
    expect(levha2Dolu(ilk, ilk)).toBe(false);
    expect(levhasi('zipzip')).toBe(1); expect(levhasi('zipzip-hickirik')).toBe(2);
    expect(PANO_YUVALARI['zipzip-hickirik']).toEqual(PANO_YUVALARI.zipzip);
  });
  it('Arda Öğretmen: iki vaka sonra gelir, o gün ilk sırada; ilk panoyu ve Altın Doktor\'u etkilemez', () => {
    expect(ardaGeldi([])).toBe(false); expect(ardaGeldi(['zipzip'])).toBe(false);
    expect(ardaGeldi(['zipzip', 'mino'])).toBe(true); expect(ardaGeldi(['arda'])).toBe(true);
    const acik = acikVakalar(hepsi, ['zipzip', 'mino'], true);
    expect(sira(acik, ['zipzip', 'mino'], ardaOne(GORUNEN_TUM_VAKALAR), 3)[0]).toBe('arda');
    expect(panoDolu(acikVakalar(hepsi, ['arda'], true), ['arda'])).toBe(false);
    // ilk panonun dokuzu Arda'sız dolar (eski kayıt altın madalyasını korur)
    expect(panoDolu(acikVakalar(hepsi, [...GORUNEN_VAKALAR], true), [...GORUNEN_VAKALAR])).toBe(true);
    // Arda'yı erken iyileştirmek ikinci levhayı doldurmaz
    const erken: VakaAdi[] = ['zipzip', 'mino', 'arda'];
    expect(levha2Dolu(acikVakalar(hepsi, erken, true), erken)).toBe(false);
    expect(GORUNEN_VAKALAR).not.toContain('arda');
    for (const ad of ikinciDalgaDosyalari('arda')) expect(existsSync(`assets/doktor/klinik/${ad}.webp`), ad).toBe(true);
    expect(KLINIK_DOSYALAR.filter(ad => ad.includes('arda'))).toEqual([]);
  });
  it('Polly\'nin kısık sesi: ilk pano dolunca Arda\'nın ardından ve sakızdan önce; aynı gün iki Polly yok; eski kayıt okunur', () => {
    const v: VakaAdi = 'polly-ses', gorunen = [...GORUNEN_VAKALAR];
    const sirasi = (iyi: VakaAdi[], bugun: string[] = []) => { const acik = acikVakalar(hepsi, iyi, true); return sira(acik, iyi, pollySuz(pollySesOne(GORUNEN_TUM_VAKALAR), acik, iyi, bugun), 3); };
    expect(acikVakalar(hepsi, gorunen.slice(0, 8), true)).not.toContain(v);
    expect(sirasi(gorunen)[0]).toBe('arda'); expect(sirasi(gorunen)).not.toContain(v);
    expect(sirasi([...gorunen, 'arda'])[0]).toBe(v);
    // bugün kanadı iyileşen Polly yarına kalır; sakızı da aynı gün gelmez
    expect(sirasi([...gorunen, 'arda'], ['polly']).map(x => VAKA_HASTASI[x])).not.toContain('polly');
    expect(sirasi([...gorunen, 'arda', v], [v])).not.toContain('polly-sakiz');
    expect(hastaninVakasi('polly', hepsi, [...gorunen, v])).toBe('polly-sakiz');
    // bütün vakaları bitirmiş eski çocuk: üç anahtar ayrı, kayıt aynen okunur, yalnız yeni vaka kalır
    const eski = hepsi.filter(x => x !== v && x !== 'pamuk-kontrol');
    expect(kayitOku(JSON.stringify({ s: 1, iyilesen: eski })).iyilesen).toEqual(eski);
    expect(sirasi(eski)).toEqual([v]); expect(panoDolu(hepsi, eski)).toBe(true); expect(levha2Dolu(hepsi, eski)).toBe(false);
    expect(levhasi(v)).toBe(2); expect(GORUNEN_VAKALAR).not.toContain(v);
    expect(VAKASI[v]).toBe('polly'); expect(VAKASI.polly).toBe('kanat');
    // asılı çıkartmaların yeri değişmedi, yenisi boş yuvada
    expect(GORUNEN_TUM_VAKALAR.filter(x => levhasi(x) === 2 && x !== v).map(x => PANO_YUVALARI[x])).not.toContainEqual(PANO_YUVALARI[v]);
    expect(vakaKareleri(v).kalk).toEqual([]); expect(vakaKareleri(v).mutlu).toEqual(KLINIK.hasta.polly.mutlu);
    for (const ad of ikinciDalgaDosyalari(v)) expect(existsSync(`assets/doktor/klinik/${ad}.webp`), ad).toBe(true);
  });
  it('kayıt yeni vakayı tanır', () => {
    expect(kayitOku(JSON.stringify({ iyilesen: ['zipzip', 'zipzip-hickirik', 'uydurma'] })).iyilesen).toEqual(['zipzip', 'zipzip-hickirik']);
  });
});
