import { describe, it, expect } from 'vitest';
import { GORUNEN_TUM_VAKALAR, GORUNEN_VAKALAR, IKINCI_DALGA, TUM_VAKALAR, VAKALAR, gizliVaka, VAKA_HASTASI, acikVakalar, hastaDurumu, ikinciDalgaMi, levha2Dolu, panoDolu, sira, type VakaAdi } from '../../doktor/src/klinik/veri';
import { gununSirasi, sozuOneAl, yarinGunu } from '../../doktor/src/klinik/gun';
import { KONTROL_HASTALARI, bugunKontrolEdildi, iyilesmeleriYaz, kontrolHastasiMi, kontrolYapildi, kontrolZamani, type KontrolKaydi } from '../../doktor/src/klinik/kontrol';

// Minik Doktor · ikinci pano akışı (Yönetici 26 Kasım): ilk pano (görünen dokuz vaka) dolunca ikinci dalganın (Y11–Y16, Pamuk'unki hariç) sırayla gelmesi,
// kontrol ziyaretleriyle çakışmaması, "yarın kim gelecek" sözünün tutması. Klinik'in saf işlevleriyle (klinik/veri.ts, gun.ts,
// kontrol.ts) günler boyu yürütülür: çocuk her gün sıradaki ilk hastayı seçer; kontrol zamanı gelen hasta önce kontrole gelir ve o gün
// vakası açılmaz. Odanın kendisi (çizimler, düğmeler) e2e'de (tests/e2e/doktor-ikinci-pano.spec.ts).
type Gun = { gun: string; kontrol: string[]; vaka: VakaAdi[]; sira: VakaAdi[] };

function yurut(baslangic: string, ilkVakaSayisi = 1, gunSiniri = 40) {
  let iyilesen: VakaAdi[] = [...GORUNEN_VAKALAR];                 // ilk pano dolu
  // en kötü durum: kontrol hastalarının hepsinin kontrolü bugünden gelir (iki gün önce iyileşmiş)
  let kontrol: KontrolKaydi = iyilesmeleriYaz({ s: 1, iyilesme: {}, yapilan: {} } as unknown as KontrolKaydi, iyilesen, '2026-11-24');
  let soz: { gun: string; hasta: string } | null = null;
  const gunler: Gun[] = [];
  let gun = baslangic;
  for (let n = 0; n < gunSiniri && !levha2Dolu(acikVakalar([...TUM_VAKALAR], iyilesen, true), iyilesen); n++, gun = yarinGunu(gun)) {
    const acik = acikVakalar([...TUM_VAKALAR], iyilesen, true);
    let duzen = gununSirasi([...TUM_VAKALAR], gun, false);
    if (soz && soz.gun === gun) duzen = sozuOneAl(duzen, soz.hasta, v => VAKA_HASTASI[v]);
    const g: Gun = { gun, kontrol: [], vaka: [], sira: sira(acik, iyilesen, duzen) };
    const bugunIyilesen: VakaAdi[] = [];
    // önce kontrol zamanı gelen hastalar (oda onları "kontrol" diye çağırır), sonra sıradaki vaka(lar)
    for (const h of KONTROL_HASTALARI) if (kontrolZamani(kontrol, h, gun, iyilesen, bugunIyilesen, true)) { kontrol = kontrolYapildi(kontrol, h, gun); g.kontrol.push(h); }
    for (let k = 0; k < ilkVakaSayisi; k++) {
      const s = sira(acik, iyilesen, duzen).filter(v => !bugunKontrolEdildi(kontrol, VAKA_HASTASI[v], gun));
      if (!s.length) break;
      const v = s[0];
      iyilesen = [...iyilesen, v]; bugunIyilesen.push(v); g.vaka.push(v);
      kontrol = iyilesmeleriYaz(kontrol, iyilesen, gun);
    }
    // "Yarın kim gelecek?": yarının sırasının ilk hastası söz olarak yazılır
    const yarin = yarinGunu(gun), yarinSira = sira(acik, iyilesen, gununSirasi([...TUM_VAKALAR], yarin, false));
    soz = yarinSira.length ? { gun: yarin, hasta: VAKA_HASTASI[yarinSira[0]] } : null;
    gunler.push(g);
  }
  return { gunler, iyilesen };
}

describe('ikinci pano akışı', () => {
  it('ilk pano dolunca ikinci dalga açılır; dolmadan kapalı', () => {
    expect(panoDolu([...VAKALAR], [...VAKALAR])).toBe(true);
    expect(acikVakalar([...TUM_VAKALAR], [...VAKALAR], true)).toEqual([...GORUNEN_TUM_VAKALAR]);
    expect(acikVakalar([...TUM_VAKALAR], [...GORUNEN_VAKALAR], true), 'Pamuk iyileşmeden de açılır').toEqual([...GORUNEN_TUM_VAKALAR]);
    expect(acikVakalar([...TUM_VAKALAR], VAKALAR.slice(0, 9), true).filter(ikinciDalgaMi), 'yalnız Arda erken gelir').toEqual(['arda']);
    expect(acikVakalar([...TUM_VAKALAR], [...VAKALAR], false).filter(ikinciDalgaMi), 'ikinci levha yoksa ikinci dalga yok').toEqual(['arda']);
  });
  for (const bas of ['2026-11-27', '2026-12-03', '2027-01-15']) for (const gunde of [1, 3]) {
    it(`${bas}'ten günde ${gunde} vaka: beş ikinci dalga vakası sırayla gelir, kontrolle çakışmaz, söz tutar, ikinci levha dolar`, () => {
      const { gunler, iyilesen } = yurut(bas, gunde);
      const oynanan = gunler.flatMap(g => g.vaka);
      expect([...oynanan].sort(), 'beşi de oynandı, her biri bir kez').toEqual(IKINCI_DALGA.filter(v => !gizliVaka(v)).sort());
      expect(levha2Dolu(acikVakalar([...TUM_VAKALAR], iyilesen, true), iyilesen)).toBe(true);
      expect(gunler.length, 'açlık yok: makul günde biter').toBeLessThanOrEqual(Math.ceil(6 / gunde) + KONTROL_HASTALARI.length);
      for (const g of gunler) {
        // sırada yalnız ikinci dalga ve hep iki kişi (kalan varsa)
        expect(g.sira.every(ikinciDalgaMi), `${g.gun}: sırada ilk dalga yok`).toBe(true);
        // aynı gün aynı hasta hem kontrol hem vaka görmez
        for (const h of g.kontrol) expect(g.vaka.some(v => VAKA_HASTASI[v] === h), `${g.gun}: ${h} kontrol ve vaka aynı gün`).toBe(false);
        // kontrol yalnız kontrol hastası
        for (const h of g.kontrol) expect(kontrolHastasiMi(h)).toBe(true);
      }
      // kontrol ziyareti her kontrol hastasına bir kez
      const kontroller = gunler.flatMap(g => g.kontrol);
      expect(new Set(kontroller).size).toBe(kontroller.length);
      // "yarın kim gelecek": sözü verilen hasta ertesi gün ya kontrole ya ilk vakaya gelir
      for (let i = 0; i + 1 < gunler.length; i++) {
        const yarin = gunler[i + 1];
        const ilk = yarin.sira[0];
        if (!ilk) continue;
        const gelen = [...yarin.kontrol, ...yarin.vaka.map(v => VAKA_HASTASI[v])];
        expect(gelen, `${yarin.gun}: sözü verilen ${VAKA_HASTASI[ilk]} geldi`).toContain(VAKA_HASTASI[ilk]);
      }
    });
  }
  it('Pamuk ne kontrole ne Y14 "kontrol günü" vakasına gelir', () => {
    for (const bas of ['2026-11-27', '2026-12-10', '2027-02-02']) {
      const { gunler } = yurut(bas, 3);
      for (const g of gunler) expect(g.kontrol.includes('pamuk') || g.vaka.includes('pamuk-kontrol') || g.sira.some(gizliVaka), `${g.gun}`).toBe(false);
    }
  });
  it('ikinci dalga hastası odada "sırada" görünür; ilk vakası iyileşmişse bile', () => {
    const acik = acikVakalar([...TUM_VAKALAR], [...VAKALAR], true);
    const s = sira(acik, [...VAKALAR]);
    expect(s.length).toBeGreaterThan(0);
    for (const v of s) expect(hastaDurumu(VAKA_HASTASI[v], acik, [...VAKALAR])).toBe('sirada');
  });
});
