// Deneyler · Ceren'in Deney Masası (Laboratuvar'ın dördüncü istasyonu; yönetici 25 Kasım). Masa ekranında rafta sekiz deney
// kutusu: çizimleri hazırsa dokununca kapağı açılıp deney sahnesi gelir; öbürleri kapalı
// kutu (kapak sallanır, Ceren "henüz kapalı" der). Her deney yeni sahnede gerçek el hareketiyle (bırak, soy, çevir), komik bir
// yanlış, gizli bir sürpriz ve Ceren'in bilim cümlesiyle; bitişte çıkartma Deney Defteri'ne uçar.
// Giriş: deney/?ekran=ceren (giris.ts önce premium kilidini sorar, sonra bu modülü yükler; #sahne index.html'inki).
// Çizimler (Paket Deney-C1) gelmeden istasyon açılmaz (hazir.ts → cerenMasasiAcik); test kipinde geçici şekillerle.
// ?test=1&deney=batar-yuzer|buz doğrudan açar; ?yas=2..6 yaşı zorlar.
import { bekleyenEl } from '../../../matematik/src/bekleyen-el';
import { dugmeCizimi } from '../dugme';
import { canliDugmeSus } from '../../../src/ui/canli-dugme';
import { konusuyorMu } from '../../../src/audio/konusma';
import { fonuBeklet } from '../../../src/audio/muzik';
import { sesiAc } from '../../../src/audio/ses';
import { sesMotorunuAc } from '../../../src/audio/motor';
import { menuYasiOku } from '../../../src/engine/menu-yas';
import { geriDinle } from '../../../src/kabuk/yon';
import { anaMenuyeDon } from '../../../src/uygulama';
import { sayfaAdresi } from '../../../src/kabuk/sayfa';
import { sec } from '../lab/akis';
import { odaya, bitir } from '../lab/gecis';
import { DENEY_ADI, yasKumesi } from '../deney-mantik';
import { ACIK_DENEYLER, DENEY_SIRASI, KUTU_YERI, orta, type MasaDeneyi } from './kurallar';
import { parca, yer } from './cizimler';
import { TEST, dokunSec, kaydir, poz, salla, sahneKur, zipla, type Sahne } from './sahne';
import { dokunDaveti } from '../../../hazirlik/src/parlat';
import { masaGununDeneyi, masaGununDeneyiGoruldu, onPlanKur } from './masa-on';
import { efekt, efektleriYukle, type EfektAdi, konusuyor, onYukle, soyle, sus, calinan, tekrarDinle } from './ses';
import { cerenMasasiAcik, deneyHazir } from './hazir';
import { batarYuzer } from './batar-yuzer';
import { buz } from './buz';
import { renkler } from './renkler';
import { miknatis } from './miknatis';
import { golge } from './golge';
import { tohum } from './tohum';
import { rampa } from './rampa';
import { muzik } from './muzik';

const DENEY_KUR = { 'batar-yuzer': batarYuzer, buz, renkler, miknatis, golge, tohum, rampa, muzik } as const;
const MASA_SESLERI: Record<MasaDeneyi, readonly EfektAdi[]> = {
  'batar-yuzer':['blup','dok','kabarcik','kabuk','su','vak'],
  buz:['kum','blup','brr','cit','puf','sip','tikir','singir'],
  renkler:['dok','girdap','sip','blup','pirilti','kasik'],
  miknatis:['cit','klank','miknatis','pirilti','tikir'],
  golge:['pirilti','salter','konfeti','uc','vuu'],
  tohum:['musluk','pirilti','sip','tasma','uc','vuu'],
  rampa:['puf','kabuk','yuvarlan','tak'],
  muzik:['musluk','tasma'],
};
const FON_ADI: Record<MasaDeneyi, string> = { 'batar-yuzer': 'by-fon', buz: 'bz-fon', renkler: 'rk-fon', miknatis: 'mk-fon', golge: 'gl-fon', tohum: 'th-fon', rampa: 'rp-fon', muzik: 'mz-fon' };
import { fonTasmasiKur } from '../../../matematik/src/fon-tasma';
import './stil.css';
import './c2.css';

const ARAMA = new URLSearchParams(location.search);
if (!cerenMasasiAcik() && !TEST) anaMenuyeDon();
const kok = document.querySelector<HTMLElement>('#sahne')!;
fonTasmasiKur(kok, { yanlar: 'uzat' });
// Sol bant da sağ kenarın sütununu kullanır: bazı fonlarda pencere resmin sol kenarına değiyor, sol sütun uzayınca gök yana
// bulanık bir şerit olarak akıyordu (yönetici, 26 Kasım). Sağ kenar düz duvar, lambri ve masa: iki yanda da keskin ve sade.
// (Astra'dan pencereyi içeri alan fon istendi; gelince de zararsız.)
{
  const sag = document.querySelector<HTMLElement>('.fon-tasma.sag'), sol = document.querySelector<HTMLElement>('.fon-tasma.sol');
  if (sag && sol) {
    const kopya = () => { if (sol.style.backgroundImage !== sag.style.backgroundImage) sol.style.backgroundImage = sag.style.backgroundImage; };
    new MutationObserver(kopya).observe(sag, { attributes: true, attributeFilter: ['style'] });
    new MutationObserver(kopya).observe(sol, { attributes: true, attributeFilter: ['style'] });
  }
}
const yas = TEST && ARAMA.get('yas') ? Number(ARAMA.get('yas')) : menuYasiOku();
const kume = yasKumesi(yas) === 'bes' ? 'bes' : 'minik';
import { MASA_ANAHTARI, MASA_HAL2_ANAHTARI, MASA_SON_SAYFA } from './defter';
import { cevir } from '../../../src/dil/tercih';
const KAYIT = MASA_ANAHTARI;
const gelisleri = (anahtar = KAYIT): Partial<Record<MasaDeneyi, number>> => {
  try {
    const veri = JSON.parse(localStorage.getItem(anahtar) || '{}');
    if (!veri || typeof veri !== 'object' || Array.isArray(veri)) return {};
    return Object.fromEntries(Object.entries(veri).filter(([,v])=>typeof v === 'number' && Number.isSafeInteger(v) && v > 0));
  } catch { return {}; }
};
const bitti = (id: MasaDeneyi, hal2 = false) => {
  const g = gelisleri(); g[id] = (g[id] ?? 0) + 1;
  try {
    localStorage.setItem(KAYIT, JSON.stringify(g));
    // İkinci hâl bitince Defter'de kendi sayfası (defter.ts → MASA_HAL2_ANAHTARI)
    if (hal2) { const h = gelisleri(MASA_HAL2_ANAHTARI); h[id] = (h[id] ?? 0) + 1; localStorage.setItem(MASA_HAL2_ANAHTARI, JSON.stringify(h)); }
    localStorage.setItem(MASA_SON_SAYFA,'masa-'+id+(hal2?'-2':''));
  } catch { /* kayıt yoksa sayılmaz */ }
};

let sahne: Sahne | undefined;
const geri = document.createElement('button');
geri.type = 'button'; geri.className = 'cm-geri'; geri.setAttribute('aria-label', 'Geri');
geri.innerHTML = dugmeCizimi('geri');
canliDugmeSus(() => konusuyor() || konusuyorMu());
const dinle = document.createElement('button');
dinle.type = 'button'; dinle.className = 'cm-geri cm-dinle'; dinle.id = 'dinle';
dinle.setAttribute('aria-label', 'Tekrar dinle');
dinle.innerHTML = dugmeCizimi('dinle');
dokunSec(dinle, tekrarDinle);
document.body.append(geri, dinle);
/** Laboratuvara dön (Volkan ve Pano ile aynı): laboratuvar hazırsa oraya, değilse ana menüye. */
const geriGit = () => { odaya(); return true; };
dokunSec(geri,geriGit);
geriDinle(() => geriGit());
// Bekleyen çocuğa el: masada günün deneyi, deneyde parlayan hedef ya da tahmin kartı. Deneyin kendi eli görünüyorsa çekilir.
bekleyenEl(document.body, () => {
  if (kok.querySelector('.cm-mk-pati:not([hidden])')) return null; // mıknatısın kendi eli yol gösterirken ikinci el çıkmaz
  if (kok.dataset.ekran === 'masa') return { nereden: kok.querySelector('.cm-one-cikan .cm-mo-parca') ?? kok.querySelector('.cm-kutu') };
  if ([...kok.querySelectorAll<HTMLImageElement>('img[src*="el-ortak"]')].some((x) => x.checkVisibility?.({ opacityProperty: true }) ?? (x.getClientRects().length > 0 && getComputedStyle(x).opacity !== '0' && getComputedStyle(x).visibility === 'visible'))) return null;
  const adim = kok.dataset.adim ?? '';
  return { nereden: (adim === 'koy' ? kok.querySelector('.cm-buz:not(:disabled)') : null) ?? kok.querySelector(':scope > button.cm-isaret[data-el-hedefi]:not(:disabled)') ?? kok.querySelector(':scope > button.cm-isaret:not(:disabled)') ?? (adim === 'tahmin' ? kok.querySelector('.cm-tahmin, .cm-rk-secim, .cm-secilir, .cm-mz-bardak')
    : adim === 'neden' || adim === 'neden-bekle' ? kok.querySelector('.cm-neden-kart:not(:disabled)')
    : adim === 'cevir' ? kok.querySelector('[data-kendi="1"]')
    : adim === 'cek' ? kok.querySelector('.cm-mk-sira')
    : adim === 'bitti' ? document.querySelector('.cm-masaya') : null) };
}, 4500);
document.addEventListener('pointerdown', () => { sesiAc(); sesMotorunuAc(); }, { once: true, capture: true });

function masa() {
  fonuBeklet(false);
  sahne?.kapat(); sus();
  kok.dataset.ekran = 'masa';
  delete kok.dataset.deney; delete kok.dataset.adim;
  sahne = sahneKur(kok, 'masa-fon');
  const g = gelisleri();
  // Test kipinde hepsi açık; ?kapi=1 uygulamadaki kapıyı (çizimi gelmeyen kutu kapalı) sınar.
  const acikMi = (id: MasaDeneyi) => ACIK_DENEYLER.includes(id) && ((TEST && !ARAMA.has('kapi')) || deneyHazir(id));
  const s = sahne;
  let gidiyor = false;
  // İlk kazanımdan sonra masadaki defterde yalnızca biten deneyler var.
  if(DENEY_SIRASI.some(id=>g[id]&&acikMi(id))){
    const defter=parca('deney-defteri','cm-kendi-defteri',cevir('Deney Defteri','Science Notebook'),true) as HTMLButtonElement;
    dokunSec(defter,()=>{
      if(gidiyor||!s.canli())return;
      gidiyor=true;sus();efekt('sayfa');
      location.assign(sayfaAdresi('./?ekran=defter&kaynak=ceren'));
    });
    kok.append(yer(defter,{x:1392,y:20,w:238,h:188}));
  }
  // Masada günün deneyi büyük durur (boş masa yok); dokununca açılır. Her gün çocuğun henüz yapmadığı bir deney (masa-on.ts →
  // masaGununDeneyi; Laboratuvar'ın önerisi de aynı). Bugün ilk görüşte kutusu raftan masaya iner, Ceren adıyla önerir.
  const gun = TEST && /^\d{4}-\d{2}-\d{2}$/.test(ARAMA.get('gun') ?? '') ? ARAMA.get('gun')! : undefined;
  const gunun = masaGununDeneyi(DENEY_SIRASI.filter(acikMi), gun);
  const one = gunun?.id ?? null;
  if (one) kok.dataset.gununDeneyi = one; else delete kok.dataset.gununDeneyi;
  const onPlan = one ? onPlanKur(kok, one, DENEY_ADI[one], () => { if (gidiyor) return; gidiyor = true; efekt('ting'); zipla(onPlan!); void deneyAc(one); }) : null;
  /** Raftaki kutu masaya iner: ön plan çekilir, kutu masanın ortasına süzülüp büyür, deney açılır. */
  async function kutuIndir(k: HTMLElement, i: number, id: MasaDeneyi) {
    gidiyor = true;
    efekt('ting');
    kok.dataset.secilen = id;
    if (onPlan) onPlan.classList.add('cm-cekil');
    k.style.zIndex = '12';
    const bas = orta(KUTU_YERI(i)), son = { x: 808, y: 700 };
    await kaydir(k, bas, son, 650, 90, 'cubic-bezier(.3,.7,.4,1)');
    if (!s.canli()) return;
    k.animate([{ scale: '1' }, { scale: '1.6' }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
    efekt('tik');
    await new Promise((r) => setTimeout(r, 280));
    if (s.canli()) void deneyAc(id);
  }
  DENEY_SIRASI.forEach((id, i) => {
    const acik = acikMi(id);
    const k = yer(parca(acik ? 'kutu-acik' : 'kutu-kapali', 'cm-kutu', DENEY_ADI[id] + (acik ? '' : ', henüz kapalı'), true), KUTU_YERI(i));
    k.dataset.deney = id; k.dataset.acik = String(acik);
    if (acik) k.style.setProperty('--sira', String(i));
    // Kutunun önünde deneyin küçük işareti (çizim: kutu-<id>); bitirilen deneyin yıldızı.
    k.append(parca('kutu-' + id, 'cm-kutu-isaret'));
    if (g[id]) { const y = document.createElement('i'); y.className = 'cm-kutu-yildiz'; y.setAttribute('aria-hidden', 'true'); k.append(y); }
    k.onclick = () => {
      if (!acik) { salla(k); efekt('tik'); void soyle('cm-kapali'); poz(sahne!.ceren, 'ceren-onluk', 'sorar', 1200); return; }
      if (gidiyor) return;
      void kutuIndir(k, i, id);
    };
    kok.append(k);
  });
  const oneri = one && gunun!.yeni ? (gunun!.hal2 ? 'cm-oner2-' : 'cm-oner-') + one : null;
  // Masadaki deney ile raftaki kutular tek sırada parlar: önce masa, sonra iki kutu, yine masa.
  masaDaveti?.();
  masaDaveti = dokunDaveti(kok, () => {
    const l: HTMLElement[] = [];
    kok.querySelectorAll<HTMLElement>('.cm-kutu[data-acik="true"]:not(.cm-inen-kutu)').forEach((k, i) => { if (onPlan && i % 2 === 0) l.push(onPlan); l.push(k); });
    return l;
  }, { ilk: one && gunun!.yeni ? 1450 : 700, ara: 1700, dursun: () => gidiyor || !s.canli(), ses: () => { if (!konusuyor()) void soyle(oneri ?? 'cm-giris'); } });
  onYukle(['cm-giris', 'cm-kapali', ...(oneri ? [oneri] : [])]);
  if (one && onPlan && gunun!.yeni) {
    // İniş anı: günün kutusu raftan masaya süzülür, kapağı açılır gibi büyüyüp söner; deneyin nesneleri masada belirir.
    masaGununDeneyiGoruldu(gun);
    void masayaIndir(s, onPlan, DENEY_SIRASI.indexOf(one), one);
    void soyle(oneri!);
    poz(sahne.ceren, 'ceren-onluk', 'sevinir', 1800);
    return;
  }
  void soyle('cm-giris');
  poz(sahne.ceren, 'ceren-onluk', 'sorar', 1500);
}
let masaDaveti: (() => void) | undefined;
/** Günün deneyinin kutusu raftan masaya iner; ön plan (deneyin nesneleri) kutu sönerken belirir. Az hareket: yalnız belirir. */
async function masayaIndir(s: Sahne, onPlan: HTMLElement, i: number, id: MasaDeneyi) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  onPlan.classList.add('cm-inecek');
  const k = yer(parca('kutu-acik', 'cm-kutu cm-inen-kutu', undefined, true), KUTU_YERI(i));
  k.append(parca('kutu-' + id, 'cm-kutu-isaret'));
  k.style.zIndex = '12';
  kok.append(k);
  // Raftaki kutu yerinden kalkar (göz boş kalır), kutu masaya varınca raftaki yerine yumuşakça geri gelir.
  const raftaki = kok.querySelector<HTMLElement>('.cm-kutu[data-deney="' + id + '"]:not(.cm-inen-kutu)');
  if (raftaki) raftaki.style.visibility = 'hidden';
  const rafaDon = () => { if (raftaki) { raftaki.style.visibility = ''; raftaki.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 250, fill: 'backwards' }); } };
  await new Promise((r) => setTimeout(r, 350));
  if (!s.canli()) { k.remove(); rafaDon(); return; }
  efekt('tik');
  await kaydir(k, orta(KUTU_YERI(i)), { x: 808, y: 700 }, 700, 110, 'cubic-bezier(.3,.7,.4,1)');
  if (!s.canli()) { k.remove(); rafaDon(); return; }
  efekt('ting');
  rafaDon();
  // Kutu önce tamamen kaybolur, nesneler sonra belirir: ikisi üst üste gelince kabın içinde soluk bir kart hayaleti görünüyordu.
  await k.animate([{ scale: '1', opacity: 1 }, { scale: '1.25', opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
  k.remove();
  onPlan.classList.remove('cm-inecek');
  onPlan.querySelectorAll<HTMLElement>('.cm-mo-parca').forEach((p, n) => p.animate([{ opacity: 0, translate: '0 -18%', scale: '.7' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: 420, delay: 60 + n * 70, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' }));
}

async function deneyAc(id: MasaDeneyi) {
  sahne?.kapat(); sus(); masaDaveti?.(); masaDaveti = undefined;
  fonuBeklet(id==='muzik');
  efektleriYukle(MASA_SESLERI[id]);
  kok.dataset.ekran = 'deney';
  const s = sahne = sahneKur(kok, FON_ADI[id], id !== 'golge' && id !== 'muzik' && id !== 'tohum' && id !== 'renkler');
  const g = gelisleri()[id] ?? 0;
  s.kazan = () => { if (s.canli()) { bitti(id, s.kok.dataset.hal === '2'); bitir(sec('ceren',id)); } };
  await DENEY_KUR[id](s, kume, g, masa);
}

const dogrudan = sec('ceren', ARAMA.get('deney')) as MasaDeneyi;
void deneyAc(dogrudan);
if (TEST) (window as unknown as { __masa: unknown }).__masa = { calinan, kume };
