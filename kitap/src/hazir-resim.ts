/**
 * Açık sayfanın iki komşusunun resimlerini önceden indirip çözer (bütün kitabı değil). Sayfa kurulurken resmin kendisi buradan alınır:
 * aynı adresle yeni bir resim açmak onu yeniden isteyip çözdürebiliyor, sayfa bir an boş görünüyordu.
 * Hazır olmayan resim çevirmeyi en çok kısa bir süre bekletir, gelmeyen resim kitabı kilitlemez.
 */
export class HazirResimler {
  private tutulan = new Map<number, { resimler: [url: string, resim: HTMLImageElement][]; hazir: boolean; is: Promise<void> }>();

  /** `sayfalar`: hazır durması istenenler, önce gereken başta. Listede olmayanlar bırakılır. Adres listesinde aynı resim kaç kez geçiyorsa o kadar kopya hazırlanır. */
  tut(sayfalar: number[], adresler: (sayfa: number) => string[]) {
    for (const n of [...this.tutulan.keys()]) if (!sayfalar.includes(n)) this.tutulan.delete(n);
    for (const n of sayfalar) {
      if (this.tutulan.has(n)) continue;
      const resimler = adresler(n).map((u): [string, HTMLImageElement] => {
        const i = new Image();
        i.decoding = 'sync';
        i.src = u;
        return [u, i];
      });
      const k = { resimler, hazir: false, is: Promise.resolve() };
      k.is = Promise.all(resimler.map(([, i]) => i.decode().catch(() => undefined))).then(() => {
        k.hazir = true;
      });
      this.tutulan.set(n, k);
    }
  }

  /** Sayfanın bu adresli resmini verir (her kopya bir kez verilir); yoksa yenisini açar */
  al(sayfa: number, url: string): HTMLImageElement {
    const l = this.tutulan.get(sayfa)?.resimler;
    const n = l?.findIndex(([u]) => u === url) ?? -1;
    if (l && n >= 0) return l.splice(n, 1)[0][1];
    const i = new Image();
    i.src = url;
    return i;
  }

  hazirMi(sayfa: number): boolean {
    return this.tutulan.get(sayfa)?.hazir ?? true;
  }

  /** Sayfa hazır olunca ya da en çok `ms` sonra döner */
  async bekle(sayfa: number, ms: number): Promise<void> {
    const k = this.tutulan.get(sayfa);
    if (!k || k.hazir) return;
    let saat = 0;
    await Promise.race([k.is, new Promise<void>((r) => (saat = window.setTimeout(r, ms)))]);
    window.clearTimeout(saat);
  }

  /** Resimleri alınmış sayfayı (vazgeçilen çevirme) ya da hepsini bırakır */
  birak(sayfa?: number) {
    if (sayfa === undefined) this.tutulan.clear();
    else this.tutulan.delete(sayfa);
  }
}
