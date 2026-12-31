/**
 * Karakterle sohbet (23 Kasım 2026; veri: sohbet-veri.ts, dost-veri.ts). Ana ekranda bir karaktere dokununca açılır.
 *
 * 25 Kasım 2026 (1.2, dost karakterler): sohbet üç bölüme büyüdü; her gelişte sıradaki bölüm açılır:
 *   - Tanışma: karakter sorar ("What fruit do you like?"), çocuk üç resimli cevaptan birini seçer; yanlış cevap yoktur.
 *     Karakterin "sevdiğin" sorusu hep ilk turdadır; cevabı saklanır.
 *   - Oyun: karakterin bilmeceleri ("It says moo. Who is it?"); yanlış karta "Hmm, no! Try again!", doğruyu bulana dek.
 *   - Hediye: karakter bir kutu getirir; çocuk açar, içinden sevdiği şey çıkar ("This is for you!").
 * Karakter çocuğu hatırlar: saklanan seçim bir sonraki sohbetin başında geri gelir ("You like apples!"). Her biten
 * sohbette dostluk kalbi bir dilim dolar; dolunca karakter "We are best friends!" der. Kalbin ve hediyelerin çizimleri
 * (ingilizce/dost/kalp-0…3, ingilizce/dost/hediye-<karakter>) gelene dek kalp CSS ile, kutu sürpriz kutusuyla durur.
 * Oyun ve hediye bölümleri kayıtları tamamsa açılır; yoksa her geliş tanışmadır.
 *
 * Polly'nin ağzı konuşmayı izler. Oturan ve duran karakterlerin (Mino, Zıpzıp, Lokum, Kino, Ceren) çizimleri ana ekranın
 * sahne parçalarıdır (sahne-ana/<ad>-N): konuşurken hafifçe sallanırlar, sevince sevinç karesine geçip zıplarlar.
 */
import { resimleriOnYukle } from '../adimlar/ada-secim';
import { h, TEST_MODU } from '../../../src/ui/dom';
import { kelimeBul } from '../icerik';
import { cizim, dugme, hareket, ipucuKur, kelimeResmi, kisi, kutla, salla, simgeDugme, ucur, ziplat } from '../kit';
import { efektCal, konus, sesHazirla, sus, tik } from '../ses';
import { resim, sesAdresi } from '../varlik';
import { SOHBETLER, acilisSesi, cevapSesi, kapanisSesi, sohbetSesleri, sohbetTurlari, soruSesi, type Sohbet, type SohbetCevabi, type SohbetKarakteri, type SohbetSorusu } from '../sohbet-veri';
import {
  DOSTLAR, KALP_DILIMI, bilmeceEvetSesi, bilmeceSesi, bilmeceTurlari, dostOku, dostSesi, dostSesleri, dostYaz, gelisSay, hatirlaSesi, hatirlanan,
  hediyeGirisSesi, hediyeKelimesi, hediyeVerSesi, oyunGirisSesi, oyunTekrarSesi, secimSakla, siradakiBolum, sohbetBitti, tanismaTurlari, type Bilmece, type Bolum,
} from '../dost-veri';

/** Bayraklar: hangi karakterin sohbeti açık (kayıtları gelmeden hiçbiri açılmaz) */
export const SOHBET_ACIK: Readonly<Record<SohbetKarakteri, boolean>> = { polly: true, mino: true, zipzip: true, lokum: true, kino: true, ceren: true };
export const sohbetHazir = (k: SohbetKarakteri = 'polly'): boolean =>
  SOHBET_ACIK[k] && (TEST_MODU || sohbetSesleri(SOHBETLER[k]).every((id) => !!sesAdresi(id)));
/** Oyun ve hediye bölümleri: kayıtları tamamsa */
export const dostHazir = (k: SohbetKarakteri): boolean => TEST_MODU || dostSesleri(k).every((id) => !!sesAdresi(id));

const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, TEST_MODU ? Math.min(ms, 15) : ms));

/** Oturan ve duran karakterlerin sahne kareleri: duruş, selam (el sallama ya da bakış), sevinç */
const KARELER: Partial<Record<SohbetKarakteri, { dur: string; selam: string; sevin: string }>> = {
  mino: { dur: 'sahne-ana/mino-0', selam: 'sahne-ana/mino-1', sevin: 'sahne-ana/mino-1' },
  zipzip: { dur: 'sahne-ana/zipzip-2', selam: 'sahne-ana/zipzip-2', sevin: 'sahne-ana/zipzip-1' },
  lokum: { dur: 'sahne-ana/lokum-0', selam: 'sahne-ana/lokum-1', sevin: 'sahne-ana/lokum-2' },
  kino: { dur: 'sahne-ana/kino-0', selam: 'sahne-ana/kino-1', sevin: 'sahne-ana/kino-2' },
  ceren: { dur: 'sahne-ana/ceren-0', selam: 'sahne-ana/ceren-3', sevin: 'sahne-ana/ceren-4' },
};

/** Ana ekran açılınca sohbetlerin kayıtları önceden indirilir (ilk dokunuşta karakter hemen konuşsun) */
export function sohbetHazirla() {
  for (const k of Object.keys(SOHBETLER) as SohbetKarakteri[]) {
    if (!sohbetHazir(k)) continue;
    sesHazirla(sohbetSesleri(SOHBETLER[k]));
    if (dostHazir(k)) sesHazirla(dostSesleri(k));
  }
}

type Hal = 'dur' | 'selam' | 'sevin' | 'dans';
/** Karakter görünüşü: Polly konuşan kişi, öbürleri sahne kareleri */
function karakterGorunusu(k: Sohbet): { el: HTMLElement; hal(x: Hal): void } {
  if (k.karakter === 'polly') {
    const el = kisi('polly', 'ing-shb-polly');
    return { el, hal: (x) => { if (x === 'selam') void hareket('polly', 'selam'); else if (x === 'sevin') void hareket('polly', 'sevin'); else if (x === 'dans') void hareket('polly', 'sarki', 2); } };
  }
  const k2 = KARELER[k.karakter]!;
  const img = h('img', { src: resim(k2.dur) ?? '', alt: '', draggable: 'false' });
  const el = h('span.ing-shb-karakter', { 'data-karakter': k.karakter }, img);
  let zaman = 0;
  return {
    el,
    hal: (x) => {
      clearTimeout(zaman);
      const yol = x === 'dur' ? k2.dur : x === 'selam' ? k2.selam : k2.sevin;
      img.src = resim(yol) ?? img.src;
      el.classList.remove('ing-shb-zipla', 'ing-shb-dans'); void el.offsetWidth;
      if (x === 'sevin' || x === 'selam') el.classList.add('ing-shb-zipla');
      if (x === 'dans') el.classList.add('ing-shb-dans');
      if (x !== 'dur') zaman = window.setTimeout(() => { img.src = resim(k2.dur) ?? img.src; el.classList.remove('ing-shb-dans'); }, x === 'dans' ? 2400 : 1400);
    },
  };
}

/** Dostluk kalbi: dört çizim (dost/kalp-0…3), içi aşağıdan dolar */
function kalpKur(dolu: number): { el: HTMLElement; doldur(n: number): void } {
  const el = h('span.ing-shb-kalp', { 'aria-label': `Dostluk ${dolu} / ${KALP_DILIMI}`, role: 'img' });
  const ciz = (n: number) => {
    el.dataset.dolu = String(n);
    el.setAttribute('aria-label', `Dostluk ${n} / ${KALP_DILIMI}`);
    el.replaceChildren(h('img', { src: resim(`dost/kalp-${n}`)!, alt: '', draggable: 'false' }));
  };
  ciz(dolu);
  return { el, doldur: (n) => { ciz(n); el.classList.remove('ing-shb-kalp-at'); void el.offsetWidth; el.classList.add('ing-shb-kalp-at'); } };
}

type Tur = { tip: 'soru'; s: SohbetSorusu } | { tip: 'bilmece'; x: Bilmece } | { tip: 'hediye'; kelime: string };

/** Sohbeti açar; kapanınca `bitti` çağrılır */
export function sohbetAc(kok: HTMLElement, karakter: SohbetKarakteri = 'polly', bitti: () => void = () => {}): void {
  // çift dokunuş: sohbet zaten açıksa ikincisi açılmaz (iki panel üst üste açılıp birbirinin sözünü kesiyordu)
  if (kok.querySelector('.ing-shb')) return;
  const k = SOHBETLER[karakter];
  const dostlar = dostHazir(karakter);
  let dost = dostOku(karakter);
  const bolum: Bolum = dostlar ? siradakiBolum(dost) : 'tanisma';
  const hatira = dostlar ? hatirlanan(karakter, dost) : null;
  if (dostlar) { dost = gelisSay(dost); dostYaz(karakter, dost); }
  const turlar: Tur[] = bolum === 'oyun' ? bilmeceTurlari(karakter).map((x) => ({ tip: 'bilmece' as const, x }))
    : bolum === 'hediye' ? [{ tip: 'hediye', kelime: hediyeKelimesi(karakter, dost) }]
    : (dostlar ? tanismaTurlari(k) : sohbetTurlari(k)).map((s) => ({ tip: 'soru' as const, s }));
  let acik = true;
  const gorunus = karakterGorunusu(k);
  const karakterDugme = dugme('ing-shb-polly-dugme', `${{ polly: 'Polly’yi', mino: 'Mino’yu', zipzip: 'Zıpzıp’ı', lokum: 'Lokum’u', kino: 'Kino’yu', ceren: 'Ceren Öğretmen’i' }[k.karakter]} yeniden dinle`, () => { tik.dokun(); if (bekliyor) void soyle(turSesi(turlar[no])); }, gorunus.el);
  const ingilizce = h('strong', { lang: 'en-US' });
  const turkce = h('small', { lang: 'tr' });
  const balon = h('div.ing-shb-balon', {}, ingilizce, turkce);
  const cevaplar = h('div.ing-shb-cevaplar');
  const noktalar = h('div.ing-shb-noktalar', { 'aria-hidden': 'true' }, ...turlar.map(() => h('i')));
  const kapat = simgeDugme('kapat', 'Sohbeti kapat', () => { tik.dokun(); kapan(); }, 'ing-shb-kapat');
  const kalp = kalpKur(dost.kalp);
  const panel = h('section.ing-shb-panel', { role: 'dialog', 'aria-label': `${k.ad} ile sohbet` }, h('div.ing-shb-sol', {}, karakterDugme, dostlar ? kalp.el : null), h('div.ing-shb-sag', {}, balon, cevaplar), noktalar, kapat);
  const ortu = h('div.ing-shb', { 'data-karakter': k.karakter, 'data-bolum': bolum }, panel);
  kok.append(ortu);
  // kart çizimleri selam sürerken yüklenir: soru gelince kartlar bir an boş görünüyordu
  resimleriOnYukle(turlar.flatMap((t) => t.tip === 'soru' ? t.s.cevaplar.map((c) => c.id) : t.tip === 'bilmece' ? [t.x.dogru, ...t.x.yanlis] : [t.kelime]));
  let no = 0, bekliyor = false;

  function turSesi(t: Tur): string {
    return t.tip === 'soru' ? soruSesi(k, t.s) : t.tip === 'bilmece' ? bilmeceSesi(karakter, t.x) : hediyeGirisSesi(karakter);
  }
  const yaz = (en: string, tr: string) => {
    ingilizce.textContent = en; turkce.textContent = tr;
    balon.classList.remove('ing-shb-yeni'); void balon.offsetWidth; balon.classList.add('ing-shb-yeni');
  };
  // oturan karakter konuşurken hafifçe sallanır (ağız karesi yok)
  const soyle = async (...idler: string[]) => {
    if (!acik) return false;
    gorunus.el.classList.add('ing-shb-konusuyor');
    await konus(...idler);
    gorunus.el.classList.remove('ing-shb-konusuyor');
    return acik;
  };

  function kapan() {
    if (!acik) return;
    acik = false;
    sus();
    ipucuKur(undefined);
    ortu.classList.add('ing-shb-gidiyor');
    window.setTimeout(() => { ortu.remove(); bitti(); document.dispatchEvent(new Event('ing-sohbet-bitti')); }, TEST_MODU ? 0 : 320);
  }
  ortu.addEventListener('click', (e) => { if (e.target === ortu) { tik.dokun(); kapan(); } });

  function kelimeKarti(id: string, sec: (d: HTMLButtonElement) => void): HTMLButtonElement {
    const evetHayir = id === 'yes' || id === 'no';
    const w = evetHayir ? null : kelimeBul(id);
    const gorsel = evetHayir ? (cizim(id === 'yes' ? 'ui/evet' : 'ui/hayir') ?? h('span')) : (w ? kelimeResmi(w) : h('span'));
    const ad = evetHayir ? (id === 'yes' ? 'Yes' : 'No') : (w?.en ?? id);
    const d = dugme(`ing-shb-kart${evetHayir ? ` ing-shb-${id}` : ''}`, ad, () => sec(d), h('span.ing-shb-resim', {}, gorsel), h('b', { lang: 'en-US' }, ad));
    d.dataset.cevap = id;
    return d;
  }

  async function sor() {
    const t = turlar[no];
    bekliyor = false;
    ortu.dataset.tur = String(no);
    delete ortu.dataset.bekliyor;
    delete ortu.dataset.hedef;
    noktalar.querySelectorAll('i').forEach((n, i) => n.classList.toggle('ing-dolu', i < no));
    let kartlar: HTMLElement[];
    if (t.tip === 'soru') {
      yaz(t.s.en, t.s.tr);
      kartlar = t.s.cevaplar.map((cvp) => kelimeKarti(cvp.id, (d) => void sec(t.s, cvp, d)));
    } else if (t.tip === 'bilmece') {
      yaz(t.x.en, t.x.tr);
      const idler = [t.x.dogru, ...t.x.yanlis];
      for (let i = idler.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idler[i], idler[j]] = [idler[j], idler[i]]; }
      kartlar = idler.map((id) => kelimeKarti(id, (d) => void tahmin(t.x, id, d)));
      // test kipinde doğru cevap kabın üstünde (uçtan uca test bilmeceyi çözebilsin)
      if (TEST_MODU) ortu.dataset.hedef = t.x.dogru;
    } else {
      yaz(DOSTLAR[karakter].hediye.giris.en, DOSTLAR[karakter].hediye.giris.tr);
      kartlar = [hediyeKutusu(t.kelime)];
    }
    cevaplar.replaceChildren(...kartlar.map((kart, i) => { kart.style.setProperty('--n', String(i)); return kart; }));
    gorunus.hal('selam');
    // kartlar gelir gelmez seçilebilir: çocuk sorunun bitmesini beklemez (seçince karakter susar, cevaba geçer)
    bekliyor = true;
    ortu.dataset.bekliyor = '1';
    const buTur = no;
    await soyle(turSesi(t));
    if (!acik || no !== buTur || !bekliyor) return;
    // bilmecede el doğru kartı gösterir (ilk kartı gösteriyordu: yanlış karta yolluyordu)
    const gosterilecek = t.tip === 'bilmece' ? t.x.dogru : null;
    ipucuKur(() => (gosterilecek ? cevaplar.querySelector(`[data-cevap="${gosterilecek}"]`) : cevaplar.firstElementChild), 5000);
  }

  /** Seçilen kart zıplar ve karaktere uçar; öbürleri çekilir */
  async function kartUcur(d: HTMLElement, kelimeId: string): Promise<boolean> {
    bekliyor = false;
    delete ortu.dataset.bekliyor;
    ipucuKur(undefined);
    sus();
    tik.sec();
    cevaplar.querySelectorAll<HTMLElement>('.ing-shb-kart').forEach((x) => { if (x !== d) x.classList.add('ing-shb-cekil'); });
    d.classList.add('ing-shb-secildi');
    const w = kelimeBul(kelimeId);
    void ziplat(d.querySelector<HTMLElement>('.ing-resim'), w ?? undefined);
    kutla(d);
    await bekle(260);
    if (!acik) return false;
    void ucur(d, gorunus.el, { sure: 520, kucul: 0.35 });
    return true;
  }

  async function sec(s: SohbetSorusu, cvp: SohbetCevabi, d: HTMLElement) {
    if (!bekliyor || !acik) return;
    // "sevdiğin" sorusunun cevabı saklanır: karakter bir sonraki gelişte hatırlar
    if (dostlar && s.id === DOSTLAR[karakter].favori) { dost = secimSakla(dost, cvp.id); dostYaz(karakter, dost); }
    if (!(await kartUcur(d, cvp.id))) return;
    const w = kelimeBul(cvp.id);
    yaz(cvp.en, cvp.tr);
    gorunus.hal(cvp.id === 'yes' && s === k.son ? 'dans' : 'sevin');
    if (cvp.efekt) { await Promise.race([efektCal(cvp.efekt), bekle(1100)]); if (!acik) return; }
    if (!(await soyle(...(w ? [`en/w-${w.id}`] : []), cevapSesi(k, s, cvp)))) return;
    if (cvp.id === 'no') tik.konfeti(true);
    await sonraki();
  }

  /** Bilmece: doğru kart karaktere uçar; yanlış kart sallanır, karakter "Try again!" der, çocuk yeniden seçer */
  async function tahmin(x: Bilmece, id: string, d: HTMLElement) {
    if (!bekliyor || !acik) return;
    if (id !== x.dogru) {
      tik.dokun();
      salla(d);
      d.classList.add('ing-shb-degil');
      yaz(DOSTLAR[karakter].oyun.tekrar.en, DOSTLAR[karakter].oyun.tekrar.tr);
      await soyle(oyunTekrarSesi(karakter));
      if (acik && turlar[no]?.tip === 'bilmece' && (turlar[no] as { x: Bilmece }).x === x) yaz(x.en, x.tr);
      return;
    }
    if (!(await kartUcur(d, id))) return;
    yaz(x.evet.en, x.evet.tr);
    gorunus.hal('sevin');
    if (!(await soyle(bilmeceEvetSesi(karakter, x)))) return;
    await sonraki();
  }

  /** Hediye kutusu: dokununca açılır, içinden çocuğun sevdiği şey (ya da karakterin çizilmiş hediyesi) çıkar */
  function hediyeKutusu(kelimeId: string): HTMLButtonElement {
    const w = kelimeBul(kelimeId);
    const ozel = resim(`dost/hediye-${karakter}`);
    const icerik = ozel ? h('img.ing-shb-hediye-ic', { src: ozel, alt: '', draggable: 'false' }) : w ? kelimeResmi(w, 'ing-shb-hediye-ic') : h('span');
    const kutu = h('span.ing-shb-hediye-kutu', { 'aria-hidden': 'true' }, cizim('kapak/kutu-govde', 'ing-shb-hediye-govde'), cizim('kapak/kutu-kapak', 'ing-shb-hediye-kapak'));
    const d = dugme('ing-shb-kart ing-shb-hediye', 'Hediyeyi aç', () => void hediyeAc(d, kelimeId), h('span.ing-shb-resim', {}, icerik, kutu));
    d.dataset.cevap = 'hediye';
    return d;
  }

  async function hediyeAc(d: HTMLElement, kelimeId: string) {
    if (!bekliyor || !acik) return;
    bekliyor = false;
    delete ortu.dataset.bekliyor;
    ipucuKur(undefined);
    sus();
    tik.yapis();
    d.classList.add('ing-acik');
    kutla(d);
    gorunus.hal('sevin');
    await bekle(450);
    if (!acik) return;
    const soz = DOSTLAR[karakter].hatirla[kelimeId];
    if (soz && hatira?.cevap === kelimeId) yaz(soz.en, soz.tr);
    else yaz(DOSTLAR[karakter].hediye.ver.en, DOSTLAR[karakter].hediye.ver.tr);
    // sevdiği şeyi hatırlayan karakter onu söyler ("You like apples!"), sonra "This is for you!"
    const sesler = [`en/w-${kelimeId}`, ...(soz && hatira?.cevap === kelimeId ? [hatirlaSesi(karakter, kelimeId)] : []), hediyeVerSesi(karakter)];
    if (!(await soyle(...sesler))) return;
    yaz(DOSTLAR[karakter].hediye.ver.en, DOSTLAR[karakter].hediye.ver.tr);
    await sonraki();
  }

  async function sonraki() {
    await bekle(350);
    if (!acik) return;
    no++;
    if (no < turlar.length) { void sor(); return; }
    // veda: noktalar dolar, kalp bir dilim dolar (dolduysa "We are best friends!"), karakter el sallar
    noktalar.querySelectorAll('i').forEach((n) => n.classList.add('ing-dolu'));
    cevaplar.replaceChildren();
    if (dostlar) {
      const once = dost.kalp;
      dost = sohbetBitti(dost, bolum);
      dostYaz(karakter, dost);
      if (dost.kalp > once) { kalp.doldur(dost.kalp); tik.yapis(); }
      ortu.dataset.kalp = String(dost.kalp);
      if (dost.kalp >= KALP_DILIMI && once < KALP_DILIMI) {
        yaz(DOSTLAR[karakter].dost.en, DOSTLAR[karakter].dost.tr);
        gorunus.hal('dans');
        tik.konfeti(true);
        if (!(await soyle(dostSesi(karakter)))) return;
      }
    }
    yaz(k.kapanis.en, k.kapanis.tr);
    kutla(gorunus.el);
    ortu.dataset.bitti = '1';
    gorunus.hal('selam');
    if (!(await soyle(kapanisSesi(k)))) return;
    await bekle(500);
    kapan();
  }

  void (async () => {
    yaz(k.acilis.en, k.acilis.tr);
    gorunus.hal('sevin');
    if (!(await soyle(acilisSesi(k)))) return;
    // karakter çocuğu hatırlar: geçen sohbetteki seçimi ("You like apples!"); hediye bölümünde kutudan çıkınca söyler
    if (hatira) ortu.dataset.hatira = hatira.cevap;
    if (hatira && bolum !== 'hediye') {
      yaz(hatira.soz.en, hatira.soz.tr);
      gorunus.hal('sevin');
      if (!(await soyle(hatirlaSesi(karakter, hatira.cevap)))) return;
    }
    if (bolum === 'oyun') {
      yaz(DOSTLAR[karakter].oyun.giris.en, DOSTLAR[karakter].oyun.giris.tr);
      if (!(await soyle(oyunGirisSesi(karakter)))) return;
    }
    void sor();
  })();
}
