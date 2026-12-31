// Türkçe 1.2 · okuma haritası "Kitabın içinde" (Barış'ın seçimi, 25 Kasım; anahtar kare yöneticinin onayında).
// Rafın yerine açılış ekranı: açık kitabın üstünde beş ses grubu bölgesi, 29 harf taşı yolda, yolun sonunda kitap kalesi
// (Ceren'le oku), sol altta Ceren, altta beş bölge rozeti. Kitabın sağında kendi sütununda dört canlı düğme (30 Aralık).
// Sahne zeminin oranını korur: iPad'de ekrana sığar; telefonda kitap ekran genişliğinde, dikey kaydırılır (beş sıra 64 px
// taşla ancak böyle sığar) ve açılışta sıradaki taş ortaya gelir.
// Çizimler (assets/alfabe/harita/, Paket Türkçe-K1-P) gelmeden harita görünmez, eski harf rafı açılır; test kipinde
// ?harita=1 ile taslak hâliyle (düz renkli yer tutucular) denenir.
import { TEST_MODU } from '../../src/ui/dom';
import { SUS } from './ikon';
import TAHTA from '../../assets/alfabe/sinif-tahtasi.webp?url';
import TAHTA_YILDIZI from '../../assets/alfabe/hece-yildiz.webp?url';
import { ISARET } from '../../src/ui/ortak-dugme';
import GOVDE_YESIL from '../../assets/ortak/dugme/katman/govde-yesil.webp?url';
import GOVDE_PEMBE from '../../assets/ortak/dugme/katman/govde-pembe.webp?url';
import KAPAK_YESIL from '../../assets/ortak/dugme/katman/kapak-yesil.webp?url';
import KAPAK_PEMBE from '../../assets/ortak/dugme/katman/kapak-pembe.webp?url';
import { erisimDinle } from '../../src/engine/erisim';
import { SES_GRUPLARI, HARF_SIRASI } from './harf-sirasi';
import { HARITA_CIZIMLERI, KALE_YERI, ROZET_YERLERI, SURPRIZ_YERI, TAS_YERLERI, bolgeTamam, tasDurumu, type TasDurumu } from './harita-veri';
import { azHareket } from './canlanma';
import { cerenYuzu } from './konusma-dersi';
import { pariltiNokta } from './cila';
import './harita.css';

// Zeminin aslı (zemin.webp) kayıpsız, 1,1 MB; ekrana aynı ölçüde 200 KB'lik zemin-hafif.webp gelir, açılış onu beklemez. Aslı pakete girmez.
const dosyalar = import.meta.glob<string>(['../../assets/alfabe/harita/*.webp', '!../../assets/alfabe/harita/zemin.webp', '!../../assets/alfabe/harita/giris-*.webp'], { eager: true, query: '?url', import: 'default' });
const cizim = (ad: string) => dosyalar['../../assets/alfabe/harita/' + (ad === 'zemin' ? 'zemin-hafif' : ad) + '.webp'];
// Bölge sonunda kaleye uçan kitap: Ceren'in Hikâye Defteri'nin kapağı (assets/alfabe/kitap/kapak; öykülerin açıldığı defter).
// Ceren'in tekrarı işareti: taşın köşesinde Ceren'in yüzü (konuşma pozunun ilk karesi).
const cerenResmi = Object.values(import.meta.glob<string>('../../assets/alfabe/ceren-konus/0.webp', { eager: true, query: '?url', import: 'default' }))[0];
const kitapCizimi = Object.values(import.meta.glob<string>('../../assets/alfabe/kitap/kapak.webp', { eager: true, query: '?url', import: 'default' }))[0];
const istek = () => (TEST_MODU && typeof location !== 'undefined' ? new URLSearchParams(location.search).get('harita') : null);
/**
 * Yayın anahtarı: harita rafın yerini aldı (yönetici, 25 Kasım). Raf üstüne kurulu akış ve testler (raftan derse giriş,
 * Hece Evleri, Ceren'le oku, yaş seçimi, kutlama) haritayla sınandı; çizimlerden biri eksikse yine eski raf açılır.
 * Test kipinde ?harita=1/0 zorlar.
 */
export const HARITA_YAYINDA = true;
/** Harita açık mı: yayında ve bütün parçalar geldiyse (test kipinde ?harita=1/0 zorlar). */
export const haritaAcik = () => { const i = istek(); return i !== null ? i === '1' : HARITA_YAYINDA && HARITA_CIZIMLERI.every((a) => !!cizim(a)); };

/** Sağdaki düğmeler, yukarıdan aşağı bu sırayla. Simgesi dugme-<cizim>-0 (durgun) ve -1 (canlanınca, basınca); gelmediyse
 *  simge-<cizim> (eski giriş resminin dairesi kesilmiş hâli). */
export type HaritaGirisi = { ad: string; sinif: string; cizim: 'hece' | 'evler' | 'sinif' | 'kurabiye'; ac: () => void };
export type HaritaSecenek = {
  harfler: readonly { id: string; upper: string; lower: string }[];
  biten: readonly string[];
  yarim: readonly string[];
  acik: (id: string) => boolean;
  dersAc: (id: string) => void;
  kilitGoster: (b: HTMLButtonElement, id: string) => void;
  girisler: readonly HaritaGirisi[];
  /** Kitap kalesi: Ceren'le oku girişi (etiket ve boş durum raf kartıyla aynı, cumle-karti.ts → cumleGirisi). */
  kale: { ac: () => void; etiket: string; bos: boolean; yeniOyku?: boolean };
  /** Az önce biten harf bir bölgeyi tamamladı: taşlar dalga gibi parlar, rozet damgalanır, Ceren kutlar (ceren), yeni öykü
   *  açıldıysa kitap rozetten kaleye uçar. */
  bolgeSonu?: { grup: number; oykuUcar: boolean; ceren: (grup: number) => void };
  /** Ceren'in tekrarı (tekrar-kurali.ts): bugün tekrar edilecek biten harf; taşında Ceren'in yüzü, dokununca kısa tur. */
  tekrar?: { id: string; ac: (id: string) => void };
  /** Günlük sürpriz bugün oynanmadıysa Ceren'in başının üstünde küçük tahta (gunun-sozcugu.ts). */
  surpriz?: { ac: () => void };
  /** Az önce biten harf: taşına rozet damgası basılır. */
  yeni?: string;
};

const yer = (p: { x: number; y: number }) => 'left:' + p.x + '%;top:' + p.y + '%';
const GOVDELER = [[GOVDE_YESIL, KAPAK_YESIL], [GOVDE_PEMBE, KAPAK_PEMBE]] as const;
/** Canlı düğme: uygulamanın ortak gövdesi ve kapağı (assets/ortak/dugme/katman), kapağın üstünde iri simge, altta adı. */
function girisHTML(g: HaritaGirisi, i: number): string {
  const [govde, kapak] = GOVDELER[i % 2], durgun = cizim('dugme-' + g.cizim + '-0'), canli = cizim('dugme-' + g.cizim + '-1');
  const resim = (src: string, sinif: string) => '<img class="' + sinif + '" src="' + src + '" alt="" draggable="false">';
  return '<button type="button" class="hr-giris ' + g.sinif + '" aria-label="' + g.ad + '"><span class="hr-dg" aria-hidden="true">' + resim(govde, 'hr-dg-govde') +
    '<span class="hr-dg-kapak">' + resim(kapak, 'hr-dg-yuz') + '<span class="hr-dg-simge"' + (durgun && canli ? ' data-iki="true"' : '') + '>' +
    resim(durgun ?? cizim('simge-' + g.cizim) ?? '', 'hr-dg-0') + (durgun && canli ? resim(canli, 'hr-dg-1') : '') + '</span></span></span>' +
    '<span class="hr-dg-ad" aria-hidden="true">' + g.ad + '</span></button>';
}
const CANLANMA_ARASI = 2600, CANLANMA_SURESI = 1100, BASMA_PAYI = 170;
/** Düğmelerin işi ve sırayla canlanması. Basınca kapak çöker, iş kapak görünür görünür başlar. Az hareket ve test kipinde beklemez. */
function girisleriBagla(kok: HTMLElement, girisler: readonly HaritaGirisi[]): () => void {
  const sakin = TEST_MODU || azHareket(), dugmeler = girisler.map((g) => kok.querySelector<HTMLButtonElement>('.hr-giris.' + g.sinif)!);
  let is = 0, sira = 0;
  dugmeler.forEach((b, i) => {
    b.onclick = () => {
      if (is) return;
      if (sakin) { girisler[i].ac(); return; }
      b.classList.add('hr-basildi');
      is = window.setTimeout(() => { is = 0; b.classList.remove('hr-basildi'); girisler[i].ac(); }, BASMA_PAYI);
    };
  });
  const saat = sakin || !dugmeler.length ? 0 : window.setInterval(() => {
    if (document.hidden || is) return;
    const b = dugmeler[sira++ % dugmeler.length];
    b.classList.add('hr-canli');
    window.setTimeout(() => b.classList.remove('hr-canli'), CANLANMA_SURESI);
  }, CANLANMA_ARASI);
  return () => { clearInterval(saat); clearTimeout(is); };
}
const resimVeya = (ad: string, yedek = '') => (cizim(ad) ? '<img src="' + cizim(ad) + '" alt="" draggable="false">' : yedek);

/** Haritayı kurar; kapatma işlevi döner. */
export function haritaKur(kok: HTMLElement, o: HaritaSecenek): () => void {
  const taslak = HARITA_CIZIMLERI.some((a) => !cizim(a));
  const harf = (id: string) => o.harfler.find((h) => h.id === id)!;
  const grubu = (id: string) => SES_GRUPLARI.findIndex((g) => g.includes(id));
  const tasCizimi = (d: TasDurumu) => (d === 'acik' ? 'tas' : 'tas-' + d);
  kok.classList.add('hr-kap');
  if (taslak) kok.classList.add('hr-taslak');
  const tasHTML = (id: string) => {
    const h = harf(id), d = tasDurumu(id, o);
    const tekrar = o.tekrar?.id === id;
    const etiket = h.upper + ' harfi' + (d === 'biten' ? ', tamamlandı' : d === 'siradaki' ? ', sıradaki' : '') + (tekrar ? ', Ceren’in tekrarı' : '');
    return '<li><button type="button" class="hr-tas" data-id="' + id + '" data-durum="' + d + '"' + (tekrar ? ' data-tekrar="true"' : '') + ' data-grup="' + grubu(id) + '" style="' + yer(TAS_YERLERI[id]) +
      '" aria-label="' + etiket + '">' + (d === 'siradaki' ? '<span class="hr-parlama" aria-hidden="true">' + resimVeya('parlama') + '</span>' : '') +
      resimVeya(tasCizimi(d)) + '<b>' + h.upper + '</b>' + (taslak && d === 'biten' ? '<i class="hr-rozet-tas" aria-hidden="true">' + SUS.onay + '</i>' : '') +
      (tekrar ? '<span class="hr-tekrar" aria-hidden="true">' + (cerenResmi ? '<img src="' + cerenResmi + '" alt="" draggable="false">' : '') + '</span>' : '') + '</button></li>';
  };
  const taslar = HARF_SIRASI.map(tasHTML).join('');
  kok.innerHTML = '<div class="hr-sahne">' +
    (cizim('zemin') ? '<img class="hr-zemin" src="' + cizim('zemin') + '" alt="" draggable="false">' : '<div class="hr-zemin"></div>') +
    // Taslakta yol kesik çizgi; çizimde yol zeminde.
    (taslak ? '<svg class="hr-yol" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="' +
      HARF_SIRASI.map((id) => TAS_YERLERI[id]).concat(KALE_YERI).map((p) => p.x + ',' + p.y).join(' ') + '"/></svg>' : '') +
    '<div class="hr-ceren kursulu" aria-hidden="true">' + cerenYuzu('hr-ceren-yuz') + '</div>' +
    (o.surpriz ? '<button type="button" class="hr-surpriz" style="' + yer(SURPRIZ_YERI) + '" aria-label="Günün sözcüğü: Ceren’in tahtasında sürpriz"><span class="hr-surpriz-tahta" style="background-image:url(' + TAHTA + ')"><img src="' + TAHTA_YILDIZI + '" alt="" draggable="false"></span></button>' : '') +
    '<ol class="hr-taslar" aria-label="Harfler, öğrenme sırasıyla">' + taslar + '</ol>' +
    '<button type="button" class="hr-kale" data-durum="' + (o.kale.bos ? 'bos' : 'acik') + '" style="' + yer(KALE_YERI) + '" data-yeni="' + !!o.kale.yeniOyku + '" aria-label="' + o.kale.etiket + (o.kale.yeniOyku ? ', yeni öykü var' : '') + '">' + resimVeya('kale') +
    '<span class="hr-kale-isaret" aria-hidden="true">' + SUS.yildiz + '</span></button>' +
    '<div class="hr-rozetler" role="list" aria-label="Bölge rozetleri">' + SES_GRUPLARI.map((_, g) => {
      const tamam = bolgeTamam(g, o.biten) && o.bolgeSonu?.grup !== g;
      return '<span role="listitem" class="hr-bolge-rozet" data-grup="' + g + '" data-tamam="' + tamam + '" style="' + yer(ROZET_YERLERI[g]) + '" aria-label="' + (g + 1) + '. bölge' +
        (tamam ? ', tamamlandı' : '') + '">' + resimVeya(tamam ? 'rozet-' + g : 'rozet-bos') + '</span>';
    }).join('') + '</div>' +
    '</div><nav class="hr-girisler" aria-label="Oyunlar">' + o.girisler.map(girisHTML).join('') + '</nav>';
  const tasBagla = (b: HTMLButtonElement) => {
    // Kilitli taşta dersAc kilit ekranını kendisi gösterir (main.ts → harfeErisim).
    b.onclick = () => (b.dataset.tekrar ? o.tekrar!.ac : o.dersAc)(b.dataset.id!);
    if (b.dataset.durum === 'kilitli') o.kilitGoster(b, b.dataset.id!);
  };
  kok.querySelectorAll<HTMLButtonElement>('.hr-tas').forEach(tasBagla);
  // Kilit taşın resmine de işlenmiş. Haritayı ve devam eden kutlamayı baştan kurma.
  const erisimiBirak = erisimDinle(() => {
    for (const b of kok.querySelectorAll<HTMLButtonElement>('.hr-tas')) {
      const id = b.dataset.id!;
      if (b.dataset.durum === tasDurumu(id, o)) continue;
      const kalip = document.createElement('template');
      kalip.innerHTML = tasHTML(id);
      const yeni = kalip.content.querySelector('button')!;
      b.dataset.durum = yeni.dataset.durum;
      b.setAttribute('aria-label', yeni.getAttribute('aria-label')!);
      b.removeAttribute('data-kilitli');
      b.replaceChildren(...yeni.childNodes);
      tasBagla(b);
    }
  });
  kok.querySelector<HTMLButtonElement>('.hr-kale')!.onclick = o.kale.ac;
  if (o.surpriz) kok.querySelector<HTMLButtonElement>('.hr-surpriz')!.onclick = o.surpriz.ac;
  const girisBirak = girisleriBagla(kok, o.girisler);
  // Telefonda kitap kaydırılır: açılışta sıradaki (ya da az önce biten) taş ortaya gelir.
  const odak = kok.querySelector<HTMLElement>(o.yeni ? '.hr-tas[data-id="' + o.yeni + '"]' : o.tekrar ? '.hr-tas[data-tekrar]' : '.hr-tas[data-durum="siradaki"]');
  if (odak && kok.scrollHeight > kok.clientHeight) {
    // Beş harf sırası görünüşe sığıyorsa (yatay telefon) sıralar birlikte ortalanır: üst sıralar kesik kalmaz (denetçi, 26 Kasım).
    const kr = kok.getBoundingClientRect(), taslar = [...kok.querySelectorAll<HTMLElement>('.hr-tas')].map((t) => t.getBoundingClientRect());
    const ust = Math.min(...taslar.map((r) => r.top)) - kr.top + kok.scrollTop, alt = Math.max(...taslar.map((r) => r.bottom)) - kr.top + kok.scrollTop;
    if (alt - ust <= kok.clientHeight - 8) kok.scrollTop = Math.max(0, (ust + alt) / 2 - kok.clientHeight / 2);
    else {
      // Sığmıyorsa (telefonda beş sıra 333 px, görünüş 314 px): görünüşün üstü bir sıranın üstüne denk gelir, yarım kesik taş
      // kalmaz; sıradaki taşın sırası görünür. Seçenekler: her sıra en üstte; sıradaki taşa en yakın olan.
      const sira = [...new Set(taslar.map((r) => Math.round(r.top - kr.top + kok.scrollTop)))].sort((a, b) => a - b);
      const o = odak.getBoundingClientRect(), oUst = o.top - kr.top + kok.scrollTop, oAlt = oUst + o.height;
      const ist = oUst - kok.clientHeight / 2;
      const aday = sira.map((t) => Math.max(0, t - 6)).filter((s) => s <= kok.scrollHeight - kok.clientHeight && oUst >= s && oAlt <= s + kok.clientHeight);
      kok.scrollTop = aday.length ? aday.reduce((a, b) => (Math.abs(b - ist) < Math.abs(a - ist) ? b : a)) : Math.max(0, ist);
    }
    // Üstte gizli sıra varken sol üst köşede "yukarıda daha çok harf var" oku (64 pt); dokununca kitap yukarı kayar.
    const ok = document.createElement('button');
    ok.type = 'button'; ok.className = 'hr-yukari od-yuvarlak-yazi'; ok.setAttribute('aria-label', 'Yukarıdaki harfler');
    ok.innerHTML = ISARET.ileri;
    ok.onclick = () => kok.scrollTo({ top: 0, behavior: 'smooth' });
    kok.prepend(ok);
    // En üst sıra (P…J) tam görünmüyorsa ok görünür.
    // (`taslar` kaydırmadan önce ölçüldü: kaydırılmış konumu eklemek oku hep gizli bırakıyordu.)
    const ilkSira = ust;
    const okGoster = () => {
      ok.classList.toggle('hr-yukari-acik', kok.scrollTop > ilkSira - 2);
      // Yukarıda, görünüşün üstünde kalmış yeni açılmış (sıradaki) taş ya da Ceren'in tekrar taşı varsa ok parlar.
      const ust = kok.getBoundingClientRect().top;
      const gizli = [...kok.querySelectorAll<HTMLElement>('.hr-tas[data-durum="siradaki"], .hr-tas[data-tekrar]')].some((t) => t.getBoundingClientRect().top < ust + 2);
      ok.classList.toggle('hr-yukari-parla', gizli);
      kok.dataset.yukariGizli = String(gizli);
    };
    kok.addEventListener('scroll', okGoster, { passive: true }); okGoster();
  }
  // Bütün harfler bitince sıradaki taş (odak) yoktur; Ceren ile tahtası yine ilk görünüşte durur.
  if (kok.scrollHeight > kok.clientHeight) {
    // Ceren masasıyla bu ilk görünüşün sol alt köşesinde durur (sahnenin dibinde kalırsa görünmez).
    const ceren = kok.querySelector<HTMLElement>('.hr-ceren'), sahne = kok.querySelector<HTMLElement>('.hr-sahne');
    if (ceren && sahne) {
      const sh = sahne.getBoundingClientRect().height, ch = ceren.getBoundingClientRect().height;
      ceren.style.setProperty('--ceren-ust', ((kok.scrollTop + kok.clientHeight - ch) / sh) * 100 + '%');
      const sur = kok.querySelector<HTMLElement>('.hr-surpriz');
      if (sur) sur.style.setProperty('top', ((kok.scrollTop + kok.clientHeight - ch) / sh) * 100 - 9 + '%', 'important');
    }
  }
  if (odak && kok.scrollWidth > kok.clientWidth) kok.scrollLeft = Math.max(0, odak.offsetLeft - kok.clientWidth / 2);
  // Az önce biten harf: taşına rozet damgası basılır, pırıltı saçılır.
  let zaman = 0;
  if (o.yeni && odak) {
    odak.classList.add('hr-yeni');
    zaman = window.setTimeout(() => { const r = odak.getBoundingClientRect(); if (r.width) pariltiNokta(r.left + r.width / 2, r.top + r.height / 2, 9, 70); }, 260);
  }
  const bolge = o.bolgeSonu ? bolgeAni(kok, o.bolgeSonu, o.kale.etiket) : () => {};
  return () => { erisimiBirak(); clearTimeout(zaman); girisBirak(); bolge(); };
}

/**
 * Bölge sonu anı (plan C/D: ses grubu bitince fark edilsin). Az önce biten taşın damgasından sonra bölgenin taşları yol
 * sırasıyla dalga gibi zıplar, altta bölge rozeti damgalanır ve Ceren kutlar; o bölge yeni bir öykü açtıysa kitap rozetten
 * kitap kalesine uçar, kalede "yeni öykü" yıldızı belirir. Az hareket ayarında dalga ve uçuş yok, sonuç aynı.
 */
function bolgeAni(kok: HTMLElement, b: NonNullable<HaritaSecenek['bolgeSonu']>, kaleEtiketi: string): () => void {
  const zamanlar: number[] = [], sonra = (ms: number, f: () => void) => { zamanlar.push(window.setTimeout(f, ms)); };
  const az = azHareket(), sahne = kok.querySelector<HTMLElement>('.hr-sahne')!;
  const taslar = SES_GRUPLARI[b.grup].map((id) => kok.querySelector<HTMLElement>('.hr-tas[data-id="' + id + '"]')!);
  const rozet = kok.querySelector<HTMLElement>('.hr-bolge-rozet[data-grup="' + b.grup + '"]')!;
  const kale = kok.querySelector<HTMLElement>('.hr-kale')!;
  const merkez = (e: Element) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] as const; };
  const goster = (e: HTMLElement) => { if (kok.scrollHeight > kok.clientHeight) e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: az ? 'auto' : 'smooth' }); };
  kok.dataset.bolgeAni = 'dalga';
  const dalga = az ? 0 : 650;
  if (!az) sonra(dalga, () => taslar.forEach((t, i) => { t.style.setProperty('--sira', String(i)); t.classList.add('hr-dalga'); }));
  const damga = az ? 0 : dalga + taslar.length * 110 + 380;
  sonra(damga, () => {
    goster(rozet);
    rozet.dataset.tamam = 'true';
    rozet.setAttribute('aria-label', (b.grup + 1) + '. bölge, tamamlandı');
    const img = rozet.querySelector('img'), yeni = cizim('rozet-' + b.grup);
    if (img && yeni) img.src = yeni;
    rozet.classList.add('hr-rozet-damga');
    kok.dataset.bolgeAni = 'rozet';
    sonra(az ? 0 : 420, () => { const [x, y] = merkez(rozet); pariltiNokta(x, y, 12, 90); });
    b.ceren(b.grup);
  });
  if (!b.oykuUcar) { sonra(damga, () => { kok.dataset.bolgeAni = 'bitti'; }); return () => zamanlar.forEach(clearTimeout); }
  const kaleyeVar = () => {
    kale.dataset.yeni = 'true';
    kale.setAttribute('aria-label', kaleEtiketi + ', yeni öykü var');
    kale.classList.add('hr-kale-gel');
    kok.dataset.bolgeAni = 'bitti';
    const [x, y] = merkez(kale); pariltiNokta(x, y, 10, 80);
  };
  sonra(damga + (az ? 0 : 1300), () => {
    if (az) { kaleyeVar(); return; }
    // Kitap sahnenin içinde yüzdeyle uçar (telefonda kaydırılan sahnede de yolunu şaşırmaz); kale görünsün diye yukarı kayılır.
    const kitap = document.createElement('span');
    kitap.className = 'hr-ucan-kitap';
    kitap.setAttribute('aria-hidden', 'true');
    kitap.innerHTML = kitapCizimi ? '<img src="' + kitapCizimi + '" alt="">' : '';
    sahne.appendChild(kitap);
    // Kalenin gerçek yeri (harita.css kaleyi sayfanın içine oturtur; KALE_YERI anahtar karedeki yer): yüzde olarak.
    const kaleSol = parseFloat(getComputedStyle(kale).left), kaleUst = parseFloat(getComputedStyle(kale).top);
    const son = sahne.offsetWidth && Number.isFinite(kaleSol) && Number.isFinite(kaleUst)
      ? { x: kaleSol / sahne.offsetWidth * 100, y: kaleUst / sahne.offsetHeight * 100 } : KALE_YERI;
    const bas = ROZET_YERLERI[b.grup];
    const anim = kitap.animate([
      { left: bas.x + '%', top: bas.y + '%', scale: .4, rotate: '-10deg', opacity: 0 },
      { left: bas.x + '%', top: (bas.y - 8) + '%', scale: 1.15, rotate: '0deg', opacity: 1, offset: .18 },
      { left: (bas.x + son.x) / 2 + '%', top: '22%', scale: 1.25, rotate: '8deg', opacity: 1, offset: .6 },
      { left: son.x + '%', top: son.y + '%', scale: .5, rotate: '0deg', opacity: .2 },
    ], { duration: 1500, easing: 'cubic-bezier(.45, .05, .35, 1)', fill: 'forwards' });
    sonra(500, () => goster(kale));
    // Kare üretimi takılırsa (telefonda yumuşak kaydırma sırasında animasyon saati durdu, 26 Kasım ölçümü) kitap yine kaleye
    // varır: bitişi animasyon da saat de getirebilir, hangisi önce gelirse.
    let vardi = false;
    const var1 = () => { if (vardi) return; vardi = true; anim.cancel(); kitap.remove(); kaleyeVar(); };
    anim.onfinish = var1;
    sonra(1800, var1);
  });
  return () => { zamanlar.forEach(clearTimeout); kok.querySelector('.hr-ucan-kitap')?.remove(); };
}
