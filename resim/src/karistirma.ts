/** Karıştırma: kaşık parmağın döndüğü yerde döner; kâse parmakla sallanır. Hangisi olacağını çocuğun ilk tuttuğu şey belirler. İkisi de aynı karışma karelerini ilerletir. */
import { ACI_BAS, ACI_SON, KALKIK, KASIK_BOY, Kase, aciKaresi, karma, kasikDurusu, klipler, type Rgb } from './kase';
import { arkaGizle, kasik, kasikGelsin, kasikUcur, kaseler } from './masa';
import { ara, herKare, nokta, oynat, sahne, type Nokta } from './sahne';
import { efekt, efektDur } from './ses';

export type Kip = 'kasik' | 'salla';
/** Çocuk bu kadar çevirince gerisini kaşık kendi tamamlar (iki tura yakın). */
const YETER = ACI_BAS + 640;
/** Karışması için kâsenin yana gideceği toplam yol. */
const YOL = 1450, KAY = 54;
/** Yalnız dokunan çocukta her dokunuş işin üçte birinden çoğudur: kaşık hızla döner, kâse kendi sallanır, renk bir adım değişir. */
const DOKUN_ACI = 225, DOKUN_YOL = 490, KIPIR = 14;

interface Is { kase: Kase; kip: Kip; c: Rgb; bitti: (karisti: boolean) => void; hazir: boolean; basladi: boolean; bitiyor: boolean }
let is: Is | undefined, simdi = 0;
const tutus = new Map<number, { n: Nokta; a: number; kay: number; gezdi: number }>();
let aci = ACI_BAS, hedefAci = ACI_BAS, birakis = 0, sonDonus = -1e9, kayma = 0, hedefKay = 0, egim = 0, yol = 0, gorunenYol = 0;
/** Ne kadarı karıştı (0–1); el ve söz buna bakar. */
export const ilerleme = () => (!is ? 0 : is.kip === 'kasik' ? (aci - ACI_BAS) / (YETER - ACI_BAS) : yol / YOL);
export const karisiyor = () => !!is?.basladi;
/** Çocuğun seçtiği yol; daha başlamadıysa yoktur. */
export const secilenKip = (): Kip | undefined => (is?.basladi ? is.kip : undefined);
/** Parmağın kâseyi ya da kaşığı en son oynattığı an. */
let hareket = 0; export const sonHareket = () => hareket;
/** Hızlı sallanınca boya bir kez dışarı sıçrar. */
export const sallama: { sicra?: (r: Rgb, k: Kase) => void } = {};
let sicradi = false;

const merkez = (k: Kase) => k.sahnede({ x: 961, y: 660 });
const parmakAcisi = (n: Nokta, k: Kase) => { const m = merkez(k); return (Math.atan2((n.y - m.y) / 0.6, n.x - m.x) * 180) / Math.PI; };
const sar = (a: number) => ((a + 540) % 360 + 360) % 360 - 180;

/** Karışana kadar bekler; karıştırmadan önce bir boya daha dökülürse false. Kaşık ve kâse sırayla parlar, önce `oneri`. `renk`: kâsedeki iki boya ve çıkacak renk. */
export function karistir(kase: Kase, oneri: Kip, renk: readonly [Rgb, Rgb, Rgb]) {
  aci = hedefAci = ACI_BAS; kayma = hedefKay = egim = yol = gorunenYol = 0; tutus.clear(); sicradi = false; for (let i = 0; i < 8; i++) void klipler.kar.iste(2 + i);
  sahne.style.setProperty('--kac', '4'); kasik.parla(true, oneri === 'kasik' ? 0 : 2); kase.parla(true, oneri === 'kasik' ? 2 : 0);
  return new Promise<boolean>((bitti) => { is = { kase, kip: oneri, c: renk[2], bitti, hazir: false, basladi: false, bitiyor: false }; kase.siradaki = renk; });
}
/** Çocuk karıştırmaya başlamadan bir boya daha dökecek: kâsedeki iki boya kavanoz gelirken birbirine karışır. */
export function karistirmadan() {
  const s = is; if (!s || s.basladi) return false; is = undefined; tutus.clear(); hedefKay = 0; s.kase.koy(0, 0); kasik.parla(false); s.kase.parla(false); const [a, b, c] = s.kase.siradaki!; void oynat(300, (p) => s.kase.renkle([karma(a, c, p), karma(b, c, p), c])); s.bitti(false); return true;
}
/** Kaşığa ya da karışacak kâseye basıldı mı; basıldıysa işi başlatır. */
export function karistirmaBas(e: PointerEvent, kasikta = false) {
  if (!is || is.bitiyor) return false; const n = nokta(e), { kase } = is;
  if (!is.basladi) { if (!kasikta && !kase.icinde(n, 36)) return false; is.kip = kasikta ? 'kasik' : 'salla'; kasik.parla(false); kase.parla(false); } const { kip } = is;
  if (!kasikta && !kase.icinde(n, 36) && !(kip === 'kasik' && is.hazir && kasikYakin(n, kase))) return false; if (kasikta && kip !== 'kasik') return false;
  sahne.setPointerCapture?.(e.pointerId);
  if (kip === 'salla') { if (!is.basladi) void sallaBasla(is); tutus.set(e.pointerId, { n, a: 0, kay: n.x - hedefKay / 0.85, gezdi: 0 }); return true; }
  const a = parmakAcisi(n, kase); tutus.set(e.pointerId, { n, a, kay: sar(a - hedefAci), gezdi: 0 }); if (!is.basladi) void kasikBasla(is); return true;
}
async function sallaBasla(s: Is) { s.basladi = true; const i = Math.round(aciKaresi(ACI_BAS)); await klipler.kar.iste(i); s.kase.renk = [...s.kase.siradaki!]; s.kase.kasik.var = false; s.kase.karistir(i); s.hazir = true; }
async function kasikBasla(s: Is) {
  s.basladi = true; const k = s.kase, bas = aciKaresi(ACI_BAS), hazir = klipler.kar.iste(Math.round(bas));
  await oynat(360, (p) => kasikUcur(k, p, kasikDurusu(bas))); await hazir; k.renk = [...k.siradaki!]; k.kasik = { var: true, kalkik: KALKIK, hat: 0 }; k.karistir(bas); arkaGizle();
  await oynat(160, (p) => { k.kasik.kalkik = KALKIK * (1 - p); k.karistir(bas); }, (p) => p * p); s.hazir = true; birakis = simdi; tutus.forEach((t) => { t.kay = sar(t.a - hedefAci); });
}
/** Kâsedeki kaşığın sapına mı basıldı. */
function kasikYakin(n: Nokta, k: Kase) {
  const d = kasikDurusu(aciKaresi(aci)), m = k.sahnede(d), o = k.yer.o, r = (d.a * Math.PI) / 180, b = (KASIK_BOY / 2) * o, u = Math.max(-b, Math.min(b, (n.x - m.x) * Math.sin(r) - (n.y - m.y) * Math.cos(r)));
  return Math.hypot(n.x - m.x - Math.sin(r) * u, n.y - m.y + Math.cos(r) * u) < 70;
}
window.addEventListener('pointermove', (e) => {
  // masadan başlayıp kâseye kayan parmak da karıştırır
  if (is && !tutus.has(e.pointerId) && e.buttons && !(e.target as Element).closest?.('[data-kagit]')) { karistirmaBas(e, !is.basladi && !!(e.target as Element).closest?.('[data-parca=kasik]')); return; } // boya dökülürken tutulan kaşık da kalkar
  const t = tutus.get(e.pointerId); if (!t || !is) return; const n = nokta(e), dx = n.x - t.n.x, d_ = Math.hypot(dx, n.y - t.n.y); if (d_ < 2) return; hareket = simdi; t.gezdi += d_;
  if (is.kip === 'salla') { hedefKay = Math.max(-KAY, Math.min(KAY, (n.x - t.kay) * 0.85)); yol += Math.min(90, Math.abs(dx)); t.n = n; return; }
  if (d_ < 3) return; const a = parmakAcisi(n, is.kase), d = sar(a - t.a), pay = Math.min(Math.abs(d), d_ * 1.5), duzelt = d > 0 ? Math.max(-pay * 0.5, Math.min(pay * 0.5, t.kay)) : 0;
  t.kay -= duzelt; hedefAci = Math.min(ACI_SON, hedefAci + pay + duzelt); t.n = n; t.a = a;
});
for (const o of ['pointerup', 'pointercancel'] as const) window.addEventListener(o, (e) => {
  const t = tutus.get(e.pointerId); if (!t) return; tutus.delete(e.pointerId); if (tutus.size) return; birakis = simdi; if (is?.kip === 'salla') hedefKay = 0;
  if (!is || t.gezdi > KIPIR || o === 'pointercancel') return; hareket = simdi; // sürüklemedi, yalnız dokundu
  if (is.kip === 'kasik') hedefAci = Math.min(ACI_SON, hedefAci + DOKUN_ACI); else { yol += DOKUN_YOL; sallan(520, 44); }
});
/** Kâse kendi kendine sallanır; çocuk tutarsa bırakır. */
function sallan(ms: number, en: number) { const b = simdi, y = herKare((t) => { const p = (t - b) / ms; hedefKay = p >= 1 || tutus.size ? (tutus.size ? hedefKay : 0) : Math.sin(p * Math.PI * 5) * en * (1 - p * 0.5); if (p >= 1 || tutus.size) y(); }); }
/** Duran çocuğa: karıştırılacak kâse ya da kaşık bir an kendi kıpırdar. */
export function kendinGoster() { if (!is || is.basladi) return; efekt('cam'); if (is.kip === 'salla') sallan(700, 30); else void kasik.zipla(); }
herKare((t, dt) => {
  simdi = t; const s = is; if (!s || s.bitiyor) return; const k = s.kase;
  if (s.kip === 'kasik') {
    if (!s.hazir) return; if (hedefAci >= YETER) hedefAci = Math.min(ACI_SON, Math.max(hedefAci, aci + dt)); // gerisini kaşık kendi döner
    const fark = hedefAci - aci; if (fark > 1) { aci += Math.min(fark * 0.34, dt * 0.95); sonDonus = t; efekt('karistir', true); } else if (t - sonDonus > 260) efektDur('karistir');
    const i = aciKaresi(aci); for (let n = 0; n < 7; n++) void klipler.kar.iste(Math.round(i) + n);
    const b = t - birakis - 500; k.kasik.hat = tutus.size || b < 0 || aci >= YETER ? 0 : Math.min(1, Math.max(0, Math.sin((b / 1150) * Math.PI * 2 - 0.6) * 1.5)); // bırakılan kaşık kendi hattıyla parlar
    karisanRenk(s); k.karistir(i); if (aci >= ACI_SON - 3) void bitir(s); return;
  }
  const e = kayma; kayma += (hedefKay - kayma) * Math.min(1, dt / 60); const hiz = (kayma - e) / Math.max(1, dt); egim += (Math.max(-9, Math.min(9, hiz * -9)) - egim) * Math.min(1, dt / 90); k.koy(kayma, 0, egim);
  if (!s.hazir) return; k.parla(!tutus.size && t - birakis > 700);
  if (yol - gorunenYol > 1) { gorunenYol += Math.min(yol - gorunenYol, dt * 1.6); sonDonus = t; efekt('karistir', true); } else if (t - sonDonus > 260) efektDur('karistir');
  const p = Math.min(1, gorunenYol / YOL), i = aciKaresi(ara(ACI_BAS, ACI_SON, p)); for (let n = 0; n < 6; n++) void klipler.kar.iste(Math.round(i) + n); karisanRenk(s); k.karistir(i);
  if (!sicradi && p > 0.45 && Math.abs(hiz) > 0.42) { sicradi = true; sallama.sicra?.(s.c, k); }
  if (p >= 1) void bitir(s);
});
/** Sallanan kâse yanındakine değince onu iter; geri çekilince yanındaki yerine kayar. */
const ARALIK = 11;
let itilen: { k: Kase; iten: Kase; yon: number; yol: number; degdi: boolean } | undefined;
herKare((_, dt) => {
  if (is?.kip === 'salla' && is.basladi && itilen?.iten !== is.kase) { const { kase } = is, k = kaseler.find((x) => x !== kase && !x.kayma.y); if (k) itilen = { k, iten: kase, yon: Math.sign(k.yer.x - kase.yer.x), yol: 0, degdi: false }; }
  const n = itilen; if (!n) return; if (n.k.kayma.y || n.iten.kayma.y) { itilen = undefined; return; } // kâselerden biri masadan iniyor
  const h = Math.max(0, n.iten.kayma.x * n.yon - ARALIK); if (h > n.yol) { if (!n.degdi) { n.degdi = true; efekt('cam'); } n.yol = h; } else n.yol += (h - n.yol) * Math.min(1, dt / 110);
  if (!h) n.degdi = false; if (n.yol < 0.2) n.yol = 0; n.k.koy(n.yol * n.yon, 0, n.yol * n.yon * 0.07); if (!n.yol && is?.kase !== n.iten) itilen = undefined;
});
/** Kâsedeki iki boya karıştıkça çıkacak renge yaklaşır: her tur, her dokunuş görünür bir adımdır. */
function karisanRenk(s: Is) { const p = Math.min(1, s.kip === 'kasik' ? (aci - ACI_BAS) / (YETER - ACI_BAS) : gorunenYol / YOL), q = Math.round(p * 12) / 12 * 0.62, [a, b, c] = s.kase.siradaki!; s.kase.renk = [karma(a, c, q), karma(b, c, q), c]; }
async function bitir(s: Is) {
  s.bitiyor = true; tutus.clear(); const k = s.kase, kar = klipler.kar, f0 = aciKaresi(ACI_SON), son = kar.uzunluk - 1; k.kasik.hat = 0; k.parla(false); for (let i = Math.floor(f0); i <= son; i++) void kar.iste(i);
  const x = kayma, a = egim; await oynat((son - f0) * 45, (p) => { k.koy(x * (1 - p), 0, a * (1 - p)); k.karistir(ara(f0, son, p)); }, (p) => p); await kar.iste(son); k.karistir(son); efektDur('karistir');
  is = undefined; const kasikli = s.kip === 'kasik';
  if (kasikli) { const d = kasikDurusu(son); await oynat(200, (p) => { k.kasik.kalkik = KALKIK * p; k.karistir(son); }); kasikUcur(k, 1, d); await k.dolu(s.c); s.bitti(true); kar.birak(); await oynat(420, (p) => kasikUcur(k, 1 - p, d)); void kasikGelsin(); }
  else { await k.dolu(s.c); kar.birak(); s.bitti(true); }
}
