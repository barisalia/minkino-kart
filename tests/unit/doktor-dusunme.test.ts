import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { DUSUNME_ORTAK_SOZLER, DUSUNME_YASI, dusunmeSesleri, type Dusunme } from '../../doktor/src/vaka-kit/dusunme';
import { SAYI_EN_COK } from '../../doktor/src/vaka-kit/sayma';

// Minik Doktor · 5+ yaşın düşünme katmanı (doktor/src/vaka-kit/dusunme.ts): her vakada en az bir seçim adımı ("Hangi alet?").
// Vakalar sorularını veri.ts'te DUSUNME_5, sözlerini DUSUNME_SOZLER olarak bildirir; 2–3 ve 4 yaşın akışı değişmez.
type Modul = { SAYMA_5?: readonly { tur: 'say'; asama: string; soru: string; son: string }[]; SAYMA_ADET?: number; DUSUNME_5?: readonly Dusunme[]; DUSUNME_SOZLER?: Record<string, string>; ASAMALAR?: readonly string[]; SOZLER?: Record<string, string> };
const moduller = import.meta.glob<Modul>('../../doktor/src/{vaka,vaka-*}/veri.ts', { eager: true });
/** bütün vakalar (Y3 ateş ve Y4 boya Klinik'in; aynı denetimden geçer) */
const BEKLENEN = ['vaka', 'vaka-ates', 'vaka-boya', 'vaka-dis', 'vaka-hapsu', 'vaka-kanat', 'vaka-karin', 'vaka-kuzu', 'vaka-bocek', 'vaka-cingirak', 'vaka-hickirik', 'vaka-usume', 'vaka-sakiz', 'vaka-kontrol', 'vaka-bal', 'vaka-polen'];
const klasorAdi = (yol: string) => yol.split('/').slice(-2)[0];
const sesKlasoru = (k: string) => (k === 'vaka' ? 'vaka' : k.replace(/^vaka-/, ''));
const EMIR = /(?<!\p{L})(dokun|tıkla|bas|sürükle|şimdi şunu)(?!\p{L})/iu;

describe('5+ düşünme katmanı: her vakada en az bir seçim adımı', () => {
  it('katman yalnız 5+ yaşta açılır; ortak sözün kaydı var', () => {
    expect(DUSUNME_YASI).toBe('5+');
    for (const ad of Object.keys(DUSUNME_ORTAK_SOZLER)) expect(existsSync(`assets/doktor/vaka/ses/${ad}.mp3`), ad).toBe(true);
    expect(dusunmeSesleri([])).toEqual([]);
  });
  for (const k of BEKLENEN) {
    it(`${k}: DUSUNME_5 en az bir "Hangi alet?" sorusu; aşama, seçenekler, sözler ve kayıtları tutarlı`, () => {
      const yol = Object.keys(moduller).find(y => klasorAdi(y) === k);
      expect(yol, `${k}/veri.ts`).toBeTruthy();
      const m = moduller[yol!];
      expect(m.DUSUNME_5?.length ?? 0, `${k}: 5+ seçim adımı`).toBeGreaterThanOrEqual(1);
      for (const d of m.DUSUNME_5!) {
        if (m.ASAMALAR) expect(m.ASAMALAR, `${k}: aşama ${d.asama}`).toContain(d.asama);
        expect(d.yanlislar.length, `${k}: en az bir yanlış seçenek`).toBeGreaterThanOrEqual(1);
        expect(new Set([d.dogru, ...d.yanlislar]).size, `${k}: seçenekler ayrı`).toBe(d.yanlislar.length + 1);
        for (const ad of [d.soru, d.ipucu]) {
          expect(ad, `${k}: Kino'nun düşünme sözü kd- ile başlar`).toMatch(/^kd-/);
          const metin = m.DUSUNME_SOZLER?.[ad];
          expect(metin, `${k}: ${ad} metni`).toBeTruthy();
          expect(metin!, `${k}: ${ad} emir değil`).not.toMatch(EMIR);
          expect(m.SOZLER?.[ad], `${k}: ${ad} asıl SOZLER'de değil (sayı ve brief kuralları)`).toBeUndefined();
          expect(existsSync(`assets/doktor/${sesKlasoru(k)}/ses/${ad}.mp3`), `${k}: ${ad}.mp3`).toBe(true);
        }
        // Kino aleti söylemez, derdi anlatır
        const soru = m.DUSUNME_SOZLER![d.soru].toLocaleLowerCase('tr');
        expect(soru.includes(d.dogruAdi.toLocaleLowerCase('tr')), `${k}: soru aletin adını (${d.dogruAdi}) söylemez`).toBe(false);
        expect(soru, `${k}: soru bir soru`).toMatch(/\?/);
        // "Önce hangisi?": yanlış seçenek sonraki bir aşamanın gerçek aleti
        if (d.tur === 'sira') {
          expect(d.sonra, `${k}: sira sorusunun sonraki aşaması`).toBeTruthy();
          if (m.ASAMALAR) expect(m.ASAMALAR.indexOf(d.sonra!), `${k}: ${d.sonra} ${d.asama}'dan sonra`).toBeGreaterThan(m.ASAMALAR.indexOf(d.asama));
          expect(d.yanlislar.length, `${k}: sira sorusunda tek yanlış (sonraki alet)`).toBe(1);
        } else expect(d.sonra, `${k}: yalnız sira sorusunun sonraki aşaması olur`).toBeUndefined();
      }
      // bir aşamada en çok bir soru; sözler soru başına ayrı
      expect(new Set(m.DUSUNME_5!.map(d => d.asama)).size, `${k}: aşama başına bir soru`).toBe(m.DUSUNME_5!.length);
      expect(new Set(m.DUSUNME_5!.flatMap(d => [d.soru, d.ipucu])).size, `${k}: sözler ayrı`).toBe(m.DUSUNME_5!.length * 2);
    });
  }
});

// 5+ sayma (vaka-kit/sayma.ts; kit: I.sayma): Harf'ın vakaları (Y3 ve Y4'ü doktor-sayma.test.ts sınar)
describe('5+ sayma: Harf vakaları', () => {
  for (const k of BEKLENEN.filter(x => x !== 'vaka-ates' && x !== 'vaka-boya')) {
    const yol = Object.keys(moduller).find(y => klasorAdi(y) === k)!;
    const m = moduller[yol];
    if (!m.SAYMA_5?.length) continue;
    it(`${k}: sayma aşaması akışta, sözler soru biçiminde ve emirsiz, kayıtlar var, sayı sözlerine sığar`, () => {
      for (const d of m.SAYMA_5!) {
        if (m.ASAMALAR) expect(m.ASAMALAR, d.asama).toContain(d.asama);
        for (const ad of [d.soru, d.son]) {
          expect(ad).toMatch(/^kd-/);
          const metin = m.DUSUNME_SOZLER?.[ad];
          expect(metin, ad).toBeTruthy();
          expect(metin!, ad).not.toMatch(EMIR);
          expect(existsSync(`assets/doktor/${sesKlasoru(k)}/ses/${ad}.mp3`), `${ad}.mp3`).toBe(true);
        }
        expect(m.DUSUNME_SOZLER![d.soru]).toMatch(/kaç .*\?/i);
        expect(m.SAYMA_ADET, `${k}: sayılacak nesne sayısı`).toBeGreaterThanOrEqual(2);
        expect(m.SAYMA_ADET!, `${k}: sayı sözleri yeter`).toBeLessThanOrEqual(SAYI_EN_COK);
      }
    });
  }
});

// Y10 hedefli sayma (vaka-cingirak: "Mino tam üç kez zıplasın!"): Kino'nun üç sözü kayıtlı, emirsiz; hedef sayı sözüyle aynı
import * as cingirak from '../../doktor/src/vaka-cingirak/veri';
describe('5+ hedefli sayma: Y10 zıplatma', () => {
  it('sözler kayıtlı ve emirsiz; hedef üç ya da dört, sözler hedefi söylüyor', () => {
    const soz = cingirak.DUSUNME_SOZLER as Record<string, string>;
    for (const ad of cingirak.ZIPLA_SAYMA_SOZLERI) {
      expect(soz[ad], ad).toBeTruthy();
      expect(soz[ad], ad).not.toMatch(EMIR);
      expect(existsSync(`assets/doktor/cingirak/ses/${ad}.mp3`), `${ad}.mp3`).toBe(true);
    }
    // hedef üç ya da dört; her hedefin sözleri o sayıyı ve bir fazlasını söyler
    const SAYI = ['', 'bir', 'iki', 'üç', 'dört', 'beş'];
    for (const h of cingirak.ZIPLA_HEDEFLERI_5) {
      const z = cingirak.ziplaSozleri(h);
      expect(soz[z.soru].toLocaleLowerCase('tr')).toContain(`${SAYI[h]} kez`);
      expect(soz[z.tam].toLocaleLowerCase('tr')).toContain(SAYI[h]);
      expect(soz[z.fazla].toLocaleLowerCase('tr')).toContain(SAYI[h + 1]);
    }
  });
});
