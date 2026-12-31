import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ortak } from '../../src/dil/ortak';
import { oyunPaketiKur, paketYazisi, yoldakiOyun, type Neden, type PaketDurumu, type PaketOyunu } from '../../src/kabuk/oyun-paketi';

const ekran = { yuzde: () => 0, koy: vi.fn() };
let dugme: () => void = () => undefined;
vi.mock('../../src/kabuk/oyun-paketi-ekrani', () => ({ hazirlaniyor: vi.fn((_o, _a, yeniden: () => void) => { dugme = yeniden; return ekran; }) }));

function kur(yol: string, inen: PaketOyunu[] = [], cevap: Partial<PaketDurumu> = {}, liste: object | null = { pati: 5, sef: 5, doktor: 5 }) {
  const dinleyen: ((d: PaketDurumu) => void)[] = [];
  const indirilen: string[] = [];
  const d = (oyun: PaketOyunu): PaketDurumu => ({ oyun, hazir: inen.includes(oyun), yuzde: 0, neden: '', ...(inen.includes(oyun) ? {} : cevap) });
  const o = {
    yol, menuye: vi.fn(), yenile: vi.fn(), liste: async () => liste,
    eklenti: {
      durum: vi.fn(async ({ oyun }: { oyun: PaketOyunu }) => d(oyun)),
      indir: vi.fn(async ({ oyun, izin }: { oyun: PaketOyunu; izin?: boolean }) => { indirilen.push(oyun + (izin ? '+izin' : '')); return d(oyun); }),
      addListener: (_: 'ilerleme', fn: (x: PaketDurumu) => void) => dinleyen.push(fn),
    },
  };
  return { o, indirilen, olay: (x: PaketDurumu) => dinleyen.forEach((f) => f(x)) };
}

describe('arkadan inen oyunlar', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('window', new EventTarget()); ekran.koy.mockClear(); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('üç oyunun sayfasını tanır, öbürlerini tanımaz', () => {
    expect(['/pati/', '/sef/index.html', '/doktor/', '/', '/index.html', '/alfabe/'].map(yoldakiOyun)).toEqual(['pati', 'sef', 'doktor', null, null, null]);
  });
  it('paket ayrılmamışsa hiçbir şey yapmaz', async () => {
    const k = kur('/doktor/', [], {}, null);
    await oyunPaketiKur(k.o);
    expect(k.indirilen).toEqual([]); expect(ekran.koy).not.toHaveBeenCalled();
  });
  it('menüde üçünü de sessizce indirir', async () => {
    const k = kur('/');
    await oyunPaketiKur(k.o);
    expect(k.indirilen).toEqual(['pati', 'sef', 'doktor']); expect(ekran.koy).not.toHaveBeenCalled();
  });
  it('inmiş oyunda ekran çıkmaz, yeniden indirilmez', async () => {
    const k = kur('/sef/', ['sef', 'pati']);
    await oyunPaketiKur(k.o);
    expect(k.indirilen).toEqual(['doktor']); expect(ekran.koy).not.toHaveBeenCalled();
  });
  it('açılan oyun önce iner, inince sayfa bir kez yenilenir', async () => {
    const k = kur('/doktor/');
    await oyunPaketiKur(k.o);
    expect(k.indirilen[0]).toBe('doktor');
    k.olay({ oyun: 'pati', hazir: true, yuzde: 100, neden: '' });
    vi.runAllTimers(); expect(k.o.yenile).not.toHaveBeenCalled();
    k.olay({ oyun: 'doktor', hazir: true, yuzde: 100, neden: '' });
    k.olay({ oyun: 'doktor', hazir: true, yuzde: 100, neden: '' });
    vi.runAllTimers(); expect(k.o.yenile).toHaveBeenCalledTimes(1);
  });
  it('internet yokken durur, düğmeyle ve bağlantı gelince yeniden dener', async () => {
    const k = kur('/pati/', [], { neden: 'internet' });
    await oyunPaketiKur(k.o);
    expect(ekran.koy.mock.lastCall![0].neden).toBe('internet');
    const n = k.indirilen.filter((x) => x.startsWith('pati')).length;
    window.dispatchEvent(new Event('online')); await vi.runAllTimersAsync();
    dugme(); await vi.runAllTimersAsync();
    expect(k.indirilen.filter((x) => x.startsWith('pati')).length).toBe(n + 2);
  });
  it('Wi-Fi beklerken izinsiz indirmez, "Şimdi indir" izin ister', async () => {
    const k = kur('/pati/', [], { neden: 'wifi' });
    await oyunPaketiKur(k.o);
    expect(k.indirilen).not.toContain('pati'); dugme(); await vi.runAllTimersAsync();
    expect(k.indirilen).toContain('pati+izin');
  });
  it('bütün yazıların İngilizcesi var', () => {
    for (const neden of ['', 'internet', 'yer', 'wifi', 'hata'] as Neden[]) {
      const y = paketYazisi({ oyun: 'pati', hazir: false, yuzde: 0, neden });
      for (const s of [y.baslik, y.aciklama, y.dugme].filter(Boolean)) expect(ortak[s], s).toBeTruthy();
    }
  });
});
