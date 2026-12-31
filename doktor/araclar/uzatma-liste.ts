/**
 * Paket Doktor-Uzatma (kanal 25 Kasım 09:45 ve 15:49 eki): Y2 ve Y5–Y10'a birer yeni adımın çizimleri. Adlar ve tuvaller kanaldaki
 * brief'le birebir; "aynı gövde" kareleri vakanın yakın plan tuvalinde (2048 × 1152), Kino kareleri `kino-kahkaha` ölçüsünde.
 * Kaynak: ekip/doktor/<paket>/uzatma/<ad>.png · hedef: assets/doktor/<klasor>/<ad>.webp. Bağlama: doktor/araclar/bagla-onayli.mts.
 * Bu çizimler vakanın zorunlu listesinde (…_DOSYALAR) DEĞİL: gelmeden vaka eksik sayılmaz; adımın kodu çizim gelince yazılır.
 */
type Tuval = readonly [number, number];
const YAKIN: Tuval = [2048, 1152];
export interface UzatmaPaketi { vaka: string; klasor: string; kaynak: string; tuval: Readonly<Record<string, Tuval>> }
const dizi = (ad: string, n: number, t: Tuval) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${ad}-${i}`, t]));

export const UZATMA: Readonly<Record<string, UzatmaPaketi>> = {
  y2: { vaka: "Mino'nun dişleri", klasor: 'dis', kaynak: 'ekip/doktor/y2/uzatma/', tuval: {
    ...dizi('mino-yakin-sallan', 2, YAKIN), ...dizi('ritim-isik', 3, [240, 240]), 'kino-agiz-ac': [640, 620], 'kino-agiz-gidik': [640, 620] } },
  y5: { vaka: "Pamuk'un hapşırığı", klasor: 'hapsu', kaynak: 'ekip/doktor/y5/uzatma/', tuval: {
    'nane-yaprak': [400, 400], 'nane-yaprak-egik': [400, 400], ...dizi('pamuk-kokla', 2, YAKIN), ...dizi('nane-koku', 2, [300, 300]) } },
  y6: { vaka: "Polly'nin kanadı", klasor: 'kanat', kaynak: 'ekip/doktor/y6/uzatma/', tuval: {
    ...dizi('polly-poz', 2, YAKIN), 'polly-ayna-yansima': [300, 300], ...dizi('kanat-parilti', 2, [240, 240]) } },
  y7: { vaka: "Lokum'un karnı", klasor: 'karin', kaynak: 'ekip/doktor/y7/uzatma/', tuval: {
    ...dizi('battaniye-lokum', 3, YAKIN), 'lokum-esne': YAKIN, 'lokum-uyku': YAKIN } },
  y8: { vaka: "Kuzu'nun dikişi", klasor: 'kuzu', kaynak: 'ekip/doktor/y8/uzatma/', tuval: {
    can: [200, 200], 'can-boyunda': YAKIN, ...dizi('can-cal', 2, [200, 200]), 'kuzu-mutlu-can': [400, 400] } },
  y9: { vaka: "Bulut'un uğur böceği", klasor: 'bocek', kaynak: 'ekip/doktor/y9/uzatma/', tuval: {
    ...dizi('kulak-bant', 3, [300, 120]), 'bulut-bant-mutlu': YAKIN } },
  y10: { vaka: "Mino'nun çıngırağı", klasor: 'cingirak', kaynak: 'ekip/doktor/y10/uzatma/', tuval: {
    ...dizi('mino-dans', 3, YAKIN), ...dizi('alkis-yildiz', 2, [240, 240]) } },
};
export const UZATMA_SAYISI = Object.values(UZATMA).reduce((t, p) => t + Object.keys(p.tuval).length, 0);
