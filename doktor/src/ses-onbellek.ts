/** Kısa kayıtların çözülen PCM verisi MP3'ten çok daha büyüktür.
 * Klinik uzadığında önce en eski kullanılmayan kaydı bırak. Çalmakta olan
 * bir sesin kendi AudioBufferSourceNode'u kaydı bitene dek tutar. */
export function sesOnbellegi(sinir = 96 * 1024 * 1024) {
  const bekleyen = new Map<string, Promise<AudioBuffer | null>>();
  const hazir = new Map<string, AudioBuffer>();
  let toplam = 0;
  const boyut = (b: AudioBuffer) => b.length * b.numberOfChannels * Float32Array.BYTES_PER_ELEMENT;

  function sakla(ad: string, b: AudioBuffer) {
    const boy = boyut(b);
    if (boy > sinir) return;
    for (const [eski, ses] of hazir) {
      if (toplam + boy <= sinir) break;
      hazir.delete(eski);
      toplam -= boyut(ses);
    }
    hazir.set(ad, b);
    toplam += boy;
  }

  return function al(ad: string, yukle: (ad: string) => Promise<AudioBuffer | null>): Promise<AudioBuffer | null> {
    const b = hazir.get(ad);
    if (b) {
      hazir.delete(ad);
      hazir.set(ad, b);
      return Promise.resolve(b);
    }
    const is = bekleyen.get(ad);
    if (is) return is;
    // Ağ hatası sonraki dokunuşta tekrar denenebilir. Aynı anda gelen istekler ortaktır.
    const sonuc = yukle(ad).then(b => {
      if (b) sakla(ad, b);
      return b;
    }).catch(() => null).finally(() => bekleyen.delete(ad));
    bekleyen.set(ad, sonuc);
    return sonuc;
  };
}
