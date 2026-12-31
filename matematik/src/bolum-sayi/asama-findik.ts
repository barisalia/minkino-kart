// Aşama 4 · Zıpzıp'ın Saklı Fındıkları — gerçek gizli miktar / zihinden çıkarma gizemi!
// 1) Kütükteki fındıkları birlikte say → 2) Zıpzıp hasır sepetle bir kısmını saklar →
// 3) Çocuk kaç fındığın saklandığını ahşap sayı bloklarından tahmin eder (gerçek hata riski + görsel ipucu) →
// 4) Sepet havaya kalkar, saklı fındıklar ortaya çıkar! 2. turda aynı toplamın öbür yarısı saklanır.
import { FINDIK, rakamResmi, fonEl, resimEl } from './varliklar';
import { cSes, mSes, type SesKaynagi } from './ses';
import { ipucuKur, ogeParlat, salla, yildizSac } from './efekt';
import type { AsamaBaglami } from './asama-tahta';

const DISARI_YER: readonly (readonly [number, number])[] = [
  [36, 73], [30, 73], [24, 73], [18, 73], [12, 73],
];

const SEPET_YER: readonly (readonly [number, number])[] = [
  [48, 74], [54, 74], [60, 74], [48, 66], [54, 66], [60, 66],
];

function secenekUret(toplam: number, gizli: number): number[] {
  const havuz = [gizli - 1, gizli + 1, gizli + 2, gizli - 2]
    .filter(x => x >= 1 && x <= toplam && x !== gizli);
  return [gizli, havuz[0], havuz[1]].sort((a, b) => a - b);
}

export function asamaFindikKur({ alan, yas, ses, tekrarKaydet, bitti }: AsamaBaglami): () => void {
  const toplam = yas <= 3 ? 4 : yas === 4 ? 5 : 7;
  const ilkGizli = yas <= 3 ? 2 : yas === 4 ? 2 : 3;
  const sorular = [ilkGizli, toplam - ilkGizli];

  let soruIdx = 0;
  let kapali = false;
  let faz: 'say' | 'sakla' | 'sor' | 'ac' = 'say';
  let sonSoz: SesKaynagi[] = [];
  const zamanlar = new Set<number>();
  const sonra = (ms: number, fn: () => void) => {
    const id = window.setTimeout(() => { zamanlar.delete(id); if (!kapali) fn(); }, ms);
    zamanlar.add(id);
  };

  const sahne = document.createElement('div');
  sahne.className = 'bs-sahne bs-findik';
  sahne.append(fonEl(FINDIK.fon));

  // Zıpzıp katmanı (kütüğün arkasında durur)
  const zipzipKutu = document.createElement('div');
  zipzipKutu.className = 'bs-f-zipzip';
  const zKapat = resimEl(FINDIK.zipzipKapat, 'bs-poz');
  const zBekle = resimEl(FINDIK.zipzipBekle, 'bs-poz');
  const zSevin = resimEl(FINDIK.zipzipSevin, 'bs-poz');
  zKapat.hidden = true;
  zSevin.hidden = true;
  zipzipKutu.append(zKapat, zBekle, zSevin);

  const findikAlani = document.createElement('div');
  findikAlani.className = 'bs-f-findiklar';

  const sepetKutu = document.createElement('div');
  sepetKutu.className = 'bs-f-sepet yukari';
  sepetKutu.append(resimEl(FINDIK.sepet));

  // Sol altta toplam rozeti (çocuk bütün sayıyı unutmadan karşılaştırabilsin)
  const toplamRozet = document.createElement('div');
  toplamRozet.className = 'bs-f-toplam';
  toplamRozet.hidden = true;

  // Alt ortada ahşap sayı seçim taşları
  const secenekAlani = document.createElement('div');
  secenekAlani.className = 'bs-f-secenekler';

  sahne.append(zipzipKutu, findikAlani, sepetKutu, toplamRozet, secenekAlani);
  alan.replaceChildren(sahne);

  const tekrar = () => { if (!kapali && sonSoz.length) void ses.soyle(sonSoz); };
  tekrarKaydet(tekrar);

  let aktifHedef: () => HTMLElement | null = () => null;
  const ipucu = ipucuKur(sahne, () => aktifHedef(), () => ses.konusuyorMu(), 11000);

  function zipzipHal(h: 'kapat' | 'bekle' | 'sevin') {
    zKapat.hidden = h !== 'kapat';
    zBekle.hidden = h !== 'bekle';
    zSevin.hidden = h !== 'sevin';
    zipzipKutu.classList.toggle('kapatirken', h === 'kapat');
    zipzipKutu.classList.toggle('sevinc', h === 'sevin');
  }

  let findikButonlari: { btn: HTMLButtonElement; gizli: boolean }[] = [];

  function findiklariDiz(gizliAdet: number, sayilmis: boolean) {
    findikAlani.replaceChildren();
    findikButonlari = [];
    const disariAdet = toplam - gizliAdet;
    const yerler: { x: number; y: number; gizli: boolean }[] = [
      ...DISARI_YER.slice(0, disariAdet).reverse().map(([x, y]) => ({ x, y, gizli: false })),
      ...SEPET_YER.slice(0, gizliAdet).map(([x, y]) => ({ x, y, gizli: true })),
    ];
    yerler.forEach((p, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bs-f-tane' + (sayilmis ? ' sayildi' : '');
      b.style.left = p.x + '%';
      b.style.top = p.y + '%';
      b.disabled = sayilmis;
      b.setAttribute('aria-label', `${idx + 1}. fındık`);
      b.append(resimEl(FINDIK.findik));
      findikAlani.append(b);
      findikButonlari.push({ btn: b, gizli: p.gizli });
    });
  }

  // ==================== FAZ 1: TÜM FINDIKLARI BİRLİKTE SAY ====================
  function saymaFaziniKur() {
    faz = 'say';
    zipzipHal('bekle');
    sepetKutu.classList.add('yukari');
    toplamRozet.hidden = true;
    secenekAlani.replaceChildren();

    findiklariDiz(sorular[0], false);
    let sayilan = 0;

    findikButonlari.forEach(({ btn }) => {
      btn.onclick = () => {
        if (kapali || faz !== 'say' || btn.disabled) return;
        btn.disabled = true;
        btn.classList.add('sayildi', 'zipla');
        sayilan++;
        ses.tik();
        ses.nota(sayilan);
        ogeParlat(sahne, btn, 4);
        void ses.soyle(cSes('say_' + sayilan));
        ipucu.sıfırla();

        if (sayilan === toplam) {
          faz = 'sakla';
          aktifHedef = () => null;
          toplamRozet.replaceChildren(
            resimEl(FINDIK.findik, 'bs-f-top-ikon'),
            resimEl(rakamResmi(toplam), 'bs-f-top-rakam'),
          );
          toplamRozet.hidden = false;
          sonra(850, () => soruFaziniKur(0));
        }
      };
    });

    aktifHedef = () => findikButonlari.find(f => !f.btn.disabled)?.btn ?? null;
    sonSoz = [mSes(126)];
    void ses.soyle(sonSoz).then(() => { if (!kapali) ipucu.sıfırla(); });
  }

  // ==================== FAZ 2 & 3: SEPETLE SAKLA → TAHMİN ET → AÇ! ====================
  function soruFaziniKur(idx: number) {
    soruIdx = idx;
    const gizli = sorular[idx];
    faz = 'sakla';
    secenekAlani.replaceChildren();
    findiklariDiz(gizli, true);

    // Zıpzıp kütüğe atlayıp sepeti indirir!
    zipzipHal('kapat');
    sepetKutu.classList.remove('yukari');
    ses.sepet();

    sonra(320, () => {
      findikButonlari.forEach(f => { if (f.gizli) f.btn.classList.add('altinda'); });
    });

    sonra(750, () => {
      zipzipHal('bekle');
      faz = 'sor';
      const secenekler = secenekUret(toplam, gizli);
      const secButonlari: HTMLButtonElement[] = [];

      secenekler.forEach(n => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'bs-secim-tasi';
        b.setAttribute('aria-label', String(n));
        b.append(resimEl(rakamResmi(n)));
        b.onclick = () => {
          if (kapali || faz !== 'sor' || b.disabled) return;
          if (n !== gizli) {
            // Gerçek hata deneyimi: sepet kıkırdayarak sallanır, dışarıdaki fındıklar sırayla hoplayıp ipucu verir!
            b.disabled = true;
            b.classList.add('yanlis');
            ses.yanlis();
            salla(b);
            salla(sepetKutu);
            const disaridakiler = findikButonlari.filter(f => !f.gizli);
            disaridakiler.forEach((f, j) => {
              sonra(260 + j * 240, () => {
                f.btn.classList.remove('zipla');
                void f.btn.offsetWidth;
                f.btn.classList.add('zipla');
                ses.nota(j + 1);
              });
            });
            void ses.soyle(mSes(128)); // "Bir daha bak: dışarıda kaç fındık kaldı?"
            ipucu.sıfırla();
            return;
          }

          // DOĞRU TAHMİN — SEPET HAVAYA KALKAR VE GİZLİ FINDIKLAR ORTAYA ÇIKAR!
          faz = 'ac';
          aktifHedef = () => null;
          b.classList.add('dogru');
          secButonlari.forEach(x => { x.disabled = true; });
          sepetKutu.classList.add('yukari');
          ses.sepet();
          ses.alkis();
          zipzipHal('sevin');

          const gizliler = findikButonlari.filter(f => f.gizli);
          gizliler.forEach((f, j) => {
            f.btn.classList.remove('altinda');
            sonra(150 + j * 180, () => {
              f.btn.classList.add('zipla');
              ogeParlat(sahne, f.btn, 6);
              ses.nota(j + 1);
            });
          });

          const sr = sepetKutu.getBoundingClientRect();
          yildizSac(sahne, sr.left + sr.width / 2, sr.top + sr.height / 2, 12);

          void ses.soyle([mSes(129), cSes('say_' + gizli), mSes(358)]).then(() => {
            sonra(900, () => {
              if (soruIdx + 1 < sorular.length) soruFaziniKur(soruIdx + 1);
              else bitti();
            });
          });
        };
        secenekAlani.append(b);
        secButonlari.push(b);
      });

      // İpucu cevabı asla ele vermez; 11 sn sonunda yalnızca dışarıdaki fındığa/sepete dikkat çeker
      aktifHedef = () => findikButonlari.find(f => !f.gizli)?.btn ?? sepetKutu;
      sonSoz = [mSes(127)];
      void ses.soyle(sonSoz).then(() => { if (!kapali) ipucu.sıfırla(); });
    });
  }

  saymaFaziniKur();

  return () => {
    kapali = true;
    zamanlar.forEach(clearTimeout);
    ipucu.kapat();
    ses.sustur();
    sahne.remove();
  };
}
