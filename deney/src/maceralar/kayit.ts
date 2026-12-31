import bolumler from './bolumler.json';
import sozler from './sozler.json';
import type { Sayfa } from '../defter/kayit';

export { bolumler };
export type Macera = (typeof bolumler)[number];
export const metin = (ad: string) => (sozler as Record<string, string>)[ad] ?? '';
export const kayitId = 'minkino-deney-maceralari-v1';
export type Ilerleme = Record<string, string[]>;
export function oku(ham: string | null): Ilerleme {
  let veri: Record<string, unknown> = {};
  try {
    veri = JSON.parse(ham ?? '{}') ?? {};
  } catch {
    return {};
  }
  const sonuc: Ilerleme = {};
  for (const b of bolumler) {
    const d = veri[b.id];
    if (Array.isArray(d)) sonuc[b.id] = b.deneyler.map((e) => e.id).filter((id) => d.includes(id));
  }
  return sonuc;
}
let oturum: Ilerleme = {};
export function kayit(): Ilerleme {
  try {
    const veri = oku(localStorage.getItem(kayitId));
    for (const [id, bitmis] of Object.entries(oturum))
      veri[id] = [...new Set([...(veri[id] ?? []), ...bitmis])];
    return veri;
  } catch {
    return oturum;
  }
}
const oturumTahminleri = new Map<string, string>();
export function sonTahmin(d: Macera['deneyler'][number]): string | undefined {
  let secim = oturumTahminleri.get(d.id);
  try {
    secim = localStorage.getItem(kayitId + '-tahmin-' + d.id) ?? secim;
  } catch {
    /* oturum kaydı */
  }
  return secim && d.tahmin.includes(secim) ? secim : undefined;
}
export function tamamla(b: Macera, i: number, tahmin: string) {
  const k = kayit(),
    biten = k[b.id] ?? [];
  if (!biten.includes(b.deneyler[i].id)) biten.push(b.deneyler[i].id);
  k[b.id] = biten;
  oturum = k;
  const d = b.deneyler[i];
  oturumTahminleri.set(d.id, tahmin);
  try {
    localStorage.setItem(kayitId, JSON.stringify(k));
    localStorage.setItem(kayitId + '-tahmin-' + d.id, tahmin);
  } catch {
    /* oturum kaydı */
  }
}
const alinanCikartmalar = new Set<string>();
let sonDeney: string | undefined;
export function duragiHatirla(deneyId: string) {
  sonDeney = deneyId;
  try {
    localStorage.setItem(kayitId + '-son-durak', deneyId);
  } catch {
    /* oturumda kalır */
  }
}
export function devamDuragi() {
  let id = sonDeney;
  try {
    id = localStorage.getItem(kayitId + '-son-durak') ?? id;
  } catch {
    /* oturumda kalır */
  }
  const k = kayit();
  const bolum =
    bolumler.find((b) => !cikartmasiVar(b) && b.deneyler.some((d) => d.id === id)) ??
    bolumler.find((b) => k[b.id]?.length && !cikartmasiVar(b));
  if (!bolum || cikartmasiVar(bolum)) return;
  const biten = k[bolum.id] ?? [];
  const deney =
    bolum.deneyler.find((d) => d.id === id && !biten.includes(d.id)) ??
    bolum.deneyler.find((d) => !biten.includes(d.id));
  // Dört deney bittiyse sonraki gerçek durak çocuğun hediyeyi yaptığı finaldir.
  return { bolum, deney };
}
function cikartmaAnahtari(b: Macera) {
  return kayitId + '-cikartma-' + b.id;
}
export function cikartmaVer(b: Macera) {
  const biten = kayit()[b.id] ?? [];
  if (!b.deneyler.every((d) => biten.includes(d.id))) return;
  alinanCikartmalar.add(b.id);
  try {
    localStorage.setItem(cikartmaAnahtari(b), '1');
  } catch {
    /* Oyun bu oturumda devam eder. */
  }
}
export function cikartmasiVar(b: Macera) {
  if (alinanCikartmalar.has(b.id)) return true;
  try {
    return localStorage.getItem(cikartmaAnahtari(b)) === '1';
  } catch {
    return false;
  }
}
export function maceraSayfalari(k: Ilerleme): Sayfa[] {
  return bolumler
    .filter((b) => cikartmasiVar(b) && b.deneyler.every((e) => k[b.id]?.includes(e.id)))
    .map((b) => ({
      id: 'macera-' + b.id,
      tur: 'macera',
      baslik: b.ad,
      resim: b.cikartma,
      bilim: { metin: metin('ma-' + b.deneyler[0].id + '-bilim'), ses: 'ma-' + b.deneyler[0].id + '-bilim' },
      dolu: true,
      yildiz: 3,
      yol: [],
      renkler: [],
    }));
}
