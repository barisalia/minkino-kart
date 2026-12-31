// Deneyler · Serbest Parkur düzenleyicisi (1.2 planı madde 3; model serbest-model.ts). Boş masada kule solda, dominolar ve zil
// sağda. Çocuk alttaki rafta açılan parçalardan birini sürükleyip masanın istediği yerine bırakır; masadaki parçayı sürükleyip
// taşır, rafa geri bırakınca kaldırır. Kırmızı kolu çekince kendi zinciri parkur sahnesinde çalışır (bolum SERBEST_NO); bitince
// düzenleyiciye döner. Üç kayıt yuvası: her değişiklik etkin yuvaya kendiliğinden yazılır.
import { sesiAc } from '../../../src/audio/ses';
import type { Kutu } from './motor';
import { cizim, resimEl, var_, yuzde } from './cizimler';
import { efekt, sesleriYukle, soyle } from './ses';
import { ALAN, EN_COK_PARCA, KALIPLAR, OKLAVA_DY, SERBEST_ANAHTARI, acikTurler, bosSerbest, serbestTemiz, yerlestir, type SerbestKayit, type SerbestTur, type Yerlesen } from './serbest-model';

const W = 1672, H = 941;
const DOMINO = [1240, 1320, 1400, 1480] as const;
const RENK = ['kirmizi', 'sari', 'yesil', 'mavi'] as const;
/** Düzenleyicinin fonu: Astra'nın boş masası; gelmeden 1. bölümün tepsisiz fonu (yalnız test kipinde açılır). */
export const serbestFonAdi = () => (var_('serbest-fon') ? 'serbest-fon' : 'parkur-fon-1b');
/** Uygulamada açılır mı: boş masa fonu, yuva kartları ve en az bir açık parça. */
/** Yuva kartları (yuva sırasıyla boş, dolu). */
const YUVA_CIZIMLERI = ['serbest-yuva-0-bos', 'serbest-yuva-0-dolu', 'serbest-yuva-1-bos', 'serbest-yuva-1-dolu', 'serbest-yuva-2-bos', 'serbest-yuva-2-dolu'] as const;
export const serbestHazir = (bitenler: readonly number[]) => var_('serbest-fon') && YUVA_CIZIMLERI.every(var_) && acikTurler(bitenler).length > 0;

function kayitOku(): SerbestKayit {
  try { return serbestTemiz(JSON.parse(localStorage.getItem(SERBEST_ANAHTARI) || 'null')); } catch { return bosSerbest(); }
}
function kayitYaz(k: SerbestKayit) {
  try { localStorage.setItem(SERBEST_ANAHTARI, JSON.stringify(k)); } catch { /* özel pencere: oturumda kalır */ }
}

export type SerbestAyar = { test: boolean; bitenler: readonly number[]; calistir: (y: readonly Yerlesen[], fon: string) => void };

export function serbestKur(kok: HTMLElement, a: SerbestAyar) {
  const kayit = kayitOku();
  const turler = acikTurler(a.bitenler, a.test);
  const ekran = document.createElement('div');
  ekran.className = 'sr-ekran' + (a.test ? ' pk-cizimsiz' : '');
  const dunya = document.createElement('div');
  dunya.className = 'sr-dunya';
  const fon = cizim(serbestFonAdi());
  // iPad ve telefonda masanın üstünde ve yanlarında bant kalmasın: dört yana uzayan duvar ve masa (serbest-fon-uzun, 2600 × 1100;
  // serbest-fon (464, 159)'da piksel piksel aynı). Yalnız kendi fonuyla (bölüm fonuyla açılan eski kayıtta değil).
  const fonUzun = serbestFonAdi() === 'serbest-fon' ? cizim('serbest-fon-uzun') : undefined;
  if (fonUzun) {
    const u = document.createElement('div');
    u.className = 'sr-fon-uzun';
    u.style.cssText = 'position:absolute;pointer-events:none;z-index:-1;background:url("' + fonUzun + '") 0 0/100% 100% no-repeat;left:' + (-464 / W) * 100 + '%;top:' + (-159 / H) * 100 + '%;width:' + (2600 / W) * 100 + '%;height:' + (1100 / H) * 100 + '%';
    dunya.append(u);
    dunya.style.isolation = 'isolate';
  } else if (fon) dunya.style.backgroundImage = 'url("' + fon + '")';
  ekran.append(dunya);
  const ekle = (el: HTMLElement, k: Kutu) => { yuzde(k, el, W, H); dunya.append(el); return el; };
  // Sabitler: dominolar, zil, kol (kol çalıştırma düğmesi).
  DOMINO.forEach((x, i) => ekle(resimEl('domino-' + RENK[i], 'pk-domino'), { x: x - 25, y: 690 - 143, w: 50, h: 145 }));
  ekle(resimEl('zil', 'pk-zil'), { x: 1515, y: 582, w: 150, h: 110 });
  const kol = document.createElement('button');
  kol.type = 'button';
  kol.className = 'sr-kol';
  kol.setAttribute('aria-label', 'Kolu çek, zinciri çalıştır');
  kol.append(resimEl('kol-taban', 'sr-kol-taban'), resimEl('kol-sap', 'sr-kol-sap'));
  // Oturtma (yönetici 26 Kasım): kol kulenin sağında, rampanın altında masaya basar (taban levhasının altı y ≈ 682);
  // önceden kulenin bacağına asılı duruyor, kırmızı topuzu kulenin platformuna değiyordu.
  ekle(kol, { x: 178, y: 425, w: 160, h: 260 });
  // Alan çerçevesi: parça bırakılabilecek yer (sürüklerken parlar).
  const alanEl = ekle(document.createElement('div'), { x: ALAN.x0, y: ALAN.y0, w: ALAN.x1 - ALAN.x0, h: ALAN.y1 - ALAN.y0 });
  alanEl.className = 'sr-alan';
  // Raf: açılan parçalar (altta) ve üç yuva (sağda).
  const raf = document.createElement('div');
  raf.className = 'sr-raf';
  const yuvalar = document.createElement('div');
  yuvalar.className = 'sr-yuvalar';
  ekran.append(raf, yuvalar);
  // #sahne kamerayla boylanır (sahne kapanınca boyu sıfır): düzenleyici sayfanın kendisinde.
  document.body.append(ekran);
  void kok;

  const yerlesim = () => kayit.yuvalar[kayit.yuva];
  const kaydet = () => { kayitYaz(kayit); ekran.dataset.parca = String(yerlesim().length); };
  // Dünya koordinatı (fon pikseli) ↔ ekran.
  const dunyaya = (cx: number, cy: number) => { const r = dunya.getBoundingClientRect(); return { x: ((cx - r.left) / r.width) * W, y: ((cy - r.top) / r.height) * H }; };
  const icinde = (cx: number, cy: number) => { const r = dunya.getBoundingClientRect(); return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom && cy < raf.getBoundingClientRect().top; };

  const parcaEller = new Map<HTMLElement, number>();
  /** Tahterevallinin oklavası: tahtanın arkasında, masada yatar (tahta onun üstünde döner). */
  const oklavaEl = (x: number, y: number) => ekle(resimEl('m-tahterevalli-oklava', 'sr-oklava'), { x, y: y + OKLAVA_DY, w: KALIPLAR.tahterevalli.w, h: KALIPLAR.tahterevalli.h });
  const oklavalar: HTMLElement[] = [];
  function ciz() {
    for (const el of parcaEller.keys()) el.remove();
    parcaEller.clear();
    for (const o of oklavalar.splice(0)) o.remove();
    yerlesim().forEach((y, i) => {
      const k = KALIPLAR[y.tur];
      if (y.tur === 'tahterevalli') oklavalar.push(oklavaEl(y.x, y.y));
      const el = ekle(resimEl(k.cizim, 'sr-parca'), { x: y.x, y: y.y, w: k.w, h: k.h });
      el.dataset.tur = y.tur;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', 'Masadaki parça');
      parcaEller.set(el, i);
      el.addEventListener('pointerdown', (e) => surukle(e, y.tur, i));
    });
    yuvalar.querySelectorAll<HTMLElement>('.sr-yuva').forEach((b, i) => { b.classList.toggle('secili', i === kayit.yuva); b.dataset.dolu = String(kayit.yuvalar[i].length > 0); });
    raf.classList.toggle('dolu', yerlesim().length >= EN_COK_PARCA);
    kaydet();
  }
  /** Sürükleme: raftaki parça (i yok) masaya; masadaki parça (i) taşınır ya da rafa bırakılınca kalkar. */
  function surukle(e: PointerEvent, tur: SerbestTur, i?: number) {
    e.preventDefault();
    sesiAc();
    void sesleriYukle();
    if (i === undefined && yerlesim().length >= EN_COK_PARCA) { efekt('puf', 0.6); return; }
    const k = KALIPLAR[tur];
    const hayaletOklava = tur === 'tahterevalli' ? oklavaEl(0, 0) : null;
    hayaletOklava?.classList.add('sr-tutulan');
    const hayalet = ekle(resimEl(k.cizim, 'sr-parca sr-tutulan'), { x: 0, y: 0, w: k.w, h: k.h });
    const kaynak = i !== undefined ? [...parcaEller].find(([, j]) => j === i)?.[0] : undefined;
    kaynak?.classList.add('sr-gizli');
    ekran.classList.add('suruklu');
    efekt('tik', 0.7);
    const tasi = (cx: number, cy: number) => {
      const p = dunyaya(cx, cy);
      const y = yerlestir(tur, p.x - k.w / 2, p.y - k.h / 2);
      yuzde({ x: y.x, y: y.y, w: k.w, h: k.h }, hayalet, W, H);
      if (hayaletOklava) yuzde({ x: y.x, y: y.y + OKLAVA_DY, w: k.w, h: k.h }, hayaletOklava, W, H);
      hayalet.classList.toggle('disarida', !icinde(cx, cy));
      hayaletOklava?.classList.toggle('disarida', !icinde(cx, cy));
      return y;
    };
    let son = tasi(e.clientX, e.clientY);
    const hareket = (ev: PointerEvent) => { son = tasi(ev.clientX, ev.clientY); };
    const birak = (ev: PointerEvent) => {
      removeEventListener('pointermove', hareket);
      removeEventListener('pointerup', birak);
      removeEventListener('pointercancel', birak);
      hayalet.remove();
      hayaletOklava?.remove();
      ekran.classList.remove('suruklu');
      const l = yerlesim();
      if (icinde(ev.clientX, ev.clientY)) {
        if (i === undefined) l.push(son); else l[i] = son;
        efekt('miknatis', 0.6);
      } else if (i !== undefined) { l.splice(i, 1); efekt('geri', 0.6); }
      ciz();
    };
    addEventListener('pointermove', hareket);
    addEventListener('pointerup', birak);
    addEventListener('pointercancel', birak);
  }
  for (const t of turler) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sr-raf-parca';
    b.dataset.tur = t;
    b.setAttribute('aria-label', 'Parça');
    b.append(resimEl(KALIPLAR[t].cizim, 'sr-raf-resim'));
    b.addEventListener('pointerdown', (e) => surukle(e, t));
    raf.append(b);
  }
  for (let i = 0; i < 3; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sr-yuva';
    b.dataset.yuva = String(i);
    b.setAttribute('aria-label', 'Kayıt ' + (i + 1));
    // Kart çizimi (boş ve dolu hâli ayrı; Astra, serbest-yuva-<i>-bos/-dolu); gelmeden yer tutucu ve nokta sayısı.
    b.append(resimEl(YUVA_CIZIMLERI[i * 2], 'sr-yuva-resim sr-yuva-bos'), resimEl(YUVA_CIZIMLERI[i * 2 + 1], 'sr-yuva-resim sr-yuva-dolu'));
    if (!var_(YUVA_CIZIMLERI[i * 2])) b.insertAdjacentHTML('beforeend', '<span class="sr-yuva-nokta" aria-hidden="true">' + '<i></i>'.repeat(i + 1) + '</span>');
    b.onclick = () => { sesiAc(); kayit.yuva = i as 0 | 1 | 2; efekt('cekmece', 0.6); ciz(); };
    yuvalar.append(b);
  }
  // Kol: aşağı çekince (ya da dokununca) zincir çalışır.
  let basY = 0;
  kol.addEventListener('pointerdown', (e) => { basY = e.clientY; sesiAc(); kol.classList.add('basili'); });
  const cek = () => {
    kol.classList.remove('basili');
    efekt('klank');
    kayit.calisti[kayit.yuva] = true;
    kaydet();
    a.calistir(yerlesim(), serbestFonAdi());
  };
  kol.addEventListener('pointerup', (e) => { if (e.clientY - basY > -1) cek(); });
  ciz();
  void sesleriYukle()?.then(() => soyle('c-serbest'));
  if (a.test) Object.assign(window, { __serbest: { kayit, yerlesim, turler } });
  return () => ekran.remove();
}
