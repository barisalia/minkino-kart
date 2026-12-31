/**
 * İlk cümle yarışı (kalite denetimi 2026-10-16, K1): açılışta manifest ya da ses motoru hazır olmadan gelen cümle,
 * kaydı olduğu hâlde cihazın robot sesiyle okunuyordu (Pasta, Dedektif, Banyo, Elektrik). Kayıt varsa her zaman
 * kayıt çalar; motor hiç açılmazsa cümle sessiz geçer, robot sese hiç düşmez.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const KAYITLI = 'Yeni bir vaka var!';
const KAYITSIZ = 'Bu cümlenin kaydı yok.';

/** Sahte ses motoru: durumu test değiştirir; çalınan kayıtlar `calinan`a yazılır. */
const motor = vi.hoisted(() => {
  const dinleyiciler = new Set<() => void>();
  const m = {
    var: true,
    state: 'running' as AudioContextState,
    calinan: [] as number[],
    ctx: null as unknown,
    durumDegistir(s: AudioContextState) {
      m.state = s;
      dinleyiciler.forEach((f) => f());
    },
    sifirla() {
      m.var = true;
      m.state = 'running';
      m.calinan = [];
      dinleyiciler.clear();
    },
  };
  const dugum = () => ({ connect: () => undefined, disconnect: () => undefined, gain: { value: 1 } });
  m.ctx = {
    get state() {
      return m.state;
    },
    currentTime: 0,
    addEventListener: (_: string, f: () => void) => dinleyiciler.add(f),
    removeEventListener: (_: string, f: () => void) => dinleyiciler.delete(f),
    decodeAudioData: async () => ({ duration: 0.4 }),
    createGain: dugum,
    createBufferSource() {
      const src = {
        ...dugum(),
        buffer: null,
        playbackRate: { value: 1 },
        onended: null as null | (() => void),
        start() {
          m.calinan.push(Date.now());
          setTimeout(() => src.onended?.(), 400);
        },
        stop() {
          src.onended?.();
        },
      };
      return src;
    },
  };
  return m;
});

vi.mock('../../src/audio/motor', () => ({
  baglam: () => (motor.var ? motor.ctx : null),
  sesMotorunuAc: () => {
    motor.var = true;
    return motor.ctx;
  },
  konusmaCikisi: () => (motor.var ? { connect: () => undefined } : null),
  muzikKis: () => undefined,
}));

async function yukle() {
  vi.resetModules();
  const k = await import('../../src/audio/konusma');
  const { durum } = await import('../../src/engine/ilerleme');
  durum.i.ayarlar.konusma = true;
  return k;
}

// Yük altında (başka testler / derleme aynı anda) ilk `import('konusma')` dönüşümü 5 sn'yi aşıyordu; zaman aşımına
// düşen test arka planda sürüp sonraki testin sahte Audio'sunu çağırıyor, zincirleme "play 3 kez" hataları çıkıyordu.
// Modüller bir kez önceden ısıtılır (dönüşüm önbelleğe girer, resetModules önbelleği silmez) ve süre geniş tutulur.
describe('ilk cümle: kayıt varken robot ses yok (K1)', { timeout: 20000 }, () => {
  beforeAll(async () => {
    await import('../../src/audio/konusma');
    await import('../../src/engine/ilerleme');
  }, 60000);
  const speak = vi.fn((u: { onend?: () => void }) => setTimeout(() => u.onend?.(), 300));
  let manifestGecikme = 800;
  beforeEach(() => {
    vi.useFakeTimers();
    motor.sifirla();
    speak.mockClear();
    manifestGecikme = 800;
    if (typeof window === 'undefined') vi.stubGlobal('window', globalThis);
    vi.stubGlobal('speechSynthesis', { speak, cancel: vi.fn(), getVoices: () => [] });
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        constructor(public text: string) {}
      },
    );
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        url.endsWith('manifest.json')
          ? new Promise((coz) => setTimeout(() => coz({ ok: true, json: async () => ({ ses_id: 'x', dosyalar: { [KAYITLI]: 'a.mp3' } }) }), manifestGecikme))
          : Promise.resolve({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) }),
      ),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('manifest geç gelse de ilk cümle kayıttan çalar', async () => {
    const { konus } = await yukle();
    let bitti = false;
    void konus(KAYITLI).then(() => (bitti = true));
    await vi.advanceTimersByTimeAsync(700);
    expect(motor.calinan).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1500);
    expect(motor.calinan).toHaveLength(1);
    expect(bitti).toBe(true);
    expect(speak).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledWith('./ses/manifest.json');
    expect(fetch).toHaveBeenCalledWith('./ses/a.mp3');
  });

  it('İngilizce menü çevrilmiş başlığın kaydını kendi dizininden çalar', async () => {
    vi.stubGlobal('localStorage', { getItem: (id: string) => id === 'minkino-dil' ? 'en' : null });
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ dosyalar: { Activities: 'activities.mp3' } }));
    const { konus, konusmaAni } = await yukle();
    const okuma = konus('Etkinlikler');
    await vi.advanceTimersByTimeAsync(50);
    expect(konusmaAni()).toMatchObject({ kaynak: 'kayit', metin: 'Activities' });
    expect(motor.calinan).toHaveLength(1);
    expect(vi.mocked(fetch).mock.calls).toEqual([['./ses/en/manifest.json'], ['./ses/en/activities.mp3']]);
    expect(speak).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(500);
    await okuma;
  });

  it.each(['matematik/', 'deney/index.html', 'hazirlik/', 'muzik-odasi/', 'doktor/index.html'])('İngilizce %s ortak ses kitaplığına ulaşır', async (sayfa) => {
    vi.stubGlobal('localStorage', { getItem: (id: string) => id === 'minkino-dil' ? 'en' : null });
    vi.stubGlobal('location', { pathname: '/' + sayfa, search: '' });
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ dosyalar: { 'Your turn!': 'your-turn.mp3' } }));
    const { konus } = await yukle();
    const okuma = konus('Your turn!');
    await vi.advanceTimersByTimeAsync(550);
    await okuma;
    expect(vi.mocked(fetch).mock.calls).toEqual([['../ses/en/manifest.json'], ['../ses/en/your-turn.mp3']]);
    expect(motor.calinan).toHaveLength(1);
  });

  it('aynı repliği söyleyen çocukların ve öğretmenin İngilizce kayıtlarını karıştırmaz', async () => {
    vi.stubGlobal('localStorage', { getItem: (id: string) => id === 'minkino-dil' ? 'en' : null });
    vi.stubGlobal('location', { pathname: '/hazirlik/index.html', search: '' });
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ dosyalar: { 'La. La.': 'yedek.mp3' }, oyunlar: {
      'hazirlik/kino': { dosyalar: { 'La. La.': 'kino/la.mp3' } },
      'hazirlik/zipzip': { dosyalar: { 'La. La.': 'zipzip/la.mp3' } },
      'hazirlik/ogretmen': { dosyalar: { 'La. La.': 'ogretmen/la.mp3' } },
    }}));
    const { konus } = await yukle();
    for (const karakter of ['kino','zipzip','ogretmen']) {
      const okuma = konus('La. La.', { karakter });
      await vi.advanceTimersByTimeAsync(550);
      await okuma;
      expect(fetch).toHaveBeenLastCalledWith('../ses/en/'+karakter+'/la.mp3');
    }
    expect(motor.calinan).toHaveLength(3);
    const { kayitVar } = await import('../../src/audio/kayit');
    expect(kayitVar('La. La.', { karakter: 'lokum' })).toBe(false);
  });

  it('İngilizce kayıt bulunamadığında yedek dizinde de sadece İngilizce arar', async () => {
    vi.stubGlobal('localStorage', { getItem: (id: string) => id === 'minkino-dil' ? 'en' : null });
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 404 }));
    await yukle();
    const { sesKokuAyarla, hamKayit } = await import('../../src/audio/kayit');
    sesKokuAyarla('../ses', './ses/');
    expect(await hamKayit('Activities')).toBeNull();
    expect(vi.mocked(fetch).mock.calls).toEqual([['../ses/en/manifest.json'], ['./ses/en/manifest.json']]);
  });

  it.each(['running', 'suspended'] as const)('iPad: motor %s iken ilk kayıt doğrudan çalar ve durdurulabilir', async (state) => {
    vi.stubGlobal('location', { protocol: 'capacitor:', search: '' });
    motor.state = state;
    const pause = vi.fn();
    const play = vi.fn().mockResolvedValue(undefined);
    const audio = vi.fn(function () { return { play, pause }; });
    vi.stubGlobal('Audio', audio);
    const { konus, sus } = await yukle();
    const okuma = konus(KAYITLI);
    await vi.advanceTimersByTimeAsync(manifestGecikme + 5);
    expect(audio).toHaveBeenCalledWith('./ses/a.mp3');
    expect(play).toHaveBeenCalledTimes(1);
    expect(motor.calinan).toHaveLength(0);
    sus();
    await okuma;
    expect(pause).toHaveBeenCalled();
    expect(speak).not.toHaveBeenCalled();
  });

  it.each([300, 2000])('iPad: bağlam yoksa reddedilen kayıt %i ms sonra ilk dokunuşta bir kez denenir', async gecikme => {
    vi.stubGlobal('location', { protocol: 'capacitor:', search: '' });
    const hedef = new EventTarget();
    vi.stubGlobal('window', Object.assign(hedef, { speechSynthesis, SpeechSynthesisUtterance }));
    motor.var = false;
    const play = vi.fn().mockRejectedValueOnce(new Error('NotAllowedError')).mockResolvedValue(undefined);
    vi.stubGlobal('Audio', vi.fn(function () { return { play, pause: vi.fn() }; }));
    const { konus, sus } = await yukle();
    const okuma = konus(KAYITLI);
    await vi.advanceTimersByTimeAsync(manifestGecikme + gecikme);
    expect(play).toHaveBeenCalledTimes(1);
    hedef.dispatchEvent(new Event('pointerup'));
    hedef.dispatchEvent(new Event('pointerup'));
    await vi.advanceTimersByTimeAsync(20);
    expect(play).toHaveBeenCalledTimes(2);
    expect(speak).not.toHaveBeenCalled();
    sus();
    await okuma;
  });

  it('iPad: doğrudan oynatma reddedilirse aynı kaydı açık motorda çalar', async () => {
    vi.stubGlobal('location', { protocol: 'capacitor:', search: '' });
    const play = vi.fn().mockRejectedValue(new Error('Oynatma reddedildi'));
    vi.stubGlobal('Audio', vi.fn(function () { return { play, pause: vi.fn() }; }));
    const { konus } = await yukle();
    const okuma = konus(KAYITLI);
    await vi.advanceTimersByTimeAsync(manifestGecikme + 500);
    await okuma;
    expect(play).toHaveBeenCalledTimes(1);
    expect(motor.calinan).toHaveLength(1);
    expect(speak).not.toHaveBeenCalled();
  });

  it('iPad: kitap vurgusu durmuş motordan bağımsız olarak kaydı izler', async () => {
    vi.stubGlobal('location', { protocol: 'capacitor:', search: '' });
    motor.state = 'suspended';
    const ses = { currentTime: 0, onended: null as (() => void) | null, play: vi.fn().mockResolvedValue(undefined), pause: vi.fn() };
    vi.stubGlobal('Audio', vi.fn(function () { return ses; }));
    vi.stubGlobal('requestAnimationFrame', (cb: () => void) => setTimeout(cb, 16));
    vi.stubGlobal('cancelAnimationFrame', clearTimeout);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({
      satirlar: { 'anlatici|Merhaba Mino': { d: 'anlatici/merhaba.mp3', k: [0, 400], s: 900 } },
    }) }));
    await yukle();
    const { satirSoyle } = await import('../../kitap/src/kitap-ses');
    const kelime = vi.fn();
    const okuma = satirSoyle('anlatici', 'Merhaba Mino', { iptal: () => false, kelime });
    await vi.advanceTimersByTimeAsync(32);
    expect(ses.play).toHaveBeenCalledTimes(1);
    expect(kelime).toHaveBeenLastCalledWith(0);
    ses.currentTime = 0.5;
    await vi.advanceTimersByTimeAsync(32);
    expect(kelime).toHaveBeenLastCalledWith(1);
    ses.onended?.();
    await expect(okuma).resolves.toBe('kayit');
  });

  it('ses motoru biraz sonra açılırsa (ilk dokunuş) beklenir, kayıt çalar', async () => {
    manifestGecikme = 10;
    motor.state = 'suspended';
    const { konus } = await yukle();
    void konus(KAYITLI);
    await vi.advanceTimersByTimeAsync(600);
    expect(motor.calinan).toHaveLength(0);
    motor.durumDegistir('running');
    await vi.advanceTimersByTimeAsync(50);
    expect(motor.calinan).toHaveLength(1);
    expect(speak).not.toHaveBeenCalled();
  });

  it('motor hiç açılmazsa kayıtlı cümle sessiz geçer, robot sese düşmez; sonraki cümle beklemez', async () => {
    manifestGecikme = 10;
    motor.var = false;
    motor.state = 'suspended';
    const { konus } = await yukle();
    let bitti = false;
    void konus(KAYITLI).then(() => (bitti = true));
    await vi.advanceTimersByTimeAsync(4000);
    expect(bitti).toBe(true);
    expect(speak).not.toHaveBeenCalled();
    expect(motor.calinan).toHaveLength(0);
    // ikinci cümle: bir daha 1.5 sn beklenmez
    let ikinci = false;
    void konus(KAYITLI).then(() => (ikinci = true));
    await vi.advanceTimersByTimeAsync(1600);
    expect(ikinci).toBe(true);
    expect(speak).not.toHaveBeenCalled();
  });

  it('sessiz geçen cümlenin ortasında çocuk dokunursa kayıt hemen başlar', async () => {
    manifestGecikme = 10;
    motor.state = 'suspended';
    const { konus } = await yukle();
    void konus(KAYITLI);
    await vi.advanceTimersByTimeAsync(1700); // 1.5 sn beklendi, sessiz parça sürüyor
    expect(motor.calinan).toHaveLength(0);
    motor.durumDegistir('running');
    await vi.advanceTimersByTimeAsync(20);
    expect(motor.calinan).toHaveLength(1);
    expect(speak).not.toHaveBeenCalled();
  });

  it('kaçan açılış cümlesi ilk dokunuşta (6 sn içinde) bir kez kayıttan söylenir', async () => {
    manifestGecikme = 10;
    motor.state = 'suspended';
    const { konus } = await yukle();
    await Promise.all([konus(KAYITLI), vi.advanceTimersByTimeAsync(4000)]);
    expect(motor.calinan).toHaveLength(0);
    motor.durumDegistir('running');
    await vi.advanceTimersByTimeAsync(300);
    expect(motor.calinan).toHaveLength(0); // oyunun kendi cümlesine yol verilir
    await vi.advanceTimersByTimeAsync(200);
    expect(motor.calinan).toHaveLength(1);
    motor.durumDegistir('suspended');
    motor.durumDegistir('running');
    await vi.advanceTimersByTimeAsync(1000);
    expect(motor.calinan).toHaveLength(1);
    expect(speak).not.toHaveBeenCalled();
  });

  it('kaydı olmayan cümle yine cihaz sesine düşer', async () => {
    manifestGecikme = 10;
    const { konus } = await yukle();
    void konus(KAYITSIZ);
    await vi.advanceTimersByTimeAsync(500);
    expect(speak).toHaveBeenCalledTimes(1);
    expect(motor.calinan).toHaveLength(0);
  });

  it('manifest hiç gelmezse en çok 1.5 sn beklenir', async () => {
    manifestGecikme = 60_000;
    const { konus } = await yukle();
    void konus(KAYITSIZ);
    await vi.advanceTimersByTimeAsync(1400);
    expect(speak).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(400);
    expect(speak).toHaveBeenCalledTimes(1);
  });
});
