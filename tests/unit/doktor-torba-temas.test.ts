import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { ATES, TEPSI, TORBA, TORBA_DUGMESI, TORBA_KAPALI, TORBA_TABANI, TORBA_TEMAS, torbaAgzi, torbaKaymasi, torbayaMi } from '../../doktor/src/vaka-ates/veri';

// Minik Doktor · Y3 buz torbası komodinde durur (Astra 26 Kasım 16:51 fonu). Telefonda baştan sona oyunda torba Bulut'un yanında havada
// duruyordu; fona komodin geldi. Torbanın kareleri ağızdan asılı çizildiği için her kademenin tabanı başka yükseklikte: kod kareyi
// kademeye göre kaydırır, taban hep komodinin tablasında kalır. Bu test kaymaları çizimlerden ölçer ve fonla karşılaştırır.
const DIZIN = 'assets/doktor/ates';
const KARELER = [...ATES.torba, ATES.torbaKapali];

async function gorunurTaban(ad: string): Promise<number> {
  const { data, info } = await sharp(`${DIZIN}/${ad}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let alt = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 40) alt = y;
  return TORBA.merkez.y - TORBA.boy / 2 + alt * (TORBA.boy / info.width);
}

describe('Y3 buz torbası komodine oturur', () => {
  it('TORBA_TABANI çizimlerin görünür tabanıyla aynı (±2 px)', async () => {
    expect(KARELER.length).toBe(TORBA_TABANI.length);
    expect(TORBA_KAPALI).toBe(KARELER.length - 1);
    for (const [k, ad] of KARELER.entries()) expect(Math.abs(await gorunurTaban(ad) - TORBA_TABANI[k]), ad).toBeLessThanOrEqual(2);
  });

  it('her kademede kaydırılmış taban komodinin tablasında (fonda tabla y 761–779)', async () => {
    const { data, info } = await sharp(`${DIZIN}/ates-fon.webp`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const renk = (x: number, y: number) => { const i = (y * info.width + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
    // tabla açık krem / gölge kahve; mor duvar (mavi > kırmızı) değil
    for (const x of [1340, 1410, 1480]) { const [r, , b] = renk(x, TORBA_TEMAS); expect(r, `x ${x}`).toBeGreaterThan(b); expect(r, `x ${x}`).toBeGreaterThan(200); }
    for (let k = 0; k <= TORBA_KAPALI; k++) expect(TORBA_TABANI[k] + torbaKaymasi(k)).toBe(TORBA_TEMAS);
  });

  it('ağız kademeyle iner; küp her kademede ağza atılabilir, tepsideyken torbaya sayılmaz', () => {
    for (let k = 0; k <= TORBA_KAPALI; k++) {
      expect(torbaAgzi(k).y).toBe(TORBA.agiz.y + torbaKaymasi(k));
      expect(torbayaMi(torbaAgzi(k), k)).toBe(true);
      expect(torbayaMi({ x: torbaAgzi(k).x, y: torbaAgzi(k).y - 20 }, k)).toBe(true);
      for (const p of TEPSI.kupler) expect(torbayaMi(p, k)).toBe(false);
    }
  });

  it('torba düğmesi her kademede torbayı örter (kapak ve başa koyma)', () => {
    const ust = TORBA.merkez.y - TORBA_DUGMESI / 2, alt = TORBA.merkez.y + TORBA_DUGMESI / 2;
    for (let k = 0; k <= TORBA_KAPALI; k++) { expect(torbaAgzi(k).y).toBeGreaterThan(ust); expect(TORBA_TEMAS).toBeLessThan(alt); }
  });
});
