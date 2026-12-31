import { ARKA_PLAN_OLAYI } from './yon';

/** Sadece Capacitor kabuğu çağırır. Pencere parametresi tarayıcı ve cihaz olmadan
 * izin gecikmesini ve uygulamanın arka plana geçişini sınamayı sağlar. */
export function yerelMedyaKur(pencere: Window & typeof globalThis) {
  const { HTMLMediaElement, navigator } = pencere;
  let arkada = false;
  const baglamlar = new Set<AudioContext>();
  const duranBaglam = new Set<AudioContext>();
  function baglamiDurdur(c: AudioContext) {
    const durum = c.state as string;
    if (durum !== 'running' && durum !== 'interrupted') return;
    duranBaglam.add(c);
    if (durum === 'running') void c.suspend().catch(() => undefined);
  }
  const AC = pencere.AudioContext;
  if (AC) {
    class IzlenenBaglam extends AC {
      constructor(o?: AudioContextOptions) {
        super(o);
        baglamlar.add(this);
        this.addEventListener('statechange', () => {
          if (this.state === 'closed') {
            baglamlar.delete(this);
            duranBaglam.delete(this);
          } else if (arkada) baglamiDurdur(this);
        });
        if (arkada) baglamiDurdur(this);
      }
    }
    pencere.AudioContext = IzlenenBaglam;
    (pencere as unknown as { webkitAudioContext?: unknown }).webkitAudioContext = IzlenenBaglam;
  }

  const calan = new Set<HTMLMediaElement>();
  const bekleyen = new Map<HTMLMediaElement, Pick<HTMLMediaElement, 'src' | 'srcObject'>>();
  const asilCal = HTMLMediaElement.prototype.play;
  const asilDur = HTMLMediaElement.prototype.pause;
  function unut(this: HTMLMediaElement) {
    if (this.paused || this.ended || this.error) {
      calan.delete(this);
      bekleyen.delete(this);
    }
  }
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
    // Arkada süresi dolan bir ipucunu dönüşte çocuğun yeni seçiminin üstüne çalma.
    if (arkada) {
      // Sonucu izlemeyen tek atımlık efektler genel pencere hatası üretmesin.
      // Bekleyen çağıran ise işlemin iptal edildiğini yine öğrenir.
      const iptal = Promise.reject<void>(new DOMException('Uygulama arka planda', 'AbortError'));
      void iptal.catch(() => undefined);
      return iptal;
    }
    bekleyen.delete(this);
    const sonuc = asilCal.call(this);
    calan.add(this);
    for (const olay of ['ended', 'error', 'emptied']) this.addEventListener(olay, unut);
    void sonuc.catch(() => { if (this.paused) calan.delete(this); });
    return sonuc;
  };
  HTMLMediaElement.prototype.pause = function (this: HTMLMediaElement) {
    // Oyun açıkça durdurmuşsa kabuk eski ipucunu yeniden başlatmasın.
    calan.delete(this);
    bekleyen.delete(this);
    asilDur.call(this);
  };

  const kanallar = new Set<MediaStreamTrack>();
  const susturulan = new Set<MediaStreamTrack>();
  function sustur(t: MediaStreamTrack) {
    if (t.readyState !== 'live') kanallar.delete(t);
    else if (t.enabled) {
      t.enabled = false;
      susturulan.add(t);
    }
  }
  const md = navigator.mediaDevices;
  if (md?.getUserMedia) {
    const asilMik = md.getUserMedia.bind(md);
    md.getUserMedia = async (k?: MediaStreamConstraints) => {
      const akis = await asilMik(k);
      // stop() çağrısı "ended" göndermeyebilir. Biten kanalları biriktirme.
      for (const t of kanallar) if (t.readyState !== 'live') kanallar.delete(t);
      for (const t of akis.getAudioTracks()) {
        if (t.readyState !== 'live') continue;
        kanallar.add(t);
        if (arkada) sustur(t);
      }
      return akis;
    };
  }

  return (yeni: boolean) => {
    if (arkada === yeni) return;
    arkada = yeni;
    if (arkada) {
      for (const t of kanallar) sustur(t);
      for (const m of calan) {
        if (m.paused || m.ended) continue;
        bekleyen.set(m, { src: m.src, srcObject: m.srcObject });
        asilDur.call(m);
      }
      calan.clear();
      for (const c of baglamlar) baglamiDurdur(c);
      try { pencere.speechSynthesis?.cancel(); } catch { /* bazı WebView sürümlerinde yok */ }
    } else {
      for (const t of susturulan) {
        if (t.readyState === 'live') t.enabled = true;
        else kanallar.delete(t);
      }
      susturulan.clear();
      for (const c of baglamlar) if ((c.state as string) === 'interrupted') duranBaglam.add(c);
      for (const c of duranBaglam) if (c.state !== 'closed') void c.resume().catch(() => undefined);
      duranBaglam.clear();
      for (const [m, onceki] of bekleyen) {
        if (m.paused && !m.ended && m.src === onceki.src && m.srcObject === onceki.srcObject) {
          void m.play().catch(() => undefined);
        }
      }
      bekleyen.clear();
    }
    pencere.dispatchEvent(new CustomEvent(ARKA_PLAN_OLAYI, { detail: { arkada } }));
  };
}
