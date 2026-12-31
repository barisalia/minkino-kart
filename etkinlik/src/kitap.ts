import { ingilizce } from '../../src/dil/tercih';
import { efekt, ortamSes, sesEkleri, sesleriYukle, soyle, sus } from './ses';
import { Kat } from './kat';
import { kilitli } from '../../src/engine/erisim';
import { geriDinle } from '../../src/kabuk/yon';
import { anaMenuyeDon } from '../../src/uygulama';
import { icindekiler, icindekilerSayfa } from './icindekiler';
import { canliDugmeleriBagla } from '../../src/ui/canli-dugme';
import { erisimAdi } from './raf';
import { KITAPLAR, oyunlari, type KitapAd } from './raf-veri';
import { parmakYakala, birakmayiDinle, dugmeOlcu, kitap, kitapNoktasi, Sayfa, type Nokta, type Tanim } from './sahne';
import { saklambac } from './saklambac';
import { mutfak } from './mutfak';
import { esya } from './esya';
import { ucurtma } from './ucurtma';
import { cop } from './cop';
import { kargo } from './kargo';
import { meslek } from './meslek';
import { kedi } from './kedi';
import { kopru } from './kopru';
import { gece } from './gece';
import { kirk } from './kirk';
import { film } from './film';
import { kelebek } from './kelebek';
import { koro } from './koro';
import { robot } from './robot';
import { buka } from './buka';
import { ucan } from './ucan';
import { esit } from './esit';
import { ada } from './ada';
import { yol } from './yol';
import { boru } from './boru';
import { ayna } from './ayna';
import { makine } from './makine';
import { golge } from './golge';
import { karga } from './karga';
import { foto } from './foto';
import { gunes } from './gunes';
import { vazo } from './vazo';
import { duygu } from './duygu';
import { miknatis } from './miknatis';
import { bremen } from './bremen';
import { sapka } from './sapka';
import { nehir } from './nehir';
import { duvar } from './duvar';
import { disli } from './disli';
import { berber } from './berber';
import { itfaiye } from './itfaiye';
import { kurbaga } from './kurbaga';
import { cadir } from './cadir';
import { hirsiz } from './hirsiz';
import { YENI } from './yeni-sayfalar';

/** Dijital Etkinlik Kitabı: sayfalar, sayfa çevirme, hep yatay duruş ve düğmeler. */
const SAYFALAR: { t: Tanim; ilk: string[]; icerde?: boolean }[] = [
  { t: saklambac, ilk: ['say', 'basla'] }, { t: mutfak, ilk: ['m-basla'], icerde: true }, { t: esya, ilk: ['e-bak', 'e-kacti', 'e-basla'], icerde: true },
  { t: ucurtma, ilk: ['u-basla'] }, { t: cop, ilk: ['c-basla'] },
  { t: kargo, ilk: ['kr-basla'], icerde: true },
  { t: meslek, ilk: ['me-basla'], icerde: true },
  { t: kedi, ilk: ['kd-basla'] },
  { t: kopru, ilk: ['kp-1'] },
  { t: gece, ilk: ['g-basla'], icerde: true },
  { t: kirk, ilk: ['ki-basla'] },
  { t: film, ilk: ['fi-basla'], icerde: true },
  { t: kelebek, ilk: ['kb-sec'] },
  { t: koro, ilk: ['ko-basla'] },
  { t: robot, ilk: ['ro-basla'], icerde: true },
  { t: buka, ilk: ['bu-basla'] },
  { t: ucan, ilk: ['uk-basla'] },
  { t: esit, ilk: ['es-basla'], icerde: true },
  { t: ada, ilk: ['ad-basla'] },
  { t: yol, ilk: ['yl-basla'] },
  { t: boru, ilk: ['bo-basla'] },
  { t: ayna, ilk: ['ay-basla'], icerde: true },
  { t: makine, ilk: ['ma-basla'], icerde: true },
  { t: golge, ilk: ['go-basla'], icerde: true },
  { t: hirsiz, ilk: ['hi-basla'], icerde: true }, { t: karga, ilk: ['kr2-basla'], icerde: true }, { t: foto, ilk: ['fo-basla'], icerde: true }, { t: gunes, ilk: ['gu-basla'], icerde: true }, { t: vazo, ilk: ['va-basla'], icerde: true }, { t: duygu, ilk: ['dy-basla'], icerde: true }, { t: miknatis, ilk: ['mi-basla'], icerde: true }, { t: bremen, ilk: ['br-basla'], icerde: true }, { t: sapka, ilk: ['sk-basla'], icerde: true }, { t: nehir, ilk: ['ne-basla'], icerde: true }, { t: duvar, ilk: ['du-basla'], icerde: true }, { t: disli, ilk: ['dc-basla'], icerde: true }, { t: berber, ilk: ['be-basla'], icerde: true }, { t: itfaiye, ilk: ['it-basla'], icerde: true }, { t: kurbaga, ilk: ['zi-basla'], icerde: true }, { t: cadir, ilk: ['ca-basla'], icerde: true },
];
SAYFALAR.push(...YENI);
/** İçindekiler, oyunların ardında durur; numarası hiçbir sayfanınkini kaydırmaz. */
const OYUN = SAYFALAR.length; SAYFALAR.push({ t: icindekilerSayfa, ilk: ['ic-basla'], icerde: true });
SAYFALAR.forEach((q) => sesEkleri(q.ilk));
const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
const KAYIT = 'minkino-etkinlik-kitabi';
const sayfaNo = (klasor: string): number => SAYFALAR.findIndex((q) => q.t.klasor === klasor);
kitap.el = $('kitap');
const basa = new Map<Sayfa, () => void | Promise<void>>();
let no = 0, simdi: Sayfa, sirada: { no: number; s: Sayfa } | null = null, ceviriyor = false;
/** Açık kitap (null: ?sayfa=N ile bütün sayfalar art arda) ve sayfalarının numaraları. */
let acik: KitapAd | null = null, sira: number[] = SAYFALAR.map((_, i) => i).slice(0, OYUN), kose: Kat | null = null;
const yan = (yon: 1 | -1): number => (no === OYUN ? (yon > 0 ? sayfaNo(icindekiler.sirada) : -1) : sira[sira.indexOf(no) + yon] ?? -1);
/** Biten oyunlar; içindekilerde tik olur. */
const bitenler = (): string[] => { try { const v: unknown = JSON.parse(oku(KAYIT + '-bitti') ?? '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { return []; } };
function icindekilerHazirla(ad: KitapAd, son: string | null): void {
  const l = oyunlari(ad), b = new Set(bitenler()), i = Math.max(0, l.indexOf(son ?? '')); icindekiler.kitap = ad; icindekiler.sayfalar = l; icindekiler.bitti = b;
  icindekiler.sirada = [...l.slice(i), ...l.slice(0, i)].find((a) => !b.has(a)) ?? l[0];
}
const kayit = (ad: KitapAd): string => `${KAYIT}-${ad}`;
const oku = (a: string): string | null => { try { return localStorage.getItem(a); } catch { return null; } };

function kur(n: number): Sayfa { if (n === OYUN && acik) icindekilerHazirla(acik, oku(kayit(acik))); const s = new Sayfa(SAYFALAR[n].t); basa.set(s, s.t.kur(s)); s.el.style.visibility = 'hidden'; kitap.el.prepend(s.el); s.yerlestir(sagPay()); return s; }
const sagPay = (): number => (kitap.donuk ? 0 : Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sag')) || 0);

/** Kitap hep yataydır. Dokunmatik ekran dikse kitap döner; bilgisayarda dar pencerede sayfa ortalanır. */
function yerlestir(): void {
  const W = innerWidth, H = innerHeight, dik = H > W, parmak = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;
  kitap.donuk = dik && parmak; kitap.el.classList.toggle('donuk', kitap.donuk);
  kitap.w = kitap.donuk ? H : W; kitap.h = kitap.donuk ? W : dik ? Math.round(W / 1.5) : H;
  Object.assign(kitap.el.style, { width: kitap.w + 'px', height: kitap.h + 'px', left: '0', top: (kitap.donuk ? 0 : (H - kitap.h) / 2) + 'px' });
  for (const s of basa.keys()) if (s.yasiyor) s.yerlestir(sagPay());
  if (kose) { koseKaldir(); simdi.sonra(400, () => void koseKur()); }
  dugmeler();
}
function dugmeler(): void {
  if (!simdi) return;
  const { d, a } = dugmeOlcu(), w = simdi.pencere.offsetWidth, h = simdi.pencere.offsetHeight, son = yan(1) < 0;
  const koy = (id: string, x: number, y: number, b: number): void => { Object.assign($(id).style, { left: x + 'px', top: y + 'px', width: b + 'px' }); };
  koy('ev', a, a, d); koy('onceki', a * 1.8 + d, a, d); if (no === OYUN) { for (const x of ['onceki', 'sonraki', 'ileri', 'tekrar']) $(x).hidden = true; koy('dinle', w - a - d, a, d); $('dinle').hidden = false; return; }
  // Saklambaç'ta sağ üstte çocuk saklanıyor: düğmeler ağacın yapraklarında durur.
  const sag = simdi.t === saklambac ? w * .72 : w - a;
  koy('dinle', son ? sag - d : sag - 2 * d - a * .8, a, d); koy('sonraki', sag - d, a, d);
  $('onceki').hidden = yan(-1) < 0; $('sonraki').hidden = son;
  const b = d * 1.75, kapanir = son && acik !== null, r = kitap.w - (son ? a * 1.6 : KOSE() * 1.25), /* Altta kart şeridi varsa düğmeler şeride iner; altlarında kalan kart çekilir, sahnedekiler açıkta kalır. */ serit = !simdi.t.bitisUst && simdi.kartlar.childElementCount > 0 && simdi.kartlar.offsetTop > 0, y = serit ? kitap.h : h, tx = son && !kapanir ? r - b : r - b - d * 1.25 - a; koy('ileri', r - b, y - b - a * 1.6, b); koy('tekrar', tx, y - (son && !kapanir ? b : d * 1.25) - a * 1.6, son && !kapanir ? b : d * 1.25);
  for (const k of simdi.kartlar.children as HTMLCollectionOf<HTMLElement>) k.style.opacity = serit && simdi.el.dataset.tamam && k.offsetLeft + k.offsetWidth > tx - a ? '0' : '';
  if (simdi.t.bitisUst && simdi.el.dataset.tamam) { const sagi = w - a * 1.4; koy('ileri', sagi - b, a, b); if (simdi.t.tekrarAlt) koy('tekrar', sagi - (b + d * 1.25) / 2, a * 2 + b, d * 1.25); else koy('tekrar', sagi - b - d * 1.25 - a, a + (b - d * 1.25) / 2, d * 1.25); $('dinle').hidden = $('sonraki').hidden = true; } else if (!ceviriyor) $('dinle').hidden = false;
  $('ileri').hidden = !simdi.bitti || (son && !kapanir) || !simdi.el.dataset.tamam; $('tekrar').hidden = !simdi.el.dataset.tamam;
}
/** Biten sayfanın sağ alt köşesi kıvrılır; çocuk isterse oradan tutup sayfayı kendi çevirir. */
const KOSE = (): number => kitap.h * .15;
function koseKaldir(): void { if (!kose) return; kose.kaldir(); kose = null; if (sirada) sirada.s.el.style.visibility = 'hidden'; }
async function koseKur(): Promise<void> {
  const s = simdi, n = yan(1); if (kose || ceviriyor || n < 0) return;
  if (sirada?.no !== n) { if (sirada) birak(sirada.s); sirada = { no: n, s: kur(n) }; }
  await sirada.s.gorunenHazir(); if (s !== simdi || ceviriyor || kose || !s.yasiyor) return;
  sirada.s.el.style.visibility = 'visible'; kitap.el.insertBefore(s.el, $('ev')); const k = kose = new Kat(s.el), W = kitap.w, H = kitap.h, c = KOSE();
  await k.git([W - c * 1.5, H - c * 1.1], 420); while (kose === k && !tutKose) { await k.git([W - c * 1.95, H - c * 1.45], 620); if (kose !== k || tutKose) break; await k.git([W - c * 1.4, H - c], 620); }
}
let tutKose = false;
kitap.el.addEventListener('pointerdown', (e) => {
  const k = kose, [x, y] = kitapNoktasi(e.clientX, e.clientY); if (!k || ceviriyor || (e.target as HTMLElement).closest('.dugme') || x < kitap.w - KOSE() * 2.3 || y < kitap.h - KOSE() * 2) return;
  if (!parmakYakala(e)) return; tutKose = true; k.durdur(); let son: Nokta = k.p, vx = 0; const id = e.pointerId; efekt('al');
  const yer = (q: PointerEvent): Nokta => { const [a, b] = kitapNoktasi(q.clientX, q.clientY); return [Math.min(a, kitap.w - 8), Math.min(kitap.h - 4, Math.max(kitap.h * .35, b))]; };
  const oyna = (q: PointerEvent): void => { if (q.pointerId !== id) return; const p = yer(q); vx = p[0] - son[0]; son = p; k.goster(...p); };
  const birakti = (q: PointerEvent): void => {
    if (q.pointerId !== id) return; kitap.el.removeEventListener('pointermove', oyna); dinlemeyiKes();
    tutKose = false; if (kose !== k) return; const dokundu = Math.hypot(son[0] - x, son[1] - y) < 16;
    if (q.type === 'pointerup' && (dokundu || son[0] < kitap.w * .66 || vx < -12)) void cevir(yan(1)); else { koseKaldir(); void koseKur(); }
  };
  kitap.el.addEventListener('pointermove', oyna); const dinlemeyiKes = birakmayiDinle(kitap.el, birakti);
}, true);
async function basla(s: Sayfa): Promise<void> {
  simdi = s; s.basladi = true; s.el.id = 'acik-sayfa'; s.sonIs = performance.now(); document.body.dataset.sayfa = no === OYUN ? 'icindekiler' : String(no + 1); document.body.dataset.durum = 'oyun';
  if (no !== OYUN) try { localStorage.setItem(acik ? kayit(acik) : KAYIT, acik ? s.t.klasor : String(no)); } catch { /* kayıt yoksa baştan açılır */ }
  document.title = ingilizce() ? 'Activity Books · ' + (no === OYUN ? 'Contents' : 'Page ' + (acik ? sira.indexOf(no) : no + 1)) : 'Etkinlik Kitabı · ' + s.t.ad;
  ortamSes(SAYFALAR[no].icerde ? .3 : 1);
  s.bitince = () => { s.el.dataset.tamam = '1'; try { localStorage.setItem(KAYIT + '-bitti', JSON.stringify([...new Set([...bitenler(), s.t.klasor])])); } catch { /* kayıt yoksa tik konmaz */ } document.body.dataset.durum = 'bitti'; dugmeler(); s.sonra(500, () => void koseKur()); };
  dugmeler(); void basa.get(s)?.();
  // Sıradaki sayfa şimdiden hazırlanır; çevirince beklenmez.
  s.sonra(1800, () => { const n = yan(1); if (n >= 0 && !sirada && !ceviriyor) { const x = kur(n); sirada = { no: n, s: x }; /* resimler önce iner: yavaş bağlantıda yüzlerce ses onları geciktirir, köşe kıvrılmazdı */ void sesleriYukle(SAYFALAR[n].ilk, SAYFALAR[no].ilk, [], x.hazir()); } });
}
function birak(s: Sayfa): void { s.kapat(); basa.delete(s); }
/** İçindekiler ile oyun arasındaki boş yapraklar art arda çevrilir; çocuk kitabın içinde yol alır. `don`: asıl sayfa, `k`: onun kıvrımı. */
async function yaprakla(ileri: boolean, adet: number, don: HTMLElement, k: Kat): Promise<void> {
  const W = kitap.w, H = kitap.h, b: Nokta = ileri ? [-W, H] : [W, H], bos = Array.from({ length: adet }, () => { const e = document.createElement('div'); e.className = 'sayfa bos-yaprak'; return e; });
  // Öne giderken yapraklar içindekilerin altındadır, sırayla açılır; geri dönerken önce onlar kapanır, içindekiler en üste gelir.
  const alt = don.previousElementSibling?.classList.contains('kat-golge') ? don.previousElementSibling : don; bos.forEach((e) => alt.before(e));
  const katlar = bos.map((e) => { const q = new Kat(e, true); if (!ileri) q.goster(-W, H); return q; }), l = ileri ? [k, ...katlar.reverse()] : [...katlar, k];
  await Promise.all(l.map(async (q, i) => { await new Promise((r) => setTimeout(r, i * 130)); if (i) efekt(i % 2 ? 'hisir' : 'sayfa'); await q.git(b, 640, H * (.34 - i * .05)); }));
  katlar.forEach((q) => q.kaldir()); bos.forEach((e) => e.remove());
}
/** Parmak düğmeye değince gidilecek sayfa hazırlanmaya başlar; düğmenin kendi hareketi bitince beklenmez. */
let onden: { no: number; s: Sayfa } | null = null;
function ondenBirak(): void { if (onden) birak(onden.s); onden = null; }
function ondenHazirla(n: number): void {
  if (ceviriyor || n < 0 || n === no || sirada?.no === n || onden?.no === n) return;
  ondenBirak(); const s = kur(n); onden = { no: n, s }; void sesleriYukle(SAYFALAR[n].ilk, SAYFALAR[no].ilk, [], s.gorunenHazir());
}
async function cevir(n: number): Promise<void> {
  if (ceviriyor || n < 0 || n >= SAYFALAR.length) return;
  ceviriyor = true; sus(); const eski = simdi, ileri = sira.indexOf(n) > sira.indexOf(no); eski.basladi = false; let yeni: Sayfa;
  if (kose && sirada?.no !== n) koseKaldir();
  if (sirada?.no === n) yeni = sirada.s; else { if (sirada) birak(sirada.s); if (onden?.no === n) { yeni = onden.s; onden = null; } else yeni = kur(n); }
  ondenBirak(); sirada = null; const gor = yeni.gorunenHazir(); await Promise.all([gor, sesleriYukle(SAYFALAR[n].ilk, SAYFALAR[no].ilk, [], gor)]); efekt('sayfa'); const tam = yeni.hazir();
  const arada = eski.t === icindekilerSayfa || n === OYUN ? 1 + Math.floor(Math.abs(sira.indexOf(n) - sira.indexOf(no)) / 5) : 0; // içindekilerden oyuna kaç yaprak geçilir
  const W = kitap.w, H = kitap.h, don = ileri ? eski.el : yeni.el; if (!kose) kitap.el.insertBefore(don, $('ev'));
  const k = kose ?? new Kat(don, arada > 0); kose = null; if (!ileri) k.goster(-W, H); yeni.el.style.visibility = 'visible';
  no = n; simdi = yeni; dugmeler();
  if (arada) await yaprakla(ileri, arada, don, k); else await k.git(ileri ? [-W, H] : [W, H], 760, H * .34);
  if (ileri) birak(eski); k.kaldir(); if (!ileri) birak(eski); await tam; ceviriyor = false; void basla(yeni);
}
icindekiler.sec = (a) => void cevir(sayfaNo(a));
async function yeniden(): Promise<void> {
  if (ceviriyor) return; ceviriyor = true; sus(); koseKaldir(); ondenBirak(); const eski = simdi, yeni = kur(no); await yeni.hazir(); yeni.el.style.visibility = 'visible';
  if (sirada) { birak(sirada.s); sirada = null; }
  birak(eski); ceviriyor = false; void basla(yeni);
}
for (const [id, yer] of [['onceki', () => yan(-1)], ['sonraki', () => yan(1)], ['ileri', () => yan(1)], ['ev', () => (acik ? OYUN : -1)]] as const) $(id).addEventListener('pointerdown', () => ondenHazirla(yer()));
/** Kitap seçimi iki dilde de ana menünün Etkinlik Kitapları panelinde yapılır. */
function kitaplaraDon(): void {
  if (ceviriyor) return;
  sus();
  sessionStorage.setItem('minkino-menu-bolum', 'etkitap');
  anaMenuyeDon();
}

$('onceki').onclick = () => void cevir(yan(-1));
$('sonraki').onclick = () => void cevir(yan(1));
$('ileri').onclick = () => {
  const hedef = yan(1);
  if (hedef < 0 && acik) kitaplaraDon();
  else void cevir(hedef);
};

/** Ev ve sistem geri tuşu oyundan içindekilere, oradan kitap seçimine çıkar. */
function yukari(): void {
  if (ceviriyor) return;
  if (!acik) { sus(); anaMenuyeDon(); }
  else if (no === OYUN) kitaplaraDon();
  else void cevir(OYUN);
}
$('ev').onclick = (e) => { e.preventDefault(); yukari(); }; geriDinle(() => { yukari(); return true; });
$('tekrar').onclick = () => void yeniden(); $('dinle').onclick = () => { if (!simdi.tekrarDinle() && simdi.soru) void soyle(simdi.soru); };
addEventListener('resize', yerlestir); canliDugmeleriBagla(kitap.el);
// Uygulamada ve destekleyen tarayıcıda ekran yatayda kalır.
void (screen.orientation as ScreenOrientation & { lock?: (y: string) => Promise<void> })?.lock?.('landscape')?.catch(() => {});

async function ac(): Promise<void> {
  const sorgu = new URLSearchParams(location.search), ist = Number(sorgu.get('sayfa')), kitapAdi = KITAPLAR.find((a) => a === sorgu.get('kitap')); yerlestir();
  // Ana menüdeki Etkinlik Kitapları bölümünden: kitap doğrudan içindekilerden açılır, geri düğmesi menüye döner.
  if (!ist && kitapAdi && !kilitli(erisimAdi(kitapAdi))) {
    acik = kitapAdi; sira = [OYUN, ...oyunlari(kitapAdi).map(sayfaNo).filter((i) => i >= 0)]; no = OYUN;
    const s = kur(no); simdi = s; s.el.style.visibility = 'visible'; dugmeler(); const gor = s.hazir(); await Promise.all([gor, sesleriYukle(SAYFALAR[no].ilk, ['rf-' + kitapAdi], [], gor)]); kitap.el.classList.add('hazir'); void basla(s); return;
  }
  // Doğrudan giriş, geçersiz kitap ve kilitli bağlantı aynı seçim ekranına döner.
  if (!ist || !Number.isInteger(ist)) { kitaplaraDon(); return; }
  no = Math.max(0, Math.min(OYUN - 1, ist - 1)); const s = kur(no); simdi = s; s.el.style.visibility = 'visible'; dugmeler();
  const gor = s.hazir(); await Promise.all([gor, sesleriYukle(SAYFALAR[no].ilk, [], [], gor)]); kitap.el.classList.add('hazir'); void basla(s);
}
void ac();
