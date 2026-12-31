import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { KitapSesKaydi } from '../../kitap/src/ses-mantik';

const cal = vi.hoisted(() => vi.fn(async (_yol: string, _iptal: () => boolean, basladi: (bas: number, saat: () => number) => void) => {
  const bas = performance.now();
  basladi(0, () => (performance.now() - bas) / 1000);
  await new Promise(r => setTimeout(r, 1000));
  return true;
}));
vi.mock('../../src/audio/kayit', () => ({ dosyaCal: cal, dosyaOnYukle: vi.fn(), kaydiElemanlaCal: () => true }));
vi.mock('../../src/audio/motor', () => ({ baglam: () => null, muzikKis: vi.fn() }));
vi.mock('../../src/audio/konusma', () => ({ sus: vi.fn() }));
vi.mock('../../src/audio/ses', () => ({ sus: vi.fn(), efekt: {} }));
vi.mock('../../src/engine/ilerleme', () => ({ durum: { i: { ayarlar: { konusma: true } } } }));
vi.mock('../../src/ui/dom', () => ({ TEST_MODU: false }));

const kapak: KitapSesKaydi = { d: 'anlatici/cookies.mp3', i: 'en', s: 1000, k: [0, 300, 760] };
const satirlar = {
  'anlatici|Kino Bakes Cookies.': kapak,
  'lokum|[whispers] Shhh!': { d: 'lokum/secret.mp3', i: 'en', s: 1000, k: [0] },
};
const getir = vi.fn(async (_yol: string) => ({ ok: true, json: async () => ({ surum: 1, satirlar }) }));

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubGlobal('localStorage', { getItem: (ad: string) => ad === 'minkino-dil' ? 'en' : null });
  vi.stubGlobal('fetch', getir);
  vi.stubGlobal('requestAnimationFrame', (cb: () => void) => setTimeout(cb, 16));
  vi.stubGlobal('cancelAnimationFrame', clearTimeout);
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('kısmen seslendirilen kitapta hazır İngilizce satırı kayıttaki kelime anlarıyla okur', async () => {
  const { satirSoyle, kitapSesleriTam } = await import('../../kitap/src/kitap-ses');
  const { KITAPLAR } = await import('../../kitap/src/kitaplar');
  const kitap = KITAPLAR.find(k => k.id === 'kurabiye')!.icerik!;
  const kelime = vi.fn();
  const okuma = satirSoyle('anlatici', kitap.kapak.satirlar[0].metin, { iptal: () => false, kelime });
  await vi.advanceTimersByTimeAsync(280);
  expect(getir.mock.calls).toEqual([['../ses/kitap/en/manifest.json']]);
  expect(cal.mock.calls[0][0]).toBe('../ses/kitap/en/anlatici/cookies.mp3');
  expect(kelime).toHaveBeenLastCalledWith(0);
  await vi.advanceTimersByTimeAsync(460);
  expect(kelime).toHaveBeenLastCalledWith(1);
  await vi.advanceTimersByTimeAsync(260);
  expect(await okuma).toBe('kayit');
  expect(kelime.mock.calls).toEqual([[0], [1], [2]]);
  expect(kitapSesleriTam(kitap)).toBe(false);
  expect(kitapSesleriTam({ ...kitap, sayfalar: [{ ...kitap.sayfalar[0], satirlar: [{ kim: 'ses', metin: 'CRASH!' }] }] })).toBe(true);
});

it('İngilizce manifest yoksa yalnız aynı dilin yedek klasörüne bakar, kelimeleri sessiz izler', async () => {
  getir.mockRejectedValueOnce(new Error('404')).mockRejectedValueOnce(new Error('404'));
  const { satirSoyle } = await import('../../kitap/src/kitap-ses');
  const kelime = vi.fn();
  const okuma = satirSoyle('kino', '[whispers] Hi, Mino!', { iptal: () => false, kelime });
  await vi.advanceTimersByTimeAsync(2000);
  expect(await okuma).toBe('sessiz');
  expect(getir.mock.calls).toEqual([['../ses/kitap/en/manifest.json'], ['./ses/kitap/en/manifest.json']]);
  expect(cal).not.toHaveBeenCalled();
  expect(kelime.mock.calls).toEqual([[0], [1]]);
});

it('dokunma sözünü kendi kaydıyla çalar, sayfa çevrilince eski sözü iptal eder ve anlatıcıyı bölmez', async () => {
  const { Okuyucu } = await import('../../kitap/src/okuyucu');
  const okuyucu = new Okuyucu();
  const dokun = () => okuyucu.anSozu('lokum', '[whispers] Shhh!');
  dokun();
  okuyucu.dur();
  await vi.advanceTimersByTimeAsync(10);
  expect(cal).not.toHaveBeenCalled();
  dokun();
  await vi.advanceTimersByTimeAsync(1100);
  expect(cal.mock.calls[0][0]).toBe('../ses/kitap/en/lokum/secret.mp3');
  okuyucu.aktif = true;
  dokun();
  await vi.advanceTimersByTimeAsync(10);
  expect(cal).toHaveBeenCalledTimes(1);
});
