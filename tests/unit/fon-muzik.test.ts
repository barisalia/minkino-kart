import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { durum } from '../../src/engine/ilerleme';

const taklit = vi.hoisted(() => {
  const kazanc = () => ({ value: 1, setTargetAtTime: vi.fn(), cancelScheduledValues: vi.fn(), setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() });
  function kanal() { return { gain: kazanc(), connect: vi.fn((hedef: unknown) => hedef) }; }
  const baslat = vi.fn();
  const ctx = {
    currentTime: 0,
    createGain: kanal,
    createOscillator: () => ({ frequency: { value: 0 }, connect: vi.fn((g: unknown) => g), start: baslat, stop: vi.fn() }),
  };
  const cikis = kanal();
  return { ctx, cikis, baslat };
});
vi.mock('../../src/audio/motor', () => ({ baglam: () => taklit.ctx, muzikCikisi: () => taklit.cikis }));
import { fonuBeklet, muzikAyarUygula, muzikBaslat, muzikDurdur } from '../../src/audio/muzik';

describe('Ortak fon müziği', () => {
  const eski = { ...durum.i.ayarlar };
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('window', { setInterval, clearInterval });
    taklit.ctx.currentTime = 0;
    taklit.baslat.mockClear();
    Object.assign(durum.i.ayarlar, { muzik: true, seviye: .9 });
  });
  afterEach(() => {
    muzikDurdur();
    fonuBeklet(false);
    Object.assign(durum.i.ayarlar, eski);
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('kapalı kanalda ve sıfır seviyede boşuna nota üretmez', () => {
    durum.i.ayarlar.muzik = false;
    muzikBaslat();
    expect(vi.getTimerCount()).toBe(0);
    durum.i.ayarlar.muzik = true;
    durum.i.ayarlar.seviye = 0;
    muzikAyarUygula();
    expect(taklit.baslat).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    durum.i.ayarlar.seviye = .8;
    muzikAyarUygula();
    muzikAyarUygula();
    expect(vi.getTimerCount()).toBe(1);
    durum.i.ayarlar.muzik = false;
    muzikAyarUygula();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('bir etkinlik fonu bekletince susar, geri gelince tek planlayıcı çalışır', () => {
    fonuBeklet(true);
    muzikBaslat();
    expect(vi.getTimerCount()).toBe(0);
    fonuBeklet(false);
    fonuBeklet(false);
    expect(vi.getTimerCount()).toBe(1);
    fonuBeklet(true);
    expect(vi.getTimerCount()).toBe(0);
    muzikDurdur();
    fonuBeklet(false);
    muzikAyarUygula();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('uzun kesintide birikmiş binlerce notayı bir kareye sığdırmaya çalışmaz', () => {
    muzikBaslat();
    taklit.baslat.mockClear();
    taklit.ctx.currentTime = 300;
    vi.advanceTimersByTime(100);
    expect(taklit.baslat.mock.calls.length).toBeLessThanOrEqual(3);
    taklit.ctx.currentTime = 300.4;
    vi.advanceTimersByTime(100);
    expect(taklit.baslat).toHaveBeenCalled();
    expect(taklit.baslat.mock.calls.every(([t]) => t >= 300)).toBe(true);
  });
});
