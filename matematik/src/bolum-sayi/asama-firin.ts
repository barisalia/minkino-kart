// Aşama 5 · Anne'nin Kek Fırını — fırının camında gözle görülen canlı toplama & çıkarma!
// 1. Tur: Toplama (fırına ilk kekler girer, sonra yenileri eklenir; üst panoda A + B = ?)
// 2. Tur: Çıkarma (kekler pişerken bir kısmı tepsiye alınır; üst panoda A - B = ?)
// Yanlış seçimde fırındaki kekler tek tek hoplayarak çocuğa sayarak keşfetme şansı verir!
import { FIRIN, rakamResmi, fonEl, resimEl } from './varliklar';
import { cSes, mSes, type SesKaynagi } from './ses';
import { ipucuKur, salla, yildizSac } from './efekt';
import type { AsamaBaglami } from './asama-tahta';

interface FirinTuru {
  a: number;
  b: number;
  islem: '+' | '-';
  sonuc: number;
}

function firinSecenekleri(sonuc: number): number[] {
  const adaylar = [sonuc - 1, sonuc + 1, sonuc + 2, sonuc - 2]
    .filter(x => x >= 1 && x <= 10 && x !== sonuc);
  return [sonuc, adaylar[0], adaylar[1]].sort((a, b) => a - b);
}

export function asamaFirinKur({ alan, yas, ses, tekrarKaydet, bitti }: AsamaBaglami): () => void {
  const turlar: FirinTuru[] = yas <= 3
    ? [{ a: 2, b: 1, islem: '+', sonuc: 3 }, { a: 3, b: 1, islem: '-', sonuc: 2 }]
    : yas === 4
      ? [{ a: 3, b: 2, islem: '+', sonuc: 5 }, { a: 5, b: 2, islem: '-', sonuc: 3 }]
      : [{ a: 4, b: 3, islem: '+', sonuc: 7 }, { a: 8, b: 3, islem: '-', sonuc: 5 }];

  let turIdx = 0;
  let kapali = false;
  let kilitli = true;
  let sonSoz: SesKaynagi[] = [];
  const zamanlar = new Set<number>();
  const sonra = (ms: number, fn: () => void) => {
    const id = window.setTimeout(() => { zamanlar.delete(id); if (!kapali) fn(); }, ms);
    zamanlar.add(id);
  };

  const sahne = document.createElement('div');
  sahne.className = 'bs-sahne bs-firin';
  sahne.append(fonEl(FIRIN.fon));

  // Üst nane panosundaki canlı ahşap işlem bloğu (A + B = ?)
  const pano = document.createElement('div');
  pano.className = 'bs-k-pano';

  // Fırın camının içindeki kekler
  const cam = document.createElement('div');
  cam.className = 'bs-k-cam';

  // Sağda Anne
  const anne = document.createElement('div');
  anne.className = 'bs-k-anne';
  const anne0 = resimEl(FIRIN.anneBekle, 'bs-poz');
  const anne1 = resimEl(FIRIN.anneSevin, 'bs-poz');
  anne1.hidden = true;
  anne.append(anne0, anne1);

  // Altta ahşap sayı seçenek taşları
  const secenekAlani = document.createElement('div');
  secenekAlani.className = 'bs-k-secenekler';

  sahne.append(pano, cam, anne, secenekAlani);
  alan.replaceChildren(sahne);

  const tekrar = () => { if (!kapali && sonSoz.length) void ses.soyle(sonSoz); };
  tekrarKaydet(tekrar);

  let aktifHedef: () => HTMLElement | null = () => null;
  const ipucu = ipucuKur(sahne, () => aktifHedef(), () => ses.konusuyorMu(), 11000);

  function anneSevinsin(acik: boolean) {
    anne0.hidden = acik;
    anne1.hidden = !acik;
    anne.classList.toggle('sevinc', acik);
  }

  function turKur() {
    kilitli = true;
    anneSevinsin(false);
    const t = turlar[turIdx];
    pano.replaceChildren();
    cam.replaceChildren();
    secenekAlani.replaceChildren();

    // 1) İlk grup kekler fırına girer
    const kekEls: HTMLElement[] = [];
    for (let i = 0; i < t.a; i++) {
      const k = document.createElement('div');
      k.className = 'bs-k-kek';
      k.append(resimEl(FIRIN.kek));
      cam.append(k);
      kekEls.push(k);
    }

    const blokA = resimEl(rakamResmi(t.a), 'bs-k-blok');
    const blokIslem = resimEl(t.islem === '+' ? FIRIN.arti : FIRIN.eksi, 'bs-k-islem');
    const blokB = resimEl(rakamResmi(t.b), 'bs-k-blok');
    const blokEsit = resimEl(FIRIN.esittir, 'bs-k-islem');
    const soruYeri = document.createElement('div');
    soruYeri.className = 'bs-k-soru';
    soruYeri.textContent = '?';

    pano.append(blokA);
    ses.nota(t.a);

    // 2) Kısa bir an sonra işlem gerçekleşir: toplama → yeni kekler gelir, çıkarma → kekler tepsiye çıkar!
    sonra(650, () => {
      pano.append(blokIslem, blokB, blokEsit, soruYeri);
      if (t.islem === '+') {
        for (let i = 0; i < t.b; i++) {
          sonra(i * 200, () => {
            const k = document.createElement('div');
            k.className = 'bs-k-kek yeni-geldi';
            k.append(resimEl(FIRIN.kek));
            cam.append(k);
            kekEls.push(k);
            ses.hop();
          });
        }
      } else {
        for (let i = 0; i < t.b; i++) {
          const cikan = kekEls[t.a - 1 - i];
          sonra(i * 220, () => {
            cikan?.classList.add('gitti');
            ses.hop();
          });
        }
      }

      sonra(t.b * 220 + 260, () => {
        kilitli = false;
        const secenekler = firinSecenekleri(t.sonuc);
        const secBtns: HTMLButtonElement[] = [];

        secenekler.forEach(n => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'bs-secim-tasi';
          b.setAttribute('aria-label', String(n));
          b.append(resimEl(rakamResmi(n)));
          b.onclick = () => {
            if (kapali || kilitli || b.disabled) return;
            if (n !== t.sonuc) {
              // Hata yapma riski + görsel sayma desteği!
              b.disabled = true;
              b.classList.add('yanlis');
              ses.yanlis();
              salla(b);
              const kalanKekler = kekEls.filter(el => !el.classList.contains('gitti'));
              kalanKekler.forEach((k, idx) => {
                sonra(220 + idx * 230, () => {
                  k.classList.remove('zipla');
                  void k.offsetWidth;
                  k.classList.add('zipla');
                  ses.nota(idx + 1);
                });
              });
              void ses.soyle(mSes(153)); // "Fırına bakalım, kekleri sayalım."
              ipucu.sıfırla();
              return;
            }

            // DOĞRU SONUÇ — FIRIN ZİLİ ÇALAR, ANNE SEVİNİR!
            kilitli = true;
            aktifHedef = () => null;
            b.classList.add('dogru');
            secBtns.forEach(x => { x.disabled = true; });
            soruYeri.replaceChildren(resimEl(rakamResmi(t.sonuc), 'bs-k-blok'));
            soruYeri.classList.add('cozuldu');
            anneSevinsin(true);
            ses.firinDing();
            sonra(260, () => ses.alkis());

            const cr = cam.getBoundingClientRect();
            yildizSac(sahne, cr.left + cr.width / 2, cr.top + cr.height / 2, 14);

            const bitisSesi = turIdx + 1 < turlar.length
              ? [cSes('say_' + t.sonuc), mSes(358)]
              : [cSes('say_' + t.sonuc), mSes(154)];
            void ses.soyle(bitisSesi).then(() => {
              sonra(950, () => {
                if (turIdx + 1 < turlar.length) {
                  turIdx++;
                  turKur();
                } else {
                  bitti();
                }
              });
            });
          };
          secenekAlani.append(b);
          secBtns.push(b);
        });

        // İpucu cevabı asla ele vermez; 11 sn sonunda yalnızca fırındaki keklere dikkat çeker
        aktifHedef = () => cam;
        sonSoz = [
          mSes(149),
          cSes('say_' + t.a),
          mSes(t.islem === '+' ? 150 : 151),
          cSes('say_' + t.b),
          mSes(152),
        ];
        void ses.soyle(sonSoz).then(() => { if (!kapali) ipucu.sıfırla(); });
      });
    });
  }

  turKur();

  return () => {
    kapali = true;
    zamanlar.forEach(clearTimeout);
    ipucu.kapat();
    ses.sustur();
    sahne.remove();
  };
}
