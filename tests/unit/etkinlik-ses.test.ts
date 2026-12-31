/** Oyunların söylediği cümle açık sayfada yüklü olmalı: sayfanın kendi ekiyle başlayanlar ve `ilk` listesinde adıyla yazılanlar yüklenir, başka ekli söz sessiz kalır (26 Aralık, AG-23: "Ce!" hiç duyulmuyordu). */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const KOK = 'etkinlik/src/', oku = (f: string): string => readFileSync(KOK + f, 'utf8');
const kayit = new Set(['son', 'kadro', 'tr'].flatMap((k) => readdirSync('etkinlik/ses/' + k)).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)));
/** Sayfa tablosu: hangi dosyanın oyunu hangi sözlerle açılıyor. */
const sayfalar = ['kitap.ts', 'yeni-sayfalar.ts'].flatMap((f) => {
  const t = oku(f), dosya = new Map([...t.matchAll(/import \{([^}]*)\} from '\.\/([\w-]+)'/g)].flatMap(([, l, d]) => l.split(',').map((a) => [a.trim().split(' as ').pop()!, d + '.ts'] as const)));
  return [...t.matchAll(/\{ t: (\w+), ilk: \[([^\]]*)\]/g)].map(([, ad, l]) => ({ ad, dosya: dosya.get(ad), ilk: [...l.matchAll(/'([^']+)'/g)].map((m) => m[1]) }));
});
const EKLER = new Set(sayfalar.flatMap((q) => q.ilk).filter((a) => a.includes('-')).map((a) => a.split('-')[0]));
const ek = (a: string): string => { const e = a.split('-')[0]; return a.includes('-') && EKLER.has(e) ? e : ''; };

describe('kitap sözleri', () => {
  it('sayfa tablosu okunuyor', () => { expect(sayfalar.length).toBeGreaterThan(80); expect(sayfalar.filter((q) => !q.dosya || !existsSync(KOK + q.dosya)).map((q) => q.ad)).toEqual([]); });
  it('her sayfanın açılış cümlesi kayıtlı', () => { expect(sayfalar.flatMap((q) => q.ilk).filter((a) => !kayit.has(a))).toEqual([]); });
  it('hiçbir oyun, sayfasında yüklenmeyen bir söz söylemez', () => {
    const sessiz = sayfalar.flatMap((q) => { const e = ek(q.ilk[0] ?? ''); return [...new Set([...oku(q.dosya!).matchAll(/'([\w-]+)'/g)].map((m) => m[1]).filter((a) => ek(a) && ek(a) !== e && kayit.has(a) && !q.ilk.includes(a)))].map((a) => `${q.dosya}: ${a}`); });
    expect(sessiz).toEqual([]);
  });
  it('adıyla söylenen her sözün kaydı var; sonuna ek alan adın (kd-yakala + 1) en az bir kaydı var', () => {
    const l = [...kayit], eksik = sayfalar.flatMap((q) => [...oku(q.dosya!).matchAll(/(?:\.anlat|soyle)\('([\w-]+)'(\s*\+)?/g)].filter(([, a, ekli]) => (ekli ? !l.some((k) => k.startsWith(a)) : !kayit.has(a))).map(([, a]) => `${q.dosya}: ${a}`));
    expect([...new Set(eksik)]).toEqual([]);
  });
});
