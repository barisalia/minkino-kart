// Ceren'in Deney Masası · ortak sahne: karakterler, sürükleme (fon pikseliyle), bekleme, bitiş çıkartması.
// Her dokunuşa 0 ms'de tepki (ses + canlanma); boşta 6 sn sonra ipucu (yanıp sönen hedef ve Ceren'in yönergesi).
import { RAF, govdeSinifi } from '../dugme';
import { DEFTER, NEDEN_KART, MASA_Y, taban, DENEY_RAF_KUTUSU, DENEY_SIRASI, CEREN, FON, KINO, NEDEN, orta, type Kutu, type MasaDeneyi, type NedenSorusu, type Nokta } from './kurallar';
import { coz as cizimCoz, cizim, cizim as cizimAdresi, parca, resimGoster, yer, deneyiCoz } from './cizimler';
import { efekt, soyle, efektleriYukle } from './ses';
import { dokunDaveti } from '../../../hazirlik/src/parlat';
import { soruGorseli, secimSonucu } from './soru-gorseli';

/** Test kipinde ?hal=1/2 deneyin hâlini zorlar (yoksa geliş belirler: kurallar.ts → halSec). */
export const halIstegi = (): 1 | 2 | null => { const h = TEST ? new URLSearchParams(location.search).get('hal') : null; return h === '1' ? 1 : h === '2' ? 2 : null; };
export const AZ_HAREKET = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TEST = new URLSearchParams(location.search).has('test');
const HIZLI = TEST && new URLSearchParams(location.search).has('hizli');
if (HIZLI) document.documentElement.dataset.hizli = '1';

export type Sahne = { sinyal: AbortSignal;
  kok: HTMLElement;
  ceren: HTMLElement;
  kino: HTMLElement;
  /** Deney bitti mi / sahne kapandı mı (await sonrası denetim). */
  canli: () => boolean;
  kapat: () => void;
  /** Kazanım çıkartma verildiğinde kaydedilir. Geri dönüş yolu ve serbest oyun kaydı değiştirmez. */
  kazan?: () => void;
};
/**
 * Her dokunuşa anında ses ve hareket (yönetici, 26 Kasım: Minik Şef çıtası). Sırası gelmemiş, işi olmayan ya da kapalı bir
 * nesneye dokunulursa nesne kıpırdar ve hafif bir tık duyulur; kendi işi olan dokunuşa (sürükleme, onclick) karışılmaz.
 * Ceren'e ya da Kino'ya dokununca sevinip hafifçe zıplarlar (konuşmayı kesmez). Sahne başına bir kez kurulur.
 */
const dokunusKurulu = new WeakSet<HTMLElement>();
function dokunusTepkisiKur(kok: HTMLElement) {
  if (dokunusKurulu.has(kok)) return;
  dokunusKurulu.add(kok);
  let ilk: { x: number; y: number; t: Element | null } | null = null;
  kok.addEventListener('pointerdown', (e) => { ilk = { x: e.clientX, y: e.clientY, t: e.target as Element }; }, { capture: true });
  kok.addEventListener('pointerup', (e) => {
    const bas = ilk; ilk = null;
    if (!bas || Math.hypot(e.clientX - bas.x, e.clientY - bas.y) > 10) return;
    const t = bas.t as HTMLElement | null;
    if (!t) return;
    const kar = t.closest<HTMLElement>('.cm-karakter');
    if (kar) { karakterTepkisi(kar); return; }
    const p = t.closest<HTMLElement>('.cm-parca');
    if (!p || p.closest('.cm-one-cikan') || p.onclick || p.dataset.kendi) return;
    // Sürüklenebilir öğe: dokunuşta zaten tık ve kalkma var; yalnız kıpırdasın.
    if (p.classList.contains('cm-surukle') && !(p as HTMLButtonElement).disabled) { salla(p); return; }
    salla(p); efekt('tik', 0.45);
  }, { capture: true });
}
function karakterTepkisi(kar: HTMLElement) {
  const ceren = kar.classList.contains('cm-ceren');
  zipla(kar);
  // Özel bir pozdaysa (soruyor, şaşkın…) poz bozulmaz; yalnız zıplar.
  if (kar.dataset.poz && kar.dataset.poz !== 'bekle') return;
  poz(kar, ceren ? 'ceren-onluk' : 'kino-gozluk', ceren ? 'sevinir' : 'sevinc', 900);
  efekt(ceren ? 'ting' : 'sek', 0.5);
}
/** Göz kırpma: bekleyen pozda 2,2–4,6 sn'de bir, 140 ms (kırpma kareleri gelince; yoksa hiçbir şey yapmaz). */
function gozKirp(s: Sahne) {
  const kirp = (el: HTMLElement, ad: 'ceren-onluk' | 'kino-gozluk') => {
    const img = el.querySelector('img'), k = cizimAdresi(ad + '-bekle-kirp'), b = cizimAdresi(ad + '-bekle');
    if (!img || !k || !b || (el.dataset.poz && el.dataset.poz !== 'bekle')) return;
    resimGoster(img, k);
    setTimeout(() => { if (!el.dataset.poz || el.dataset.poz === 'bekle') resimGoster(img, b); }, 140);
  };
  const dongu = (el: HTMLElement, ad: 'ceren-onluk' | 'kino-gozluk') => {
    const t = setTimeout(() => { if (!s.canli()) return; kirp(el, ad); dongu(el, ad); }, 2200 + Math.random() * 2400);
    return t;
  };
  dongu(s.ceren, 'ceren-onluk'); dongu(s.kino, 'kino-gozluk');
}
let ilkKurulum = true;
/**
 * İlk açılışta sahne, fonu ve iki karakteri çözülene kadar gizli: sayfa zemini (#dcecf7) laboratuvarın geçiş rengiyle aynı,
 * araya çizimsiz krem kare girmez (ölçüm 26 Kasım: geçişten sonra ~0,2 sn boş krem sahne). En çok 2 sn bekler.
 */
function ilkKareyiBekle(kok: HTMLElement, fon: string) {
  document.body.classList.add('cm-yukleniyor');
  const coz = (u: string | undefined) => { if (!u) return Promise.resolve(); const i = new Image(); i.src = u; return i.decode().catch(() => undefined); };
  const resimler = [...kok.querySelectorAll('img')].map((i) => i.decode().catch(() => undefined));
  const ac = () => {
    document.body.classList.remove('cm-yukleniyor');
    delete document.documentElement.dataset.masa;
  };
  void Promise.race([Promise.all([coz(cizim(fon)), ...resimler]), new Promise((r) => setTimeout(r, 2000))]).then(() => requestAnimationFrame(ac));
}
// Aynı #sahne başka bir deney için tekrar kullanılır. Bir önceki deneyin
// zamanlayıcısı yeni Ceren repliğini kesmemeli.
const acikSahneler = new WeakMap<HTMLElement,AbortController>();
export function sahneKur(kok: HTMLElement, fon: string, raf = false): Sahne {
  acikSahneler.get(kok)?.abort();
  const oturum = new AbortController();
  acikSahneler.set(kok,oturum);
  document.querySelectorAll('.cm-masaya').forEach((e) => e.remove());
  kok.innerHTML = '';
  kok.className = 'cm-sahne';
  // Önceki deneyin izleri (hâl, adım, sonuç işaretleri) yeni sahneye taşınmasın; ekran (main.ts) kalır.
  for (const k of Object.keys(kok.dataset)) if (k !== 'ekran') delete kok.dataset[k];
  kok.append(yer(parca(fon, 'cm-fon'), { x: 0, y: 0, w: FON.w, h: FON.h }));
  // Bantları fonun kendi kenarı doldursun (main.ts → fonTasmasiKur sahnenin arka plan resmini izler).
  kok.style.backgroundImage = cizim(fon) ? 'url("' + cizim(fon) + '")' : 'none';
  document.body.style.setProperty('--cm-fon',kok.style.backgroundImage);
  // Bantların rengi duvarın rengi (iPad'de üst bant düz duvar: pencerenin gök rengi yukarı akmaz; stil.css).
  kok.style.backgroundColor = fon==='rk-fon'?'#d3b5ed':'#fcf1db';
  // Deney sahnesinde raf nerede olduğumuzu gösterir: oynanan deneyin resmi öne çıkar, ötekiler geride durur (c2.css).
  if (raf) DENEY_SIRASI.forEach((id, i) => { const k = yer(parca('kutu-acik', 'cm-raf-kutu'), DENEY_RAF_KUTUSU(i)); k.dataset.kutu = id; k.append(parca('kutu-' + id, 'cm-kutu-isaret')); kok.append(k); });
  // Karakterin kutusu çizimin kendi oranında (genişlik sabit, boy çizimden): masanın altına uzanan pozlar gelince boyu büyür.
  const oranli = (k: Kutu, ad: string): Kutu => { const t = taban(ad); return t ? { ...k, h: (k.w * t[1]) / t[0] } : k; };
  const ceren = yer(parca('ceren-onluk-bekle', 'cm-karakter cm-ceren'), oranli(CEREN, 'ceren-onluk-bekle'));
  const kino = yer(parca('kino-gozluk-bekle', 'cm-karakter cm-kino'), oranli(KINO, 'kino-gozluk-bekle'));
  // Masa önü katmanı: fonun masa yüzeyi, arka kenar çizgisinin hemen altından başlar ve karakterlerin üstünde durur.
  // Ceren ve Kino'nun gövdesi masanın arkasına girer (belden düz kesik görünmez); eller masanın üstünde kalır.
  const onu = yer(document.createElement('div'), { x: 0, y: MASA_Y + 5, w: FON.w, h: FON.h - MASA_Y - 5 });
  onu.className = 'cm-masa-onu';
  const fonAdresi = cizim(fon);
  if (fonAdresi) { onu.style.backgroundImage = 'url("' + fonAdresi + '")'; onu.style.backgroundSize = '100% ' + (FON.h / (FON.h - MASA_Y - 5)) * 100 + '%'; }
  kok.append(ceren, kino, onu);
  // Karakterlere dokunma alanı: yalnız baş ve gövde (saydam kenarlar alttaki nesneleri örtmesin).
  for (const k of [ceren, kino]) { const d = document.createElement('i'); d.className = 'cm-dokun'; d.setAttribute('aria-hidden', 'true'); k.append(d); }
  dokunusTepkisiKur(kok);
  efektleriYukle();
  const s: Sahne = { kok, ceren, kino, sinyal: oturum.signal, canli: () => !oturum.signal.aborted && kok.isConnected, kapat: () => oturum.abort() };
  gozKirp(s);
  // Sık kullanılan pozlar önceden çözülür.
  for (const a of ['ceren-onluk-bekle', 'ceren-onluk-bekle-kirp', 'ceren-onluk-sevinir', 'ceren-onluk-sevinir-kirp', 'ceren-onluk-sorar', 'kino-gozluk-bekle', 'kino-gozluk-bekle-kirp', 'kino-gozluk-sevinc', 'kino-gozluk-saskin']) void cizimCoz(cizimAdresi(a));
  if (fon !== 'masa-fon') { void deneyiCoz(fon.split('-')[0], s.canli); void cizimCoz(cizimAdresi('deney-defteri')); }
  // Hızlı test kipinde (hizli=1) bekleme yok: testler sahneye hemen dokunur; geçiş ölçümü normal kipte yapılır.
  if (ilkKurulum) { ilkKurulum = false; if (!HIZLI) ilkKareyiBekle(kok, fon); else delete document.documentElement.dataset.masa; }
  return s;
}
/** Karakter pozu (çizimi: ceren-onluk-<poz>, kino-gozluk-<poz>; geçici şekilde yalnız sınıf). Süre verilirse bekleme pozuna döner. */
const pozSerisi=new WeakMap<HTMLElement,number>();
export function poz(el: HTMLElement, ad: 'ceren-onluk' | 'kino-gozluk', p: string, ms = 0) {
  const no=(pozSerisi.get(el)??0)+1;
  pozSerisi.set(el,no);
  const onceki = el.dataset.poz ?? 'bekle';
  el.dataset.poz = p;
  const img = el.querySelector('img');
  // Poz değişirken beden hafifçe toplanıp açılır (masadaki bel sabit): kollar bir anda ışınlanmış gibi görünmez.
  if (img && !AZ_HAREKET && p !== onceki && !p.startsWith('hapsu') && !onceki.startsWith('hapsu')) img.animate([
    { transform: 'none', easing: 'ease-out' }, { transform: 'scale(1.018,.962)', offset: 0.24, easing: 'ease-in-out' },
    { transform: 'scale(.992,1.016)', offset: 0.6, easing: 'ease-in-out' }, { transform: 'none' },
  ], { duration: 340 });
  const goster=(kare:string)=>{
    const adres=cizim(ad+'-'+kare);
    if(img && adres && pozSerisi.get(el)===no && el.isConnected)resimGoster(img,adres);
  };
  goster(p);
  if(ad==='ceren-onluk' && p==='sevinir' && !AZ_HAREKET){
    setTimeout(()=>goster('sevinir-kirp'),258);
    setTimeout(()=>goster('sevinir'),544);
  }
  if(ms)setTimeout(()=>{if(el.isConnected && pozSerisi.get(el)===no)poz(el,ad,'bekle');},ms);
}
export const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, HIZLI ? Math.min(ms, 40) : ms));
/** Bir öğeyi fon pikseli noktasına taşı (ortası). */
export function konum(el: HTMLElement, p: Nokta, k?: { w: number; h: number }) {
  const w = k?.w ?? (parseFloat(el.style.width) / 100) * FON.w, h = k?.h ?? (parseFloat(el.style.height) / 100) * FON.h;
  yer(el, { x: p.x - w / 2, y: p.y - h / 2, w, h });
}
/** Ekran noktası → fon pikseli. */
export function fonNoktasi(kok: HTMLElement, e: { clientX: number; clientY: number }): Nokta {
  const r = kok.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * FON.w, y: ((e.clientY - r.top) / r.height) * FON.h };
}
export const zipla = (el: Element) => el.animate([{ translate: '0 0' }, { translate: '0 -6%', scale: '1.06' }, { translate: '0 0' }], { duration: AZ_HAREKET ? 1 : 360, easing: 'cubic-bezier(.3,1.5,.5,1)' });
export const salla = (el: Element) => el.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '6deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: AZ_HAREKET ? 1 : 420 });
/** Kayan animasyon: öğe bir noktadan ötekine (fon pikseli), yay çizerek. */
export function kaydir(el: HTMLElement, bas: Nokta, son: Nokta, ms: number, yay = 0, easing = 'cubic-bezier(.4,0,.3,1)') {
  const w = (parseFloat(el.style.width) / 100) * FON.w, h = (parseFloat(el.style.height) / 100) * FON.h;
  konum(el, son, { w, h });
  // translate yüzdesi öğenin kendi boyuna göre: fon pikseli farkı / öğe boyu.
  const tx = (px: number) => (px / w) * 100 + '%', ty = (px: number) => (px / h) * 100 + '%';
  const dx = bas.x - son.x, dy = bas.y - son.y;
  const a = el.animate([
    { transform: 'translate(' + tx(dx) + ',' + ty(dy) + ')' },
    ...(yay ? [{ transform: 'translate(' + tx(dx / 2) + ',' + ty(dy / 2 - yay) + ')', offset: 0.5 }] : []),
    { transform: 'none' },
  ], { duration: AZ_HAREKET || HIZLI ? 1 : ms, easing });
  a.id = 'kaydir';
  return a.finished.catch(() => undefined);
}

/**
 * Yerini değiştiren bir işi akıtarak yapar (14 Aralık: tutulan, bırakılan ve yuvasına oturan nesneler bir karede ışınlanıyordu):
 * yeni yeri hemen yazılır, öğe eski göründüğü yerden oraya kayar. İş kendi hareketini başlattıysa karışmaz.
 */
export function akarak<T>(el: HTMLElement, is: () => T, ms = 150): T {
  if (AZ_HAREKET || HIZLI || !el.isConnected) return is();
  const orta_ = () => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; };
  const once = orta_(), eski = new Set(el.getAnimations());
  const sonuc = is();
  if (!el.isConnected || el.getAnimations().some((a) => !eski.has(a) && !(a instanceof CSSAnimation) && !(a instanceof CSSTransition) && (a.id === 'kaydir' || !!(a.effect as KeyframeEffect | null)?.getKeyframes().some((k) => 'left' in k)))) return sonuc;
  const simdi = orta_(), dx = once.x - simdi.x, dy = once.y - simdi.y;
  if (Math.hypot(dx, dy) > 4) el.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0px 0px' }], { duration: ms, easing: 'cubic-bezier(.25,.75,.3,1)', composite: 'add' });
  const oran = simdi.w ? once.w / simdi.w : 1;
  if (oran > 1.04 || oran < 0.96) el.animate([{ scale: String(oran) }, { scale: '1' }], { duration: ms, easing: 'cubic-bezier(.25,.75,.3,1)' });
  return sonuc;
}

export type Surukle = {
  /** Sürüklenebilir öğeler. */
  ogeler: readonly HTMLElement[];
  /** Bırakılınca: öğe, bırakılan fon noktası, öğenin başlangıç ortası. true dönerse öğe orada kalır (yerini tutan kod taşır). */
  birak: (el: HTMLElement, p: Nokta, bas: Nokta) => boolean | Promise<boolean>;
  izin?: () => boolean;
  /** Yalnız dokunan çocuk: öğe kendiliğinden bu noktaya gider ve bırakılmış sayılır (tek hedefi olan adımlar). */
  dokununca?: (el: HTMLElement) => Nokta | null | undefined;
};
/** Sürükleme: parmağı izler; bırakınca kural karar verir, olmazsa öğe yerine kayarak döner. Kapatma işlevi döner. */
export function surukle(kok: HTMLElement, o: Surukle): () => void {
  const dinle = new AbortController();
  const oturum = acikSahneler.get(kok)?.signal;
  let mesgul = false;
  for (const el of o.ogeler) el.classList.add('cm-surukle');
  for (const el of o.ogeler) {
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || mesgul || oturum?.aborted || (o.izin && !o.izin())) return;
      mesgul = true;
      e.preventDefault();
      // Geri kayarken tutulan öğe: kayma durur, sürükleme o andaki yerinden temiz başlar.
      const tutus = el.getBoundingClientRect();
      el.getAnimations().forEach((an) => an.cancel());
      efekt('tik');
      try { el.setPointerCapture(e.pointerId); } catch { /* işaretçi bırakılmış: sürükleme yine pencere olaylarıyla sürer */ }
      const w = (parseFloat(el.style.width) / 100) * FON.w, h = (parseFloat(el.style.height) / 100) * FON.h;
      const bas = { x: (parseFloat(el.style.left) / 100) * FON.w + w / 2, y: (parseFloat(el.style.top) / 100) * FON.h + h / 2 };
      el.classList.add('cm-tutuluyor');
      let son = fonNoktasi(kok,e), oynadi = false;
      const tasi = (ev: PointerEvent) => {
        if (ev.pointerId !== e.pointerId) return;
        if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 12) oynadi = true;
        son = fonNoktasi(kok,ev);
        konum(el, son, {w,h});
      };
      // Parmağın altına kayarak gelir (kenarından tutulan nesne ortasına ışınlanmaz).
      tasi(e);
      if (!AZ_HAREKET && !HIZLI) {
        const r = el.getBoundingClientRect(), dx = tutus.left + tutus.width / 2 - r.left - r.width / 2, dy = tutus.top + tutus.height / 2 - r.top - r.height / 2;
        if (Math.hypot(dx, dy) > 4) el.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0px 0px' }], { duration: 130, easing: 'cubic-bezier(.25,.75,.3,1)', composite: 'add' });
      }
      const bitti = async (ev: PointerEvent) => {
        if (ev.pointerId !== e.pointerId) return;
        el.removeEventListener('lostpointercapture', bitti);
        el.removeEventListener('pointermove', tasi);
        el.removeEventListener('pointerup', bitti);
        el.removeEventListener('pointercancel', bitti);
        el.classList.remove('cm-tutuluyor');
        // Sistem sürüklemeyi iptal ederse son koordinat (0,0) dönebilir.
        // Geri dönüş gerçekten bırakılan yerden, önceki zıplama bitmişse
        // zıplamanın sonundan başlasın.
        try {
          let yer = fonNoktasi(kok,ev);
          const git = ev.type === 'pointerup' && !oynadi && !oturum?.aborted ? o.dokununca?.(el) : null;
          if (git) { await kaydir(el, yer, git, 420, 60); yer = git; if (!el.isConnected) return; }
          const kaldi = ev.type === 'pointerup' && !oturum?.aborted && await akarak(el, () => o.birak(el, yer, bas), 170);
          if (!kaldi && el.isConnected) {
            const x = parseFloat(el.style.left)*FON.w/100 + w/2;
            const y = parseFloat(el.style.top)*FON.h/100 + h/2;
            void kaydir(el, Number.isFinite(x + y) ? {x,y} : son, bas, 320, 40);
          }
        } finally { mesgul = false; }
      };
      el.addEventListener('pointermove', tasi);
      el.addEventListener('pointerup', bitti);
      el.addEventListener('pointercancel', bitti);
      el.addEventListener('lostpointercapture', bitti);
    }, { signal: dinle.signal });
  }
  return () => { dinle.abort(); for (const el of o.ogeler) el.classList.remove('cm-surukle'); };
}
/** Bir hedefi parlatıp bekler (boşta ipucu). */
export function isaretle(el: HTMLElement | undefined, acik: boolean) { el?.classList.toggle('cm-isaret', acik); }
/** Boşta 6 sn: ipucu işlevi çağrılır, 12 sn'de bir yinelenir. Dokunulunca sıfırlanır. */
export function bosta(kok: HTMLElement, ipucu: () => void) {
  let z = 0;
  const oturum = acikSahneler.get(kok)?.signal;
  const dur = () => {
    clearTimeout(z);
    kok.removeEventListener('pointerdown',kur);
    oturum?.removeEventListener('abort',dur);
  };
  function kur() {
    clearTimeout(z);
    z = window.setTimeout(() => {
      if (oturum?.aborted || !kok.isConnected) { dur(); return; }
      z = window.setTimeout(kur,6000);
      if (!document.hidden && !kok.querySelector('.cm-tutuluyor')) ipucu();
    },6000);
  }
  kok.addEventListener('pointerdown',kur);
  oturum?.addEventListener('abort',dur,{once:true});
  kur();
  return dur;
}
/**
 * Ceren'in "neden?" sorusu (deney bitince, tek kısa soru): iki resim kartı; çocuk birine dokunur. Doğruysa kart zıplar, Ceren
 * "Evet!" der; yanlışsa ceza yok: kart sallanır, doğru kart parlar, Ceren "Bak, bu" der. İkisinde de sonra kısa açıklama.
 */
export async function nedenSor(s: Sahne, q: NedenSorusu) {
  const { kok } = s;
  kok.dataset.adim = 'neden';
  const hatirlat=soruGorseli(kok,q);
  if(hatirlat)dokunSec(hatirlat,()=>{
    if(!s.canli())return;
    for(const a of hatirlat.getAnimations({subtree:true}))a.currentTime=0;
    void soyle(q.soru);
  });
  const kartlar = q.secenekler.map((c, i) => {
    const k = yer(parca(c.cizim, 'cm-neden-kart', c.etiket, true), NEDEN_KART(i));
    k.dataset.dogru = String(c.dogru);
    if (c.boya) k.style.setProperty('--boya', c.boya);
    if (c.seviye) { const su = document.createElement('i'); su.className = 'cm-mz-su'; su.style.height = ((30 + c.seviye * 34) / 2) + '%'; k.append(su); }
    kok.append(k);
    zipla(k);
    return k;
  });
  poz(s.ceren, 'ceren-onluk', 'sorar');
  // Soru okunurken yapılan seçim de geçerli. Sıradaki replik ilkini yarıda kesmez.
  const secim=new Promise<HTMLElement>((coz) => kartlar.forEach((k) => tekSecim(k as HTMLButtonElement, () => {
    k.classList.add('cm-dinlenen');kartlar.forEach(el=>(el as HTMLButtonElement).disabled=true);
    if(hatirlat)hatirlat.disabled=true;
    coz(k);
  })));
  await soyle(q.soru);
  if (!s.canli()) return;
  kok.dataset.adim = 'neden-bekle';
  const secilen=await secim;
  if(!s.canli())return;
  secilen.classList.remove('cm-dinlenen');
  kartlar.forEach((k) => { k.onclick = null; (k as HTMLButtonElement).disabled = true; });
  const dogru = kartlar.find((k) => k.dataset.dogru === 'true')!;
  if (secilen === dogru) { efekt('ting'); zipla(dogru); dogru.classList.add('cm-secildi'); poz(s.ceren, 'ceren-onluk', 'sevinir', 1400); await soyle('cm-neden-dogru'); }
  else { efekt('boing'); salla(secilen); dogru.classList.add('cm-isaret'); await soyle('cm-neden-bak'); }
  if(!s.canli())return;
  kok.dataset.neden = secilen === dogru ? 'dogru' : 'yanlis';
  if(!AZ_HAREKET)secimSonucu(q,dogru);
  await Promise.all([soyle(q.aciklama),bekle(1070)]);
  hatirlat?.remove();
  kartlar.forEach((k) => k.remove());
}
/** Deney defteri sağ üstte, ama iPad kırpmasının (fon x 90–1582) ve köşe düğmesinin içinde. */
/** Masaya dön: öbür ekranlardaki gibi köşede 64 pt simge düğme (raf simgesi), nesnelere değmez. */
/** Hızlı bir sürüklemeden sonraki ilk dokunuşta tarayıcı click üretmeyebilir.
 * Yalnız aynı düğmeye inip kalkan birincil parmak için, yerel click'e öncelik ver. */
export function dokunSec(el:HTMLButtonElement,sec:()=>void,tek=false){
  let bas:PointerEvent|undefined, bitti=false, bekleyen=0;
  el.onpointerdown=e=>{if(e.isPrimary&&e.pointerType==='touch'){clearTimeout(bekleyen);bas=e;}};
  el.onpointercancel=e=>{if(e.pointerId===bas?.pointerId)bas=undefined;};
  el.onpointerup=e=>{
    const a=bas;
    if(!a||a.pointerId!==e.pointerId)return;
    bas=undefined;
    const r=el.getBoundingClientRect();
    if(Math.hypot(e.clientX-a.clientX,e.clientY-a.clientY)>15||
      e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
    bekleyen=window.setTimeout(()=>{if(!bitti&&el.isConnected&&!el.disabled)el.click();},160);
  };
  el.onclick=()=>{
    clearTimeout(bekleyen);
    if(bitti||el.disabled||!el.isConnected)return;
    bitti=tek;sec();
  };
}

export const tekSecim=(el:HTMLButtonElement,sec:()=>void)=>dokunSec(el,sec,true);

/** Bitiş: önce "neden?" sorusu, ardından çıkartma ve deney defteri. */
export async function bitis(s: Sahne, cikartma: string, masaya: () => void) {
  const id = s.kok.dataset.deney as MasaDeneyi | undefined;
  if (id && NEDEN[id] && s.canli()) await nedenSor(s, NEDEN[id]);
  if (!s.canli()) return;
  s.kok.dataset.adim = 'bitti';
  s.kazan?.();
  s.kazan = undefined;
  poz(s.ceren, 'ceren-onluk', 'sevinir'); poz(s.kino, 'kino-gozluk', 'sevinc');
  if(document.body.dataset.son) { efekt('ting'); void soyle('harika'); return; }
  const c = yer(parca(cikartma, 'cm-cikartma'), { x: FON.w / 2 - 130, y: 260, w: 260, h: 260 });
  s.kok.append(c);
  efekt('ting');
  await soyle('harika');
  if (!s.canli()) return;
  // Defter ve çıkartma duvarın boş yerinde yan yana durur: ikisi de görünür; rafın, pencerenin, buz şeridinin ve yüzlerin üstüne binmez.
  const hedef = id==='renkler' ? {...DEFTER,x:DEFTER.x-155} : DEFTER;
  const son = { x: hedef.x + hedef.w + 58, y: hedef.y + hedef.h / 2 };
  const defter = yer(parca('deney-defteri', 'cm-defter'), hedef);
  s.kok.append(defter);
  // Deftere uçarken küçülür (varınca bir karede yarıya inmez).
  c.style.scale = '0.44';
  if (!AZ_HAREKET && !HIZLI) c.animate([{ scale: '1' }, { scale: '1.08', offset: 0.25 }, { scale: '0.44' }], { duration: 700, easing: 'ease-in-out' });
  await kaydir(c, orta({ x: FON.w / 2 - 130, y: 260, w: 260, h: 260 }), son, 700, 120);
  if (!s.canli()) return;
  zipla(defter);
  efekt('sayfa');
  const d = document.createElement('button');
  d.type = 'button'; d.className = 'cm-masaya ' + govdeSinifi; d.setAttribute('aria-label', 'Masaya dön'); d.innerHTML = RAF;
  document.body.append(d);
  // Tek belli sıradaki adım: masaya dön kendi kenarından parlar; boş yere dokununca yeniden (parlat.ts). Oyuncaklar sakin durur.
  const kapat = dokunDaveti(document.body, () => [d], { ilk: 900, ara: 2600, dursun: () => { if (!d.isConnected) kapat(); return !d.isConnected; } });
  s.sinyal.addEventListener('abort', kapat, { once: true });
  tekSecim(d, () => { kapat(); masaya(); });
  d.focus({ preventScroll: true });
}
export type { Kutu };
