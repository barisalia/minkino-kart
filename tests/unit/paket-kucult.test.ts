import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { OutputBundle } from 'rollup';
import sharp from 'sharp';
import { ESIK, farkOlc, gecer, globBosalt, kalkanSesler, kayipsizMi, menuKapaklariniDaralt, mp3Bilgi } from '../../vite-paket-kucult';
import { cizimListesi } from '../../etkinlik/vite-dosyalar';
import sokak from '../../etkinlik/src/sokak.json';

const kare = (renk: [number, number, number], cizgi = 0) => {
  const v = new Uint8Array(40 * 40 * 4);
  for (let i = 0; i < 1600; i++) { const s = i % 40 >= 18 && i % 40 < 22; v.set(s ? [cizgi, cizgi, cizgi, 255] : [...renk, 255], i * 4); }
  return v;
};

describe('mağaza paketi küçültme', () => {
  it('arşivden dönen kartı iki dilde geri alır, başka globlara dokunmaz', () => {
    const kod = readFileSync('uygulama/src/yatay-menu.ts', 'utf8');
    const dar = menuKapaklariniDaralt(kod, ['giysin', 'pazar', '*']);
    const geri = menuKapaklariniDaralt(kod, ['pazar']);
    for (const alt of ['', 'bos/']) {
      const taban = '!../../assets/uygulama/oyun-kapaklari/' + alt;
      expect(dar).toContain(taban + 'giysin.webp');
      expect(geri).not.toContain(taban + 'giysin.webp');
      expect(geri).toContain(taban + 'pazar.webp');
      expect(dar).not.toContain(taban + '*.webp');
    }
    const once = kod.split('\n');
    expect(dar.split('\n').filter((s, i) => s !== once[i])).toHaveLength(2);
    expect(menuKapaklariniDaralt(kod, [])).toBe(kod);
  });

  it('sadece sahnenin elendiği mağaza paketinde listedeki sokak çizimlerini atlar', () => {
    const paket = (removedExports: string[], code = '') => ({
      'etkinlik.js': { type: 'chunk', code: '', modules: { 'x/etkinlik/src/raf.ts': { removedExports } } },
      'menu.js': { type: 'chunk', code, modules: {} },
    }) as unknown as OutputBundle;
    const liste = (p: OutputBundle, app = true) => cizimListesi('assets/etkinlik', app, p);
    const tumu = liste(paket(['raf']), false);
    const kalan = new Set(liste(paket(['raf'])));
    expect(tumu.filter(f => !kalan.has(f)).sort()).toEqual(sokak.map(ad => 'sokak/' + ad + '.webp').sort());
    expect(liste({})).toEqual(tumu);
    expect(liste(paket([]))).toEqual(tumu);
    expect(liste(paket(['raf'], '"sokak/" + ad'))).toEqual(tumu);
  });
  it('aynı resmin farkı sıfırdır; renk kayması, solan kontur ve değişen saydamlık eşiği geçmez', () => {
    const a = kare([240, 120, 20]);
    expect(farkOlc(a, a, 40, 40)).toEqual({ kenarParlak: 0, kenarRenk: 0, duz: 0, kayma: 0, alfa: 0 });
    expect(gecer(farkOlc(a, kare([240, 121, 20]), 40, 40))).toBe(false);
    expect(gecer(farkOlc(a, kare([240, 120, 20], 30), 40, 40))).toBe(false);
    const b = a.slice(); b[3] = 240;
    expect(farkOlc(a, b, 40, 40).alfa).toBeGreaterThan(ESIK.alfa);
  });
  it('kayıpsız ve kayıplı webp ayrılır', async () => {
    const r = sharp(kare([10, 200, 90]), { raw: { width: 40, height: 40, channels: 4 } });
    expect(kayipsizMi(await r.clone().webp({ lossless: true }).toBuffer())).toBe(true);
    expect(kayipsizMi(await r.clone().webp({ quality: 90 }).toBuffer())).toBe(false);
  });
  it('mp3 başlığından kanal ve hız okunur', () => {
    expect(mp3Bilgi(Buffer.from([0xff, 0xfb, 0x90, 0xc4, 0, 0, 0, 0]))).toEqual({ mono: true, kbps: 128 });
    expect(mp3Bilgi(Buffer.from([0xff, 0xfb, 0x90, 0x44, 0, 0, 0, 0]))).toEqual({ mono: false, kbps: 128 });
    expect(mp3Bilgi(Buffer.from('bozuk dosya'))).toBeNull();
  });
  it('glob çağrısı bütünüyle boş tabloya döner, gerisi kalır', () => {
    const k = "const A = import.meta.glob<string>(\n  ['../x/{a,b}.webp', // (not) \n '../y(1).webp'],\n  { eager: true },\n);\nconst B = 1;";
    expect(globBosalt(k)).toBe('const A = ({} as Record<string, string>);\nconst B = 1;');
  });
});

describe('menüden kalkan oyunların İngilizce kayıtları', () => {
  it('yalnız kalkan oyunda geçen kayıt çıkar; menüde ya da başka oyunda da geçen kalır', () => {
    const o = (...d: string[]) => ({ dosyalar: Object.fromEntries(d.map((x) => [x, x])) });
    expect(kalkanSesler({ dosyalar: { M: 'menu' }, oyunlar: { matematik: o('eski', 'ortak', 'menu'), pazar: o('eski'), sef: o('ortak', 'sef') } })).toEqual(['eski']);
  });
});
