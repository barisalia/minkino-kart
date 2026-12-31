/**
 * Resim dersi: iki oyun, tek masa.
 * ÖZGÜR açılışta gelir: boş kâğıda parmakla çizilir ya da hazır resim boyanır; hiçbir renk ve sıra dayatılmaz.
 * AYNISINI YAP'a çocuk kendi geçer: çerçevedeki küçük örnek hep durur, rengi çocuk bulur. Sol üstteki iki düğme oyunu değiştirir.
 */
import { anaMenuyeDon } from '../../src/uygulama';
import { ingilizce } from '../../src/dil/tercih';
import { geriDinle, arkaPlanDinle } from '../../src/kabuk/yon';
import { menuYasiOku } from '../../src/engine/menu-yas';
import { sayfaAcildi } from '../../src/ui/gecis';
import { yanCevir } from '../../src/ui/yan-cevir';
import { canliDugme, canliDugmeDegistir, type CanliTur } from '../../src/ui/canli-dugme';
import { ANA_BOYALAR, type AnaBoya, type KarisimId } from './boya-karistir/renkler';
import { ek, genislet, gorsel, renk, rgb, yukle, Yuzey, type Renkler } from './bahce-kagit';
import { ayniIlerle, ayniSur, canliMi, KAGITLAR, kaydet, masaOyna, oku, ORNEKLER, ornekRenkleri, tarifIpucu, type Canlanan } from './iki-oyun';
import { masaKur } from './bahce-masa';
import { serbestKur } from './bahce-serbest';
import { mandal } from './duvar';
import { Canli, canliYukle } from './canli';
import { KARELER } from './canli-kareleri';
import { boyali } from './damla';
import { KELEBEK, Kelebek, kelebekYukle } from './kelebek';
import { Kino } from './kino';
import { dinle, ev, sozSorusu } from './dugmeler';
import { bekle, nokta, oda, oynat, Parca, resim, sahne, yerlestir } from './sahne';
import { efekt, hazirla, hepsiDur, kapat, kayitliSes, konusuyor, renkSozu, soyle, sozVar, type Soz } from './ses';
import './bahce.css';

type Oyun = 'ozgur' | 'ayni';
const dev = import.meta.env.DEV ? new URLSearchParams(location.search) : new URLSearchParams();
const buyuk = Number(dev.get('yas') || menuYasiOku() || 4) >= 5;
const k = oku(buyuk);
const en = ingilizce();
/** Kaydı bu dilde bulunan ilk söz; hiçbiri yoksa susar. */
function ses(...adlar: Soz[]) { const ad = adlar.find(a => kayitliSes.has(a)); if (ad) void soyle(ad); }

let oyun: Oyun = 'ozgur';
let masa: ReturnType<typeof masaKur>;
let kagit: HTMLDivElement | undefined, yaprak: HTMLDivElement, zemin: HTMLDivElement;
let yuz: Yuzey | undefined, ornekYuz: Yuzey | undefined, ornek: HTMLButtonElement | undefined;
let serbest: Awaited<ReturnType<typeof serbestKur>> | undefined;
let konuk: Canli | Kelebek | undefined;
/** Sürülen yanlış boyalar: ekranda durur, tepkiden sonra akar. */
const yikanan = new Map<string, { id: KarisimId }>();
let mesgul = true, kurulan = 0, silinen: Renkler | undefined, cikiliyor = false, arkada = false;

const kat = document.createElement('div'); kat.className = 'rs-kat';
sahne.append(kat);
sahne.prepend(gorsel(resim.ip, 'rs-arka-ip'));
const kino = new Kino(); kino.el.classList.add('rs-kino');
let kinoX = 0;
// Tuval ve burun damlası aynı noktadan ölçeklenir. Masaya temas değişmez.
const kinoOlcek = .68, kinoY = 774 * (1 - kinoOlcek);
const kinoYeri = (n: { x: number; y: number }) => ({ x: n.x * kinoOlcek + kinoX, y: n.y * kinoOlcek + kinoY });

const tus = (tur: CanliTur, sinif: string, tr: string, ing: string, tikla: () => void) => {
  const b = canliDugme(tur, { etiket: en ? ing : tr, sinif: 'rs-dugme ' + sinif, tikla });
  oda.append(b); return b;
};
const dugme = {
  ozgur: tus('ozgur', 'rs-ozgur', 'Özgürce boya', 'Paint freely', () => void sec_('ozgur')),
  ayni: tus('ayni', 'rs-ayni', 'Örneğe bak, aynısını yap', 'Look and make the same', () => void sec_('ayni')),
  sonraki: tus('sonraki', 'rs-sonraki', 'Başka kâğıt', 'Another page', () => void baskaKagit()),
  bitti: tus('onay', 'rs-bitti', 'Bitti', 'Done', () => void bitti()),
  temiz: tus('cop', 'rs-temiz', 'Kâğıdı temizle', 'Clean the page', () => temizle()),
};

// ------------------------------------------------------------------ yerleşim

function olcek() {
  yerlestir();
  const s = sahne.getBoundingClientRect();
  // Duvar resmindeki masa kenarını Kino'nun oturduğu çizgide tut.
  const masaY = s.top + s.height * 774 / 1080;
  const yukseklik = Math.max(oda.clientHeight, masaY * 941 / 639);
  oda.style.setProperty('--fon-boy', yukseklik + 'px');
  oda.style.setProperty('--fon-ust', (masaY - yukseklik * 639 / 941) + 'px');
  oda.style.setProperty('--ust-pay', s.top * 1080 / s.height + 'px');
  const yan = s.left * 1080 / s.height;
  // Kino sol kenara çekilir; sevinince kulağının solu 175, kollarının sağı 990'dadır (kendi ölçüsünde).
  kinoX = 10 - yan - 175 * kinoOlcek;
  oda.style.setProperty('--masa-sol', Math.min(44, Math.max(0, yan)) + 'px'); // sağdaki düğmelere yer
  oda.style.setProperty('--kino-x', kinoX + 'px');
  oda.style.setProperty('--kino-y', kinoY + 'px');
  oda.style.setProperty('--kino-olcek', String(kinoOlcek));
  oda.style.setProperty('--arac', String(Math.min(1.13, oda.clientWidth / s.width)));
  if (kagit) { const o = kagitOrani(); yerlesim(); if (yuz && !mesgul && Math.abs(kagitOrani() / o - 1) > .02) void kur(false); }
}
const yeri = (e: Element) => { const r = e.getBoundingClientRect(), a = nokta({ clientX: r.left, clientY: r.top }), b = nokta({ clientX: r.right, clientY: r.bottom }); return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y }; };
const kagitOrani = () => (kagit!.offsetWidth - 10) / (kagit!.offsetHeight - 10);
/**
 * Kâğıt yataydır ve Kino'yla düğmelerin arasını doldurur (Özgür'de ekran eninin yarısından çoğu).
 * Örnek hep sağ üsttedir: uzun ekranda ses düğmesinin solunda, tablette altında.
 */
function yerlesim() {
  if (!kagit) return;
  const o = oda.getBoundingClientRect(), a = nokta({ clientX: o.left, clientY: o.top }), z = nokta({ clientX: o.right, clientY: o.bottom }), d = yeri(dinle);
  const pay = -a.y * .62, ust = 78 - pay, h = 653 + pay, sol = Math.max(kinoX + 990 * kinoOlcek, yeri(dugme.ayni).x + yeri(dugme.ayni).w) + 18;
  const yaninda = oyun === 'ozgur' || (z.x - a.x) / (z.y - a.y) > 1.7, sag = yaninda ? d.x - 16 : z.x - 16, en = sag - sol;
  const w = Math.min(oyun === 'ayni' ? en * .62 : en, h * 2.4), x = oyun === 'ayni' ? sol : sol + (en - w) / 2;
  Object.assign(kagit.style, { left: x + 'px', top: ust + 'px', width: Math.round(w) + 'px', height: Math.round(h) + 'px' });
  if (!ornek) return;
  // İçindeki kâğıt, büyük kâğıdın aynı oranda küçüğüdür; çerçevenin köşeleri ezilmez.
  const ow = sag - x - w - 22, kw = kagit.offsetWidth, kh = kagit.offsetHeight, ic = ow * .86 / kw;
  Object.assign(ornek.style, { left: x + w + 22 + 'px', top: (yaninda ? a.y + 14 : d.y + d.h + 14) + 'px', width: ow + 'px', height: kh * ic + ow * .14 + 'px' });
  const c = ornek.querySelector<HTMLElement>('.rs-cerceve')!; c.style.borderWidth = ow * .17 + 'px'; c.style.borderImage = `url(${resim['kagit-bantli']}) 82 fill / ${ow * .17}px`;
  Object.assign(ornek.querySelector<HTMLElement>('.rs-ornek-ic')!.style, { width: kw + 'px', height: kh + 'px', left: ow * .07 + 'px', top: ow * .07 + 'px', transform: `scale(${ic})` });
}

// ------------------------------------------------------------------ kâğıt

const kagitAdi = () => KAGITLAR[k.ozgur.sayfa];
const ad = () => oyun === 'ayni' ? ORNEKLER[k.ayni.sira] : kagitAdi();
const boyalar = (): Renkler => oyun === 'ayni' ? k.ayni.boya : k.ozgur.boya[kagitAdi()] ?? {};
const hedef = () => ornekRenkleri(ORNEKLER[k.ayni.sira], buyuk, k.ayni.tur);
const dolu = () => serbest ? serbestDolu : Object.keys(boyalar()).length > 0;
let serbestDolu = false;

function yaprakKur(sinif: string) {
  const ic = document.createElement('div'); ic.className = sinif + ' rs-boyut';
  const y = document.createElement('div'); y.className = 'rs-yaprak'; y.style.borderImage = `url(${ek.yaprak}) 16 fill / 11px`; ic.append(y); return ic;
}
function kagidiBosalt() {
  yikanan.clear(); silinen = undefined;
  konuk?.sil(); konuk = undefined;
  serbest?.kapat(); serbest = undefined; serbestDolu = false;
  kagit = ornek = undefined; yuz = ornekYuz = undefined;
  kat.replaceChildren();
}
async function kur(sozlu = true) {
  const ben = ++kurulan; mesgul = true;
  hepsiDur(); bostaSifirla(); kagidiBosalt();
  const a = ad();
  oda.className = 'rs-oyun'; oda.dataset.oyun = oyun;
  dugme.ozgur.classList.toggle('rs-etkin', oyun === 'ozgur'); dugme.ayni.classList.toggle('rs-etkin', oyun === 'ayni');
  dugme.ozgur.setAttribute('aria-pressed', String(oyun === 'ozgur')); dugme.ayni.setAttribute('aria-pressed', String(oyun === 'ayni'));
  yenile(); dugmeler();
  const ham = a === 'bos' ? undefined : await yukle(a);
  if (ben !== kurulan) return;
  if (canliMi(a)) void (a === 'kelebek' ? kelebekYukle() : canliYukle(a));
  const yeni = document.createElement('div'); yeni.className = 'rs-boyama';
  yaprak = yaprakKur('rs-govde'); zemin = document.createElement('div'); zemin.className = 'rs-zemin'; yaprak.append(zemin);
  yeni.append(yaprak); mandal(yeni); kat.append(yeni); kagit = yeni; yerlesim();
  const kalip = ham && genislet(ham, a, kagitOrani());
  if (kalip) { yuz = new Yuzey(kalip); yuz.ekle(yaprak); yeni.onpointerdown = dokun; }
  else {
    const alan = document.createElement('div'); alan.className = 'rs-serbest'; yaprak.append(alan);
    const s = await serbestKur(alan, k.ozgur.serbest, () => k.masa.firca, {
      degisti: v => { serbestDolu = v; dugme.ayni.classList.remove('rs-cagir'); if (v) { k.masa.taze = true; serbestGeri = false; } dugmeler(); },
      bos: () => fircaBos(),
    });
    if (ben !== kurulan) return s.kapat();
    serbest = s;
  }
  if (oyun === 'ayni') {
    ornek = document.createElement('button'); ornek.type = 'button'; ornek.className = 'rs-ornek';
    ornek.setAttribute('aria-label', en ? 'The picture to copy' : 'Örnek resim');
    const ic = yaprakKur('rs-ornek-ic'); ornekYuz = new Yuzey(kalip!, true); ornekYuz.ekle(ic);
    const cerceve = document.createElement('div'); cerceve.className = 'rs-cerceve'; ornek.append(cerceve, ic); kat.append(ornek);
    ornek.onclick = () => { efekt('kagit'); void buyut(900); };
  }
  olcek(); yenile(); dugmeler();
  await Promise.all(Array.from(kat.querySelectorAll('img'), im => im.decode().catch(() => {})));
  if (ben !== kurulan) return;
  yeni.animate([{ translate: '0 -120px', opacity: .1 }, { translate: '0 0', opacity: 1 }], { duration: 330, easing: 'ease-out' });
  if (sozlu) anlat();
  if (ornek) await buyut(1000);
  if (ben === kurulan) mesgul = false;
}
/** Örnek, büyük kâğıdın önünde kocaman görünür, sonra köşesine döner: neye bakılacağı söz olmadan anlaşılır. */
async function buyut(dur: number) {
  if (!ornek || !kagit) return;
  const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = ornek, o = Math.min(1.75, kagit.offsetWidth * .96 / w, kagit.offsetHeight * 1.04 / h);
  const koca = `translate(${kagit.offsetLeft + kagit.offsetWidth / 2 - x - w / 2}px,${kagit.offsetTop + kagit.offsetHeight / 2 - y - h / 2}px) scale(${o})`;
  await ornek.animate([{ transform: koca, offset: 0 }, { transform: koca, offset: dur / (dur + 550), easing: 'ease-in-out' }, { transform: 'none', offset: 1 }], { duration: dur + 550 }).finished.catch(() => {});
}

function yenile() {
  const r = { ...boyalar() }, a = k.ayni; for (const [yer, { id }] of yikanan) r[yer] = id;
  yuz?.goster(r);
  if (zemin) zemin.style.backgroundColor = r.zemin ? `rgb(${rgb(r.zemin)})` : '';
  const yardim = oyun === 'ayni' && a.yer !== '';
  // Aynı yerde ikinci yanlışta örnekteki o yer parlar, üçüncüde sıradaki alet çağırır.
  ornekYuz?.goster(hedef(), yardim && a.hata >= 2 ? a.yer : '');
  const h = yardim ? hedef()[a.yer] : undefined;
  masa.goster(k.masa, h && a.hata >= 3 ? tarifIpucu(k.masa, h) : '');
}
function dugmeler() {
  const o = oyun === 'ozgur', d = o && dolu();
  if (!d) dugme.ayni.classList.remove('rs-cagir');
  dugme.sonraki.hidden = !o; dugme.bitti.hidden = !d;
  const geri = o && !d && (!!silinen || !!serbestGeri);
  dugme.temiz.hidden = !d && !geri;
  canliDugmeDegistir(dugme.temiz, geri ? 'geriAl' : 'cop', geri ? (en ? 'Bring it back' : 'Geri getir') : (en ? 'Clean the page' : 'Kâğıdı temizle'));
}
let serbestGeri = false;
const yaz = () => { if (!dev.has('kaydetme')) kaydet(k); };

// ------------------------------------------------------------------ söz ve uzun bekleyiş

function anlat() {
  if (oyun === 'ozgur') return ses('b12-dert');
  const a = ad();
  ses(...(a === 'bulut' || a === 'kurbaga' || a === 'salyangoz' ? ['yeni-' + a as Soz] : []), 'hadi-boya');
}
let saat = 0, davetNo = 0;
/** Uzun süre dokunulmazsa genel bir hatırlatma: bütün kavanozlar eşit yanar, renk önerilmez. */
function bostaSifirla() {
  clearTimeout(saat); masa?.davet(false); ornek?.classList.remove('rs-bak');
  if (!cikiliyor) saat = window.setTimeout(bosta, 11000 + davetNo * 9000);
}
function bosta() {
  if (mesgul || document.hidden || arkada || cikiliyor) return bostaSifirla();
  const bos = !k.masa.firca.length;
  if (bos) masa.davet(true);
  ornek?.classList.add('rs-bak');
  if (davetNo++ < 2 && !sozVar()) ses(bos ? 'hadi-kavanoz' : 'hadi-boya');
  saat = window.setTimeout(bostaSifirla, 5200);
}
function fircaBos() { ses('hadi-kavanoz'); masa.davet(true); clearTimeout(saat); saat = window.setTimeout(bostaSifirla, 3200); }

// ------------------------------------------------------------------ çocuğun hamleleri

async function alet(a: string) {
  if (mesgul) return;
  bostaSifirla();
  const boya = ANA_BOYALAR.includes(a as AnaBoya);
  efekt(a === 'karistir' ? 'karistir' : a === 'yika' ? 'cam' : 'dok');
  const hareket = masa.oynat(a);
  if (a === 'karistir') await hareket; // karışan renk kaşık dönünce çıkar
  const s = masaOyna(k.masa, a);
  if (a === 'karistir' && s === 'bos') ses('hadi-kavanoz');
  else if (a === 'karistir' && new Set(k.masa.firca).size > 1) ses(renkSozu(renk(k.masa.firca)!));
  if (boya) await hareket;
  yaz(); yenile();
}

function dokun(e: PointerEvent) {
  if (mesgul || !e.isPrimary || !yuz) return;
  const r = yuz.kat[0].getBoundingClientRect(), { w, h } = yuz.kalip, x = (e.clientX - r.x) * w / r.width, y = (e.clientY - r.y) * h / r.height;
  if (!k.masa.firca.length) return fircaBos();
  const id = renk(k.masa.firca)!;
  const no = yuz.no(x, y), adi = yuz.kalip.adlar[no] ?? (yuz.kalip.canli ? 'zemin' : '');
  if (!adi) return;
  k.masa.taze = true; efekt('firca'); dugme.ayni.classList.remove('rs-cagir');
  if (oyun === 'ozgur') {
    const l = k.ozgur.boya[kagitAdi()] ??= {};
    l[adi === 'zemin' ? adi : '#' + no] = id; silinen = undefined;
    yaz(); yenile(); dugmeler(); return;
  }
  // İnce yere değmeye çalışan parmak, hemen yanındaki örnekte boyalı yeri bulur.
  const yer = hedef()[adi] ? adi : yuz.bul(x, y, Object.keys(hedef()), 26) || adi;
  yikanan.delete(yer);
  const s = ayniSur(k.ayni, buyuk, yer, id);
  if (s === 'hazir') ses('burasi-hazir');
  else if (s === 'yanlis') void yanlis(yer, id, nokta(e));
  yaz(); yenile();
  if (s === 'bitti') void tamam();
}

let kacinci = 0;
/** Yanlış renk kâğıtta görünür, Kino'nun burnuna sıçrar; sonra akar, yer yeniden boyanmayı bekler. */
async function yanlis(yer: string, id: KarisimId, n: { x: number; y: number }) {
  const ben = { id }, kur_ = kurulan, a = ad(), ilk = k.ayni.hata === 1;
  yikanan.set(yer, ben);
  const komik = kacinci++ % 2 ? 0 : 1;
  if (a === 'gok' && ilk) { ses('b5-yagmur', 'bir-daha'); void yagmur(); void kino.tepki('sasir'); }
  else if (komik && id !== 'beyaz') { efekt('sicra'); void kino.sicra(rgb(id)); ses(...soz(a, ilk)); }
  else { void kino.tepki('sasir'); ses(...soz(a, ilk)); }
  await bekle(1150);
  if (yikanan.get(yer) !== ben || kur_ !== kurulan) return;
  yikanan.delete(yer); yenile();
  if (id !== 'beyaz') await akit(n.x, n.y, Math.max(n.y + 60, 742), id, 460);
}
const soz = (a: string, ilk: boolean): Soz[] => !ilk ? ['bir-daha'] : a === 'kelebek' ? ['ornek-degil', 'bir-daha'] : a === 'cicek' ? ['b3-olmadi'] : a === 'kurbaga' ? ['ust-degil', 'bir-daha'] : ['burnum-boyandi', 'bir-daha'];

async function akit(x: number, y: number, son: number, id: KarisimId, sure: number) {
  const p = new Parca('bulut-damla', 43, 57, 13, 'Boya');
  p.acik(false); p.el.tabIndex = -1; p.el.setAttribute('aria-hidden', 'true');
  p.koy({ x, y, o: .3 }); boyali(p, rgb(id));
  try { await p.git({ y: son, o: 1 }, sure); } finally { p.el.remove(); }
}
async function yagmur() {
  await canliYukle('bulut'); if (!kagit) return;
  const x = kagit.offsetLeft + kagit.offsetWidth / 2 - 220, c = new Canli('bulut', [rgb('buz_mavisi'), rgb('gok_mavisi'), rgb('gok_mavisi')], 12);
  c.koy(x, 184, 230);
  try {
    await Promise.all([oynat(950, p => c.koy(x + 440 * p, 184)), ...[0, 1, 2, 3, 4].map(async i => { await bekle(80 + i * 150); await akit(x + 10 + i * 100, 220, 720, 'gok_mavisi', 450); })]);
  } finally { c.sil(); }
}

// ------------------------------------------------------------------ oyunlar arası geçiş ve bitiş

async function sec_(o: Oyun) {
  if (o === oyun && kagit) { if (!mesgul) anlat(); return; }
  oyun = o; davetNo = 0; dugme.ayni.classList.remove('rs-cagir'); serbestGeri = false; await kur();
}
async function baskaKagit() {
  if (mesgul) return;
  k.ozgur.sayfa = (k.ozgur.sayfa + 1) % KAGITLAR.length; serbestGeri = false; efekt('kagit'); yaz();
  await kur(false);
}
function temizle() {
  if (mesgul || oyun !== 'ozgur') return;
  efekt('kagit');
  const a = kagitAdi();
  if (serbest) { if (serbestDolu) { serbestGeri = true; serbest.temizle(); } else { serbestGeri = false; serbest.geriAl(); } dugmeler(); return; }
  if (dolu()) { silinen = boyalar(); delete k.ozgur.boya[a]; } else if (silinen) { k.ozgur.boya[a] = silinen; silinen = undefined; }
  yaz(); yenile(); dugmeler();
}
/** Çocuk kendi "bitti" der: resmi canlanır, sonra kâğıdı yerinde durur. Göz düğmesi çağırır, geçmek çocuğun seçimidir. */
async function bitti() {
  if (mesgul || !dolu()) return;
  mesgul = true; bostaSifirla(); hepsiDur(); efekt('canlan');
  const ben = kurulan;
  void kino.sevin(); ses('vay-canina');
  await kutla();
  if (ben !== kurulan) return;
  konuk?.sil(); konuk = undefined;
  if (yuz?.kat[0].hidden) { yuz.kat[0].hidden = false; yuz.kat[0].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); }
  dugme.ayni.classList.add('rs-cagir'); bostaSifirla(); mesgul = false;
}
async function tamam() {
  mesgul = true; bostaSifirla();
  const ben = kurulan, a = ad();
  efekt('canlan'); void kino.sevin();
  if (canliMi(a)) ses(a === 'kelebek' ? 'canlandi' : 'canlandi-' + a as Soz); else ses('tuttu');
  await kutla();
  const hepsi = ayniIlerle(k.ayni); yaz();
  if (ben !== kurulan) return;
  if (hepsi) { oyun = 'ozgur'; davetNo = 0; await kur(false); ses('son'); } else await kur();
}

/** Bölgelerin rengi canlının üç rengine: aynı parçanın iki yanı ayrı boyandıysa undefined (çizimin kendisi oynar). */
function canliRenkleri(a: Canlanan): KarisimId[] | undefined {
  const r = boyalar(), { adlar } = yuz!.kalip, l: KarisimId[] = [];
  const parca = { kelebek: [['solUst', 'ust'], ['solAlt', 'alt'], ['govde']], bulut: [['ust'], ['alt'], ['alt']], kurbaga: [['sirt'], ['bacak'], ['karin']], salyangoz: [['kabuk'], ['iz'], ['bas']] }[a];
  for (const p of parca) {
    const s = new Set(adlar.flatMap((x, i) => p.includes(x) ? [r['#' + i] ?? r[x] ?? 'beyaz'] : []));
    if (s.size !== 1) return undefined;
    l.push([...s][0]);
  }
  return l;
}
async function kutla() {
  const a = ad(), ids = canliMi(a) && yuz ? canliRenkleri(a) : undefined;
  if (!canliMi(a) || !ids || !yuz) {
    kagit!.animate([{ rotate: '0deg' }, { rotate: '-2.5deg' }, { rotate: '2.5deg' }, { rotate: '-1.5deg' }, { rotate: '0deg' }], { duration: 900, easing: 'ease-in-out' });
    return bekle(1700);
  }
  const ben = kurulan;
  await (a === 'kelebek' ? kelebekYukle() : canliYukle(a));
  if (ben !== kurulan) return;
  // Canlı, kâğıttaki çizimin tam üstünde uyanır.
  const y = yeri(yuz.kat[0]), { w: kw, pad, ust } = yuz.kalip, o = y.w / kw, b = a === 'kelebek' ? KELEBEK : KARELER[a]!.kagit, renkler = ids.map(id => rgb(id));
  const c = konuk = a === 'kelebek' ? new Kelebek(renkler, 12) : new Canli(a, renkler, 12);
  c.koy(y.x + (b.x + pad) * o, y.y + (b.y - ust) * o, b.w * o);
  yuz.kat[0].hidden = true; c.kipir();
  await bekle(420);
  if (ben !== kurulan) return;
  const burun = () => kinoYeri(kino.burun), w = b.w * o;
  if (c instanceof Kelebek) {
    await c.uc([{ x: c.x - 90, y: c.y - 120 }, { x: c.x - 330, y: 230 }, burun()], 108, 1300, burun);
    if (ben !== kurulan) return;
    // Kino başını oynattıkça kelebek burnunda kalır.
    ses('burun'); void kino.gidiklan(() => true, true); await oynat(1500, () => { const n = burun(); c.koy(n.x, n.y); });
  } else if (a === 'kurbaga') {
    // Yüzünü kapatmasın diye başının tepesine konar.
    const tepe = () => { const n = kinoYeri(kino.tepe); return { x: n.x, y: n.y + 30 }; };
    await c.zipla(() => ({ ...tepe(), w: 105, havada: true }), 150, 700, { cabuk: true });
    await oynat(1000, () => { const n = tepe(); c.koy(n.x, n.y); });
  } else if (a === 'bulut') {
    const x = c.x, y0 = c.y; await oynat(1100, p => { const n = burun(); c.koy(x + (n.x + 70 - x) * p, y0 + (kinoYeri(kino.tepe).y - 40 - y0) * p, w + (170 - w) * p); });
    if (ben !== kurulan) return;
    ses('son-bulut'); void kino.sicra(rgb(ids[1])); await bekle(1100);
  } else {
    // Önce küçülür, sonra yürür: uzandığında başı kâğıdın kenarında kalır, Kino'ya binmez.
    const x = c.x, son = Math.min(x, Math.max(x - 210, kagit!.offsetLeft + w * .66 * .46));
    c.dongu(KARELER.salyangoz!.yuru); await oynat(1700, p => c.koy(x + (son - x) * p, c.y, w * (1 - .34 * Math.min(1, p * 4)))); c.dongu(); await bekle(300);
  }
}

// ------------------------------------------------------------------ açılış

function cik() { cikiliyor = true; clearTimeout(saat); yaz(); serbest?.kapat(); serbest = undefined; kapat(); anaMenuyeDon(); }
function gorunurluk() { if (arkada || document.hidden) hepsiDur(); }

export async function bahceAc() {
  hazirla();
  masa = masaKur(sahne, a => void alet(a));
  olcek();
  window.addEventListener('resize', olcek);
  geriDinle(() => { cik(); return true; }); yanCevir(cik);
  ev.onclick = cik; dinle.onclick = anlat; sozSorusu(() => konusuyor() || sozVar());
  arkaPlanDinle(v => { arkada = v; gorunurluk(); });
  document.addEventListener('visibilitychange', gorunurluk);
  window.addEventListener('pageshow', e => { cikiliyor = false; arkada = false; if (e.persisted) void kur(false); });
  oda.addEventListener('pointerdown', () => { davetNo = 0; bostaSifirla(); }, true);
  // Kino'nun kulağı da boyanır; bu bir şaka, oyunun şartı değildir.
  sahne.addEventListener('pointerdown', e => {
    if (mesgul || !k.masa.firca.length || (e.target as Element).closest?.('button,.rs-boyama')) return;
    const yer = nokta(e), p = { x: (yer.x - kinoX) / kinoOlcek, y: (yer.y - kinoY) / kinoOlcek }, j = kino.kulakta(p);
    if (j !== undefined) { kino.kulagaSur(j, rgb(renk(k.masa.firca)), p); ses('kulak-gidik'); }
  });
  window.addEventListener('pagehide', yaz);
  if (dev.get('oyun') === 'ayni') oyun = 'ayni';
  const s = Number(dev.get('sayfa')); if (dev.has('sayfa')) { if (oyun === 'ayni') k.ayni.sira = s % ORNEKLER.length; else k.ozgur.sayfa = s % KAGITLAR.length; }
  await kino.ilk(); void kino.yukle();
  if (import.meta.env.DEV) Object.assign(window, {
    __resim: () => ({ oyun, k: structuredClone(k), mesgul, kagit: ad(), hedef: oyun === 'ayni' ? hedef() : undefined, yikanan: [...yikanan.keys()] }),
    /** Bölgenin ekrandaki bir noktası: ad ya da '#numara'. */
    __resimYer: (yer: string) => {
      const { bolge, adlar, w, h } = yuz!.kalip, r = yuz!.kat[0].getBoundingClientRect(), uygun = (i: number) => yer[0] === '#' ? bolge[i] === +yer.slice(1) : adlar[bolge[i]] === yer;
      for (const pay of [12, 5, 1]) for (let y = 14; y < h - 14; y += 6) for (let x = 14; x < w - 14; x += 6) if ([0, -pay, pay, -w * pay, w * pay].every(q => uygun(y * w + x + q))) return [r.x + x * r.width / w, r.y + y * r.height / h];
    },
  });
  const ilk = kur(false);
  await ilk; sayfaAcildi(sahne); anlat();
}
