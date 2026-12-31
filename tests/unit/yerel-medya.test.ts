import { describe, expect, it, vi } from 'vitest';
import { yerelMedyaKur } from '../../src/kabuk/yerel-medya';
import { ARKA_PLAN_OLAYI } from '../../src/kabuk/yon';

function kur() {
  class Ses extends EventTarget {
    src = 'civciv.mp3';
    srcObject = null;
    paused = true;
    ended = false;
    adet = 0;
    async play() { this.paused = false; this.adet++; }
    pause() { this.paused = true; }
  }
  class Baglam extends EventTarget {
    state = 'running';
    async suspend() { this.state = 'suspended'; }
    async resume() { this.state = 'running'; }
    close() { this.state = 'closed'; this.dispatchEvent(new Event('statechange')); }
  }
  class Kanal extends EventTarget {
    readyState = 'live';
    constructor(public enabled = true) { super(); }
    stop() { this.readyState = 'ended'; }
  }
  const acik = new Kanal(), kapali = new Kanal(false);
  const akis = { getAudioTracks: () => [acik, kapali] };
  const getUserMedia = vi.fn(async () => akis);
  const cihaz = { getUserMedia: () => getUserMedia() };
  const iptal = vi.fn();
  const degisim: boolean[] = [];
  const pencere = Object.assign(new EventTarget(), {
    HTMLMediaElement: Ses, AudioContext: Baglam,
    navigator: { mediaDevices: cihaz }, speechSynthesis: { cancel: iptal },
  });
  pencere.addEventListener(ARKA_PLAN_OLAYI, e => degisim.push((e as CustomEvent).detail.arkada));
  const arka = yerelMedyaKur(pencere as unknown as Window & typeof globalThis);
  return { arka, acik, kapali, cihaz, getUserMedia, iptal, degisim, Ses, Baglam: pencere.AudioContext };
}

describe('Uygulama arka plandayken', () => {
  it('izin istemez, dönüşte önceden kapalı mikrofonu açmaz', async () => {
    const { arka, acik, kapali, cihaz, getUserMedia } = kur();
    arka(true);
    arka(false);
    expect(getUserMedia).not.toHaveBeenCalled();
    await cihaz.getUserMedia();
    arka(true);
    expect(acik.enabled).toBe(false);
    arka(false);
    expect(acik.enabled).toBe(true);
    expect(kapali.enabled).toBe(false);
    expect(getUserMedia).toHaveBeenCalledTimes(1);
  });

  it('izin cevabı geç geldiyse açık kanalı uygulamaya vermeden önce susturur', async () => {
    const { arka, acik, kapali, cihaz } = kur();
    const izin = cihaz.getUserMedia();
    arka(true);
    await izin;
    expect(acik.enabled).toBe(false);
    acik.stop();
    arka(false);
    expect(acik.enabled).toBe(false);
    expect(kapali.enabled).toBe(false);
  });

  it('yinelenen arka plan olayı durdurduğu konuşmayı, sesi ve müziği unutmaz', async () => {
    const { arka, Ses, Baglam, iptal, degisim } = kur();
    const ses = new Ses(), muzik = new Baglam(), sessiz = new Baglam();
    await sessiz.suspend();
    await ses.play();
    arka(true);
    arka(true);
    expect(ses.paused).toBe(true);
    expect(muzik.state).toBe('suspended');
    arka(false);
    arka(false);
    expect(muzik.state).toBe('running');
    expect(sessiz.state).toBe('suspended');
    expect(ses.adet).toBe(2);
    expect(iptal).toHaveBeenCalledTimes(1);
    expect(degisim).toEqual([true, false]);
  });

  it('oyunun kapattığı sesi, değiştirdiği kaynağı veya kapalı bağlamı başlatmaz', async () => {
    const { arka, Ses, Baglam } = kur();
    const iptal = new Ses(), farkli = new Ses(), bos = new Ses(), baglam = new Baglam();
    for (const ses of [iptal, farkli, bos]) await ses.play();
    arka(true);
    iptal.pause();
    farkli.src = 'baska.mp3';
    bos.dispatchEvent(new Event('emptied'));
    baglam.close();
    arka(false);
    expect([iptal.adet, farkli.adet, bos.adet]).toEqual([1, 1, 1]);
    expect(baglam.state).toBe('closed');
  });

  it('arkada süresi dolan sesi dönüşte kuyruğa eklemez', async () => {
    const { arka, Ses } = kur();
    arka(true);
    const ses = new Ses();
    await expect(ses.play()).rejects.toMatchObject({ name: 'AbortError' });
    arka(false);
    expect(ses.adet).toBe(0);
  });

  it('aynı ses iki kere durup devam eder, bitmiş ses sonraki dönüşte çalmaz', async () => {
    const { arka, Ses } = kur();
    const ses = new Ses();
    await ses.play();
    arka(true);
    arka(false);
    arka(true);
    arka(false);
    ses.ended = true;
    ses.dispatchEvent(new Event('ended'));
    arka(true);
    arka(false);
    expect(ses.adet).toBe(3);
  });
});
