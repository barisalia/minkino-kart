import { describe, expect, it, vi } from 'vitest';
import { sesOnbellegi } from '../../doktor/src/ses-onbellek';

const mono = { length: 4, numberOfChannels: 1 } as AudioBuffer;
const stereo = { length: 4, numberOfChannels: 2 } as AudioBuffer;

describe('Klinikte ses belleği', () => {
  it('iki kanalın maliyetini sayıp önce uzun süredir kullanılmayan kaydı bırakır', async () => {
    const al = sesOnbellegi(48);
    const yukle = vi.fn(async (ad: string) => ad === 'c' ? stereo : mono);
    for (const ad of ['a', 'b', 'a', 'c', 'a', 'b']) await al(ad, yukle);
    expect(yukle.mock.calls.flat()).toEqual(['a', 'b', 'c', 'b']);
  });

  it('sınırı aşan sesi çalabilir ama diğer kayıtları onun için boşaltmaz', async () => {
    const al = sesOnbellegi(16);
    const yukle = vi.fn(async (ad: string) => ad === 'b' ? stereo : mono);
    for (const ad of ['a', 'b', 'a', 'b']) expect(await al(ad, yukle)).toBe(ad === 'b' ? stereo : mono);
    expect(yukle.mock.calls.flat()).toEqual(['a', 'b', 'b']);
  });

  it('eşzamanlı seslendirme ve ön yükleme bir kez okur, geçici hata yinelenebilir', async () => {
    const al = sesOnbellegi();
    const yukle = vi.fn(async () => mono).mockRejectedValueOnce(new Error());
    expect(await Promise.all([al('a', yukle), al('a', yukle)])).toEqual([null, null]);
    expect(await al('a', yukle)).toBe(mono);
    expect(yukle).toHaveBeenCalledTimes(2);
  });
});
