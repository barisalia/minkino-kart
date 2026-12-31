// Aşama 3 · Kino ile Lokum'un Piknik Masası — Parça–Bütün (iki farklı paylaşım keşfi).
// Mandalinaları sürükle veya kâseye dokun; canlı sayı blokları kâselerin altında belirir;
// tek tarafa verilirse Lokum şaşırır; iki farklı paylaşım bulununca ikisi birlikte dilim yer!
import { PIKNIK, rakamResmi, fonEl, resimEl } from './varliklar';
import { cSes, mSes, type SesKaynagi } from './ses';
import { ipucuKur, ogeParlat, salla, yildizSac } from './efekt';
import type { AsamaBaglami } from './asama-tahta';

export function asamaPiknikKur({ alan, yas, ses, tekrarKaydet, bitti }: AsamaBaglami): () => void {
  const toplam = yas <= 3 ? 3 : yas === 4 ? 4 : 5;
  const bulunanlar: [number, number][] = [];
  let kapali = false;
  let kilitli = false;
  let kinoAdet = 0;
  let lokumAdet = 0;
  let sonSoz: SesKaynagi[] = [];
  const zamanlar = new Set<number>();
  const sonra = (ms: number, fn: () => void) => {
    const id = window.setTimeout(() => { zamanlar.delete(id); if (!kapali) fn(); }, ms);
    zamanlar.add(id);
  };

  const sahne = document.createElement('div');
  sahne.className = 'bs-sahne bs-piknik';
  sahne.append(fonEl(PIKNIK.fon));

  // Üst orta: Bulunan iki farklı paylaşımı hatırlatan sıcak ahşap pano!
  const pano = document.createElement('div');
  pano.className = 'bs-p-pano';
  const panoBas = document.createElement('div');
  panoBas.className = 'bs-p-pano-toplam';
  panoBas.append(resimEl(rakamResmi(toplam)), resimEl(PIKNIK.mandalina));
  const panoSlotlari = [0, 1].map(() => {
    const s = document.createElement('div');
    s.className = 'bs-p-pano-slot';
    s.textContent = '? + ?';
    return s;
  });
  pano.append(panoBas, ...panoSlotlari);

  // Masanın arkasındaki Kino ve Lokum katmanı
  const karakterKat = document.createElement('div');
  karakterKat.className = 'bs-p-arka';

  const kinoEl = document.createElement('div');
  kinoEl.className = 'bs-p-dost bs-p-kino';
  const kinoBekle = resimEl(PIKNIK.kinoBekle, 'bs-poz');
  const kinoSevin = resimEl(PIKNIK.kinoSevin, 'bs-poz');
  kinoSevin.hidden = true;
  const kinoYeKare = PIKNIK.kinoYe.map(src => { const i = resimEl(src, 'bs-poz'); i.hidden = true; return i; });
  kinoEl.append(kinoBekle, kinoSevin, ...kinoYeKare);

  const lokumEl = document.createElement('div');
  lokumEl.className = 'bs-p-dost bs-p-lokum';
  const lokumBekle = resimEl(PIKNIK.lokumBekle, 'bs-poz');
  const lokumSevin = resimEl(PIKNIK.lokumSevin, 'bs-poz');
  const lokumSaskin = resimEl(PIKNIK.lokumSaskin, 'bs-poz');
  lokumSevin.hidden = true;
  lokumSaskin.hidden = true;
  const lokumYeKare = PIKNIK.lokumYe.map(src => { const i = resimEl(src, 'bs-poz'); i.hidden = true; return i; });
  lokumEl.append(lokumBekle, lokumSevin, lokumSaskin, ...lokumYeKare);

  karakterKat.append(kinoEl, lokumEl);

  // Kâseler ve ortadaki mandalinalar
  const kaseKinoBtn = document.createElement('button');
  kaseKinoBtn.type = 'button';
  kaseKinoBtn.className = 'bs-p-kase bs-p-kase-kino';
  kaseKinoBtn.setAttribute('aria-label', 'Kino’nun kâsesine koy');
  const kaseKinoIc = document.createElement('div');
  kaseKinoIc.className = 'bs-p-kase-ic';
  const kaseKinoSayi = document.createElement('div');
  kaseKinoSayi.className = 'bs-p-sayi';
  kaseKinoBtn.append(resimEl(PIKNIK.kaseKino, 'bs-p-kase-resim'), kaseKinoIc, kaseKinoSayi);

  const kaseLokumBtn = document.createElement('button');
  kaseLokumBtn.type = 'button';
  kaseLokumBtn.className = 'bs-p-kase bs-p-kase-lokum';
  kaseLokumBtn.setAttribute('aria-label', 'Lokum’un kâsesine koy');
  const kaseLokumIc = document.createElement('div');
  kaseLokumIc.className = 'bs-p-kase-ic';
  const kaseLokumSayi = document.createElement('div');
  kaseLokumSayi.className = 'bs-p-sayi';
  kaseLokumBtn.append(resimEl(PIKNIK.kaseLokum, 'bs-p-kase-resim'), kaseLokumIc, kaseLokumSayi);

  const ortaAlan = document.createElement('div');
  ortaAlan.className = 'bs-p-orta';

  sahne.append(karakterKat, pano, kaseKinoBtn, ortaAlan, kaseLokumBtn);
  alan.replaceChildren(sahne);

  const tekrar = () => { if (!kapali && sonSoz.length) void ses.soyle(sonSoz); };
  tekrarKaydet(tekrar);

  let aktifHedef: () => HTMLElement | null = () => kaseKinoBtn;
  const ipucu = ipucuKur(sahne, () => aktifHedef(), () => ses.konusuyorMu(), 10000);

  function dostDurumu(hal: 'bekle' | 'sevin' | 'saskin') {
    kinoYeKare.forEach(i => { i.hidden = true; });
    lokumYeKare.forEach(i => { i.hidden = true; });
    kinoBekle.hidden = hal === 'sevin';
    kinoSevin.hidden = hal !== 'sevin';
    lokumBekle.hidden = hal !== 'bekle';
    lokumSevin.hidden = hal !== 'sevin';
    lokumSaskin.hidden = hal !== 'saskin';
  }

  function kaseGuncelle() {
    kaseKinoIc.replaceChildren();
    for (let i = 0; i < kinoAdet; i++) kaseKinoIc.append(resimEl(PIKNIK.mandalina, 'bs-p-kucuk-m'));
    kaseLokumIc.replaceChildren();
    for (let i = 0; i < lokumAdet; i++) kaseLokumIc.append(resimEl(PIKNIK.mandalina, 'bs-p-kucuk-m'));

    kaseKinoSayi.replaceChildren();
    if (kinoAdet > 0) kaseKinoSayi.append(resimEl(rakamResmi(kinoAdet)));
    kaseLokumSayi.replaceChildren();
    if (lokumAdet > 0) kaseLokumSayi.append(resimEl(rakamResmi(lokumAdet)));
  }

  function ortaKur() {
    ortaAlan.replaceChildren();
    const kalan = toplam - kinoAdet - lokumAdet;
    for (let i = 0; i < kalan; i++) {
      const m = document.createElement('button');
      m.type = 'button';
      m.className = 'bs-p-mandalina';
      m.setAttribute('aria-label', 'Mandalina sürükle');
      m.append(resimEl(PIKNIK.mandalina));

      // Sürükle-bırak desteği (hem sürükleyerek hem kâseye dokunarak oynanır!)
      m.onpointerdown = (ev) => {
        if (kapali || kilitli || !ev.isPrimary) return;
        ev.preventDefault();
        const r = m.getBoundingClientRect();
        const hayalet = resimEl(PIKNIK.mandalina, 'bs-p-hayalet');
        hayalet.style.width = r.width + 'px';
        hayalet.style.height = r.height + 'px';
        hayalet.style.left = ev.clientX + 'px';
        hayalet.style.top = ev.clientY + 'px';
        document.body.append(hayalet);
        m.style.opacity = '0.25';
        const basX = ev.clientX, basY = ev.clientY;
        let tasindi = false;

        const ustunde = (x: number, y: number, el: HTMLElement) => {
          const b = el.getBoundingClientRect();
          return x >= b.left - 24 && x <= b.right + 24 && y >= b.top - 24 && y <= b.bottom + 24;
        };

        const hareket = (e: PointerEvent) => {
          if (Math.hypot(e.clientX - basX, e.clientY - basY) > 10) tasindi = true;
          hayalet.style.left = e.clientX + 'px';
          hayalet.style.top = e.clientY + 'px';
          kaseKinoBtn.classList.toggle('hedef-parla', ustunde(e.clientX, e.clientY, kaseKinoBtn));
          kaseLokumBtn.classList.toggle('hedef-parla', ustunde(e.clientX, e.clientY, kaseLokumBtn));
        };
        const birak = (e: PointerEvent) => {
          window.removeEventListener('pointermove', hareket);
          window.removeEventListener('pointerup', birak);
          window.removeEventListener('pointercancel', birak);
          hayalet.remove();
          m.style.opacity = '';
          kaseKinoBtn.classList.remove('hedef-parla');
          kaseLokumBtn.classList.remove('hedef-parla');
          if (ustunde(e.clientX, e.clientY, kaseKinoBtn)) kaseyeAt('kino');
          else if (ustunde(e.clientX, e.clientY, kaseLokumBtn)) kaseyeAt('lokum');
          else if (!tasindi) kaseyeAt(kinoAdet <= lokumAdet ? 'kino' : 'lokum');
        };
        window.addEventListener('pointermove', hareket);
        window.addEventListener('pointerup', birak);
        window.addEventListener('pointercancel', birak);
      };
      ortaAlan.append(m);
    }
  }

  function sifirlaTur() {
    kinoAdet = 0;
    lokumAdet = 0;
    kilitli = false;
    dostDurumu('bekle');
    kaseGuncelle();
    ortaKur();
    aktifHedef = () => (bulunanlar.length === 0 ? kaseKinoBtn : kaseLokumBtn);
  }

  function afiyetOlsunOynat() {
    let kare = 0;
    const cal = () => {
      if (kapali) return;
      kinoBekle.hidden = true; kinoSevin.hidden = true;
      lokumBekle.hidden = true; lokumSevin.hidden = true; lokumSaskin.hidden = true;
      const idx = kare % 6;
      kinoYeKare.forEach((im, i) => { im.hidden = i !== idx; });
      lokumYeKare.forEach((im, i) => { im.hidden = i !== idx; });
      kare++;
      if (kare < 12) sonra(180, cal);
    };
    cal();
  }

  function kaseyeAt(taraf: 'kino' | 'lokum') {
    if (kapali || kilitli) return;
    if (kinoAdet + lokumAdet >= toplam) return;
    if (taraf === 'kino') kinoAdet++; else lokumAdet++;
    const sayi = taraf === 'kino' ? kinoAdet : lokumAdet;
    const hedefKase = taraf === 'kino' ? kaseKinoBtn : kaseLokumBtn;
    ses.hop();
    ses.nota(kinoAdet + lokumAdet);
    kaseGuncelle();
    ortaKur();
    ogeParlat(sahne, hedefKase, 5);
    void ses.soyle(cSes('say_' + sayi));
    ipucu.sıfırla();

    if (kinoAdet + lokumAdet < toplam) {
      aktifHedef = () => (kinoAdet === 0 ? kaseKinoBtn : lokumAdet === 0 ? kaseLokumBtn : kaseKinoBtn);
      return;
    }

    // Hepsi dağıtıldı — pedagojik kontrol!
    kilitli = true;
    aktifHedef = () => null;

    if (kinoAdet === 0 || lokumAdet === 0) {
      // Komik tepki: bir arkadaşı boş bıraktı!
      dostDurumu('saskin');
      ses.yanlis();
      salla(lokumAdet === 0 ? kaseLokumBtn : kaseKinoBtn);
      void ses.soyle(mSes(124)).then(() => sonra(550, () => { sifirlaTur(); ipucu.sıfırla(); }));
      return;
    }

    const ayni = bulunanlar.some(([k, l]) => k === kinoAdet && l === lokumAdet);
    if (ayni) {
      ses.yanlis();
      salla(panoSlotlari[0]);
      void ses.soyle(mSes(123)).then(() => sonra(600, () => { sifirlaTur(); ipucu.sıfırla(); }));
      return;
    }

    // YENİ BİR PAYLAŞIM KEŞFEDİLDİ!
    const sira = bulunanlar.length;
    bulunanlar.push([kinoAdet, lokumAdet]);
    const slot = panoSlotlari[sira];
    slot.replaceChildren(
      resimEl(rakamResmi(kinoAdet), 'bs-p-slot-r'),
      Object.assign(document.createElement('span'), { textContent: '+' }),
      resimEl(rakamResmi(lokumAdet), 'bs-p-slot-r'),
    );
    slot.classList.add('dolu');
    dostDurumu('sevin');
    ses.alkis();
    ogeParlat(sahne, slot, 10);

    if (bulunanlar.length < 2) {
      sonSoz = [mSes(122)];
      void ses.soyle([mSes(358), mSes(122)]).then(() => {
        sonra(600, () => { sifirlaTur(); ipucu.sıfırla(); });
      });
    } else {
      // İKİ FARKLI PAYLAŞIM TAMAM — 6 kare mandalina yeme finali!
      afiyetOlsunOynat();
      const pr = pano.getBoundingClientRect();
      yildizSac(sahne, pr.left + pr.width / 2, pr.bottom + 40, 14);
      void ses.soyle([mSes(125), mSes(359)]).then(() => sonra(900, bitti));
    }
  }

  kaseKinoBtn.onclick = () => kaseyeAt('kino');
  kaseLokumBtn.onclick = () => kaseyeAt('lokum');

  sifirlaTur();
  sonSoz = [mSes(121)];
  void ses.soyle(sonSoz).then(() => { if (!kapali) ipucu.sıfırla(); });

  return () => {
    kapali = true;
    zamanlar.forEach(clearTimeout);
    ipucu.kapat();
    ses.sustur();
    sahne.remove();
  };
}
