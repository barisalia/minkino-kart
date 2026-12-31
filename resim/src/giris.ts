/**
 * Boya Karıştır · çocuk kendi renklerini yapar, resmin her yerini ayrı renge boyar; resim canlanır, şakasını yapar, odada kalır.
 * Her renk başka bir yolla çıkar: kaşıkla karıştırarak, kâseyi sallayarak, kâğıdı katlayarak, boyayı boyanın üstüne sürerek.
 */
import { anaMenuyeDon } from '../../src/uygulama';
import { geriDinle, arkaPlanDinle } from '../../src/kabuk/yon';
import { menuYasiOku } from '../../src/engine/menu-yas';
import { sayfaAcildi } from '../../src/ui/gecis';
import { yanCevir } from '../../src/ui/yan-cevir';
import { ANA_BOYALAR, Tezgah, degdi, fircayaKaris, gorevSec, kulakBoyasi, sonuc, type AnaBoya, type Boya, type FircaDurumu, type Gorev, type GorevAdi, type KarisimId } from './boya-karistir';
import { Bukalemun } from './bukalemun';
import { elindeEl, elindeSoz, parmakBas, parmakKalk, parmakSur } from './elinde';
import { Canaklar, type CanakKap } from './canaklar';
import { Canli, canliIsit, cizgiKati } from './canli';
import { KARELER, type KareliAd } from './canli-kareleri';
import { dinle, ev, sozSorusu } from './dugmeler';
import { HAZIR } from './duzen';
import { Kagit, YUKARI, type ResimAdi } from './kagit';
import { KASE, type Rgb } from './kase';
import { ilerleme, karisiyor, karistir, karistirmaBas, karistirmadan, kendinGoster, sallama, secilenKip, sonHareket, type Kip } from './karistirma';
import { KATLI_ORTA } from './katlama';
import { Kino, type Kulak } from './kino';
import { ALT, BOSALT, BOYA, KASIK, KIL, batir, bosalt, bosaltAcik, boyali, dokul, ekKap, el, firca, fircaGelsin, fircaInsin, fircaRengi, fircaUcu, FYAT, kapEvi, kaseGelsin, kaseInsin, kaseler, kasik, kasikGelsin, kasikInsin, kavanoz, kavanozda, masaYerlestir, parlat, rafaDon, rafaYer, rafGelsin, rafInsin, rafYeri, renkOf, siraKur, tarifYaz, tokustur, uc, type FircaEvi, type Kap } from './masa';
import { damlaKalksin, ornek, yanYana } from './ornek';
import { Parca, ara, bekle, gorsel, herKare, nokta, oda, oynat, resim, sahne, yerlestir, type Nokta } from './sahne';
import { cikar, canlilariYukle, dostlarGeri, duvarTemiz, duvaraSicra, gulsun, kagitta, odadakineDokun, silkinmeDokun, silkinmeDurumu, silkinmeEl, type Canlanan } from './saka';
import { Saklambac } from './saklambac';
import { SerbestBoya, duvarYerles } from './serbest';
import { duyuldu, efekt, efektDur, hazirla, hepsiDur, kalaniBirak, kapat, konusuyor, ogretiyor, renkSozu, soyle, soylenen, sozVar, sus, type Soz } from './ses';

/** gecis: kendi oynar · dok: kavanoz seçilir · karistir · firca: boyanır ya da fırça batırılır · katla · bas · son: dokununca canlanır · saklan: bukalemun boya yalar, saklanır, bulunur · serbest: boş kâğıt, çocuk dilediğini boyar */
type Asama = 'gecis' | 'dok' | 'karistir' | 'firca' | 'katla' | 'bas' | 'son' | 'saklan' | 'serbest' | 'sahne';
type Kase01 = 0 | 1;
const kucuk = (menuYasiOku() ?? 4) <= 4;

yerlestir(); window.addEventListener('resize', () => { yerlestir(); masaYerlestir(); canaklar.yerles(); duvarYerles(); ornek.yerles(); });
sozSorusu(() => konusuyor() || sozVar());
gorsel('ip', 2520, 1, -300, 44);
const kagit = new Kagit(), kino = new Kino(); kino.firlat = (r, n) => void duvaraSicra(r, n); siraKur(!kucuk);
/** Çocuğun yaptığı renkler burada birikir, sonraki resimlerde de durur. */
const canaklar = new Canaklar();

let asama: Asama = 'gecis', sonDokunus = 0, simdi = 0, sessiz = 0;
window.addEventListener('pointerdown', () => { sessiz = 0; surusKulak = false; }, true); // hatırlatmadan sonra hiç dokunulmadı mı
function gec(a: Asama) { asama = a; sahne.dataset.asama = a; sonDokunus = simdi; kagit.parla(a === 'bas' ? 'yarim' : a === 'son' ? 'tam' : undefined); }
const SIRA: readonly ResimAdi[] = (['kelebek', 'kurbaga', 'bukalemun', 'bulut', 'salyangoz'] as const).filter((a) => a === 'kelebek' || (KARELER[a] && resim[a + '-hat']));
let tur = 0, sira: ResimAdi = SIRA[0], t = new Tezgah(5), aktif: Kase01 | undefined = 0, mesgul = false, hata = 0;
const varMi = [false, false]; // kâse masada mı
/** İkinci sırada serbest boyama gelir: boş kâğıttan her seferinde başka bir canlı çıkar. */
const SERBEST = 1, GIZLI: readonly ResimAdi[] = SIRA.length > 1 ? (['salyangoz', 'bulut', 'kurbaga'] as const).filter((a) => SIRA.includes(a)) : ['kelebek'], DEVIR = SIRA.length + 1;
const serbestMi = (n: number) => n % DEVIR === SERBEST, devri = (n: number) => Math.floor(n / DEVIR);
const sonrakiAd = (n: number) => { const i = n % DEVIR; return i === SERBEST ? GIZLI[devri(n) % GIZLI.length] : SIRA[i > SERBEST ? i - 1 : i]; };
/** 5–6 yaş: hangi resimde hangi iş düşünülür; kelebek ikinci gelişinde iki yanı boş gelir. */
const GOREV: Record<Exclude<ResimAdi, 'bukalemun'>, readonly GorevAdi[]> = { kelebek: ['kanat', 'iki'], kurbaga: ['ust'], bulut: ['oran'], salyangoz: ['uc'] };
function gorevi(n: number) { const ad = sonrakiAd(n), kac = devri(n); if (kucuk || serbestMi(n) || ad === 'bukalemun') return; const l = GOREV[ad]; return gorevSec(l[kac % l.length], Math.floor(kac / l.length)); }
let gorev: Gorev | undefined;
/** İş kâsede mi (oran, uc) yoksa katlanan kanatlarda mı (kanat, iki). */
const kaseli = () => gorev?.is === 'oran' || gorev?.is === 'uc', kanatli = () => gorev?.is === 'kanat' || gorev?.is === 'iki';
const soylendi = new Set<Soz>();
/** Yönerge, söylenmeyi bekleyen renk adını kesmez, arkasından gelir. */
const bekleyen: Soz[] = [];
let sonIs: Soz = 'dok1', yonergeNo = 0;
/** Geçen işin sonucu ve kulak daveti yarıda kesilmez: yeni yönerge arkasından gelir. */
const KESILMEZ = new Set<Soz>(['kulak-silkin', 'burnum-boyandi', 'kulak-salla', 'kulak-boya', 'kulak-gidik', 'kulak-iki', 'kulak-turuncu', 'iki-renk', 'acildi', 'turuncu', 'yesil', 'mor', 'pembe', 'acik-mavi', 'acik-sari', 'kahve', 'yeni-ton', 'ikiz', 'yapmistik', 'oran-fark', 'yeni-uc', 'iki-yol', 'duvara']);
/** Çocuğun bildiği iş yeniden anlatılmaz: bunlar ikişer kez söylenir, sonra yalnız duraklayan çocuk duyar. */
const SAYILI: readonly Soz[] = ['karistir', 'salla', 'dok1', 'kase2', 'kavanoz1', 'kavanoz2'], kacKez = new Map<Soz, number>();
const bilinmeyen = (s: Soz) => { if (!SAYILI.includes(s)) return true; const n = kacKez.get(s) ?? 0; kacKez.set(s, n + 1); return n < 2; };
async function yonerge(...s: Soz[]) {
  sonIs = s[s.length - 1]; const ben = ++yonergeNo;
  const surer = () => !!artik || soylenen().some((x) => KESILMEZ.has(x));
  if (surer()) { // bu arada işe başlayan çocuğa anlatılmaz
    const b = simdi, is = () => asama + (aktif === undefined ? '' : t.kaseler[aktif].damlalar.length), once = is(); while (surer() && simdi - b < 6000) await bekle(60); if (ben !== yonergeNo || t.firca || is() !== once) return;
  }
  const l = [...bekleyen.splice(0), ...s.filter(bilinmeyen)]; if (l.length) await soyle(...l);
}
const ilkKez = (s: Soz): Soz[] => (soylendi.has(s) ? [] : (soylendi.add(s), [s]));
const birKez = (s: Soz) => { if (ilkKez(s).length) void soyle(s); };

// --- boyama
interface Boyandi { p: number; karisti: boolean; id: KarisimId }
let boyaninca: ((b?: Boyandi) => void) | undefined, basilinca: (() => void) | undefined, istenen: number[] | undefined;
const boyansin = () => new Promise<Boyandi | undefined>((f) => { boyaninca = f; });
/** Süren iş (fırçanın batması, dökme) bitmeden yenisi başlamaz. */
const bosta = () => new Promise<void>((f) => { if (!mesgul) return f(); const y = herKare(() => { if (!mesgul) { y(); f(); } }); });
kagit.fircaDolu = () => !!t.firca && !mesgul;
const esi = (p: number) => { const c = kagit.duzen.ciftler.find((x) => x.includes(p)); return c && t.parcalar[c[0] === p ? c[1] : c[0]]; };
/** 2–4 yaş: karışmış renge boyanan kanadın eşi kâğıt katlanınca boyanır, çocuk orayı bırakır. */
const surprizi = (p: number) => { const e = esi(p); return kucuk && !!t.firca && !t.parcalar[p] && !!e && (!t.firca.ust || e.length > 1); };
const esNo = (p: number) => { const c = kagit.duzen.ciftler.find((x) => x.includes(p)); return c && (c[0] === p ? c[1] : c[0]); };
/** 5–6 yaş: daha istenen renge varmamış karşılıklı kanatlar. */
const acikCift = () => kagit.duzen.ciftler.filter((c) => !c.every((p) => t.tutar(p)));
/** 5–6 yaş: çocuk bu yeri boyayabilir mi. Hazır gelen ve biten yer olduğu gibi kalır. */
const boyanir = (p: number) => !gorev || (kanatli() ? acikCift().some((c) => c.includes(p)) && (gorev.is === 'iki' || !gorev.bas[p]) : t.kalan.includes(p));
/** Kâseden boyanacak yer kaldı mı, yoksa gerisi katlanınca mı boyanacak. */
const yerVar = () => t.kalan.some((p) => !esi(p));
/** Tek başına beyaz, boş kâğıtta görünmez: yalnız boyalı yerin üstüne sürülür, rengi açar. */
const beyazBosa = (p: number) => t.firca?.damlalar.length === 1 && t.firca.damlalar[0] === 'beyaz' && !t.parcalar[p] && !t.yarim[p];
const fircaBosalsin = () => { t.firca = artik = undefined; fircaRengi(KIL); kagit.davet([]); kagit.oncelik = istenen = undefined; };
kagit.renkAl = (p) => { const f = t.firca, b = t.surunce(p); if (!f || !b || surprizi(p) || beyazBosa(p) || !boyanir(p)) return; const renk = renkOf(b), oz = renkOf(f.damlalar); return { renk, taze: f.ust && renk !== oz ? oz : undefined }; };
kagit.suruldu = (p) => { t.degdir(p); sonSurtme = simdi; };
kagit.tasti = (p) => t.unut(p);
kagit.bitince = (p) => {
  const f = t.firca, r = t.boya(p); if (!r) return; if (sira === 'bukalemun') mesgul = true; // arka bitti: masa toplanana kadar hiçbir şey yeniden başlamaz
  kagit.oncelik = undefined; istenen = undefined; const oldu = r.tuttu || kanatli(); if (!oldu || !kulakCagir(f!)) fircaRengi(KIL);
  if (gorev?.is === 'iki' && r.karisti) void soyle(renkSozu(r.renk.id));
  if (!oldu) return void yanlis(p, r.once); // kanadın rengi ancak katlanınca belli olur
  soylendi.add('boya'); if (kucuk && !uyanik) void kagit.salla(1100, 1.8); const son = boyaninca; boyaninca = undefined; void bekle(380).then(() => son?.({ p, karisti: r.karisti, id: r.renk.id }));
};
/** Fırçadaki boya bu parçanın rengini gerçekten değiştirir mi. */
const degisir = (p: number) => { const b = t.surunce(p), e = t.parcalar[p]; return !!b && !surprizi(p) && !beyazBosa(p) && boyanir(p) && (!e || renkOf(b) !== renkOf(e)); };
/** 5–6 yaş: fırçadaki boya bu yerin istediği boya mı. */
const uyar = (p: number) => !t.hedef || !t.firca || (t.firca.ust ? t.gereken(p, esNo(p)).includes(t.firca.damlalar[0]) : sonuc(t.firca.damlalar).id === sonuc(t.hedef[p]).id);
function boyaSozu(): Soz { if (sira !== 'kelebek') return `boya-${sira}`; const l = (istenen ?? t.kalan).filter((p) => !surprizi(p) && uyar(p)); return l.length === 1 && kagit.duzen.kanal[l[0]] === 2 ? 'boya-karin' : 'boya'; }
/** Duraklayan çocuğa ve "yeniden dinle"ye: şimdi yapılacak iş, tek cümle. */
function tekrar(dinle = false) { if (cizim) return void soyle(t.firca ? 'kavanoz2' : 'kavanoz1'); if (oyunu) { const l = oyunu.soz(); if (l.length) void soyle(...l); return; } if (asama === 'sahne') { const s = silkinmeDurumu() ? 'kulak-salla' : elindeSoz(); if (s) void soyle(s); return; } if (!mesgul && asama !== 'gecis') void soyle(...simdikiIs(dinle)); }
function simdikiIs(dinle: boolean): Soz[] {
  if (asama === 'katla') return ['katla']; if (asama === 'bas') return ['bastir']; if (asama === 'karistir') return [simdikiKip() === 'kasik' ? 'karistir' : 'salla'];
  if (sira === 'bukalemun' && !t.firca && t.kaseler[0].karisik) return ['bir-boya-daha'];
  if (t.firca) return [boyaSozu()]; if (gorev && !kaseli()) return [GOREV_SOZU[gorev.is][0]]; if (asama === 'firca') return [istenen?.length === 1 && t.parcalar[istenen[0]] ? 'kavanoz2' : sonIs]; if (asama !== 'dok') return [sonIs];
  if (aktif === undefined) return [ekVar(0) || ekVar(1) ? 'ucuncu' : 'bastan']; const { karisik, damlalar } = t.kaseler[aktif];
  if (karisik && !kucuk) return [ekVar(aktif) ? 'ekle' : 'bastan']; if (damlalar.length) return [uymaz() ? 'bastan' : gorev?.is === 'oran' ? 'kisa-oran' : 'dok2']; return [gorev ? GOREV_SOZU[gorev.is][dinle ? 0 : 1] : 'dok1'];
}
/** 5–6 yaş: kâsedeki tek boya kalan renklerin hiçbirinde yok. */
const uymaz = () => { const d = t.hedef && asama === 'dok' && aktif !== undefined ? t.kaseler[aktif].damlalar : []; return d.length === 1 && !t.kalan.some((p) => t.hedef![p].includes(d[0])); };
/** Fırçanın şimdi boyayacağı yerler. */
const boyanacak = () => { const l = (istenen ?? t.kalan).filter((p) => !surprizi(p)); return l.length ? l : t.parcalar.map((_, i) => i); };
/** "Burayı boya": bu yerler pembe hatla ve fırçanın rengiyle yanıp söner; duraklayan çocukta yeniden yanar. */
function kagitCagir() { if (t.firca && !mesgul) { const l = boyanacak(), uyan = gorev && hata > 1 ? l.filter((p) => degisir(p) && uyar(p)) : []; /* iki yanlıştan sonra yalnız fırçadaki boyanın yeri çağırır */ kagit.davet(uyan.length ? uyan : l.filter(degisir), l.some((p) => t.parcalar[p]) ? [255, 255, 255] : renkOf(t.firca.damlalar)); } }
/** Sürpriz kanada dokunuldu: fırçadan kaçan yarı öbürünün üstüne kıvrılır, Kino güler; ardından boyanacak yer yanar. */
let surprizSozu = false, kivrilacak = false;
function surprizOyna(p: number) {
  gidik = Math.max(gidik, simdi + 900); if (!kivrilacak) { kivrilacak = true; void (async () => { for (const b = simdi; kagit.tutuluyor && simdi - b < 3000;) await bekle(40); kivrilacak = false; if (mesgul || !surprizi(p)) return; void kagit.kivril(p); efekt('kagit'); })(); } // kâğıt, süren parmağın altından çekilmez
  void bekle(760).then(() => { if (simdi - sonSurtme > 500) kagitCagir(); });
  if (!surprizSozu) { surprizSozu = true; void siradaSoz(() => 'surpriz', () => !!t.firca).then((v) => { surprizSozu = v; }); } else if (!sozVar()) void soyle('kulak-kikir');
}
/** Fırça dolu: kâğıt çağırır. */
function boyamayaHazir() {
  const f = t.firca; if (!f) return; const l = (istenen ?? t.kalan).filter((p) => !surprizi(p));
  if (!l.length && t.kalan.length) { void kagit.kivril(t.kalan[0]); if (!surprizSozu) { surprizSozu = true; void soyle('surpriz'); } fircaBosalsin(); const b = boyaninca; boyaninca = undefined; return b?.(); } // gerisi katlanınca boyanacak
  if (!boyanacak().some(degisir)) { // bu boya hiçbir yerin rengini değiştirmez: fırça boşalır, başka boya seçilir
    const ist = istenen, alt = ist && t.parcalar[ist[0]]; fircaBosalsin(); istenen = ist; if (gorev) { renkSec(); return void soyle('ayni-renk'); } if (alt) { parlat(...yeniler(alt)); return void soyle('ayni-renk'); }
    if (t.kalan.length) { parlat('kirmizi', 'sari', 'mavi'); return void soyle('beyaz-olmaz'); } bekleyen.push('ayni-renk'); const b = boyaninca; boyaninca = undefined; return b?.();
  }
  uyut(); if (l.length === 1) kagit.oncelik = l[0]; kagitCagir(); if (soylendi.has(sira === 'bukalemun' ? 'boya-bukalemun' : 'boya')) return;
  void siradaSoz(boyaSozu, () => t.firca === f && !kagit.tutuluyor).then((v) => { if (v) { soylendi.add('boya'); soylendi.add(boyaSozu()); } });
}
/** Boyalı fırça batırıldığı kabın içinde, kenarına yaslı bekler; o kap iş görürken ya da fırça boşken masada yatar. `kapta`: ucu kabın içinde · `fircaIste`: onu başka bir hareket taşıyor. */
let kap: Kap | undefined, kapta = false, fircaIste = true;
const kapBos = (k: Kap) => (ekKap.has(k) ? canaklar.hazir(k) : typeof k === 'string' ? Math.abs(kavanoz.get(k as AnaBoya)!.durus.y - rafYeri(k as AnaBoya).y) < 2 && !mesgulKap(k as AnaBoya) : varMi[k as Kase01] && t.kaseler[k as Kase01].karisik && !kaseler[k as Kase01].kayma.y && !(aktif === k && asama === 'karistir'));
const mesgulKap = (k: AnaBoya) => Math.abs(kavanoz.get(k)!.durus.x - rafYeri(k).x) > 2, fircaEvi = (): FircaEvi => (t.firca && kap !== undefined && kapBos(kap) ? kapEvi(kap) : FYAT);
const uzakta = (y: FircaEvi) => { const d = firca.durus; return Math.hypot(uc.x - y.x, uc.y - y.y) > 1 || Math.abs(d.a - y.a) > 0.5 || Math.abs(d.o - y.o) > 0.01; };
let fircaHedef: Nokta | undefined, sonSurtme = -1e9;
kagit.fircada = (n) => { sonDokunus = simdi; fircaHedef = fircaBoyasi() && (!mesgul || artik) ? n : undefined; };
kagit.bosDokunus = (p) => {
  if (mesgul || artik) return; if (cizim) { void firca.salla(); if (!sozVar()) void soyle('firca-bos'); return; } if (t.firca) { if (p === undefined) return; if (surprizi(p)) return surprizOyna(p); void kagit.salla(520, 1.5); const f = t.firca, s: Soz = !boyanir(p) ? 'burasi-hazir' : beyazBosa(p) ? 'beyaz-olmaz' : 'ayni-renk'; if (!soylenen().includes(s)) void siradaSoz(() => s, () => t.firca === f); return; } if (asama === 'son' || asama === 'bas') { const f = basilinca; basilinca = undefined; return f?.(); }
  if (asama === 'firca' || asama === 'dok') { void firca.salla(); if (!sozVar()) void soyle('firca-bos'); }
};
firca.el.addEventListener('pointerdown', (e) => { if (fircaBoyasi() && (!mesgul || artik)) { surusKulak = true; kagit.tut(e); } else kagit.bosDokunus!(undefined); });

// --- Kino'nun kulakları da boyanır; tur sonunda silkinir, boya odadaki dostlara sıçrar
const kulak: [Boya?, Boya?] = [undefined, undefined], kulakFirca: [FircaDurumu?, FircaDurumu?] = [undefined, undefined];
/** Yeri boyayan fırçada kalan son boya: kâğıtta yeni iş başlamadan önce kısa bir an yalnız Kino'nun kulağına sürülür. */
let artik: FircaDurumu | undefined, artikBas = 0, artikIlk = 0; const ARTIK = 5400;
const fircaBoyasi = () => t.firca ?? artik;
window.addEventListener('pointerdown', (e) => { // kulaktan başka işe başlayan çocukta davet biter
  if (!artik) return; const h = e.target as Element, n = nokta(e); if (h.closest('[data-parca=firca]') || (h.closest('[data-kagit]') && simdi - artikBas < 500)) return;
  if (h.closest('[data-boya],[data-kagit],[data-parca]') || kaseler.some((k, i) => varMi[i] && k.icinde(n)) || !kino.yakinKulak(n) && kino.yakinKulak(n) !== 0) artikBitsin();
}, true);
/** kulakMs: fırça ucu ne kadardır kulakta · surusKulak: sürüş kâğıtta başlamadı · gidik: o ana dek güler · turCagri: bu turda kaç kez çağırdı */
let kulakMs = 0, kulakYeri: Kulak | undefined, surusKulak = false, gidik = -1e9, cagriSoz = 0, turCagri = 0, gidikSoz = 0, sozSira = 0, sonOyna = 0;
/** Tek dokunuş: fırça kulağa kendi gider, sürünür, döner. */
let kulakIs: { j: Kulak; bas: Nokta; parmak: number; bitis?: number } | undefined;
const kulakVar = () => !!(kulak[0] || kulak[1]);
/** Çalan sözü (renk adını) kesmez, sırasını bekler; geç kalırsa ya da artık yeri değilse söylenmez. Söz başladıysa true. */
async function siradaSoz(s: () => Soz, olur: () => boolean = () => true, kesilir: readonly Soz[] = [], sinir = 2600) {
  const ben = ++sozSira, b = simdi; while (sozVar() && !soylenen().every((x) => kesilir.includes(x))) { if (simdi - b > sinir || !olur()) return false; await bekle(60); if (ben !== sozSira) return false; }
  if (asama === 'sahne' || asama === 'gecis' || (mesgul && !artik) || !olur()) return false; void soyle(s()); return true;
}
const kulakSozu = (s: Soz, olur?: () => boolean) => siradaSoz(() => s, olur, ['kulak-boya', 'kavanoz1']);
/** Turda bir kez, kâsenin rengiyle bir yer bitince: boyanmamış kulak fırçada kalan boyayla yanıp söner, masadaki başka hiçbir şey çağırmaz. */
function kulakCagir(f: FircaDurumu) {
  const { id } = sonuc(f.damlalar), bos = [!kulak[0], !!kulak[0] && !kulak[1]]; if (f.ust || turCagri || id === 'camur' || id === 'turuncu' || sira === 'bukalemun' || !bos.some(Boolean) || !(kucuk ? yerVar() : t.kalan.length)) return false;
  artik = f; artikBas = artikIlk = simdi; turCagri++; kino.cagir(renkOf(f.damlalar), bos); if (cagriSoz < 2 && !kulakBoyandi) void kulakSozu('kulak-boya', () => !!artik).then((v) => { if (v) cagriSoz++; }); return true;
}
/** Kulak daveti biter: fırça boşalır, sıradaki iş çağırır. */
function artikBitsin() { if (!artik) return; artik = undefined; sonDokunus = simdi; kino.cagir(); if (!t.firca) fircaRengi(KIL); }
let kulakBoyandi = false;
/** Fırçanın ucu kulağa değdi. Fırça boşalmaz: aynı boyayla resim de boyanır. */
function kulagaDegdi(j: Kulak) {
  const f = fircaBoyasi()!; gidik = simdi + 900; sonSurtme = simdi; if (kulakFirca[j] === f) return; // aynı boya ikinci kez yalnız gıdıklar
  const once = kulak[j], ilk = !kulakVar(), b = kulakBoyasi(once, f);
  if (!b) { kulakFirca[j] = f; gidik = -1e9; return void sicrat(renkOf(f.damlalar), { ...uc }, 'sicradi', true); } // kahverengi kulakta tutmaz, burnuna sıçrar
  const { id } = sonuc(b); kulakFirca[j] = f; kulak[j] = b; kulakBoyandi = true; kino.kulagaSur(j, renkOf(b), uc);
  sahne.dataset.kulak = kulak.map((x) => (x ? sonuc(x).id : '')).join(); if (artik) { artikBas = simdi - ARTIK + 1900; kino.cagir(); } const es = kulak[1 - j];
  const soz: Soz = id === 'turuncu' && !once && !duyuldu.has('kulak-turuncu') ? 'kulak-turuncu' : es && sonuc(es).id !== id && !duyuldu.has('kulak-iki') ? 'kulak-iki' : once && f.ust && b !== f.damlalar && id !== sonuc(once).id ? renkSozu(id) : ilk && gidikSoz < 2 ? 'kulak-gidik' : 'kulak-kikir';
  void kulakSozu(soz).then((v) => { if (v && soz === 'kulak-gidik') gidikSoz++; });
}
function kulaklarTemiz() { kulak[0] = kulak[1] = kulakFirca[0] = kulakFirca[1] = kulakIs = undefined; gidik = -1e9; artik = undefined; kino.kulaklarTemiz(); sahne.dataset.kulak = ''; }
const dokunulanKulak = (n: Nokta) => (!fircaBoyasi() || (mesgul && !artik) || asama === 'sahne' || asama === 'gecis' ? undefined : kino.yakinKulak(n));

herKare((z, dt) => {
  simdi = z; const elde = (kagit.tutuluyor || z - sonSurtme < 450) && !!fircaHedef && (!!t.firca || (!!artik && surusKulak));
  // tek dokunuşta da fırça oraya gelir, boyasını bırakıp döner
  if (artik) { if (kagit.tutuluyor && !surusKulak && z - artikIlk < 2500) artikBas = z; if (!kulakIs && !elde && z - artikBas > ARTIK) artikBitsin(); } // boyayan parmak kalkınca süre başlar
  sahne.dataset.cagri = cizim ? '' : artik ? 'kulak' : t.firca && !mesgul ? 'kagit' : (asama === 'dok' || asama === 'firca') && el.classList.contains('acik') ? 'el' : ''; if (t.firca && !oyunu && !cizim && asama !== 'karistir' && asama !== 'sahne' && z - Math.max(sonSurtme, sonBatis) > 3200) kagitCagir(); // duraklayan çocukta kâğıt yeniden çağırır
  if (kulakIs && (!fircaBoyasi() || (mesgul && !artik) || (kagit.sonTutan !== kulakIs.parmak && kagit.basili(kagit.sonTutan)) || (kagit.basili(kulakIs.parmak) && fircaHedef && kino.kulakta(fircaHedef) !== kulakIs.j && Math.hypot(fircaHedef.x - kulakIs.bas.x, fircaHedef.y - kulakIs.bas.y) > 130))) kulakIs = undefined; // parmak başka yere gitti, fırça onu izler
  if (kulakIs) {
    const { j } = kulakIs, ic = kino.kulakIci(j), ustunde = kagit.basili(kulakIs.parmak) && fircaHedef && kino.kulakta(fircaHedef) === j, h = ustunde ? fircaHedef! : { x: ic.x + Math.sin(z / 70) * 34, y: ic.y + Math.cos(z / 110) * 22 }, dx = h.x - uc.x, dy = h.y - uc.y;
    kapta = false; fircaUcu({ x: uc.x + dx * 0.28, y: uc.y + dy * 0.28 }, ara(firca.durus.a, 20, 0.16)); sonDokunus = z;
    if (kulakIs.bitis === undefined ? Math.hypot(dx, dy) < 46 : true) { kulagaDegdi(j); kulakIs.bitis ??= z + 650; if (ustunde) kulakIs.bitis = Math.max(kulakIs.bitis, z + 120); }
    if (kulakIs.bitis !== undefined && z > kulakIs.bitis) { const p = kagit.basili(kulakIs.parmak); kulakIs = undefined; fircaHedef = p ? { ...uc } : undefined; } // avuç kâğıtta dursa da fırça yerine döner
  } else if (!fircaIste && (elde || uzakta(fircaEvi()))) {
    // bırakılan ya da boşalan fırça kendi yerine süzülür: kaba yukarıdan, sapının doğrultusunda girer
    const ev = fircaEvi(), q = (ev.a * Math.PI) / 180, ustte = !elde && !!ev.agiz && !kapta, h = elde ? fircaHedef! : ustte ? { x: ev.x + Math.sin(q) * 110, y: ev.y - Math.cos(q) * 110 } : ev, hiz = elde ? 0.55 : 0.17, dx = h.x - uc.x, dy = h.y - uc.y; if (elde || !ev.agiz) kapta = false; else if (ustte && Math.hypot(dx, dy) < 26) kapta = true;
    fircaUcu({ x: uc.x + dx * hiz, y: uc.y + dy * hiz }, ara(firca.durus.a, elde ? 20 + Math.max(-20, Math.min(20, dx * 0.35)) : ev.a, 0.18), ara(firca.durus.o, elde ? 1 : ev.o, 0.18), kapta ? ev.agiz : undefined);
    if (!elde && !ustte && Math.hypot(dx, dy) < 1) fircaUcu({ x: ev.x, y: ev.y }, ev.a, ev.o, kapta ? ev.agiz : undefined);
    if (Math.hypot(dx, dy) > 4) sonOyna = z; const j = elde && z - sonOyna < 500 && asama !== 'sahne' ? kino.kulakta(uc) : undefined; kulakMs = j === undefined || j !== kulakYeri ? 0 : kulakMs + dt; kulakYeri = j; // kâğıttan taşan sürüş kulağı kazara boyamaz
    if (j !== undefined && kulakMs > (surusKulak ? 100 : 320)) kulagaDegdi(j);
  }
  if (z < gidik && !kino.mesgul && asama !== 'sahne') void kino.gidiklan(() => simdi > gidik, true);
  if (z - sonSurtme < 140) efekt('firca', true); else efektDur('firca');
});
/** Fırça bir kaba batar; boyayı alınca kabın kenarına yaslanır, kâğıt çağırır. */
let sonBatis = 0;
async function fircaBatsin(k: Kap, al: () => void) { if (mesgul) return; mesgul = true; artikBitsin(); kalaniBirak(); fircaHedef = undefined; kagit.davet([]); isikSondur(); fircaIste = true; al(); await batir(k, renkOf(t.firca!.damlalar)); kap = k; kapta = true; fircaIste = mesgul = false; sonBatis = sonDokunus = simdi; if (cizim) return cizim.oyalandi(); if (asama === 'dok' || asama === 'karistir') gec(asama); else gec('firca'); boyamayaHazir(); }
const kaseyeBatsin = (i: Kase01) => fircaBatsin(i, () => { t.batir(i); });
const kavanozaBatsin = (b: AnaBoya) => fircaBatsin(b, () => t.al(b));
const isikSondur = () => { parlat(); canaklar.parla([], false); };
/** Kavanozlar yanarken dolu çanaklar da sıraya girer; boyası kahverengi olan fırçaya bardak yanar. */
herKare(() => {
  const camur = !!cizim && !mesgul && !!t.firca && sonuc(t.firca.damlalar).id === 'camur', yanan = [...kavanoz.values()].filter((p) => p.el.classList.contains('parla')).length, l = canaklar.acik && !mesgul && yanan && (asama === 'firca' || asama === 'serbest') ? canaklar.duran : [];
  canaklar.parla(l, camur, yanan); if (l.length) sahne.style.setProperty('--kac', String(Math.max(4, yanan + l.length)));
});
/** Yeni karışım çanağa konur; `n`: damlanın çıktığı yer. */
const canagaKoy = (b: Boya, n: Nokta) => { void canaklar.ekle(b, n); };
/** Çanağa dokunuldu: fırça o renge batar, çocuk onu resimde dilediği yere sürer. */
canaklar.bas = (k: CanakKap) => {
  sonDokunus = simdi; const b = canaklar.boyasi(k), p = canaklar.ustunde(k); if (!b) return; if (mesgul || !(cizim || asama === 'dok' || asama === 'firca' || asama === 'son')) return void p.zipla(34);
  const alt = !cizim && istenen?.length === 1 ? t.parcalar[istenen[0]] : undefined; if (alt && renkOf(alt) === renkOf(b)) { void p.salla(); return void soyle('ayni-renk'); }
  const once = asama; void fircaBatsin(k, () => { t.firca = { damlalar: b, ust: false }; }).then(() => { if (once === 'dok' && asama === 'dok' && aktif !== undefined) parlat(...ANA_BOYALAR.filter((x) => !t.kaseler[aktif!].damlalar.includes(x))); });
};
/** Fırça bardakta yıkanır: boyası suya geçer. */
async function yika() {
  const f = t.firca ?? artik; if (!f || mesgul) return; mesgul = true; const ist = istenen; artikBitsin(); fircaHedef = undefined; kagit.davet([]); isikSondur(); if (cizim) kagit.parla(); fircaIste = true; await canaklar.calkala(f.damlalar);
  fircaBosalsin(); istenen = ist; kap = undefined; kapta = fircaIste = mesgul = false; sonDokunus = simdi; cizim?.oyalandi();
}
/** Bardağa dokunuldu: boyalı fırça yıkanır, karıştırılmış kâse boşalıp yeni renk için geri gelir (rengi çanakta durur). Temiz fırçayla basınca kirli su değişir; su da temizse Kino'nun burnuna sıçrar. */
canaklar.suyaBas = async () => {
  sonDokunus = simdi; if (mesgul || !(cizim || asama === 'dok' || asama === 'firca' || asama === 'son')) return void canaklar.bardakOyna(); const boyali_ = !!fircaBoyasi(); if (boyali_) await yika();
  if (cizim) { if (boyali_) parlat(...ANA_BOYALAR); else await suOyna(); return; }
  if (!t.kalan.length) { const f = boyaninca; boyaninca = undefined; if (boyali_) f?.(); else await suOyna(); return; }
  const i = asama === 'firca' ? ([aktif, 1, 0] as const).find((x) => x !== undefined && varMi[x] && t.kaseler[x].karisik) : undefined;
  if (i !== undefined) { aktif = i; await bosalsin(i); gec('dok'); parlat(...ANA_BOYALAR); return void soyle('dok1'); }
  if (!boyali_) return suOyna(); if (asama === 'firca') parlat(...ANA_BOYALAR.filter((b) => b !== 'beyaz' || istenen?.length === 1)); else if (asama === 'dok') parlat(...ANA_BOYALAR.filter((b) => aktif === undefined || !t.kaseler[aktif].damlalar.includes(b)));
};
async function suOyna() { if (canaklar.su) return canaklar.tazele(); void canaklar.bardakOyna(); await sicrat([124, 206, 252], canaklar.suYeri(), 'kulak-kikir'); }

// --- kâğıtta uyanan canlı
let canli: Canlanan | undefined, uyanik = false, canliHazir = false;
/** Canlının üç renk kanalı; boyanmamış yer beyaz kalır. */
const kanallar = () => [0, 1, 2].map((k) => { const p = kagit.duzen.kanal.findIndex((x, i) => x === k && !!t.parcalar[i]); return p < 0 ? ([255, 255, 255] as Rgb) : renkOf(t.parcalar[p]!); });
function uyandir() { if (!canliHazir || kagit.yarimVar) return; if (!canli) canli = kagitta(sira, kanallar(), kagit); else canli.boyan(kanallar()); if (canli instanceof Canli) { canli.sakin = t.kalan.length > 0; if (kagit.doku) canli.dokula(kagit.doku, [0, 1, 2].map((k) => kagit.duzen.kanal.some((x, p) => x === k && kagit.dokulu.has(p)))); } canli.goster(true); canli.kipir(); kagit.goster(false); uyanik = true; }
function uyut() { if (!uyanik) return; uyanik = false; canli?.goster(false); kagit.goster(true); }

// --- kâseler
/** Bu boyanın üstüne ne eklenirse resimde henüz olmayan bir renk çıkar: parlayanlar bunlardır, öbürleri de seçilebilir. */
function yeniler(alt: Boya) {
  const olur = ANA_BOYALAR.filter((x) => !alt.includes(x)), var_ = [...t.parcalar, ...t.kaseler.map((k) => (k.karisik ? k.damlalar : undefined))].flatMap((b) => (b ? [renkOf(b)] : []));
  const yeni = kucuk ? olur.filter((x) => !var_.includes(renkOf(degdi(alt, [x])!)) && degdi(alt, [x])!.length < 3) : olur; return yeni.length ? yeni : olur;
}
/** Önerilen yol; çocuk kaşığı ya da kâseyi tutarak kendisi seçer. */
const kipi = (i: Kase01): Kip => (kucuk ? turKipi : i ? 'salla' : 'kasik'), simdikiKip = () => secilenKip() ?? kipi(aktif!);
let turKipi: Kip = 'kasik', kuyruk: AnaBoya | undefined, doldu: ((i: Kase01) => void) | undefined;
const kaseDolsun = () => new Promise<Kase01>((f) => { doldu = f; });
kavanozda.tutulur = () => !mesgul && (asama === 'dok' || asama === 'firca' || asama === 'son');
kavanozda.bas = (b) => {
  sonDokunus = simdi; if (gorev && asama !== 'gecis' && asama !== 'sahne') gorevSoyle(true); if (cizim) return void cizimKavanoz(b); if (oyunu) return void oyunu.kavanoz(b); if (asama === 'dok' && mesgul) { kuyruk = b; return void kavanoz.get(b)!.zipla(34); } if (mesgul) return; // sırasını bekleyen kavanoz da kıpırdar
  if (asama === 'dok') { // iki kâse de dolu: önce hangisi diye sorulur, yine kavanoza basan çocuğun boyası işe yarayan kâseye dökülür
    if (aktif === undefined) { const ise = ([0, 1] as const).filter(ekVar); if (ise.length && !kararsiz) { kararsiz = true; void kavanoz.get(b)!.salla(); parlat(...ise); return void (sozVar() || soyle('kase-sec')); } aktif = ise.find((i) => t.yarar(i).some((y) => y.ekle === b)) ?? ise[0] ?? 0; } return void dokum(b, aktif);
  }
  if (asama === 'karistir') { const i = aktif; if (kaseli() && i !== undefined && t.alir(i) && karistirmadan()) { gec('dok'); return void dokum(b, i); } return void tasir(b); } // karıştırmadan üçüncü damla da dökülebilir
  if (kucuk ? asama !== 'firca' && asama !== 'son' : !gorev || kaseli() || (asama !== 'firca' && !(asama === 'katla' && gorev.is === 'iki'))) return;
  if (sira === 'bukalemun') { void kavanoz.get(b)!.salla(); if (t.firca && !sozVar()) void soyle('boya-bukalemun'); return; } // arka yalnız kâsedeki karışımla boyanır
  // kâğıtta iki kat: boş yere beyaz olmaz, ikinci kat ilkiyle aynı olmaz
  const alt = istenen?.length === 1 ? t.parcalar[istenen[0]] : undefined;
  if (b === 'beyaz' && asama !== 'son' && !alt && t.kalan.length && !(gorev && boyanacak().some((p) => t.parcalar[p]))) { void kavanoz.get(b)!.salla(); return void soyle('beyaz-olmaz'); }
  if (alt && renkOf(degdi(alt, [b])!) === renkOf(alt)) { void kavanoz.get(b)!.salla(); return void soyle('ayni-renk'); }
  kagit.katlama.vazgec(); void kavanozaBatsin(b);
};
kavanozda.birak = (b, i) => { sonDokunus = simdi; if (!mesgul && varMi[i] && (asama === 'dok' ? i === aktif || !kucuk : false)) { aktif = i; return void (bosuna(i) ? bastanDok(b, i, true) : dokum(b, i)); } if (varMi[i] && !mesgul) void tasir(b); void rafaDon(b); };
/** 5–6 yaş: karışmış rengi hiçbir yere uymayan, bir boya daha eklenince de uymayacak kâse. */
const bosuna = (i: Kase01) => kaseli() && t.kaseler[i].karisik && !ekVar(i);
/** İki kâse de doluyken kavanoza bir kez basıldı. */
let kararsiz = false;
/** İşe yaramayan kâsede basılan kavanoz boşa gitmez: boş kâse varsa boya oraya dökülür, yoksa kâse kendi boşalıp yeni boyayı alır. */
async function bastanDok(b: AnaBoya, i: Kase01, buna = false): Promise<void> {
  const bos = buna ? undefined : ([0, 1] as const).find((j) => varMi[j] && !t.kaseler[j].damlalar.length); if (bos !== undefined) { aktif = bos; if (!duyuldu.has('obur-kase')) void soyle('obur-kase'); return dokum(b, bos); }
  mesgul = true; void soyle('bastan'); bosaltGelsin(); bosalt.el.classList.add('basili'); await bekle(520); bosalt.el.classList.remove('basili'); await bosalsin(i); return dokum(b, i); // düğme kendine basar: kâsenin nasıl boşaldığı görülür
}
/** Kâse iner, boşu gelir. */
async function bosalsin(i: Kase01) { mesgul = true; bosaltAcik(false); isikSondur(); damlaKalksin(); t.bosalt(i); await kaseInsin(kaseler[i]); tarifYaz(kaseler[i], []); await kaseGelsin(kaseler[i]); mesgul = false; }
/** Boşalt düğmesinin boşaltacağı kâse; düğmenin içindeki boya da onun rengindedir. */
const bosalacak = (): Kase01 => aktif ?? (ekVar(0) && !ekVar(1) ? 1 : 0);
function bosaltGelsin(parla = false) { const i = bosalacak(), { damlalar } = t.kaseler[i]; bosaltAcik(!!damlalar.length, parla, kaseler[i], damlalar.length ? renkOf(damlalar) : undefined); }
/** Kâse gelirken basılmış kavanoz varsa hemen döker. */
function siradaki(i: Kase01) { const k = kuyruk; kuyruk = undefined; if (k) void dokum(k, i); return !!k; }
/** Kavanozdaki boya kâseye dökülür; iki boya olunca karıştırılır. */
async function dokum(b: AnaBoya, i: Kase01): Promise<void> {
  if (bosuna(i)) return bastanDok(b, i); const once = t.kaseler[i].damlalar, r = t.dok(i, b);
  if (r === 'dolu') { void rafaDon(b); return tasir(b); }
  if (r === 'ayni') { void kavanoz.get(b)!.salla(); void rafaDon(b); return void soyle('ayni'); }
  mesgul = true; aktif = i; kuyruk = undefined; damlaKalksin(); if (once.length || kucuk || soylenen().includes('baska-yer')) kalaniBirak(); isikSondur(); bosaltAcik(false); await dokul(b, kaseler[i], once); aktif = i; if (kaseli()) tarifYaz(kaseler[i], t.kaseler[i].damlalar);
  if (!t.karisir(i)) {
    mesgul = false; gec('dok'); const k = kuyruk; kuyruk = undefined; if (k && (k !== b || kaseli())) return dokum(k, i);
    parlat(...(kaseli() ? dokulur(i) : yeniler(t.kaseler[i].damlalar))); if (kucuk || !sozVar()) birKez(gorev?.is === 'oran' ? 'kisa-oran' : 'dok2'); if (!kucuk) bosaltGelsin(); return;
  }
  { const k = kuyruk; kuyruk = undefined; if (k && kaseli() && t.alir(i)) return dokum(k, i); } gec('karistir'); mesgul = false; const kip = kipi(i), d = t.kaseler[i].damlalar; { const s: Soz = kip === 'kasik' ? 'karistir' : 'salla'; if (bilinmeyen(s)) void (gorev && sozVar() ? siradaSoz(() => s, () => asama === 'karistir', [], 4200) : soyle(s)); }
  if (!(await karistir(kaseler[i], kip, [renkOf(once), BOYA[b], renkOf(d)]))) return; await bosta(); const s = t.karistir(i); mesgul = true; canagaKoy(t.kaseler[i].damlalar, kaseler[i].sahnede({ x: KASE.x, y: 640 })); if (gorev) return kaseSonucu(i); void soyle(renkSozu(s.id), ...(t.ikiz ? ['ikiz' as const] : [])); await bekle(420); if (t.ikiz) await tokustur(); mesgul = false;
  if (sira === 'bukalemun') return arkaRengi(); const f = doldu; doldu = undefined; if (f) return f(i); gec('firca'); await kaseyeBatsin(i);
}
/** Yer yokken dökülen boya Kino'nun burnuna sıçrar. */
async function tasir(b: AnaBoya) { void kavanoz.get(b)!.salla(); if (kino.mesgul || burunda) return; const [x, y] = [kavanoz.get(b)!.durus.x, kavanoz.get(b)!.durus.y - 60]; await sicrat(BOYA[b], { x, y }); }
/** Bir damla boya yaydan Kino'nun burnuna uçar; turda bir kez olur, ikincide Kino yalnız güler. */
let burunda = false;
async function sicrat(r: Rgb, n: Nokta, soz: Soz | null = 'sicradi', zorla = false) {
  if (burunda) { gidik = Math.max(gidik, simdi + 900); return; } burunda = true; if (zorla) for (const b = simdi; kino.mesgul && !kino.gulup && simdi - b < 1000;) await bekle(50); else if (kino.mesgul) { burunda = false; return; } // yanlışın komik sonucu, Kino gülerken de olur
  const d = new Parca('bulut-damla', 74, 98, 14, 'Damla'); d.acik(false); d.goster(false); boyali(d, r); await bekle(40); d.koy({ ...n, o: 0.5 }); d.goster(true); efekt('sicra');
  await oynat(380, (p) => d.koy({ x: ara(n.x, kino.burun.x, p), y: ara(n.y, kino.burun.y, p) - Math.sin(p * Math.PI) * 170, o: ara(0.5, 0.95, p), a: ara(180, 0, p) }), (p) => p); d.el.remove(); void kino.sicra(r, 6); await bekle(300); if (soz) void soyle(soz);
}
sallama.sicra = (r, k) => { if (tur % 2 === 0) void sicrat(r, k.sahnede({ x: KASE.x, y: 600 }), null); };

// --- 2–4 yaş: turun işleri
async function kaseIsi(i: Kase01, kip: Kip, ilk: boolean) {
  await bosta(); kipirdasin(); aktif = i; turKipi = kip; t.bosalt(i); mesgul = true; gec('dok'); parlat(...ANA_BOYALAR); await kaseGelsin(kaseler[i]); varMi[i] = true; mesgul = false;
  if (siradaki(i)) { /* kâse gelirken basılan kavanoz hemen döker */ } else void yonerge(...(ilk ? ([...girisSozu(), 'dok1'] as Soz[]) : ([varMi[1 - i] ? 'kase2' : 'dok1'] as Soz[])));
  // bu arada her yer boyandıysa yeni renge gerek kalmaz
  await Promise.race([kaseDolsun(), new Promise<void>((f) => { const y = herKare(() => { if (!doldu) y(); else if (asama === 'dok' && !mesgul && !t.firca && !yerVar()) { y(); doldu = undefined; f(); } }); })]);
  if (!yerVar()) return; gec('firca'); const b = boyansin(); await kaseyeBatsin(i); await b;
}
/** Canlı uyanıksa bir sonraki işte de kıpırdamaya devam eder. */
function kipirdasin() { if (!t.firca && !uyanik && canliGorunur()) uyandir(); }
const canliGorunur = () => sira !== 'bukalemun' && t.parcalar.some(Boolean) && !t.katlanir(kagit.duzen.ciftler) && (sira !== 'kelebek' || !!t.parcalar[0] || !!t.parcalar[2]);
/** Fırça doğrudan kavanoza batar; aynı yere ikinci boya sürülünce kâğıtta karışır. */
async function ustIsi(ilk: boolean) {
  await bosta(); if (!t.kalan.length) return; kipirdasin(); if (t.kalan.length === 1) istenen = [...t.kalan];
  gec('firca'); parlat('kirmizi', 'sari', 'mavi'); yonerge(...(ilk ? girisSozu() : []), 'kavanoz1'); const a = await boyansin(); if (!a) return; if (sira !== 'kelebek') uyandir(); if (a.karisti) return void soyle(renkSozu(a.id));
  istenen = [a.p]; const alt = t.parcalar[a.p]!; gec('firca'); parlat(...yeniler(alt)); if (bilinmeyen('kavanoz2')) void soyle('kavanoz2');
  const b = await boyansin(); istenen = undefined; if (b?.karisti) bekleyen.push(renkSozu(b.id));
}
/** Kavanozdan bir kanat boyanır; karşılıklı iki kanat ayrı boyanırsa kâğıt katlanınca karışır. */
async function kanatIsi(n: number, ilk: boolean) {
  await bosta(); gec('firca'); const es = t.kalan.find((p) => p < 4 && t.parcalar[p ^ 1]?.length === 1); istenen = es === undefined ? t.kalan.filter((p) => p < 4 && !esi(p)) : [es]; if (!istenen.length) { istenen = undefined; return; }
  const alt = es === undefined ? undefined : t.parcalar[es ^ 1]![0]; const olur = (['kirmizi', 'sari', 'mavi'] as AnaBoya[]).filter((b) => b !== alt);
  // öbür çift hangi rengi çıkaracaksa ışık başka bir karışıma götürür
  const cikan = kagit.duzen.ciftler.flatMap(([a, b]) => (t.parcalar[a] && t.parcalar[b] ? [renkOf(degdi(t.parcalar[a], t.parcalar[b])!)] : [])), yeni = alt ? olur.filter((b) => !cikan.includes(renkOf(degdi([alt], [b])!))) : olur;
  parlat(...(yeni.length ? yeni : olur)); if (n < 2) yonerge(...(ilk ? girisSozu() : []), n ? 'kanat2' : 'kanat1'); await boyansin();
}
/** Kâğıt kitap gibi katlanır. `secimli`: çocuk katlamak yerine bir kat daha boya sürmeyi de seçebilir; o zaman false. */
async function katlansin(secimli = false) {
  fircaBosalsin(); uyut(); gec('katla'); parlat(...(secimli ? ANA_BOYALAR : [])); if (!secimli || !duyuldu.has('katla')) void yonerge('katla');
  const kapandi = kagit.katlama.kapansin(); let bitti = false; void (async () => { while (!bitti) { await kagit.katlama.kipirda(); await bekle(1100); } })(); const v = await kapandi; bitti = true; if (v) efekt('kagit'); return v;
}
/** Bastırılır, açılır: boya öbür yana geçer, iki yan ayrıysa karışır. `soz`: 5–6 yaşta çıkan renge göre söylenecekler. */
async function katliAcilsin(soz?: () => Soz[]) {
  const { ciftler, kanal } = kagit.duzen; isikSondur();
  const d = t.katla(ciftler), yeni = d.map((x) => ({ p: x.parca, r: renkOf(t.parcalar[x.parca]!) })); gec('bas'); void soyle('bastir'); let basti = false; void (async () => { await bekle(350); while (!basti) { await kagit.katlama.arala(); await bekle(900); } })(); // aralanır: altında bir şey var
  await new Promise<void>((f) => { basilinca = f; const s = simdi, y = herKare((z) => { if (basilinca !== f) y(); else if (z - s > 6500) { y(); basilinca = undefined; f(); } }); });
  basti = true; void kagit.katlama.kapan(); gec('gecis'); mesgul = true; const { x, y, o } = kagit.durus, { x: kx, y: ky } = KATLI_ORTA; void oynat(300, (p) => { const s = 1 - 0.07 * Math.sin(p * Math.PI); kagit.koy({ x: x + kx * (1 - s) * o, y: y + ky * (1 - s) * o, o: o * s }); });
  efekt('sicra'); if (!burunda && kucuk) void sicrat(yeni[0].r, kagit.sahnede({ x: 60, y: 420 }), null); d.forEach((e, i) => { if (!e.karisti) kagit.boya(yeni[i].p, yeni[i].r); }); await bekle(340);
  kagit.katlama.cek(); efekt('kagit'); await kagit.katlama.git(0, 480); const k = d.filter((e) => e.karisti), renkler = [...new Set(k.map((e) => kanal[e.parca]))];
  void soyle(...(soz ? soz() : [k.length ? (renkler.length > 1 ? 'iki-renk' : renkSozu(idOf(k[0].parca))) : 'acildi'] as Soz[])); if (k.length) await kagit.eri(yeni.filter((_, i) => d[i].karisti), 620);
}
async function katlaIsi() {
  await bosta(); if (!t.katlanir(kagit.duzen.ciftler)) return; await katlansin(); await katliAcilsin(); mesgul = false; uyandir(); await bekle(260); // söz sürerken yeni iş gelir; yönergesi sözün bitmesini bekler
}
const idOf = (p: number) => sonuc(t.parcalar[p]!).id;
/** Boş yer kaldıysa çocuk dilediği kaptan alır. */
async function serbestIsi() { await bosta(); if (!t.kalan.length) return; kipirdasin(); gec('firca'); parlat('kirmizi', 'sari', 'mavi', ...([0, 1] as const).filter((i) => varMi[i] && t.kaseler[i].karisik)); void yonerge('serbest'); await boyansin(); if (sira !== 'kelebek') uyandir(); }

type Is = 'kasik0' | 'salla0' | 'kasik1' | 'salla1' | 'ust' | 'kanat' | 'katla' | 'serbest';
/** Her resimde işlerin sırası başkadır; kelebek ikinci gelişinde kavanozdan boyanıp katlanarak karışır. */
const PLAN: Record<Exclude<ResimAdi, 'bukalemun'>, readonly (readonly Is[])[]> = {
  kelebek: [['kasik0', 'salla1', 'ust', 'katla'], ['kanat', 'kanat', 'kanat', 'kanat', 'katla', 'salla0']],
  kurbaga: [['ust', 'salla1', 'kasik0'], ['salla0', 'serbest', 'ust']],
  bulut: [['salla0', 'ust', 'kasik1'], ['ust', 'kasik0', 'serbest']],
  salyangoz: [['kasik0', 'ust', 'salla1'], ['ust', 'ust', 'salla0']],
};
async function kucukTur() {
  const plan = PLAN[sira as Exclude<ResimAdi, 'bukalemun'>][devri(tur) % 2]; let kanat = 0;
  for (const [n, is] of plan.entries()) {
    if (is === 'katla' || (!yerVar() && t.katlanir(kagit.duzen.ciftler))) await katlaIsi(); if (is === 'katla') continue; if (!t.kalan.length) break;
    if (is === 'ust') await ustIsi(!n); else if (is === 'kanat') await kanatIsi(kanat++, !n); else if (is === 'serbest') await serbestIsi();
    else await kaseIsi(+is.slice(-1) as Kase01, is.startsWith('kasik') ? 'kasik' : 'salla', !n);
  }
  while (t.kalan.length || t.katlanir(kagit.duzen.ciftler)) { if (t.katlanir(kagit.duzen.ciftler) && !yerVar()) await katlaIsi(); else await serbestIsi(); }
}

// --- bukalemun: çocuk kâğıdın arkasını boyar, sonra o rengin içindeki boyaları bulup bukalemuna yalatır
let arkaBitti: (() => void) | undefined, oyunu: Saklambac | undefined;
async function arkaIsi() {
  await bosta(); aktif = 0; turKipi = devri(tur) % 2 ? 'salla' : 'kasik'; t.ucuncu = !kucuk; mesgul = true; await kaseGelsin(kaseler[0]); varMi[0] = true; mesgul = false; gec('dok'); parlat(...ANA_BOYALAR); void yonerge(...girisSozu(), 'dok1');
  await new Promise<void>((f) => { arkaBitti = f; }); await bosta();
}
/** Arkanın rengi çıktı: 2–4 yaşta fırça hemen batar; 5–6 yaşta çocuk ya kâseye basıp boyar ya bir boya daha ekler. */
async function arkaRengi() {
  const { damlalar } = t.kaseler[0], ek = ANA_BOYALAR.filter((b) => !damlalar.includes(b)); if (kucuk || damlalar.length > 2) return arkaBoya();
  aktif = 0; gec('dok'); parlat(0, ...ek); bosaltGelsin(); const n = kacKez.get('bir-boya-daha') ?? 0; if (n < 2) void siradaSoz(() => 'bir-boya-daha', () => asama === 'dok' && !mesgul, [], 4200).then((v) => { if (v) kacKez.set('bir-boya-daha', n + 1); });
}
async function arkaBoya() { bosaltAcik(false); gec('firca'); const b = boyansin(); await kaseyeBatsin(0); await b; await bekle(750); mesgul = false; arkaBitti?.(); }
const fircaKalksin = () => { fircaIste = true; fircaHedef = kap = undefined; void fircaInsin(); }, fircaKonsun = async () => { await fircaGelsin(); fircaIste = false; };
/** Masa toplanır, kavanozlar dolu gelir: hangi boyaların kullanıldığına dair iz kalmaz. */
async function saklambacOyna() {
  mesgul = true; gec('gecis'); fircaBosalsin(); isikSondur(); await canlilariYukle('bukalemun'); const arka = t.parcalar[0]!, b = kagitta('bukalemun', [], kagit) as Bukalemun; canli = b; await b.isin(rafYeri('sari'));
  fircaKalksin(); void kasikInsin(); void kaseInsin(kaseler[0]); varMi[0] = false; rafInsin(); kagit.ac(false); kagit.hatGoster(false); kagit.boya(HAZIR, renkOf(arka)); await bekle(420); void rafGelsin();
  oyunu = new Saklambac(b, arka, kucuk, (r, n) => sicrat(r, n, null, true)); gec('saklan'); mesgul = false; void oyunu.basla(); await oyunu.bitti; oyunu = undefined; mesgul = true; gec('sahne');
}

// --- serbest boyama (serbest.ts): boş kâğıt, bütün boyalar, yıkanan fırça; boyanın içinden bir canlı çıkar
let cizim: SerbestBoya | undefined, karisimSozu = new Set<KarisimId>(), cizimSozu = new Set<Soz>();
/** Serbest boyamanın kendi sözleri turda bir kez söylenir; çalan söz bitince arkasından gelir. */
function cizimSoyle(s: Soz) { if (cizimSozu.has(s)) return; cizimSozu.add(s); void siradaSoz(() => s).then((v) => { if (!v) cizimSozu.delete(s); }); }
/** Bu turda ilk kez çıkan rengin adı söylenir. */
let sonKarisim: Boya | undefined;
function karisimSoyle(b: Boya) {
  const { id } = sonuc(b);
  if (id !== 'camur' && new Set(b).size > 1) sonKarisim = b;
  if (karisimSozu.has(id)) return;
  karisimSozu.add(id); void soyle(renkSozu(id));
}
/** Fırça yıkanmadan başka kavanoza batarsa üstündeki boya yenisiyle karışır. Kahverengi olan fırça önce kendini yıkar. */
async function cizimKavanoz(b: AnaBoya) {
  if (mesgul) return void kavanoz.get(b)!.zipla(34); if (t.firca && sonuc(t.firca.damlalar).id === 'camur') { cizimSoyle('yika'); await yika(); } if (mesgul || !cizim) return;
  const once = t.firca?.damlalar, y = fircayaKaris(once, [b]), { id } = sonuc(y); await fircaBatsin(b, () => { t.firca = { damlalar: y, ust: true }; }); if (!cizim) return;
  if (!cizim.basladi) kagit.parla('tam'); if (!once || id === sonuc(once).id) return; cizim.duyuldu(y); canagaKoy(y, { ...uc }); karisimSoyle(y); if (id === 'camur') void sicrat(renkOf(y), { ...uc }, null, true);
}
async function cizimTuru() {
  await bosta(); aktif = undefined; karisimSozu = new Set(); cizimSozu = new Set(); let ikinci = false;
  cizim = new SerbestBoya(kagit, () => (mesgul ? undefined : t.firca?.damlalar), {
    mesgul: () => mesgul, bosaldi: () => kagit.bosDokunus!(undefined), surdu: () => { sonSurtme = sonDokunus = simdi; }, ilk: () => kagit.parla(),
    karisti: (b, n) => { karisimSoyle(b); if (canaklar.palet.dolu < 4) canagaKoy(b, n); if (sonuc(b).id === 'camur') void sicrat(renkOf(b), n, null, true); },
    belirdi: () => { efekt('canlan'); void kagit.salla(900, 1.6); void (async () => { for (let i = 0; i < 30 && cizim && (mesgul || sozVar()); i++) await bekle(100); if (cizim) void soyle('biri-cikiyor'); })(); },
  }); const c = cizim, ad = sira as KareliAd; void canlilariYukle(sira).then(() => cizgiKati(ad)).then((k) => { if (cizim === c) c.cizgi = k; }).catch(() => {});
  gec('serbest'); parlat(...ANA_BOYALAR);
  if (devam) {
    const kayit = devam;
    devam = undefined;
    c.yukle(kayit.cizim);
    t.firca = kayit.firca;
    if (t.firca) fircaRengi(renkOf(t.firca.damlalar));
  } else void soyle('kagit-bos');
  const izle = herKare((z) => {
    if (!mesgul && !sozVar() && !c.belirdi && (!t.firca || c.bos > 1500)) { // duraklayan çocuğa sıradaki iş: kahverengi fırça yıkanır, dolu çanaklar seçilir, üstüne başka boya sürülür
      if (t.firca && sonuc(t.firca.damlalar).id === 'camur') cizimSoyle('yika');
      else if (canaklar.acik && canaklar.duran.length && !cizimSozu.has('canak-sec')) cizimSoyle('canak-sec');
      else if (t.firca && c.basladi && !ikinci) { ikinci = true; void soyle('kavanoz2'); }
    }
    if (!mesgul && (c.bos > 1200 || !t.firca) && z - sonSurtme > 1200 && ![...kavanoz.values()].some((p) => p.el.classList.contains('parla')) && (c.basladi || !t.firca)) parlat(...ANA_BOYALAR);
  });
  await c.bitti; izle(); mesgul = true; cizim = undefined; isikSondur(); fircaBosalsin(); kagit.ac(false); gec('gecis');
  const r = c.renkler(); r.forEach((b, p) => { t.parcalar[p] = b; }); const d = await c.doku(); await canlilariYukle(sira); if (sira !== 'kelebek' && sira !== 'bukalemun') await canliIsit(sira, d); canliHazir = true; void bekle(420).then(() => soyle('duvara')); await c.duvara(() => { r.forEach((b, p) => kagit.boya(p, renkOf(b))); kagit.dokula(d); uyandir(); if (canli instanceof Canli) canli.dursun(700); return canli?.el; }); kagit.ac(true); mesgul = false;
}
/** Serbest boyamada duraklayan çocuğa el sıradaki işi gösterir: önce bir kavanoz, sonra kâğıt; kahverengi fırçaya bardak. */
function cizimEli(z: number): Nokta | undefined {
  if (mesgul || kagit.tutuluyor || konusuyor() || z - Math.max(sonDokunus, sonSurtme, sonBatis) < (kucuk ? 3800 : 5200)) return; if (!t.firca) return rafYeri(ANA_BOYALAR[Math.floor(z / 6000) % 3]);
  if (sonuc(t.firca.damlalar).id === 'camur') return canaklar.suYeri(); return cizim!.basladi ? undefined : kagit.sahnede({ x: 380 + Math.sin(z / 420) * 170, y: 430 + Math.sin(z / 210) * 60 });
}

// --- 5–6 yaş: her resmin kendi düşünme işi (boya-karistir/tezgah.ts, Gorev)
/** Turun işi: karşılamadan sonra uzun, çocuk hemen işe başladıysa kısa hâli söylenir; neye bakılacağı o anda parlar. */
const GOREV_SOZU: Record<GorevAdi, readonly [Soz, Soz]> = { kanat: ['gorev-kanat', 'kisa-kanat'], ust: ['gorev-ust', 'kisa-ust'], oran: ['yari', 'kisa-oran'], uc: ['gorev-uc', 'kisa-uc'], iki: ['gorev-iki', 'kisa-iki'] };
let gorevDendi = true, kalmasin: (() => void) | undefined;
function gorevSoyle(hizli = false) { if (!gorev || gorevDendi) return; gorevDendi = true; const s = GOREV_SOZU[gorev.is][hizli ? 1 : 0]; sonIs = s; soylendi.add(s); void soyle(s); if (gorev.is === 'oran') void kagit.hazirYansin(); else ornek.bak(); }
async function buyukTur() {
  const { is, hedef } = gorev!; gorevDendi = false; aktif = undefined;
  if (kaseli()) { aktif = 0; mesgul = true; gec('dok'); await Promise.all(kaseler.map(async (k, i) => { t.bosalt(i as Kase01); tarifYaz(k, []); await bekle(i * 120); await kaseGelsin(k); varMi[i] = true; })); mesgul = false; }
  else { ornek.kur(kagit, hedef!.map(renkOf)); void ornek.gelsin(); renkSec(); }
  void yonerge(...girisSozu()).then(() => { if (asama !== 'sahne') gorevSoyle(); });
  if (kaseli()) { const b = new Promise<void>((f) => { kalmasin = f; }); kaseSec(); siradaki(0); await b; } else await (is === 'ust' ? ustTuru() : kanatTuru());
  ornek.evet(); void bekle(1100).then(() => ornek.insin());
}
/** Kavanoz seçilir, fırça doğrudan ona batar. İki yanlıştan sonra işe yarayan kavanoz kendini gösterir. */
function renkSec() { gec('firca'); const y = hata > 1 ? gerekli() : undefined; if (y) void kavanoz.get(y)!.zipla(); parlat(...(y ? [y] : ANA_BOYALAR)); }
/** Şimdi hangi boya sürülürse istenen renge yaklaşılır; boş yere beyaz sürülmez. */
function gerekli(): AnaBoya | undefined {
  if (asama === 'katla' && acikCift().some(([a, b]) => t.parcalar[a] && t.parcalar[b] && !t.gereken(a, b).length)) return undefined; // çift tamam: önce katlanır
  for (const p of boyanacak()) { const b = t.gereken(p, esNo(p)).find((x) => x !== 'beyaz' || t.parcalar[p]); if (b) return b; }
  const bos = gorev?.is === 'iki' ? boyanacak().find((p) => !t.parcalar[p]) : undefined; return bos === undefined ? undefined : (t.hedef?.[bos].find((x) => x !== 'beyaz') as AnaBoya | undefined); // karşısında başka boya olan kanat da boyanır: katlanınca ne olduğu görülür, çift baştan başlar
}

/** İlk katı hazır resim: her yerin üstüne bir boya daha sürülür, orada karışır. */
async function ustTuru() { while (t.kalan.length) { await bosta(); renkSec(); const a = await boyansin(); if (!a) continue; hata = 0; ornek.evet(); if (t.kalan.length) void soyle(renkSozu(a.id)); else bekleyen.push(renkSozu(a.id), 'tuttu'); } }

/** İstenen renge varılan yollar: katlamadan önce iki yandaki renkler. İkinci çiftte ipucu eli öbür yolu gösterir. */
let yollar: string[] = [];
/** Kanatlar katlanınca eşiyle karışır. Hazır yanlı işte boş yanlar boyanınca, iki yanı boş işte çocuk ne zaman isterse katlanır. */
async function kanatTuru() {
  yollar = []; const { is, bas } = gorev!, ad = (b?: Boya) => (b ? sonuc(b).id : ''); let l: (readonly [number, number])[];
  while ((l = acikCift()).length) {
    await bosta(); const dolu = ([a, b]: readonly [number, number]) => !!t.parcalar[a] && !!t.parcalar[b]; istenen = l.flat().filter((p) => boyanir(p) && (is === 'iki' || !t.parcalar[p]));
    if (!(is === 'iki' ? l.some(dolu) : l.every(dolu))) { renkSec(); await boyansin(); continue; }
    const once = l.map(([a, b]) => [t.parcalar[a], t.parcalar[b]] as const), sur = istenen; if (!(await katlansin(is === 'iki'))) { istenen = sur; await boyansin(); continue; }
    const var_ = l.map((c, i) => ({ c, i })).filter(({ i }) => once[i].some(Boolean)), tutan = () => var_.filter(({ c }) => t.tutar(c[0])), ters = () => var_.filter(({ c }) => !t.tutar(c[0]) && !(is === 'iki' && t.yolda(c[0])));
    await katliAcilsin(() => {
      const [y] = ters(), [e] = tutan(); for (const { i } of tutan()) yollar.push(once[i].map(ad).sort().join());
      if (y) return ad(once[y.i][0]) === ad(once[y.i][1]) ? ['yine-ayni'] : ['ornek-degil']; if (!e) return ['yolda'];
      if (is === 'iki') return yollar.length < 2 ? ['baska-yol'] : yollar[0] === yollar[1] ? ['tuttu'] : ['iki-yol']; return [tutan().length > 1 ? 'iki-renk' : renkSozu(idOf(e.c[0])), 'tuttu'];
    });
    const y = ters(); if (!y.length) { hata = 0; ornek.evet(); mesgul = false; await bekle(260); continue; }
    // istenen renk çıkmadı: örnek başını sallar, boya Kino'ya sıçrar, kanatlar baştaki hâline döner
    hata++; ornek.hayir(); const r = renkOf(t.parcalar[y[0].c[0]]!); await bekle(700); void sicrat(r, kagit.ortasi(y[0].c[1])!, null, true); await bekle(900);
    await Promise.all(y.flatMap(({ c }) => c).map(async (p) => { const b = bas[p]; if (b) await kagit.eri([{ p, r: renkOf(b) }], 620); else await kagit.akit(p); t.geri(p, b); })); mesgul = false;
  }
  istenen = undefined;
}

/** Bu kâseye bir boya daha dökmek ya da hazır rengini kullanmak işe yarar mı. */
const ekVar = (i: Kase01) => (gorev?.is === 'uc' ? !!t.kaseler[i].damlalar.length && !!t.yeniyeGiden(i) : t.yarar(i).length > 0);
/** Kâseye şimdi dökülebilecek boyalar: aynısından iki kez olur, üç kez olmaz. */
const dokulur = (i: Kase01) => ANA_BOYALAR.filter((b) => { const d = t.kaseler[i].damlalar; return !(d.length === 2 && d.every((x) => x === b)); });
/** Sıradaki seçim: boş kâse varsa o parlar; ikisi de doluysa çocuk hangisine ekleyeceğini seçer. */
function kaseSec(sec?: Kase01, once?: Promise<unknown>) {
  if (asama === 'karistir') return; // karışınca sıra yeniden kurulur
  if (!t.kalan.length) { bosaltAcik(false); isikSondur(); return kalmasin?.(); }
  gec('dok'); const iki = [0, 1] as const, bosu = sec ?? iki.find((i) => t.kaseler[i].damlalar.length && !t.kaseler[i].karisik) ?? iki.find((i) => !t.kaseler[i].damlalar.length), var_ = bosu !== undefined && t.kaseler[bosu].damlalar.length > 0, ek = iki.some(ekVar); aktif = bosu;
  const tutan = (i: Kase01) => t.kaseler[i].karisik && t.yarar(i).some((y) => !y.ekle); // hazır rengi bir yere daha uyan kâse de parlar
  parlat(...(bosu === undefined ? iki.filter(ekVar) : [...dokulur(bosu), ...iki.filter((i) => i !== bosu && tutan(i))]));
  kararsiz = false; if (bosu === undefined || var_) bosaltGelsin(bosu === undefined && !ek); else bosaltAcik(false); if (bosu !== undefined) return; const s = ek ? ilkKez('ucuncu') : (['bastan'] as Soz[]); if (!s.length) return;
  void (once ?? Promise.resolve()).then(() => siradaSoz(() => s[0], () => asama === 'dok' && aktif === undefined && !mesgul, [], 4200));
}
/** Kâsede renk çıktı. Yeni ya da istenen renkse fırça batar; değilse neden olmadığı görülür, çocuk ekler ya da boşaltır. */
async function kaseSonucu(i: Kase01) {
  const { damlalar } = t.kaseler[i], { id } = sonuc(damlalar), { ikiz } = t, uc3 = gorev!.is === 'uc', oldu = uc3 ? !t.yapildi(damlalar) : t.yarar(i).some((y) => !y.ekle), ek = ekVar(i);
  const soz = soyle(...(oldu ? [renkSozu(id)] : []), ...(ikiz ? ['ikiz' as const] : []), ...(oldu ? (uc3 ? [] : ['tuttu' as const]) : uc3 ? (ikiz ? [] : ['yapmistik' as const]) : [ek ? ('oran-fark' as const) : id === 'camur' ? ('bastan' as const) : ('tutmadi-yari' as const)])); await bekle(420); if (ikiz) await tokustur();
  if (!uc3) await yanYana(renkOf(damlalar), kaseler[i].sahnede({ x: KASE.x, y: 640 }), t.kalan.map((p) => ({ n: kagit.hazirYeri(p), tuttu: sonuc(t.hedef![p]).id === id })).filter(({ tuttu }) => tuttu === oldu)); // tuttuysa yalnız tuttuğu yere
  if (oldu) { hata = 0; await bekle(uc3 ? 0 : 350); damlaKalksin(); mesgul = false; return kaseBoyama(i); }
  hata++; if (uc3 ? !ikiz : !ek) void sicrat(renkOf(damlalar), kaseler[i].sahnede({ x: KASE.x, y: 640 }), null, true);
  mesgul = false; gec('dok'); aktif = i; parlat(...(ek ? dokulur(i) : [])); bosaltGelsin(!ek); void soz;
}
async function kaseBoyama(i: Kase01) {
  gec('firca'); const b = boyansin(); await kaseyeBatsin(i); bosaltAcik(false); await b; await bosta(); const n = 3 - t.kalan.length;
  if (gorev!.is === 'uc') { if (n > 2) bekleyen.push('yeni-uc'); else return kaseSec(undefined, bekle(0).then(() => siradaSoz(() => (n > 1 ? 'yeni-iki' : 'yeni-bir'), () => asama === 'dok', ['kulak-boya'], 4200))); } kaseSec();
}
/** Renk bu yere uymadı: boya akar gider, altındaki kat ya da beyaz kâğıt kalır. */
async function yanlis(p: number, once?: Boya) {
  mesgul = true; hata++; const son = boyaninca; boyaninca = undefined; kagit.davet([]); ornek.hayir(); await bekle(420); const r = renkOf(t.parcalar[p]!); void sicrat(r, kagit.ortasi(p) ?? kagit.sahnede({ x: 500, y: 400 }), null, true); await bekle(420);
  const soz = soyle(...(kaseli() ? ['baska-yer' as const] : ['ust-degil' as const])); await bekle(kaseli() ? 700 : 1500); if (once) await kagit.eri([{ p, r: renkOf(once) }], 620); else await kagit.akit(p); t.geri(p, once); mesgul = false; if (kaseli()) kaseSec(undefined, soz); else son?.(); // söz sürerken çocuk yeni boyasını seçebilir
}
bosalt.el.addEventListener('click', async () => {
  if (mesgul || (asama !== 'dok' && asama !== 'firca') || kucuk) return; const i = bosalacak(); if (!t.kaseler[i].damlalar.length) return;
  sus(); await bosalsin(i); if (sira === 'bukalemun') { gec('dok'); parlat(...ANA_BOYALAR); } else kaseSec(i); void soyle('dok1');
});
/** Kâseye dokunuldu: karışmış boyaya fırça batar; 5–6 yaşta o kâse seçilir. */
function kaseyeBas(i: Kase01) {
  if (mesgul || !varMi[i]) return; const { karisik, damlalar } = t.kaseler[i];
  if (sira === 'bukalemun') { if (karisik && !t.firca) void arkaBoya(); else if (!karisik && !damlalar.length) void soyle('dok1'); return; }
  const alt = istenen?.length === 1 ? t.parcalar[istenen[0]] : undefined; if (kucuk && karisik && alt && asama === 'firca' && renkOf(damlalar) === renkOf(alt)) return void soyle('ayni-renk'); // aynı renk üstüne bir şey değiştirmez
  if (kucuk) { if (karisik && (asama === 'dok' || asama === 'firca' || asama === 'son')) { const once = asama; void kaseyeBatsin(i).then(() => { if (once === 'dok') parlat(...ANA_BOYALAR.filter((b) => !t.kaseler[aktif!].damlalar.includes(b))); }); } else if (asama === 'dok' && !damlalar.length) void soyle('dok1'); return; }
  if (asama !== 'dok' && asama !== 'firca') return; aktif = i;
  if (karisik && !t.yarar(i).some((y) => !y.ekle)) { // bu renk şimdi işe yaramaz: ya bir boya eklenir ya kâse boşaltılır
    gec('dok'); const ek = ekVar(i); parlat(...(ek ? dokulur(i) : [])); bosaltGelsin(!ek); void soyle(ek ? 'ekle' : 'bastan');
  } else if (karisik) void kaseBoyama(i); else { gec('dok'); parlat(...dokulur(i)); bosaltGelsin(); }
}

// --- tur: yeni resim iner, boyanır, uyanır, dokununca canlanır
const girisSozu = (): Soz[] => (!tur || (!ilkTurBitti && !serbestMi(tur)) ? ['giris'] : [sira === 'kelebek' ? 'yeni-tur1' : `yeni-${sira}`]);
let ilkTurBitti = false;
/** Çanaklar bu turda masada mı: 5–6 yaşın düşünme işinde ve bukalemunun saklambacında durmaz. */
const rafta = () => serbestMi(tur) || (kucuk && sira !== 'bukalemun');
async function turKur() {
  sonKarisim = undefined;
  sira = sonrakiAd(tur); gorev = gorevi(tur); const h = gorev?.hedef; hata = 0; istenen = undefined; uyanik = canliHazir = false; canli = undefined; varMi.fill(false);
  await kagit.yeni(sira, gorev?.is === 'oran' ? h?.map(renkOf) : undefined); t = new Tezgah(kagit.duzen.kanal.length, h); t.oran = kaseli(); kagit.ustuste = gorev?.is === 'iki' || gorev?.is === 'ust'; gorev?.bas.forEach((b, p) => { t.parcalar[p] = b; if (b) kagit.boya(p, renkOf(b)); }); if (serbestMi(tur)) kagit.hatGoster(false); rafaYer(rafta(), serbestMi(tur)); const ad = sira; void canlilariYukle(ad).then(() => { if (ad === sira) canliHazir = true; }); Object.assign(sahne.dataset, { resim: serbestMi(tur) ? 'serbest' : sira, tur: String(tur), gorev: gorev?.is ?? '' });
}
async function uyansin() {
  await canlilariYukle(sira); canliHazir = true; await bosta(); fircaBosalsin(); kagit.toparla(); uyandir(); isikSondur(); bosaltAcik(false); let dokundu = false; for (const b = simdi; ogretiyor() && simdi - b < 5000;) await bekle(50); // çıkan rengin sözü bitmeden canlı çağırmaz
  while (!dokundu) {
    gec('son'); yonerge(sira === 'kelebek' ? 'ucmak' : `dokun-${sira as Exclude<ResimAdi, 'kelebek' | 'bukalemun'>}`);
    const bas = new Promise<'bas'>((f) => { basilinca = () => f('bas'); }), boya = boyansin().then(() => 'boya' as const); let y = () => {};
    const sure = new Promise<'bas'>((f) => { y = herKare((z) => { if (!mesgul && !konusuyor() && (asama === 'son' ? z - sonDokunus > 7500 : asama === 'firca' && !!t.firca && !t.kalan.length && sessiz > 1)) { y(); f('bas'); } }); }); // bekleyen çocukta resim kendi canlanır
    const n = await Promise.race([bas, boya, sure]); y(); if (n === 'bas') { dokundu = true; fircaBosalsin(); kagit.toparla(); uyandir(); } else { if (t.katlanir(kagit.duzen.ciftler)) await katlaIsi(); uyandir(); }
  }
  basilinca = boyaninca = undefined;
}
/** Yalnız geliştirmede: ?sahne boyamayı atlar, hazır boyalı resmin son sahnesi denenir; ?sahne=kulak Kino'nun kulaklarını da boyar. */
async function hazirSahne(kulakli: boolean) {
  const l: Boya[] = [['kirmizi', 'sari'], ['sari', 'mavi'], ['kirmizi', 'mavi']]; await canlilariYukle(sira); kagit.duzen.kanal.forEach((k, p) => { t.parcalar[p] = l[k]; kagit.boya(p, renkOf(l[k])); });
  if (sira === 'bukalemun') { kagit.boya(HAZIR, renkOf(l[0])); kagit.hatGoster(false); const b = kagitta(sira, [], kagit) as Bukalemun; canli = b; await b.renklen(renkOf(l[0]), renkOf(l[0])); } else { canliHazir = true; uyandir(); }
  if (kulakli) for (const j of [0, 1] as const) { kulak[j] = l[j + 1]; kino.kulagaSur(j, renkOf(l[j + 1]), kino.kulakIci(j)); } await bekle(500);
}
async function oyna() {
  for (;;) {
    turCagri = 0; burunda = sira === 'bulut'; const hazir = import.meta.env.DEV ? new URLSearchParams(location.search).get('sahne') : null; if (hazir !== null) await hazirSahne(hazir === 'kulak'); else if (serbestMi(tur)) { await cizimTuru(); await uyansin(); } else if (sira === 'bukalemun') { await arkaIsi(); await saklambacOyna(); } else { if (kucuk) await kucukTur(); else await buyukTur(); await uyansin(); } gec('sahne'); mesgul = true; const k = canli!; canli = undefined; uyanik = false; const tek = k instanceof Bukalemun ? t.parcalar[0]! : undefined, renkler = tek ? [0, 1, 2].map(() => renkOf(tek)) : kanallar(); sahne.dataset.renkler = renkler.map((r) => r.join('-')).join();
    const b = [0, 1, 2].map((c) => tek ?? t.parcalar[kagit.duzen.kanal.indexOf(c)]!), karisik = [[2, 1], [2, 0], [1, 0]].map(([x, y]) => degdi(b[x], b[y])!).find((x) => sonuc(x).id !== 'camur') ?? b[2]; // iki renginin karışımı; çamur çıkacaksa kendi yüz rengi
    k.boyan(renkler);
    const burunBoyasi = sonKarisim ?? b.find((renk) => new Set(renk).size > 1 && sonuc(renk).id !== 'camur') ?? b[0];
    await kino.resmiKokla(renkOf(burunBoyasi));
    void canaklar.insin(); void dostlarGeri(false); fircaKalksin(); void kasikInsin(); kaseler.forEach((x, i) => { if (varMi[i]) void kaseInsin(x); }); // kavanozlar masada kalır: canlı onlara da konar
    const { yerinde } = await cikar(k, { kagit, kino, renk: renkler, karisik, boya: b, kulak: [...kulak], yeni: gorev?.is === 'uc' }); tur++; ilkTurBitti = true; await masaKur(yerinde);
  }
}
const kasikli = () => !serbestMi(tur) && (!gorev || kaseli());
async function masaKur(yerinde: Promise<unknown>) {
  kulaklarTemiz(); void duvarTemiz();
  kagit.koy(YUKARI); await turKur(); fircaRengi(KIL);
  void kagit.degis(async () => {}); kagit.ac(true); await Promise.race([yerinde, bekle(2600)]); /* fırça, köşesine giden salyangozun üstüne inmez */ if (rafta()) { void dostlarGeri(true); void canaklar.gelsin(); } if (kasikli()) void kasikGelsin(); await fircaKonsun(); mesgul = false; await bekle(120); siradakiniYukle();
}
/** Sonraki resmin haritası oyun sürerken parça parça kurulur, hiçbir hareketi tekletmez. */
const siradakiniYukle = () => { void bekle(1500).then(() => kagit.yukle(sonrakiAd(tur + 1), gorevi(tur + 1)?.is === 'oran', true)).catch(() => {}); };

// --- dokunuşlar: karıştırma, kâseler, odadakiler; boşa basana sahne cevap verir
kasik.el.addEventListener('pointerdown', (e) => { if (!karistirmaBas(e, true) && (asama === 'dok' || asama === 'firca' || asama === 'karistir')) { void kasik.salla(); if (asama === 'dok' && !mesgul) void soyle('once-boya'); } });
sahne.addEventListener('pointerdown', (e) => {
  sonDokunus = simdi; const h = e.target as Element; if (h.closest('button') || (kagit.el.contains(h) && kagit.boyaAcik)) return; const n = nokta(e);
  if (asama === 'sahne') return; if (oyunu) return oyunu.dokun(n);
  if (karistirmaBas(e)) return; const i = kaseler.findIndex((k, j) => varMi[j] && k.icinde(n)); if (i >= 0) return kaseyeBas(i as Kase01);
  const j = dokunulanKulak(n); if (j !== undefined) { surusKulak = true; kagit.tut(e); fircaHedef = n; kulakIs = { j, bas: n, parmak: e.pointerId }; return; }
  if (odadakineDokun(n)) return; if (n.x > 480 && n.x < 880 && n.y > 110 && n.y < 600 && !kino.mesgul && !konusuyor()) void kino.sevin();
});
oda.addEventListener('pointerdown', (e) => { if (asama !== 'sahne' || (e.target as Element).closest('#ev,#dinle')) return; const n = nokta(e); if (silkinmeDurumu()) silkinmeDokun(n); else parmakBas(n, e.pointerId); }); // telefonun yan duvarı, tabletin masa kenarı da sayılır
window.addEventListener('pointermove', (e) => parmakSur(nokta(e), e.pointerId)); for (const o of ['pointerup', 'pointercancel'] as const) window.addEventListener(o, (e) => parmakKalk(e.pointerId));
// --- duran çocuğa el sıradaki işi gösterir
herKare((z) => {
  sonDokunus = Math.max(sonDokunus, sonHareket(), konusuyor() ? z - 1500 : 0); if (kagit.katlama.oynadi) { kagit.katlama.oynadi = false; sonDokunus = z; } const s = z / 1000, bas = 1 - 0.13 * Math.max(0, Math.sin(s * 6.2)); let n: Nokta | undefined, o = 1;
  const bos = z - sonDokunus - (konusuyor() || mesgul ? 1e9 : 0), k = aktif === undefined ? undefined : kaseler[aktif];
  if (asama === 'sahne') { n = silkinmeEl() ?? elindeEl(); o = bas; } else if (artik) { sonDokunus = z; if (!kulakIs && z - artikBas > 2300 && z - artikBas < 4900 && !kulakBoyandi) { n = kino.kulakIci(kulak[0] ? 1 : 0); o = bas; } } else if (oyunu) { n = oyunu.el(); o = bas; sonDokunus = z; } else if (cizim) { n = cizimEli(z); o = bas; }
  else if (bos > (asama === 'bas' || asama === 'son' ? 1700 : kucuk ? 3800 : 6500)) {
    const y = gorev && !kaseli() && (t.firca ? !boyanacak().some(uyar) : asama === 'katla' && gorev.is === 'iki') ? [gerekli()].find((b) => b !== t.firca?.damlalar[0]) : undefined; // fırçadaki boya hiçbir yere uymuyorsa ya da katlamadan önce eksik boya varsa el kavanozu gösterir
    if (y) { o = bas; n = rafYeri(gosterilen = y); }
    else if (t.firca && (asama === 'firca' || asama === 'son' || asama === 'dok')) { const l = (istenen ?? t.kalan).filter((x) => !surprizi(x)), bos = l.filter((x) => !t.parcalar[x] && degisir(x)), p = bos.find(uyar) ?? (yollar.length ? [...l].reverse() : l).find(uyar) ?? bos[0] ?? l[0] ?? (t.kalan.length ? -1 : t.parcalar.findIndex((_, x) => degisir(x))); const q = p < 0 ? undefined : kagit.ortasi(p); if (q) n = { x: q.x + Math.sin(s * 4) * 34, y: q.y + Math.sin(s * 8) * 14 }; }
    else if (asama === 'dok' || asama === 'firca') {
      o = bas; if (uymaz()) bosaltGelsin(true); const arkada = sira === 'bukalemun', l = arkada && t.kaseler[0].karisik ? [] : kucuk || arkada ? ANA_BOYALAR.filter((b) => kavanoz.get(b)!.el.classList.contains('parla')) : oneri(); if (l.length) n = rafYeri(gosterilen = l[tur % l.length]); else if (arkada) n = kaseler[0].sahnede({ x: KASE.x, y: 760 }); else if (bosalt.el.classList.contains('parla')) n = { x: BOSALT.x, y: BOSALT.y + 14 }; else { const isik = kaseler.map((x, j) => x.el.classList.contains('parla') && (kucuk || j !== aktif || t.kaseler[j].damlalar.length > 0)), // boş seçili kâseye basmak bir şey değiştirmez
        y = kaseler.findIndex((_, j) => isik[j] && !kucuk && t.yarar(j as Kase01).length > 0), i = y >= 0 ? y : isik.indexOf(true); if (i >= 0) n = kaseler[i].sahnede({ x: KASE.x, y: 760 }); }
    } else if (asama === 'karistir' && k) {
      const m = k.sahnede({ x: 961, y: 690 }); if (simdikiKip() === 'salla') n = { x: m.x + Math.sin(s * 7) * 80, y: m.y + 30 };
      else if (karisiyor()) n = { x: m.x + Math.cos(s * 3.4) * 115, y: m.y + Math.sin(s * 3.4) * 42 }; else { const q = Math.min(1, ((s % 2.2) / 2.2) * 1.5); n = { x: ara(KASIK.x + 40, m.x + 60, q), y: ara(KASIK.y, m.y, q) - Math.sin(q * Math.PI) * 90 }; }
    } else if (asama === 'katla') { const q = Math.min(1, ((s % 2.4) / 2.4) * 1.4); n = kagit.sahnede({ x: ara(650, 90, q), y: 500 - Math.sin(q * Math.PI) * 60 }); }
    else if (asama === 'bas') { n = kagit.sahnede({ x: 205, y: 480 }); o = bas; } else if (asama === 'son') { n = kagit.sahnede({ x: 376, y: 520 }); o = bas; }
  }
  el.classList.toggle('acik', !!n); if (n) el.style.transform = `translate(${n.x}px,${n.y}px) scale(${o})`;
  if (bos > 11000 && n && !cizim) { sonDokunus = z - 3000; sessiz++; cagir(sessiz % 3); }
  if (asama === 'karistir' && !sozVar() && karisiyor() && ilerleme() > 0.2 && ilerleme() < 0.5) birKez(simdikiKip() === 'kasik' ? 'donuyor' : 'sallaniyor');
});
/** Hiç dokunmayan çocuk her seferinde başka bir şey görür: önce iş söylenir, sonra eşya kendini gösterir, sonra Kino'ya bir şey olur. */
let gosterilen: AnaBoya = 'kirmizi';
function cagir(kac: number) {
  if (kac === 1) return tekrar(); const kavanozda_ = (asama === 'dok' || asama === 'firca') && !t.firca, p = kavanoz.get(gosterilen)!;
  if (kac === 2) {
    if (asama === 'karistir') { kendinGoster(); return void soyle('hadi-karistir'); } if (kavanozda_) { efekt('cam'); void p.zipla(); return void soyle('hadi-kavanoz'); }
    if (t.firca) { void kagit.salla(1200, 3.2); efekt('kagit'); return void soyle('hadi-boya'); } if (uyanik) canli?.kipir(); return tekrar();
  }
  if (kavanozda_ && !burunda) { void p.zipla(110); return void bekle(260).then(() => sicrat(BOYA[gosterilen], { x: p.durus.x, y: p.durus.y - 150 })); } // kavanoz çok zıpladı, boyası Kino'nun burnuna sıçradı
  gulsun(kino);
}
/** 5–6 yaş: iki yanlıştan ya da uzun duraklamadan sonra işe yarayan kavanoz gösterilir. */
function oneri(): AnaBoya[] {
  if (!gorev || (hata < 2 && simdi - sonDokunus < 8000)) return []; const tek = (b?: AnaBoya) => (b ? [b] : []); if (!kaseli()) return tek(gerekli()); if (aktif === undefined) return [];
  if (gorev.is === 'uc') return tek(t.yeniyeGiden(aktif)); const d = t.kaseler[aktif].damlalar, y = t.yarar(aktif)[0]?.ekle; if (y || d.length > 1) return tek(y);
  const h = t.kalan.map((p) => t.hedef![p]).find((x) => !d.length || x.includes(d[0])); return tek(h?.[d.length ? h.indexOf(d[0]) ? 0 : 1 : 0]);
}
ornek.dokununca = () => { sonDokunus = simdi; if (gorev && !mesgul) void soyle(GOREV_SOZU[gorev.is][1]); };

// Evden aynı oturumda geri dönüldüğünde yalnızca yarım serbest boyama sürer.
const YARIM = 'minkino-resim-serbest-v1';
type Yarim = {
  tur: number; ad: ResimAdi; yas: number; cizim: ReturnType<SerbestBoya['kaydet']>;
  firca?: FircaDurumu; canak: (Boya | null)[];
};
let devam: Yarim | undefined;
function menuyeCik() {
  try {
    if (asama === 'serbest' && cizim?.basladi) {
      const kayit: Yarim = { tur, ad: sira, yas: menuYasiOku() ?? 4, cizim: cizim.kaydet(),
        firca: t.firca, canak: canaklar.palet.yerler.map(b => b ?? null) };
      sessionStorage.setItem(YARIM, JSON.stringify(kayit));
    }
  } catch { /* Depolama kapalıyken de çıkış çalışır. */ }
  kapat();
  anaMenuyeDon();
}

function yarimiOku() {
  try {
    const ham = sessionStorage.getItem(YARIM);
    if (!ham) return;
    sessionStorage.removeItem(YARIM);
    const kayit: Yarim = JSON.parse(ham);
    const q = new URLSearchParams(location.search);
    if (q.has('sahne') || (q.has('tur') && Number(q.get('tur')) !== kayit.tur)) return;
    if (!Number.isSafeInteger(kayit.tur) || !serbestMi(kayit.tur) || kayit.ad !== sonrakiAd(kayit.tur) ||
        kayit.yas !== (menuYasiOku() ?? 4) || !kayit.cizim?.akis || !Array.isArray(kayit.canak)) return;
    const gecerli = (b: Boya) => Array.isArray(b) && b.length > 0 && b.length <= 3 && b.every(x => ANA_BOYALAR.includes(x));
    if (kayit.firca && !gecerli(kayit.firca.damlalar)) return;
    if (kayit.canak.length !== 4 || kayit.canak.some(b => b && !gecerli(b))) return;
    devam = kayit;
    tur = kayit.tur;
    for (const b of kayit.canak) if (b) canaklar.palet.ekle(b);
  } catch { /* Bozuk kayıt yeni kâğıdı engellemez. */ }
}

ev.addEventListener('click', menuyeCik);
dinle.addEventListener('click', () => tekrar(true));
geriDinle(() => { menuyeCik(); return true; });
yanCevir(menuyeCik);
document.addEventListener('visibilitychange', () => { if (document.hidden) hepsiDur(); });
arkaPlanDinle((arkada) => { if (arkada) hepsiDur(); });

async function basla() {
  hazirla(); if (import.meta.env.DEV) Object.assign(window, { __resim: () => ({ cizim: cizim && { oran: cizim.oran, belirdi: cizim.belirdi, bos: cizim.bos }, canak: canaklar.palet.yerler, su: canaklar.su, asama, kalan: t.kalan, istenen, firca: t.firca, mesgul, aktif, kip: aktif === undefined ? undefined : simdikiKip(), silkinme: silkinmeDurumu(), oyunu: oyunu && { asama: oyunu.asama, mesgul: oyunu.mesgul, ic: oyunu.karin.ic, arka: oyunu.arka, eksik: oyunu.karin.eksik, goz: oyunu.asama === 'bul' ? (canli as Bukalemun).goz : undefined }, kaseler: t.kaseler, parcalar: t.parcalar, kulak, kulakYeri: [kino.kulakIci(0), kino.kulakIci(1)], hedef: t.hedef, gorev: gorev?.is, boyanir: t.parcalar.map((_, i) => boyanir(i)), gerekli: gorev && !kaseli() && (asama !== 'katla' || gorev.is === 'iki') ? gerekli() : undefined, yeni: gorev?.is === 'uc' && aktif !== undefined ? t.yeniyeGiden(aktif) : undefined, sira, tur, yarar: [t.yarar(0), t.yarar(1)], surpriz: t.parcalar.map((_, i) => surprizi(i)) }), __kagit: kagit }); // deneme betiği buradan okur
  if (import.meta.env.DEV) tur = +(new URLSearchParams(location.search).get('tur') ?? 0); // yalnız geliştirmede: ?tur=5 o turdan başlatır
  yarimiOku();
  kaseler.forEach((k) => k.koy(0, ALT)); await Promise.all([turKur(), kino.ilk(), ...kaseler.map((k) => k.hazir())]); kagit.ac(true); fircaRengi(KIL); mesgul = true;
  sayfaAcildi(sahne); void rafGelsin(); if (rafta()) void canaklar.gelsin(); if (kasikli()) void kasikGelsin(); await fircaKonsun(); mesgul = false; void kino.yukle(); siradakiniYukle(); void oyna();
}
void basla();
