// Deneyler · Deney Defteri ekranı (?ekran=defter; 1.2 planı madde 9). Açık bir defter: sol sayfada bölümün tarif kartı,
// sağ sayfada Ceren'in bilim cümlesi ve çocuğun sonucu (yıldızlar, kurduğu yol). Oklarla sayfa çevrilir; her sayfada Ceren
// bilim cümlesini okur. Boş sayfa gölgede bekler ("Bölümü bitirince dolacak!"). Açılışta en son dolan sayfa açılır.
// Geçici görünüm: defterin çizimi (assets/deney/defter/defter-acik) gelene dek sayfalar CSS kâğıt.
import { sesiAc } from '../../../src/audio/ses';
import { fonuBeklet } from '../../../src/audio/muzik';
import { DosyaMuzik } from '../../../src/audio/dosya-muzik';
import { sayfaAdresi } from '../../../src/kabuk/sayfa';
import maceraMuzigi from '../../../music/Afternoon_Puzzle_Patterns.mp3?url';
import { efekt, birkaciniYukle } from '../parkur/ses';
import { bitenBolumler } from '../dolap/parcalar';
import { MASA_ANAHTARI, MASA_HAL2_ANAHTARI, MASA_SON_SAYFA, gozlemSayisi, masaSayfalari } from '../ceren/defter';
import { PANO_ANAHTARI, panoKaydiTemiz, panoSayfaGirdileri } from '../pano/devreler';
import { BOYA, VOLKAN_RENK_ANAHTARI, volkanKaydiTemiz, volkanSayfaGirdileri, type Karisim } from '../volkan/karisim';
import { DEFTER_ANAHTARI, acilisSayfasi, bolumFonu, defterCoz, sayfalar, type Sayfa } from './kayit';
import { resimGoster } from '../coz';
import { AZ_HAREKET, TEST, bekle, cizim, dugmeKur, eveDon, img, sahneKur, yer } from './ortak';
import { soyle, sozleriHazirla, sus } from './ses';
import './stil.css';
import '../../../src/ui/ortak-dugme.css';
import oynatIkon from '../../../assets/ortak/dugme/isaret/oynat.webp?url';
import { deneyEli } from '../el';
import { bolumler, kayit as maceraKaydi, maceraSayfalari, metin, sonTahmin } from '../maceralar/kayit';
import { resimKur } from '../maceralar/gorseller';
import { karsilastir, tahminSesi } from '../maceralar/tahmin';

const oku = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const volkanRenkleri = (() => { try { const v = JSON.parse(oku('minkino-volkan-v1') ?? '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { return []; } })();
const acilisParam = new URLSearchParams(location.search);
const masa = masaSayfalari(oku(MASA_ANAHTARI),oku(MASA_HAL2_ANAHTARI));
const masadan = acilisParam.get('kaynak')==='ceren'&&masa.length>0;
const SAYFALAR: Sayfa[] = sayfalar({
  bitenBolumler: bitenBolumler(oku('minkino-parkur-v1')),
  defter: defterCoz(oku(DEFTER_ANAHTARI)),
  volkanRenkleri,
  volkanVar: volkanRenkleri.length > 0,
  // Mutfak, Bahçe ve Çatı Katı bölümünün fonu gelince (Astra'nın paketleri) sayfası boş da olsa görünür
  bolumVar: (no) => { const f = bolumFonu(no); return !!f && !!cizim(f); },
  // Ceren'in Deney Masası: bitirilen her deney bir sayfa; ikinci hâli (batar-yüzer, buz, renkler) deneyin arkasında kendi sayfası
  masa: masa.map(s=>({...s,kez:gozlemSayisi(s,masa)})),
  // Mucit Panosu: biten her devre bir sayfa (panonun kendi kaydı, yalnız okunur)
  pano: (() => { try { return panoSayfaGirdileri(panoKaydiTemiz(JSON.parse(oku(PANO_ANAHTARI) ?? '{}'))); } catch { return []; } })(),
  // Köpüren Volkan: her karışım kendi sayfası (Volkan'ın kaydı, yalnız okunur; eski çıkartma renkleri de sayılır)
  volkanRenk: (() => {
    try { return volkanSayfaGirdileri(volkanKaydiTemiz(JSON.parse(oku(VOLKAN_RENK_ANAHTARI) ?? 'null')), volkanRenkleri).map((v) => ({ ...v, boya: BOYA[v.renk] })); } catch { return []; }
  })(),
});

if(masadan)SAYFALAR.splice(0,SAYFALAR.length,...SAYFALAR.filter(s=>s.tur==='masa'));
else SAYFALAR.push(...maceraSayfalari(maceraKaydi()));
const kok = sahneKur('df-sahne', 'Deney Defteri');
document.body.dataset.ekran = 'defter';
const maceradan = acilisParam.has('macera') && SAYFALAR.some((s) => s.id === 'macera-' + acilisParam.get('macera'));
if(masadan){
  eveDon({adres:sayfaAdresi('./?ekran=ceren'),etiket:'Masaya dön'});
}else if (maceradan) {
  const p = new URLSearchParams({ ekran: 'maceralar' });
  if (TEST) {
    p.set('test', '1');
    if (acilisParam.has('uygulama')) p.set('uygulama', acilisParam.get('uygulama')!);
  }
  eveDon({ adres: sayfaAdresi('./?' + p), etiket: 'Deney maceralarına dön' });
} else eveDon();

// Defter: çizilmiş açık defter (defter-macera), sayfalar onun üstünde
const defter = yer(document.createElement('div'), { x: 250, y: 70, w: 1240, h: 770 });
defter.className = 'df-defter';
const defterMuzigi = new DosyaMuzik(maceraMuzigi, 0.17);
let maceraCaliniyor = false;
function sayfaMuzigi(macera: boolean, beste = false) {
  // Çocuğun kaydettiği ritme ana menünün notaları karışmasın.
  fonuBeklet(macera || beste);
  if (maceraCaliniyor === macera) return;
  maceraCaliniyor = macera;
  if (macera) defterMuzigi.baslat();
  else defterMuzigi.durdur();
}
const sol = document.createElement('div'); sol.className = 'df-sayfa df-sol';
const sag = document.createElement('div'); sag.className = 'df-sayfa df-sag';
defter.append(sol, sag);
kok.append(defter);

// Ceren defterin solunda: konuşurken anlatır, sayfa doluysa sevinir
const ceren = yer(img('ceren-bekle', 'df-ceren'), { x: 0, y: 470, w: 300, h: 470 });
kok.append(ceren);
const cerenPoz = (ad: string) => { const u = cizim(ad); if (u) resimGoster(ceren, u); };

const onceki = yer(dugmeKur('onceki', 'Önceki sayfa', 'df-ok df-onceki', () => cevir(-1)), { x: 85, y: 365, w: 160, h: 160 });
const sonraki = yer(dugmeKur('sonraki', 'Sonraki sayfa', 'df-ok df-sonraki', () => cevir(1)), { x: 1495, y: 365, w: 160, h: 160 });
const noktalar = yer(document.createElement('div'), { x: 250, y: 860, w: 1240, h: 50 });
noktalar.className = 'df-noktalar';
// sayfa noktaları yalnız gösterge (dokunulmaz; sayfa 64 px'lik oklarla ve kaydırarak çevrilir): sayfa sayısı 30'u aşabilir
noktalar.setAttribute('aria-hidden', 'true');
noktalar.append(...SAYFALAR.map((s) => {
  const n = document.createElement('span');
  n.className = 'df-nokta' + (s.dolu ? ' dolu' : '');
  return n;
}));
kok.append(onceki, sonraki, noktalar);

function yildizlar(n: number): HTMLElement {
  const el = document.createElement('div');
  el.className = 'df-yildizlar';
  el.setAttribute('aria-label', `${n} yıldız`);
  for (let i = 0; i < 3; i++) el.append(img(i < n ? 'yildiz-dolu' : 'yildiz-bos', i < n ? 'dolu' : ''));
  return el;
}

let durdur: (()=>void)|undefined;
let acikGozlem: Sayfa;
function sayfaCiz(s: Sayfa) {
  acikGozlem = s;
  sayfaMuzigi(s.tur === 'macera',s.id==='masa-muzik');
  kok.dataset.sayfa = s.id;
  defter.dataset.dolu = String(s.dolu);
  // sol sayfa: başlık ve resim
  const baslik = document.createElement('h2');
  baslik.textContent = s.baslik;
  const resim = document.createElement('div');
  resim.className = 'df-resim' + (s.dolu ? '' : ' golge') + (s.hal === 2 ? ' ikinci' : '');
  const resimAdi = cizim(s.resim) ? s.resim : s.yedekResim && cizim(s.yedekResim) ? s.yedekResim : null;
  if (s.tur === 'volkan-renk' && cizim('cikartma') && cizim('cikartma-kopuk')) {
    // Volkan'ın çıkartması: alt çizim + köpük katmanı; köpük karışımın rengiyle çarpılır (yalnız köpüğün kendi şeklinde)
    resim.classList.add('df-volkan-renk');
    resim.style.setProperty('--boya', s.boya ?? 'transparent');
    const kopukAdres = cizim('cikartma-kopuk')!;
    const boyaEl = document.createElement('i');
    boyaEl.className = 'df-boya';
    boyaEl.style.maskImage = `url("${kopukAdres}")`;
    boyaEl.style.setProperty('-webkit-mask-image', `url("${kopukAdres}")`);
    resim.append(img('cikartma'), img('cikartma-kopuk', 'df-kopuk'), boyaEl);
  } else if (resimAdi) resim.append(img(resimAdi));
  const no = document.createElement('small');
  no.className = 'df-no';
  no.textContent = String(SAYFALAR.indexOf(s) + 1);
  sol.replaceChildren(baslik, resim, no);
  let hatira:Promise<void>|undefined;
  if(s.id==='masa-muzik'){
    hatira=import('./bestem').then(m=>{
      if(!resim.isConnected||SAYFALAR[simdiki]!==s)return;
      durdur=m.bestem(resim,()=>{++okuyan;sus();cerenPoz('ceren-bekle');});
    });
  }
  if(s.id==='masa-renkler'||s.id==='masa-renkler-2'){
    hatira=import('./cicegim').then(m=>m.cicegim(resim,s.hal===2)).catch(()=>{
      // Önceki cihazdan gelen eksik kayıtta sayfa kendi çıkartmasıyla açılır.
    });
  }
  // sağ sayfa: bilim cümlesi, dinle, sonuç (boş sayfada o deneye götüren resimli davet)
  const bilim = document.createElement('p');
  bilim.className = 'df-bilim';
  bilim.textContent = s.dolu ? s.bilim.metin : s.tur === 'pano' ? 'Bu devreyi birlikte kuralım!' : (s.tur === 'volkan-renk' || s.tur === 'volkan') ? 'Bu rengi volkanda köpürtelim!' : 'Hadi bu deneyi birlikte yapalım!';
  const dinle = dugmeKur('dinle', 'Yeniden dinle', 'df-dinle', () => void oku_(acikGozlem));
  let ic: HTMLElement[] = [bilim, dinle];
  if (!s.dolu && s.tur !== 'macera') {
    const hedef = s.tur === 'pano' ? './?ekran=pano' : (s.tur === 'volkan' || s.tur === 'volkan-renk') ? './?ekran=volkan' : s.tur === 'masa' ? './?ekran=ceren' : './?ekran=parkur';
    const basla = document.createElement('button');
    basla.type = 'button';
    basla.className = 'df-davet-git od-genis';
    basla.setAttribute('aria-label', `${s.baslik} deneyine git`);
    const ik = document.createElement('img');
    ik.src = oynatIkon; ik.alt = ''; ik.draggable = false; ik.className = 'df-davet-ikon';
    const yz = document.createElement('span');
    yz.textContent = 'Deneyi yap!';
    basla.append(ik, yz);
    basla.addEventListener('click', () => { sesiAc(); efekt('tik', 0.7); location.assign(sayfaAdresi(hedef)); });
    const satir = document.createElement('div');
    satir.className = 'df-davet-satir';
    satir.append(dinle, basla);
    ic = [bilim, satir];
  }
  if(s.tur==='macera'){
    const macera=bolumler.find(b=>'macera-'+b.id===s.id);
    if(macera){
      const izler=document.createElement('div');
      izler.className='df-deney-izleri';
      izler.setAttribute('aria-label','Deneyde keşfettiklerim');
      const gozlem = document.createElement('button');
      gozlem.type = 'button';
      const sayfaParam = new URLSearchParams(location.search);
      const istenenDeney = sayfaParam.get('macera') === macera.id ? sayfaParam.get('iz') : null;
      let seciliDeney = macera.deneyler.find((d) => d.id === istenenDeney) ?? macera.deneyler[0];
      const yenidenOyna = dugmeKur('yeniden', 'Bu deneyi yeniden yap', 'df-dinle', () => {
        const p = new URLSearchParams({ ekran: 'maceralar', macera: macera.id, deney: seciliDeney.id, kaynak: 'defter' });
        if (TEST) {
          p.set('test', '1');
          if (sayfaParam.has('uygulama')) p.set('uygulama', sayfaParam.get('uygulama')!);
        }
        location.assign(sayfaAdresi('./?' + p));
      });
      const eylemler = document.createElement('div');
      eylemler.className = 'df-deney-eylemleri';
      eylemler.append(dinle, yenidenOyna);
      const secimiGoster=(d:typeof macera.deneyler[number])=>{
        seciliDeney = d;
        const ses = 'ma-' + d.id + '-bilim';
        acikGozlem = { ...s, bilim: { ses, metin: metin(ses) } };
        bilim.textContent = acikGozlem.bilim.metin;
        const tahmin = sonTahmin(d);
        gozlem.hidden = !tahmin;
        if (tahmin) {
          karsilastir(gozlem, d.id, tahmin, d.sonuc);
          gozlem.onclick = () => void oku_(acikGozlem, tahminSesi(d.id, tahmin));
        }
      };
      secimiGoster(seciliDeney);
      for(const deney of macera.deneyler){
        const iz=document.createElement('button');iz.type='button';
        iz.setAttribute('aria-label',deney.ad+' deneyini dinle');
        iz.append(resimKur('kart-' + deney.id));
        iz.setAttribute('aria-pressed',String(deney===seciliDeney));
        iz.onclick=()=>{secimiGoster(deney);
          for(const diger of izler.querySelectorAll('button'))diger.setAttribute('aria-pressed',String(diger===iz));
          void oku_(acikGozlem);
        };
        izler.append(iz);
      }
      ic.splice(0, ic.length, izler, gozlem, bilim, eylemler);
    }
  }
  if (s.dolu && s.tur === 'parkur') {
    ic.push(yildizlar(s.yildiz));
    if (s.yol.length) {
      const yol = document.createElement('div');
      yol.className = 'df-yol';
      const etiket = document.createElement('span');
      etiket.textContent = 'Senin kurduğun yol';
      const parcalar = document.createElement('div');
      parcalar.className = 'df-yol-parcalar';
      s.yol.forEach((p, i) => { if (cizim(p)) { const x = img(p); x.style.setProperty('--n', String(i)); parcalar.append(x); } });
      yol.append(etiket, parcalar);
      ic.push(yol);
    }
  }
  if (s.tur === 'masa' && s.kez) {
    const kez = document.createElement('span');
    kez.className = 'df-kez';
    kez.textContent = s.kez === 1 ? 'Bu deneyi yaptın' : `Bu deneyi ${s.kez} kez yaptın`;
    ic.push(kez);
  }
  if (s.dolu && s.tur === 'volkan') {
    const renkler = document.createElement('div');
    renkler.className = 'df-renkler';
    // Kırmızı ve mavinin kendi damlası var; öbür renkler gri damlanın karışım rengiyle boyanmışı.
    s.renkler.forEach((r) => {
      const d = document.createElement('i'), kendi = cizim('damla-' + r);
      d.dataset.renk = r;
      d.append(img(kendi ? 'damla-' + r : 'damla'));
      if (!kendi) {
        const b = document.createElement('i'), u = `url("${cizim('damla')}")`;
        b.style.cssText = `background-color:${BOYA[r as Karisim]};mask-image:${u};-webkit-mask-image:${u}`;
        d.append(b);
      }
      renkler.append(d);
    });
    ic.push(renkler);
  }
  sag.replaceChildren(...ic);
  noktalar.querySelectorAll('.df-nokta').forEach((n, i) => n.classList.toggle('su-an', SAYFALAR[i] === s));
  onceki.hidden = SAYFALAR.indexOf(s) === 0;
  sonraki.hidden = SAYFALAR.indexOf(s) === SAYFALAR.length - 1;
  return hatira?.catch(()=>{ /* Çizim yoksa sayfa çıkartma ile kalır. */ });
}

let okuyan = 0;
/** Sonuna kadar dinlenen sayfalar: el artık dinle düğmesini değil, sıradaki yeri gösterir. */
const dinlenen = new Set<string>();
async function oku_(s: Sayfa, tahmin?: string) {
  durdur?.();
  const ben = ++okuyan;
  cerenPoz('ceren-anlat');
  if (tahmin) {
    await soyle(tahmin);
    if (ben !== okuyan) return;
  }
  await soyle(s.dolu ? s.bilim.ses : s.tur === 'pano' ? 'df-c-pano-bos' : s.tur === 'volkan-renk' ? 'df-c-volkan-bos' : 'df-c-bos');
  if (ben !== okuyan) return;
  dinlenen.add(s.id);
  cerenPoz(s.dolu && s.yildiz >= 2 ? 'ceren-sevinc-2' : 'ceren-bekle');
  if (s.dolu && s.yildiz >= 2) window.setTimeout(() => { if (ben === okuyan) cerenPoz('ceren-bekle'); }, 1400);
}

let simdiki = acilisSayfasi(SAYFALAR);
const hedef=masadan?oku(MASA_SON_SAYFA):'macera-'+acilisParam.get('macera');
const istenen = SAYFALAR.findIndex(s => s.id === hedef);
if (istenen >= 0) simdiki = istenen;
async function git(i: number) {
  if (i < 0 || i >= SAYFALAR.length || i === simdiki) return;
  const ileri = i > simdiki;
  simdiki = i;
  durdur?.();durdur=undefined;
  ++okuyan;
  sus();
  efekt('tik', 0.6);
  if (!AZ_HAREKET && !TEST) {
    defter.classList.remove('cevir-ileri', 'cevir-geri'); void defter.offsetWidth;
    defter.classList.add(ileri ? 'cevir-ileri' : 'cevir-geri');
    await bekle(180);
  }
  if (simdiki !== i) return;
  sayfaCiz(SAYFALAR[i]);
  void oku_(acikGozlem);
}
function cevir(yon: number) { void git(simdiki + yon); }

// Dokunulmayan sayfaların kayıtlarını açılışta indirip bellekte çözme.
sozleriHazirla(['df-c-giris', SAYFALAR[simdiki].bilim.ses]);
const ilkHatira=sayfaCiz(SAYFALAR[simdiki]);
// Önce kitap, sonra üzerine yapıştırılmış boş bir çıkartma görüntüsü
// oluşmasın. Varsa asıl beste veya çiçek ve kitap tek karede açılsın.
if(document.documentElement.hasAttribute('data-defter') && !TEST){
  const cilt=new Image();
  cilt.src=new URL('../../../assets/deney/maceralar/defter-macera.webp',import.meta.url).href;
  const hazir=Promise.all([cilt.decode().catch(()=>{}),ilkHatira]).then(()=>
    Promise.all(Array.from(sol.querySelectorAll('img'),i=>i.decode().catch(()=>{}))));
  const ac=()=>{delete document.documentElement.dataset.defter;};
  const temkin=window.setTimeout(ac,2200);
  void hazir.then(()=>{clearTimeout(temkin);ac();});
}else delete document.documentElement.dataset.defter;
// İlk dokunuşta ses açılır; Ceren defteri tanıtır, sonra açık sayfayı okur
let basladi = false;
async function basla() {
  if (basladi) return;
  basladi = true;
  sesiAc();
  void birkaciniYukle(['efekt-tik']);
  cerenPoz('ceren-anlat');
  const girisSira=okuyan;
  await soyle('df-c-giris');
  if(girisSira===okuyan)await oku_(acikGozlem);
}
kok.addEventListener('pointerdown', () => void basla(), { once: true });
kok.addEventListener('keydown', () => void basla(), { once: true });
if (TEST) void basla();
document.addEventListener('visibilitychange',()=>{if(document.hidden)durdur?.();});
window.addEventListener('pagehide', () => { durdur?.();sus(); sayfaMuzigi(false); });
window.addEventListener('pageshow', (e) => { if (e.persisted) sayfaMuzigi(SAYFALAR[simdiki].tur === 'macera',SAYFALAR[simdiki].id==='masa-muzik'); });

// Kaydırma: sola / sağa sürükleyince sayfa çevrilir
let baslangic:PointerEvent|null=null;
defter.addEventListener('pointerdown', e=>{
  if(e.isPrimary&&e.button===0)baslangic=e;
});
defter.addEventListener('pointercancel',e=>{if(e.pointerId===baslangic?.pointerId)baslangic=null;});
defter.addEventListener('pointerup', e=>{
  if(e.pointerId!==baslangic?.pointerId)return;
  const dx=e.clientX-baslangic.clientX,dy=e.clientY-baslangic.clientY;
  baslangic=null;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))cevir(dx<0?1:-1);
});

// Bekleyen çocuğa el (macera bitince açılan defterde de): önce dinle; dinlenince boş sayfada "Deneyi yap!", dolu sayfada sonraki sayfa, maceradan gelene ve son sayfada geri düğmesi.
deneyEli(() => {
  const dinle = dinlenen.has(SAYFALAR[simdiki].id) ? null : sag.querySelector<HTMLElement>('.df-deney-eylemleri button, .df-dinle');
  return { nereden: dinle ?? sag.querySelector<HTMLElement>('.df-davet-git') ?? (!maceradan && !sonraki.hidden ? sonraki : document.querySelector<HTMLElement>('.df-ev')) };
});

declare global { interface Window { __defter?: unknown } }
if (TEST) window.__defter = { sayfalar: SAYFALAR, git: (i: number) => git(i) };
