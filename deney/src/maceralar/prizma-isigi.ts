type Nokta = [number, number];

export const prizmaCam = { x: 447, y: 302, en: 120, boy: 106 };
export const aynaMerkezi: Nokta = [323, 391];

/** Işının cam yüzeyine değdiği yer. Açı ve sınırlar üçgenin çizildiği kamera düzlemindedir. */
function kesisim(bas: Nokta, aci: number, a: Nokta, b: Nokta): Nokta {
  const dx = Math.cos(aci),
    dy = Math.sin(aci);
  const kenarX = b[0] - a[0],
    kenarY = b[1] - a[1];
  const uzaklik = ((a[0] - bas[0]) * kenarY - (a[1] - bas[1]) * kenarX) / (dx * kenarY - dy * kenarX);
  return [bas[0] + dx * uzaklik, bas[1] + dy * uzaklik];
}

function kirilma(gelen: number, a: Nokta, b: Nokta, indisOrani: number) {
  let normal = Math.atan2(a[0] - b[0], b[1] - a[1]);
  if (Math.cos(gelen - normal) < 0) normal += Math.PI;
  return normal + Math.asin(indisOrani * Math.sin(gelen - normal));
}

export function prizmaYolu(egim: number, indis = 1.51872) {
  const { x, y, en, boy } = prizmaCam;
  const kosinus = Math.cos(egim),
    sinus = Math.sin(egim);
  const kose = (dx: number, dy: number): Nokta => [
    x + dx * kosinus - dy * sinus,
    y + dx * sinus + dy * kosinus,
  ];
  const tepe = kose(0, -boy / 2),
    sol = kose(-en / 2, boy / 2),
    sag = kose(en / 2, boy / 2);
  const gelen = -0.72;
  const giris = kesisim(aynaMerkezi, gelen, sol, tepe);
  const icAci = kirilma(gelen, sol, tepe, 1 / indis);
  const cikis = kesisim(giris, icAci, tepe, sag);
  const disAci = kirilma(icAci, tepe, sag, indis);
  return { giris, cikis, disAci };
}

// SCHOTT N-BK7 camının kırılma indisleri (706,5 ile 404,7 nm arası).
// Oyun renklerin yayılmasını görünür kılar; ortadaki ışının gerçek yönü korunur.
const tayfIndisleri = [1.51289, 1.51432, 1.51673, 1.51872, 1.52238, 1.52668, 1.53024];
export const perdeIzi = { x: 635, en: 98, orta: 312, tolerans: 11 };
export function prizmaTayfi(egim: number) {
  const yol = prizmaYolu(egim);
  const perdeY = (isin: ReturnType<typeof prizmaYolu>) =>
    isin.cikis[1] + (perdeIzi.x - isin.cikis[0]) * Math.tan(isin.disAci);
  const orta = perdeY(yol);
  const sinirlar = tayfIndisleri.map((indis) => {
    const isin = prizmaYolu(egim, indis);
    return { cikis: isin.cikis, y: orta + (perdeY(isin) - orta) * 13 };
  });
  return { ...yol, orta, sinirlar };
}
