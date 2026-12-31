import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  BOLUMLER, DOSTLAR, KALP_DILIMI, bilmeceTurlari, bosDost, dostCoz, dostSesMetinleri, dostSesleri, gelisSay, hatirlanan, hediyeKelimesi,
  secimSakla, siradakiBolum, sohbetBitti, tanismaTurlari, type DostKaydi,
} from '../../ingilizce/src/dost-veri';
import { SOHBETLER, sohbetSesMetinleri, type SohbetKarakteri } from '../../ingilizce/src/sohbet-veri';

// Dost karakterler (1.2 planı madde 4; yönetici 25 Kasım 2026). Ölçüler: aynı sohbet bölümü üst üste iki gelişte
// tekrar etmez; hatırlanan seçim bir sonraki sohbette doğru geri gelir.
const KARAKTERLER = Object.keys(DOSTLAR) as SohbetKarakteri[];
function tohum(s: number) { let n = s; return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; }; }

describe('dost karakterler · bölümler', () => {
  it('ölçü: 60 gelişte (bazıları yarıda kapanır) aynı bölüm üst üste 0 kez gelir; üç bölüm sırayla döner', () => {
    const r = tohum(3);
    for (const k of KARAKTERLER) {
      let d = bosDost();
      let onceki: string | null = null, ayni = 0;
      const gorulen = new Set<string>();
      for (let i = 0; i < 60; i++) {
        const b = siradakiBolum(d);
        if (b === onceki) ayni++;
        onceki = b; gorulen.add(b);
        d = gelisSay(d);
        // çocuk kimi sohbeti yarıda kapatır: kalp dolmaz ama sıradaki gelişte yine sonraki bölüm açılır
        if (r() > 0.3) d = sohbetBitti(d, b);
      }
      expect(ayni, k).toBe(0);
      expect([...gorulen].sort(), k).toEqual([...BOLUMLER].sort());
    }
    expect(siradakiBolum(bosDost())).toBe('tanisma');
  });

  it('kalp her biten sohbette bir dilim dolar, üçte durur; hediye bölümü bitince hediye verilmiş olur', () => {
    let d = bosDost();
    for (let i = 0; i < 5; i++) d = sohbetBitti(d, BOLUMLER[i % 3]);
    expect(d.kalp).toBe(KALP_DILIMI);
    expect(d.hediye).toBe(true);
    expect(sohbetBitti(bosDost(), 'oyun').hediye).toBe(false);
  });
});

describe('dost karakterler · hatırlama', () => {
  it('ölçü: "sevdiğin" sorusunun her cevabı saklanır ve bir sonraki gelişte aynı cevap, aynı sözle geri gelir', () => {
    for (const k of KARAKTERLER) {
      const favori = SOHBETLER[k].havuz.find((s) => s.id === DOSTLAR[k].favori);
      expect(favori, k).toBeTruthy();
      expect(Object.keys(DOSTLAR[k].hatirla).sort(), k).toEqual(favori!.cevaplar.map((c) => c.id).sort());
      for (const c of favori!.cevaplar) {
        // sohbet açılır (geliş), çocuk cevaplar (saklanır), kayıt yazılıp okunur, bir sonraki sohbet açılır
        let d: DostKaydi = gelisSay(bosDost());
        d = secimSakla(d, c.id);
        d = sohbetBitti(d, 'tanisma');
        const okunan = dostCoz(JSON.stringify({ [k]: d }))[k]!;
        const geri = hatirlanan(k, okunan);
        expect(geri?.cevap, `${k}:${c.id}`).toBe(c.id);
        expect(geri?.soz, `${k}:${c.id}`).toEqual(DOSTLAR[k].hatirla[c.id]);
        // hediye bölümünde kutudan da o çıkar
        expect(hediyeKelimesi(k, okunan)).toBe(c.id);
        // söz, cevabın kelimesini anar ("You like apples!" elma için)
        expect(geri!.soz.en.toLowerCase(), `${k}:${c.id}`).toContain(c.id === 'teddy-bear' ? 'teddy' : c.id.slice(0, 3));
      }
    }
  });

  it('seçim yoksa hatırlanan yok; hediye "sevdiğin" sorusunun ilk cevabı; bozuk ya da yabancı kayıt atılır', () => {
    expect(hatirlanan('mino', bosDost())).toBeNull();
    expect(hediyeKelimesi('mino', bosDost())).toBe('apple');
    expect(dostCoz('{')).toEqual({});
    const x = dostCoz(JSON.stringify({ mino: { gelis: 4, kalp: 9, secim: 'pizza' }, yabanci: { gelis: 1 } }));
    expect(x).toEqual({ mino: { gelis: 4, kalp: KALP_DILIMI, hediye: false } });
  });

  it('tanışmada "sevdiğin" sorusu hep ilk turda; dört tur, tekrarsız, sonda davet', () => {
    for (const k of KARAKTERLER) for (let t = 1; t < 10; t++) {
      const l = tanismaTurlari(SOHBETLER[k], tohum(t));
      expect(l[0].id).toBe(DOSTLAR[k].favori);
      expect(l).toHaveLength(4);
      expect(new Set(l.map((s) => s.id)).size).toBe(4);
      expect(l[3]).toBe(SOHBETLER[k].son);
    }
  });
});

describe('dost karakterler · içerik ve kayıtlar', () => {
  it('bilmeceler: üç kart (doğru + iki başka), hepsinin resmi ve adı var; her oyunda dört bilmeceden üçü', () => {
    for (const k of KARAKTERLER) {
      expect(DOSTLAR[k].oyun.bilmeceler).toHaveLength(4);
      for (const x of DOSTLAR[k].oyun.bilmeceler) {
        const kartlar = [x.dogru, ...x.yanlis];
        expect(new Set(kartlar).size, x.id).toBe(3);
        for (const id of kartlar) {
          expect(existsSync(`assets/ingilizce/kelime/${id}.webp`), `${k}:${id}`).toBe(true);
          expect(existsSync(`assets/ingilizce/ses/en/w-${id}.mp3`), `${k}:${id}`).toBe(true);
        }
      }
      const l = bilmeceTurlari(k, tohum(5));
      expect(l).toHaveLength(3);
      expect(new Set(l.map((x) => x.id)).size).toBe(3);
    }
  });

  it('cümleler kısa (3–4 yaş): en çok üç kısa cümle ve on sözcük', () => {
    // yeni cümleler: dost bölümleri, Kino'nun ve Ceren'in sohbeti (eski sohbetler ingilizce-sohbet testinde)
    for (const s of [...dostSesMetinleri(), ...sohbetSesMetinleri().filter((x) => /^en\/sh-(kino|ceren)-/.test(x.id))]) {
      expect(s.metin.split(/[.!?…]+/).filter((p) => p.trim()).length, s.id).toBeLessThanOrEqual(3);
      expect(s.metin.split(/\s+/).length, s.id).toBeLessThanOrEqual(10);
      expect(s.metin, s.id).not.toMatch(/[çğıöşüÇĞİÖŞÜ]/);
    }
  });

  it('kayıt kimlikleri tekil: hiçbir kimlik iki ayrı cümleye gitmez (Polly\'nin "oyun" sorusu ile oyun girişi karışmasın)', () => {
    const hepsi = [...sohbetSesMetinleri(), ...dostSesMetinleri()];
    const gorulen = new Map<string, string>();
    for (const s of hepsi) {
      const once = gorulen.get(s.id);
      expect(once === undefined || once === s.metin, `${s.id}: "${once}" / "${s.metin}"`).toBe(true);
      gorulen.set(s.id, s.metin);
    }
  });

  it('her karakter kendi sesiyle konuşur', () => {
    for (const s of dostSesMetinleri()) {
      const k = KARAKTERLER.find((x) => s.id.startsWith(x === 'polly' ? 'en/g-sh-' : `en/sh-${x}-`))!;
      expect(s.kim, s.id).toBe(SOHBETLER[k].kim);
    }
  });

  it('bütün kayıtlar diskte (sohbet, oyun, hediye)', () => {
    const eksik = KARAKTERLER.flatMap((k) => dostSesleri(k)).filter((id) => !existsSync(`assets/ingilizce/ses/${id}.mp3`));
    expect(eksik).toEqual([]);
  });
});
