// Aşama 1 · Ceren Öğretmen'in Tahtası — gerçek sınıf düzeni, öğretmen ciddiyeti, 3 etkileşimli adım:
//   1) Tahtada Birlikte Sayalım (1'e 1 eşleme + nicelik kavrama)
//   2) Sıra Sende: Sepetten Tahtaya Kur (gerçek kurma + fazla/eksik öz-düzeltme)
//   3) Tahtaya Tebeşirle Yaz (gerçek tebeşir çizgisi + toz parıltısı)
import { CEREN, BAHCE, PIKNIK, DUGME, rakamResmi, fonEl, resimEl } from './varliklar';
import { cSes, mSes, type SesKaynagi, type SesMotoru } from './ses';
import { cerenOgretmenKur } from './ceren-sahne';
import { ipucuKur, ogeParlat, salla, yildizSac } from './efekt';
import { rakamAtolyesi } from '../rakam';

export interface AsamaBaglami {
  alan: HTMLElement;
  yas: number;
  ses: SesMotoru;
  tekrarKaydet: (fn: () => void) => void;
  bitti: () => void;
}

export function asamaTahtaKur({ alan, yas, ses, tekrarKaydet, bitti }: AsamaBaglami): () => void {
  const sayHedef = yas <= 3 ? 3 : yas === 4 ? 4 : 5;
  const kurHedef = yas <= 3 ? 3 : yas === 4 ? 5 : 6;
  const havuzAdet = kurHedef + 3; // Çocuk durmayı gerçekten sayarak seçsin diye hedeften fazla meyve var!

  let kapali = false;
  let aktifAdim: 1 | 2 | 3 = 1;
  let sonSoz: SesKaynagi[] = [];
  const zamanlar = new Set<number>();
  const sonra = (ms: number, fn: () => void) => {
    const id = window.setTimeout(() => { zamanlar.delete(id); if (!kapali) fn(); }, ms);
    zamanlar.add(id);
  };

  const sahne = document.createElement('div');
  sahne.className = 'bs-sahne bs-sinif';
  sahne.append(fonEl(CEREN.sinif));

  // Büyük, ahşap çerçeveli yeşil sınıf tahtası — pencereye ve bayraklara binmeden duvarın merkez-solunda.
  const tahta = document.createElement('div');
  tahta.className = 'bs-tahta';

  const tahtaUst = document.createElement('div');
  tahtaUst.className = 'bs-tahta-ust';
  const adimBaslik = document.createElement('span');
  adimBaslik.className = 'bs-tahta-etiket';
  const adimNoktalar = document.createElement('div');
  adimNoktalar.className = 'bs-tahta-noktalar';
  const noktalar = [1, 2, 3].map(() => {
    const i = document.createElement('i');
    adimNoktalar.append(i);
    return i;
  });
  tahtaUst.append(adimBaslik, adimNoktalar);

  const tahtaIc = document.createElement('div');
  tahtaIc.className = 'bs-tahta-ic';

  // Tebeşir rafı (gerçek sınıf detayı: iki tebeşir ve silgi)
  const raf = document.createElement('div');
  raf.className = 'bs-tahta-raf';
  raf.innerHTML = '<span class="bs-tebesir beyaz"></span><span class="bs-tebesir sari"></span><span class="bs-silgi"></span>';

  tahta.append(tahtaUst, tahtaIc, raf);

  // Öğretmen masası — alt kısımda temiz, kesiksiz.
  const masa = document.createElement('div');
  masa.className = 'bs-masa';
  masa.append(resimEl(CEREN.masa, 'bs-masa-resim'));
  const masaAlan = document.createElement('div');
  masaAlan.className = 'bs-masa-alan';
  masa.append(masaAlan);

  const tekrar = () => { if (!kapali && sonSoz.length) void ses.soyle(sonSoz); };
  tekrarKaydet(tekrar);

  const ceren = cerenOgretmenKur(ses, tekrar);
  ceren.kok.classList.add('bs-ceren-sinif');

  sahne.append(tahta, masa, ceren.kok);
  alan.replaceChildren(sahne);

  let aktifHedef: () => HTMLElement | null = () => null;
  const ipucu = ipucuKur(sahne, () => aktifHedef(), () => ses.konusuyorMu(), 10000);

  function noktaGuncelle(adim: 1 | 2 | 3) {
    aktifAdim = adim;
    noktalar.forEach((n, idx) => {
      n.className = idx + 1 < adim ? 'tamam' : idx + 1 === adim ? 'simdi' : '';
    });
  }

  // ==================== ADIM 1: TAHTADA BİRLİKTE SAYALIM ====================
  function adim1Baslat() {
    noktaGuncelle(1);
    adimBaslik.textContent = '1 · Birlikte Sayalım';
    tahtaIc.replaceChildren();
    masaAlan.replaceChildren();
    ceren.pozVer('goster');

    const sol = document.createElement('div');
    sol.className = 'bs-t-rakam-alan';
    const rakamImg = resimEl(rakamResmi(sayHedef), 'bs-t-rakam');
    sol.append(rakamImg);

    const sag = document.createElement('div');
    sag.className = 'bs-t-yuvalar';
    const yuvalar: HTMLElement[] = [];
    for (let i = 0; i < sayHedef; i++) {
      const y = document.createElement('div');
      y.className = 'bs-t-yuva';
      const no = document.createElement('span');
      no.className = 'bs-t-no';
      no.textContent = String(i + 1);
      y.append(no);
      sag.append(y);
      yuvalar.push(y);
    }
    tahtaIc.append(sol, sag);

    let sayilan = 0;
    const elmalar: HTMLButtonElement[] = [];
    for (let i = 0; i < sayHedef; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bs-masa-nesne';
      b.setAttribute('aria-label', `${i + 1}. elmayı say`);
      b.append(resimEl(BAHCE.elma));
      b.onclick = () => {
        if (kapali || b.disabled) return;
        b.disabled = true;
        b.classList.add('gitti');
        const idx = sayilan++;
        ses.nota(sayilan);
        const yuva = yuvalar[idx];
        yuva.classList.add('dolu');
        yuva.prepend(resimEl(BAHCE.elma, 'bs-t-meyve'));
        ogeParlat(sahne, yuva, 6);
        ceren.pozVer('parmak');
        void ses.soyle(cSes('say_' + sayilan));
        ipucu.sıfırla();

        if (sayilan === sayHedef) {
          aktifHedef = () => null;
          sonra(750, () => {
            ceren.pozVer('alkis');
            ses.alkis();
            rakamImg.classList.add('parla');
            ogeParlat(sahne, rakamImg, 10);
            void ses.soyle([cSes('hepsi_' + sayHedef), cSes('aferin_1')]).then(() => {
              sonra(600, adim2Baslat);
            });
          });
        }
      };
      masaAlan.append(b);
      elmalar.push(b);
    }

    aktifHedef = () => elmalar.find(e => !e.disabled) ?? null;
    sonSoz = [cSes('giris'), cSes('tanit_' + sayHedef), cSes('birlikte')];
    void ses.soyle(sonSoz).then(() => { if (!kapali && aktifAdim === 1) ipucu.sıfırla(); });
  }

  // ==================== ADIM 2: SIRA SENDE — SEPETTEN TAHTAYA KUR ====================
  function adim2Baslat() {
    noktaGuncelle(2);
    adimBaslik.textContent = '2 · Tahtada Kur';
    tahtaIc.replaceChildren();
    masaAlan.replaceChildren();
    ceren.pozVer('davet');

    const sol = document.createElement('div');
    sol.className = 'bs-t-rakam-alan';
    const hedefImg = resimEl(rakamResmi(kurHedef), 'bs-t-rakam');
    sol.append(hedefImg);

    // Tahtada kurulan mandalinaların dizileceği raf (fazlası da sığar ki çocuk yanlış yapıp düzeltebilsin!)
    const sag = document.createElement('div');
    sag.className = 'bs-t-kur-alan';
    const dizili = document.createElement('div');
    dizili.className = 'bs-t-dizili';
    const sayac = document.createElement('div');
    sayac.className = 'bs-t-sayac';
    sayac.textContent = '0';
    sag.append(dizili, sayac);
    tahtaIc.append(sol, sag);

    const konulanlar: number[] = [];
    let kilitli = false;

    const onayBtn = document.createElement('button');
    onayBtn.type = 'button';
    onayBtn.className = 'bs-onay-dugme';
    onayBtn.setAttribute('aria-label', 'Kontrol et');
    onayBtn.append(resimEl(DUGME.onay));
    onayBtn.hidden = true;

    const kaynaklar: HTMLButtonElement[] = [];

    function tazele() {
      dizili.replaceChildren();
      konulanlar.forEach((kaynakIdx, sira) => {
        const t = document.createElement('button');
        t.type = 'button';
        t.className = 'bs-t-konulan';
        t.setAttribute('aria-label', 'Geri koy');
        t.append(resimEl(PIKNIK.mandalina));
        const no = document.createElement('i');
        no.textContent = String(sira + 1);
        t.append(no);
        t.onclick = () => {
          if (kapali || kilitli) return;
          const pos = konulanlar.indexOf(kaynakIdx);
          if (pos >= 0) konulanlar.splice(pos, 1);
          kaynaklar[kaynakIdx].disabled = false;
          kaynaklar[kaynakIdx].classList.remove('gitti');
          ses.tik();
          tazele();
          ipucu.sıfırla();
        };
        dizili.append(t);
      });
      sayac.textContent = String(konulanlar.length);
      sayac.classList.toggle('fazla', konulanlar.length > kurHedef);
      onayBtn.hidden = konulanlar.length === 0;
    }

    for (let i = 0; i < havuzAdet; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bs-masa-nesne bs-masa-mandalina';
      b.setAttribute('aria-label', 'Mandalina koy');
      b.append(resimEl(PIKNIK.mandalina));
      b.onclick = () => {
        if (kapali || kilitli || b.disabled) return;
        b.disabled = true;
        b.classList.add('gitti');
        konulanlar.push(i);
        ses.nota(konulanlar.length);
        tazele();
        const sonKonulan = dizili.lastElementChild;
        if (sonKonulan) ogeParlat(sahne, sonKonulan, 5);
        void ses.soyle(cSes('say_' + Math.min(10, konulanlar.length)));
        ipucu.sıfırla();
      };
      masaAlan.append(b);
      kaynaklar.push(b);
    }
    masaAlan.append(onayBtn);

    onayBtn.onclick = () => {
      if (kapali || kilitli) return;
      const n = konulanlar.length;
      if (n < kurHedef) {
        ses.yanlis();
        salla(dizili);
        ceren.pozVer('goster');
        void ses.soyle([mSes(365), cSes('tekrar')]); // "Az kaldı! Tekrar dene"
        ipucu.sıfırla();
        return;
      }
      if (n > kurHedef) {
        ses.yanlis();
        salla(dizili);
        // Fazla olan mandalinaları hafifçe işaretleyerek öz-düzeltme sağla
        [...dizili.children].slice(kurHedef).forEach(el => el.classList.add('fazla-uyari'));
        ceren.pozVer('goster');
        void ses.soyle(mSes(366)); // "Yok yok, bir daha bak!"
        ipucu.sıfırla();
        return;
      }
      // TAM İSABET!
      kilitli = true;
      aktifHedef = () => null;
      ceren.pozVer('alkis');
      ses.alkis();
      hedefImg.classList.add('parla');
      ogeParlat(sahne, dizili, 12);
      void ses.soyle([cSes('hepsi_' + kurHedef), cSes('aferin_2')]).then(() => {
        sonra(650, adim3Baslat);
      });
    };

    aktifHedef = () => {
      if (konulanlar.length < kurHedef) return kaynaklar.find(b => !b.disabled) ?? null;
      if (konulanlar.length > kurHedef) return (dizili.lastElementChild as HTMLElement) ?? null;
      return onayBtn;
    };

    const koySes = kurHedef === 3 ? cSes('koy_3') : kurHedef === 6 ? cSes('koy_6') : cSes('tanit_' + kurHedef);
    sonSoz = [cSes('sen_dene'), koySes];
    void ses.soyle(sonSoz).then(() => { if (!kapali && aktifAdim === 2) ipucu.sıfırla(); });
  }

  // ==================== ADIM 3: TAHTAYA TEBEŞİRLE YAZ ====================
  function adim3Baslat() {
    noktaGuncelle(3);
    adimBaslik.textContent = `3 · Tebeşirle ${sayHedef} Yaz`;
    tahtaIc.replaceChildren();
    masaAlan.replaceChildren();
    ceren.pozVer('goster');

    const sol = document.createElement('div');
    sol.className = 'bs-t-rakam-alan bs-t-ornek-kucuk';
    sol.append(resimEl(rakamResmi(sayHedef), 'bs-t-rakam'));

    const yazKutu = document.createElement('div');
    yazKutu.className = 'bs-tebesir-kutu';
    tahtaIc.append(sol, yazKutu);

    let sonSes = 0;
    rakamAtolyesi(
      yazKutu,
      sayHedef,
      () => {
        if (kapali) return;
        aktifHedef = () => null;
        ceren.pozVer('alkis');
        ses.alkis();
        const r = yazKutu.getBoundingClientRect();
        yildizSac(sahne, r.left + r.width / 2, r.top + r.height / 2, 14);
        const yazdinSes = sayHedef === 4 ? cSes('yazdin_4') : cSes('aferin_3');
        void ses.soyle([yazdinSes]);

        // Tahta tamamlandı: büyük çizimli "Elma Bahçesi'ne Geç" düğmesi
        const gec = document.createElement('button');
        gec.type = 'button';
        gec.className = 'bs-sonraki-dugme';
        gec.setAttribute('aria-label', 'Elma Bahçesi’ne geç');
        gec.append(resimEl(DUGME.ileri));
        gec.onclick = () => { ses.tik(); bitti(); };
        masaAlan.replaceChildren(gec);
        aktifHedef = () => gec;
        ipucu.sıfırla();
      },
      undefined,
      () => {
        const simdi = performance.now();
        if (simdi - sonSes > 110) { sonSes = simdi; ses.tebesir(); }
        ipucu.sıfırla();
      },
      () => { ses.yanlis(); },
    );

    aktifHedef = () => yazKutu.querySelector<HTMLElement>('.yazi-uc') ?? yazKutu;
    sonSoz = [cSes('yaz'), cSes('tanit_' + sayHedef)];
    void ses.soyle(sonSoz).then(() => { if (!kapali && aktifAdim === 3) ipucu.sıfırla(); });
  }

  adim1Baslat();

  return () => {
    kapali = true;
    zamanlar.forEach(clearTimeout);
    ipucu.kapat();
    ceren.kapat();
    ses.sustur();
    sahne.remove();
  };
}
