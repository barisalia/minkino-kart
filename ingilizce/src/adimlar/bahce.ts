/**
 * Hayvanat Bahçesi (Çiftlik adasının 3. dersi, "99 hayvan"): altı bölüm (deniz, kuşlar, böcekler, orman, vahşi doğa,
 * yavrular). Her bölümde Polly bölümün adını söyler ("The sea!"), hayvanlar sırayla belirir ve adları söylenir; sonra Polly
 * bir iki hayvanı sorar ("Where is the octopus?"), çocuk bulur. Bölümler arası çocuk istediği hayvana dokunup adını duyar.
 * Sonunda derslerde tanıdığı bütün hayvanlar dalga dalga ekrana dolar, sayaç tanınan hayvanları sayar.
 *
 * Fonlar (Astra, Paket 16): `sahne/bahce-<grup>`; gelene kadar bölümün açık renginde düz bir sahne.
 */
import { h, TEST_MODU } from '../../../src/ui/dom';
import { HAYVAN_BOLUMLERI, HAYVAN_DERSI_1, HAYVAN_DERSI_2, kelimeBul, type Kelime } from '../icerik';
import { DUGME, cikartmaResmi, dugme, hareket, ipucuKur, isaret, kareZipla, kareleriHazirla, kutla, salla, sesVeAd } from '../kit';
import type { BahceBolumu } from '../plan';
import { konusmaDuyulur, sesHazirla, sus, tik } from '../ses';
import { karistir } from '../plan';
import './bahce.css';
import { resim } from '../varlik';
import { balonYaz, elleTekrar, oyunDuzeni, ovgu, soruBalonu, yasam, type AdimKurucu } from './ortak';

export const bahceKur: AdimKurucu<'bahce'> = (b, a) => {
  const y = yasam();
  const tekrarKaydi = elleTekrar(y);
  let gosterilen: Kelime | undefined;
  let bolumNo = 0, asama: 'tanit' | 'kesif' | 'sor' | 'yanit' | 'serbest' | 'bitti' = 'tanit', soruNo = 0, yanlis = 0;
  let ciftTekrar: (() => void) | undefined;
  const ziyaretler = new Map<string, Kelime>();
  const serit = h('div.ing-bahce-serit');
  const cipler = a.bolumler.map((x, i) => {
    const ilk = x.hayvanlar[0];
    const c = h('span.ing-bahce-cip', {}, ilk ? cikartmaResmi(ilk) : '', h('b', {}, x.tr));
    c.style.setProperty('--renk', x.renk);
    c.style.setProperty('--n', String(i));
    return c;
  });
  serit.append(...cipler);
  const alan = h('div.ing-bahce-alan');
  const izgara = h('div.ing-bahce-izgara');
  const ad = h('p.ing-bahce-ad', { lang: 'en-US' });
  // Polly ve Ceren yan sütunda (öbür oyunlar gibi); Polly'ye dokununca soru yinelenir
  const { masa } = oyunDuzeni(b.alan, 'ing-bahce', tekrar);
  alan.append(izgara);
  // 21 Kasım (Barış: "koca ekranda ufacık, mobilde neredeyse görünmüyor"): soru balonu ve hayvanın adı ayrı satır
  // kaplamaz, sahnenin göğüne biner; sahne bütün alanı alır, hayvanlar ızgarayı doldurur
  masa.append(serit, alan);
  const balon = soruBalonu(masa);
  alan.append(balon, ad);
  let dugmeler: HTMLButtonElement[] = [];
  let resimliSoru = false;

  const bolum = (): BahceBolumu => a.bolumler[bolumNo];
  const sayfaBoyu = b.yas === '2-3' ? 4 : b.yas === '4' ? 6 : 8;
  let sayfa = 0, tanitimNo = 0;
  const once = dugme('ing-bahce-sayfa-dugme', 'Önceki hayvanlar', () => kesfet(sayfa - 1), h('span', { html: DUGME.onceki }));
  const ileri = dugme('ing-bahce-sayfa-dugme', 'Sonraki hayvanlar', () => kesfet(sayfa + 1), h('span', { html: DUGME.sonraki }));
  const sayfaAdi = h('span.ing-bahce-sayfa-adi');
  const oyna = dugme('ing-bahce-oyna od-genis', 'Hayvanları dinle ve bul', () => {
    if (asama !== 'kesif' && asama !== 'tanit') return;
    tanitimNo++; ipucuKur(undefined); sus(); void soruSor();
  }, isaret('oynat'), 'Oyna');
  const gezin = h('nav.ing-bahce-gezin', { 'aria-label': 'Bu yaşam alanının hayvanları' }, once, sayfaAdi, ileri, oyna);
  gezin.hidden = true;
  alan.append(gezin);
  function sayfalariKur(n: number) {
    const grup = bolum().hayvanlar;
    const adet = Math.ceil(grup.length / sayfaBoyu);
    sayfa = Math.min(adet - 1, Math.max(0,n));
    once.disabled = sayfa === 0;
    ileri.disabled = sayfa === adet - 1;
    sayfaAdi.textContent = (sayfa + 1) + ' / ' + adet;
    const gorunen = grup.slice(sayfa * sayfaBoyu, (sayfa + 1) * sayfaBoyu);
    sesHazirla(gorunen.map(w => 'en/w-' + w.id));
    return gorunen;
  }
  function kesfet(sayfaNo: number) {
    if (asama !== 'tanit' && asama !== 'kesif') return;
    tanitimNo++;
    sus();
    asama = 'kesif';
    gosterilen = undefined;
    ad.replaceChildren();
    hayvanlariDiz(sayfalariKur(sayfaNo), true);
    // gezen çocuk burada kalmasın: beklerse el "Oyna"yı gösterir
    ipucuKur(() => (asama === 'kesif' ? oyna : null), 5000);
  }
  const adYaz = (w: Kelime) => {
    gosterilen = w;
    ad.replaceChildren(h('strong', {}, w.en), h('small', {}, w.tr));
    ad.classList.remove('ing-geldi'); void ad.offsetWidth; ad.classList.add('ing-geldi');
  };

  /** `serpme`: soruda iki–dört hayvan sahneye serpilir (tek sıra, biri yukarıda biri aşağıda), daha büyük dururlar */
  function hayvanlariDiz(hayvanlar: Kelime[], gorunur: boolean, serpme = false) {
    izgara.classList.remove('ing-sevinc');
    izgara.classList.toggle('ing-serpme', serpme);
    izgara.dataset.adet = String(hayvanlar.length);
    const sutun = serpme || hayvanlar.length <= 3 ? hayvanlar.length : Math.ceil(hayvanlar.length / 2);
    izgara.style.setProperty('--sutun', String(sutun));
    izgara.style.setProperty('--sira', String(Math.ceil(hayvanlar.length / sutun)));
    kareleriHazirla(hayvanlar);
    dugmeler = hayvanlar.map((w, i) => {
      const d = h('button.ing-bahce-hayvan', { type: 'button', 'aria-label': `${w.en}, ${w.tr}` }, cikartmaResmi(w)) as HTMLButtonElement;
      d.dataset.kelime = w.id;
      d.style.setProperty('--n', String(i));
      d.addEventListener('click', () => void dokun(w, d));
      if (gorunur) d.classList.add('ing-belirdi');
      return d;
    });
    izgara.replaceChildren(...dugmeler);
  }

  /** Sorulacak hayvanlar ilk sayfada: çocuk yalnız adını az önce duyduğu hayvanı arar. Öbür sayfalar oklarla gezilir. */
  function sirala(x: BahceBolumu) {
    const sorulan = new Set(x.sorular.map((w) => w.id));
    const oteki = karistir(x.hayvanlar.filter((w) => !sorulan.has(w.id)), Math.random);
    const ilk = karistir([...x.sorular, ...oteki.slice(0, Math.max(0, sayfaBoyu - x.sorular.length))], Math.random);
    x.hayvanlar = [...ilk, ...x.hayvanlar.filter((w) => !ilk.includes(w))];
  }

  async function bolumAc(giris?: string) {
    const x = bolum();
    sirala(x);
    sesHazirla(['en/g-bahce-' + x.grup, ...x.sorular.flatMap(w => [
      'en/q-' + w.id, 'en/c-' + w.id, 'efekt/' + w.id,
    ])]);
    asama = 'tanit'; soruNo = 0; gosterilen = undefined;
    cipler.forEach((c, i) => { c.classList.toggle('ing-simdi', i === bolumNo); c.classList.toggle('ing-tamam', i < bolumNo); });
    const fon = resim(`sahne/bahce-${x.grup}`);
    alan.style.backgroundImage = fon ? `url("${fon}")` : '';
    alan.style.setProperty('--renk', x.renk);
    alan.classList.toggle('ing-fonlu', !!fon);
    balon.classList.remove('ing-gorunur');
    ad.replaceChildren();
    gezin.hidden = false;
    const buTanitim = ++tanitimNo;
    const ilkSayfa = sayfalariKur(0);
    // hayvanlar sahneyle birlikte gelir (boş alan beklemez); adı söylenen parlar
    hayvanlariDiz(ilkSayfa, true);
    alan.classList.remove('ing-geldi'); void alan.offsetWidth; alan.classList.add('ing-geldi');
    if (giris && !(await y.soyle(giris))) return;
    if (tanitimNo !== buTanitim) return;
    if (!(await y.soyle(`en/g-bahce-${x.grup}`))) return;
    if (tanitimNo !== buTanitim) return;
    for (let i = 0; i < ilkSayfa.length; i++) {
      const d = dugmeler[i], w = ilkSayfa[i];
      d.classList.add('ing-belirdi', 'ing-parliyor');
      adYaz(w);
      if (!(await y.soyle('en/w-' + w.id)) || tanitimNo !== buTanitim) return;
      if (!(await tekrarKaydi.bekle()) || tanitimNo !== buTanitim) return;
      d.classList.remove('ing-parliyor');
    }
    ad.replaceChildren();
    await soruSor();
  }

  async function soruSor() {
    const x = bolum();
    if (soruNo >= x.sorular.length) { await sonraki(); return; }
    const w = x.sorular[soruNo];
    asama = 'sor'; yanlis = 0; resimliSoru = false; gezin.hidden = true;
    const diger = karistir(x.hayvanlar.filter(h => h.id !== w.id), Math.random);
    const adet = b.yas === '2-3' ? 2 : b.yas === '4' ? 3 : 4;
    hayvanlariDiz(karistir([w, ...diger.slice(0, adet - 1)], Math.random), true, true);
    ad.replaceChildren(); // ad ile soru balonu aynı yerde: soru gelince ad kalkar
    balonYaz(balon, `Where is the ${w.en}?`);
    sessizSoru(w);
    if (TEST_MODU) izgara.dataset.hedef = w.id;
    if (!(await y.soyle(`en/q-${w.id}`)) || asama !== 'sor' || x.sorular[soruNo] !== w) return;
    ipucuKur(() => dugmeler.find((d) => d.dataset.kelime === w.id), 5000, () => { yanlis ||= 1; });
  }

  async function dokun(w: Kelime, d: HTMLButtonElement) {
    if (asama === 'bitti') return;
    if (asama !== 'sor') {
      if ((asama === 'tanit' || asama === 'kesif') && d.classList.contains('ing-belirdi')) {
        if (asama === 'tanit') kesfet(sayfa);
        const secilen = dugmeler.find(el => el.dataset.kelime === w.id)!;
        ziyaretler.set(bolum().grup, w);
        tik.dokun(); void kareZipla(secilen, w); adYaz(w);
        // Hızlı iki dokunuşta eski hayvanın gecikmiş sesi yeni seçimi kesmesin.
        void y.soyle('en/w-' + w.id);
      }
      return;
    }
    const hedef = bolum().sorular[soruNo];
    if (w.id !== hedef.id) {
      if (yanlis === 0) b.hata();
      yanlis++;
      salla(d);
      asama = 'yanit';
      if (!(await y.soyle(`en/w-${w.id}`, `en/q-${hedef.id}`))) return;
      if (yanlis >= 2) dugmeler.find((x) => x.dataset.kelime === hedef.id)?.classList.add('ing-parla');
      asama = 'sor';
      return;
    }
    asama = 'yanit';
    if (yanlis > 0 || !resimliSoru) b.cevap(w.id, yanlis === 0);
    sus();
    ipucuKur(undefined);
    d.classList.remove('ing-parla');
    d.classList.add('ing-bulundu');
    izgara.classList.add('ing-sevinc');
    void kareZipla(d, w); kutla(d); adYaz(w);
    balon.classList.remove('ing-gorunur');
    if (soruNo % 2 === 0) void hareket('polly', 'sevin');
    // bulunan hayvan önce kendi sesini çıkarır, sonra Polly sevinir
    if (!(await sesVeAd(w, y.soyle, 'en/g-yes', `en/c-${w.id}`))) return;
    soruNo++;
    await soruSor();
  }

  async function sonraki() {
    asama = 'serbest';
    if (!(await y.dur(500))) return;
    bolumNo++;
    if (bolumNo < a.bolumler.length) { await bolumAc(); return; }
    await siraliCift();
  }

  /** Son iki tanıdık hayvan: duyulan sırayla ikisini bul. Tamamlanan seçim yerinde kalır. */
  async function siraliCift() {
    const diger = a.bolumler.filter(x => x.sorular.length && !ziyaretler.has(x.grup))
      .map(x => karistir(x.sorular, Math.random)[0]);
    const karisik = [...karistir([...ziyaretler.values()], Math.random), ...karistir(diger, Math.random)];
    const cift = karisik.slice(0, 2);
    const adaylar = karisik.slice(0, b.yas === '2-3' ? 2 : b.yas === '4' ? 3 : 4);
    if (cift.length < 2) { await final(); return; }
    asama = 'serbest';
    gezin.hidden = true;
    ad.replaceChildren();
    balonYaz(balon, 'Dinle ve sırayla dokun');
    izgara.dataset.adet = String(adaylar.length);
    izgara.classList.remove('ing-sevinc');
    izgara.classList.add('ing-serpme');
    izgara.style.setProperty('--sutun', String(adaylar.length));
    izgara.style.setProperty('--sira', '1');
    let sira = 0, kilit = true, hata = false, dinleme = 0;
    const gosterilen = new Set<string>();
    const dinlet = async () => {
      const no = ++dinleme;
      kilit = true;
      izgara.dataset.dinlendi = 'false';
      const kalan = b.yas === '2-3' ? [cift[sira]] : cift.slice(sira);
      for (const w of kalan) {
        const el = kartlar.find(d => d.dataset.kelime === w.id)!;
        const goster = !konusmaDuyulur();
        if (b.yas === '2-3' || goster) {
          kutla(el);
          gosterilen.add(w.id);
        }
        if (goster) el.classList.add('ing-bahce-dinlenen');
        if (!(await y.soyle('en/w-' + w.id)) || no !== dinleme) return;
        if (goster && !(await y.dur(850))) return;
        el.classList.remove('ing-bahce-dinlenen');
        if (!(await y.dur(240)) || no !== dinleme) return;
      }
      if (TEST_MODU) izgara.dataset.hedef = cift[sira].id;
      kilit = false;
      izgara.dataset.dinlendi = 'true';
      ipucuKur(() => kartlar.find((d) => d.dataset.kelime === cift[sira]?.id && !d.disabled), 5000, () => { hata = true; });
    };
    const kartlar = karistir(adaylar, Math.random).map(w => {
      const d = dugme('ing-bahce-hayvan ing-belirdi', w.en, async () => {
        if (kilit || d.disabled) return;
        kilit = true;
        if (w.id !== cift[sira].id) {
          if (!hata) b.hata();
          hata = true; salla(d); await dinlet(); return;
        }
        ipucuKur(undefined);
        if (hata || !gosterilen.has(w.id)) b.cevap(w.id, !hata);
        hata = false; d.disabled = true; d.classList.add('ing-bulundu');
        void kareZipla(d, w); kutla(d);
        if (!(await y.soyle('en/w-' + w.id))) return;
        sira++;
        if (sira === cift.length) {
          b.hatirlananCift?.(cift);
          izgara.classList.add('ing-sevinc');
          ciftTekrar = undefined; delete izgara.dataset.cift; await final();
        } else if (b.yas === '2-3') {
          await dinlet();
        } else {
          if (TEST_MODU) izgara.dataset.hedef = cift[sira].id;
          kilit = false;
          ipucuKur(() => kartlar.find((x) => x.dataset.kelime === cift[sira]?.id && !x.disabled), 5000, () => { hata = true; });
        }
      }, cikartmaResmi(w));
      d.dataset.kelime = w.id;
      return d;
    });
    kartlar.forEach((d, i) => d.style.setProperty('--n', String(i)));
    kareleriHazirla(adaylar);
    izgara.dataset.cift = 'true';
    izgara.replaceChildren(...kartlar);
    ciftTekrar = () => { if (!kilit) void dinlet(); };
    await dinlet();
  }

  /** Kapanış: derslerde tanınan bütün hayvanlar dalga dalga gelir, sayaç tanınan hayvanları sayar */
  async function final() {
    asama = 'bitti';
    cipler.forEach((c) => { c.classList.remove('ing-simdi'); c.classList.add('ing-tamam'); });
    balon.classList.remove('ing-gorunur');
    ad.replaceChildren();
    const hepsi = [...HAYVAN_DERSI_1, ...HAYVAN_DERSI_2, ...HAYVAN_BOLUMLERI.flatMap((x) => x.hayvanlar)]
      .map((id) => kelimeBul(id)).filter((w): w is Kelime => !!w && !!resim(`kelime/${w.id}`));
    const sayac = h('strong.ing-bahce-sayac', {}, '0');
    const duvar = h('div.ing-bahce-duvar', {}, ...hepsi.map((w, i) => { const s = h('span', {}, cikartmaResmi(w)); s.style.setProperty('--n', String(i)); return s; }));
    alan.classList.add('ing-final');
    alan.style.backgroundImage = '';
    // duvar ızgaranın tek hücresine sıkışmasın: ızgara düz kutuya döner, duvar bütün alanı kaplar
    izgara.style.removeProperty('--sutun'); izgara.style.removeProperty('--sira');
    izgara.classList.remove('ing-serpme', 'ing-sevinc');
    izgara.dataset.adet = 'duvar';
    izgara.replaceChildren(duvar);
    masa.append(h('div.ing-bahce-sayac-yer', {}, sayac, h('small', {}, 'animals')));
    // sayaç hayvanların gelişiyle birlikte sayar
    const sure = TEST_MODU ? 50 : 2600;
    const bas = performance.now();
    await new Promise<void>((bitti) => {
      const say = () => {
        const n = Math.min(hepsi.length, Math.round(((performance.now() - bas) / sure) * hepsi.length));
        sayac.textContent = String(n);
        if (n >= hepsi.length || !y.acik) bitti(); else requestAnimationFrame(say);
      };
      requestAnimationFrame(say);
    });
    if (!y.acik) return;
    kutla(sayac);
    void hareket('polly', 'sevin');
    if (!(await y.soyle(ovgu()))) return;
    if (!(await y.dur(500))) return;
    b.bitti();
  }

  function sessizSoru(w: Kelime) {
    if (!konusmaDuyulur() && !resimliSoru) {
      resimliSoru = true;
      balon.prepend(cikartmaResmi(w, 'ing-bahce-soru-resmi'));
    }
  }
  function tekrar() {
    if (ciftTekrar) { ciftTekrar(); return; }
    if ((asama === 'tanit' || asama === 'kesif') && gosterilen) {
      tekrarKaydi.dinle('en/w-' + gosterilen.id + '-yavas');
      return;
    }
    if (asama === 'sor') {
      const w = bolum().sorular[soruNo];
      sessizSoru(w);
      void y.soyle('en/q-' + w.id);
    }
  }
  b.tekrarla(tekrar);
  void (async () => {
    if (!a.bolumler.length) { b.bitti(); return; }
    await bolumAc(b.ilkKez('bahce') ? 'tr/c-bahce-giris' : undefined);
  })();
  return () => { ipucuKur(undefined); y.kapat(); };
};
