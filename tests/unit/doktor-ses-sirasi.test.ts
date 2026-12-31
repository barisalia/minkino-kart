import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Ses cihazına ve ağa çıkmadan, gerçek yükleme/sıra koduna kontrollü gecikme ver.
let baglam: DenemeBaglami;
let ses: typeof import('../../doktor/src/ses');
const calan: string[] = [];
class DenemeBaglami extends EventTarget {
  state = 'running';
  constructor() { super(); baglam = this; }
  createGain() { return { gain: {}, connect: (hedef: unknown) => hedef }; }
  createDynamicsCompressor() { return { threshold: {}, knee: {}, ratio: {}, attack: {}, release: {}, connect() {} }; }
  decodeAudioData(b: ArrayBuffer) { return Promise.resolve({ ad: new TextDecoder().decode(b), length: 1, numberOfChannels: 1 }); }
  createBufferSource() {
    return { buffer: { ad: '' }, playbackRate: {value:1}, connect: (hedef: unknown) => hedef, stop() {}, start() { calan.push(this.buffer.ad); } };
  }
}
beforeEach(async () => {
  vi.resetModules();
  calan.length = 0;
  vi.stubGlobal('document', new EventTarget());
  vi.stubGlobal('AudioContext', DenemeBaglami);
  vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url)));
  ses = await import('../../doktor/src/ses');
}, 60_000);   // ilk yükleme bilgisayar yoğunken 20 saniyeyi aşabiliyor
afterEach(() => vi.unstubAllGlobals());

describe('Minik Doktor ebeveyn ayarları', () => {
  it('ses düzeyi sıfırken yükleme ve çalma olmaz, oyun beklemez', async () => {
    const { durum } = await import('../../src/engine/ilerleme');
    durum.i.ayarlar.seviye = 0;
    const basladi = vi.fn();
    await ses.sesleriYukle(['lo-canta', 'e-tik', 'kr-bak']);
    ses.dongu('e-tik')();
    ses.efekt('e-tik');
    await ses.konus('lo-canta', basladi);
    expect(basladi).toHaveBeenCalledOnce();
    expect(calan).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('konuşma kapalıyken yalnız efekt duyulur', async () => {
    const { durum } = await import('../../src/engine/ilerleme');
    durum.i.ayarlar.konusma = false;
    await ses.sesleriYukle(['lo-canta', 'e-tik']);
    ses.efekt('lo-canta');
    ses.efekt('e-tik');
    await vi.waitFor(() => expect(calan).toHaveLength(1));
    expect(calan[0]).toContain('e-tik');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('efekt ve müzik kapalıyken konuşma kendi düzeyinde kalır', async () => {
    const { durum } = await import('../../src/engine/ilerleme');
    Object.assign(durum.i.ayarlar,{ efekt:false, muzik:false, seviye:.3 });
    expect(ses.kanalDuzeyi('konusma')).toBe(.3);
    expect(ses.kanalDuzeyi('muzik')).toBe(0);
    ses.efekt('e-tik');
    const ilk = ses.konus('lo-canta');
    await vi.waitFor(() => expect(calan).toHaveLength(1));
    expect(calan[0]).toContain('lo-canta');
    ses.sus();
    await ilk;
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe('Minik Doktor konuşma sırası', () => {
  it('odaya geri dönüldüğünde henüz yüklenmekte olan repliği de durdurur', async () => {
    const ilk = ses.konus('lo-canta');
    ses.sus();
    await ses.sesYukle('lo-canta');
    await Promise.resolve();
    expect(calan).toEqual([]);
    await ilk;
  });
  it('geç gelen eski replik yeni repliği kesmez', async () => {
    let tamamla!: (r: Response) => void;
    vi.mocked(fetch).mockImplementationOnce(() => new Promise<Response>(r => { tamamla = r; }));
    const eski = ses.konus('lo-canta');
    const yeni = ses.konus('lo-cay');
    await vi.waitFor(() => expect(calan).toHaveLength(1));
    tamamla(new Response('eski'));
    await ses.sesYukle('lo-canta');
    await Promise.resolve();
    expect(calan).toHaveLength(1);
    expect(calan[0]).toContain('lo-cay');
    ses.sus();
    await Promise.all([eski, yeni]);
  });
  it('dokunma bekleyen replik iptal edilince ses cihazını beklemeden biter', async () => {
    await ses.sesYukle('lo-canta');
    baglam.state = 'suspended';
    const bitti = vi.fn();
    const oynatma = ses.konus('lo-canta').then(bitti);
    await Promise.resolve();
    ses.sus();
    await vi.waitFor(() => expect(bitti).toHaveBeenCalledOnce(), { timeout: 500 });
    baglam.state = 'running';
    baglam.dispatchEvent(new Event('statechange'));
    await oynatma;
    expect(calan).toEqual([]);
  });
  it('geçici okuma hatası sonraki muayeneyi sessiz bırakmaz', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error('geçici hata'));
    expect(await ses.sesYukle('lo-canta')).toBeNull();
    expect(await ses.sesYukle('lo-canta')).not.toBeNull();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
