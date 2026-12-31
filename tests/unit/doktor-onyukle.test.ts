import { describe, it, expect, beforeAll, vi } from 'vitest';

// Minik Doktor · vaka önyükleme (doktor/src/vaka-kit/onyukle.ts): oda boştayken sıradaki vakanın çizimleri çözülüp hazırda tutulur.
// Bellek kuralı: en çok bir vaka önyüklü; yenisi gelince öncekinin yalnız kendine ait çizimleri bırakılır. Önyüklenmemiş vaka
// açılırken çizim önbelleğe eklenmez.
let cozulen = 0;
beforeAll(() => {
  // Node'da Image yok: çözülen çizimleri sayan küçük bir yerine koyma
  (globalThis as unknown as { Image: unknown }).Image = class { src = ''; decode() { cozulen++; return Promise.resolve(); } };
});

describe('vaka önyükleme', () => {
  it('en çok bir vaka önyüklü; ortak çizim korunur, öncekinin kendine ait çizimleri bırakılır', async () => {
    const o = await import('../../doktor/src/vaka-kit/onyukle');
    await o.onyukleKaydet('karin:4', ['/a/ortak.webp', '/a/karin-1.webp', '/a/karin-2.webp']);
    expect(o.onyukluVaka()).toBe('karin:4');
    expect(o.onyukluSayisi()).toBe(3);
    await o.onyukleKaydet('kuzu:4', ['/a/ortak.webp', '/a/kuzu-1.webp']);
    expect(o.onyukluVaka()).toBe('kuzu:4');
    expect(o.onyukluSayisi(), 'karin-1 ve karin-2 bırakıldı, ortak kaldı').toBe(2);
  });
  it('önyüklenmiş çizim yeniden çözülmez; önyüklenmemiş çizim önbelleğe eklenmez', async () => {
    const o = await import('../../doktor/src/vaka-kit/onyukle');
    await o.onyukleKaydet('bal:5+', ['/b/bal-1.webp']);
    const once = cozulen;
    await o.resimAl('/b/bal-1.webp');
    expect(cozulen, 'önyüklü çizim çoktan çözülmüş').toBe(once);
    const boy = o.onyukluSayisi();
    await o.resimAl('/b/baska.webp');
    expect(cozulen).toBe(once + 1);
    expect(o.onyukluSayisi(), 'oynayış belleği büyütmez').toBe(boy);
  });
  it('aynı vakayı yeniden önyüklemek çizimleri yeniden çözmez', async () => {
    const o = await import('../../doktor/src/vaka-kit/onyukle');
    await o.onyukleKaydet('polen:4', ['/c/p-1.webp', '/c/p-2.webp']);
    const once = cozulen;
    await o.onyukleKaydet('polen:4', ['/c/p-1.webp', '/c/p-2.webp']);
    expect(cozulen).toBe(once);
  });
  it('aynı vakada liste yenilenince kalkmış çizimi bellekte tutmaz', async () => {
    const o = await import('../../doktor/src/vaka-kit/onyukle');
    await o.onyukleKaydet('karin:4', ['/d/ortak.webp', '/d/eski.webp']);
    await o.onyukleKaydet('karin:4', ['/d/ortak.webp', '/d/yeni.webp']);
    expect(o.onyukluSayisi()).toBe(2);
    const once = cozulen;
    await o.resimAl('/d/eski.webp');
    expect(cozulen).toBe(once + 1);
  });
  it('önceden çözülemeyen çizimi oyunda açarken yeniden okur', async () => {
    const o = await import('../../doktor/src/vaka-kit/onyukle');
    const src = '/e/yeniden.webp';
    const cozum = vi.spyOn(Image.prototype, 'decode').mockRejectedValueOnce(new Error('geçici'));
    try {
      await o.onyukleKaydet('bocek:4', [src]);
      await o.resimAl(src);
      expect(cozum).toHaveBeenCalledTimes(2);
      expect(o.onyukluSayisi()).toBe(0);
    } finally { cozum.mockRestore(); }
  });
});
