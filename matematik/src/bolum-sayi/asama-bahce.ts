// Aşama 2 · Dede'nin Elma Bahçesi — gerçek sayarak durma ve 5'lik/10'luk sandık gruplama oyunu.
// Ağaçta hedeften fazla elma vardır; çocuk hedef sayı kadar elmayı sandığa toplar, fazlasını geri çıkarabilir.
import { BAHCE, DUGME, rakamResmi, fonEl, resimEl } from './varliklar';
import { cSes, mSes, type SesKaynagi } from './ses';
import { ipucuKur, ogeParlat, salla, yildizSac } from './efekt';
import type { AsamaBaglami } from './asama-tahta';

const AGAC_YERLERI: readonly (readonly [number, number])[] = [
  [12, 17], [20, 13], [27.5, 17], [10.5, 29], [18, 25], [25.5, 29], [30.5, 24.5], [14, 38], [22, 37.5], [29, 36.5],
];

const BESLI_SLOTS: readonly (readonly [number, number])[] = [
  [18, 52], [34, 52], [50, 52], [66, 52], [82, 52],
];

const ONLUK_SLOTS: readonly (readonly [number, number])[] = [
  [16, 36], [33, 36], [50, 36], [67, 36], [84, 36],
  [16, 68], [33, 68], [50, 68], [67, 68], [84, 68],
];

export function asamaBahceKur({ alan, yas, ses, tekrarKaydet, bitti }: AsamaBaglami): () => void {
  // Her iki turda da sandık kapasitesi hedeften büyük (3/5 → 4/5 veya 4/5 → 6/10): çocuk fazla ya da eksik koyma riskiyle gerçekten sayarak durur!
  const turlar = yas <= 3 ? [2, 4] : yas === 4 ? [4, 6] : [6, 8];
  let turIdx = 0;
  let kapali = false;
  let kilitli = false;
  let sonSoz: SesKaynagi[] = [];
  const zamanlar = new Set<number>();
  const sonra = (ms: number, fn: () => void) => {
    const id = window.setTimeout(() => { zamanlar.delete(id); if (!kapali) fn(); }, ms);
    zamanlar.add(id);
  };

  const sahne = document.createElement('div');
  sahne.className = 'bs-sahne bs-bahce';
  sahne.append(fonEl(BAHCE.fon));

  const agacAlani = document.createElement('div');
  agacAlani.className = 'bs-b-agac';

  // Dede'nin sipariş tabelası — hedef sayı net ahşap blokla görünür.
  const siparis = document.createElement('div');
  siparis.className = 'bs-b-siparis';

  const dede = document.createElement('div');
  dede.className = 'bs-b-dede';
  const dede0 = resimEl(BAHCE.dedeBekle, 'bs-poz');
  const dede1 = resimEl(BAHCE.dedeSevin, 'bs-poz');
  dede1.hidden = true;
  dede.append(dede0, dede1);

  const sandikKutu = document.createElement('div');
  sandikKutu.className = 'bs-b-sandik';

  const onayBtn = document.createElement('button');
  onayBtn.type = 'button';
  onayBtn.className = 'bs-b-onay';
  onayBtn.setAttribute('aria-label', 'Dede’ye ver');
  onayBtn.append(resimEl(DUGME.onay));

  sahne.append(agacAlani, siparis, sandikKutu, dede, onayBtn);
  alan.replaceChildren(sahne);

  const tekrar = () => { if (!kapali && sonSoz.length) void ses.soyle(sonSoz); };
  tekrarKaydet(tekrar);

  let aktifHedef: () => HTMLElement | null = () => null;
  const ipucu = ipucuKur(sahne, () => aktifHedef(), () => ses.konusuyorMu(), 10000);

  function dedeSevinsin(acik: boolean) {
    dede0.hidden = acik;
    dede1.hidden = !acik;
    dede.classList.toggle('sevinc', acik);
  }

  function turKur() {
    kilitli = false;
    dedeSevinsin(false);
    const hedef = turlar[turIdx];
    const onluk = hedef > 5;
    const kapasite = onluk ? 10 : 5;
    const slots = onluk ? ONLUK_SLOTS : BESLI_SLOTS;
    const agacElmaSayisi = Math.min(AGAC_YERLERI.length, onluk ? 10 : Math.max(hedef + 3, 7));

    // Sipariş tabelasını kur
    siparis.replaceChildren();
    const turPili = document.createElement('span');
    turPili.className = 'bs-b-tur-etiket';
    turPili.textContent = `${turIdx + 1}/${turlar.length}`;
    const hedefRakam = resimEl(rakamResmi(hedef), 'bs-b-hedef-rakam');
    const hedefElma = resimEl(BAHCE.elma, 'bs-b-hedef-elma');
    const sayacRozet = document.createElement('span');
    sayacRozet.className = 'bs-b-sayac';
    sayacRozet.textContent = `0 / ${hedef}`;
    siparis.append(turPili, hedefRakam, hedefElma, sayacRozet);

    // Sandık / sepet kur
    sandikKutu.replaceChildren();
    sandikKutu.classList.toggle('onluk', onluk);
    sandikKutu.append(resimEl(onluk ? BAHCE.onluk : BAHCE.besli, 'bs-b-kap-resim'));

    const sandikSlotlari: HTMLButtonElement[] = [];
    const konulanKaynak: (number | null)[] = Array(kapasite).fill(null);

    const agacButonlari: HTMLButtonElement[] = [];

    function guncelleDurum() {
      const n = konulanKaynak.filter(x => x !== null).length;
      sayacRozet.textContent = `${n} / ${hedef}`;
      sayacRozet.classList.toggle('tam', n === hedef);
      sayacRozet.classList.toggle('fazla', n > hedef);
      onayBtn.hidden = n === 0 || kilitli;
      onayBtn.classList.toggle('hazir', n === hedef);
    }

    slots.forEach(([sx, sy], slotIdx) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'bs-b-slot';
      slot.style.left = sx + '%';
      slot.style.top = sy + '%';
      slot.disabled = true;
      slot.setAttribute('aria-label', 'Elmayı geri çıkar');
      slot.onclick = () => {
        if (kapali || kilitli) return;
        const kIdx = konulanKaynak[slotIdx];
        if (kIdx === null) return;
        konulanKaynak[slotIdx] = null;
        slot.replaceChildren();
        slot.classList.remove('dolu', 'fazla-uyari');
        slot.disabled = true;
        agacButonlari[kIdx].disabled = false;
        agacButonlari[kIdx].classList.remove('toplandi');
        ses.tik();
        guncelleDurum();
        ipucu.sıfırla();
      };
      sandikKutu.append(slot);
      sandikSlotlari.push(slot);
    });

    // Ağaçtaki elmaları yerleştir
    agacAlani.replaceChildren();
    for (let i = 0; i < agacElmaSayisi; i++) {
      const [ax, ay] = AGAC_YERLERI[i];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bs-b-elma';
      b.style.left = ax + '%';
      b.style.top = ay + '%';
      b.style.setProperty('--gecikme', `${(i * 0.35).toFixed(2)}s`);
      b.setAttribute('aria-label', 'Elma topla');
      b.append(resimEl(BAHCE.elma));
      b.onclick = () => {
        if (kapali || kilitli || b.disabled) return;
        const bosSlot = konulanKaynak.indexOf(null);
        if (bosSlot < 0) {
          ses.yanlis();
          salla(sandikKutu);
          return;
        }
        b.disabled = true;
        b.classList.add('toplandi');
        konulanKaynak[bosSlot] = i;
        const n = konulanKaynak.filter(x => x !== null).length;
        ses.hop();
        ses.nota(n);

        const slot = sandikSlotlari[bosSlot];
        slot.disabled = false;
        slot.classList.add('dolu');
        slot.replaceChildren(resimEl(BAHCE.elma, 'bs-b-dusen'));
        ogeParlat(sahne, slot, 5);
        guncelleDurum();
        void ses.soyle(cSes('say_' + Math.min(10, n)));
        ipucu.sıfırla();
      };
      agacAlani.append(b);
      agacButonlari.push(b);
    }

    function kontrolEt() {
      if (kapali || kilitli) return;
      const n = konulanKaynak.filter(x => x !== null).length;
      if (n < hedef) {
        ses.yanlis();
        salla(sandikKutu);
        // Boş kalan yuvaları hafifçe parlat
        for (let j = n; j < hedef; j++) {
          sandikSlotlari[j]?.classList.add('eksik-parla');
          sonra(900, () => sandikSlotlari[j]?.classList.remove('eksik-parla'));
        }
        void ses.soyle(mSes(365)); // "Az kaldı!"
        ipucu.sıfırla();
        return;
      }
      if (n > hedef) {
        ses.yanlis();
        salla(sandikKutu);
        let gorulen = 0;
        sandikSlotlari.forEach((sl, idx) => {
          if (konulanKaynak[idx] !== null) {
            gorulen++;
            if (gorulen > hedef) sl.classList.add('fazla-uyari');
          }
        });
        void ses.soyle(mSes(364)); // "Hoppala! Bir daha dene."
        ipucu.sıfırla();
        return;
      }

      // TAM DOĞRU!
      kilitli = true;
      onayBtn.hidden = true;
      aktifHedef = () => null;
      dedeSevinsin(true);
      ses.alkis();
      const sr = sandikKutu.getBoundingClientRect();
      yildizSac(sahne, sr.left + sr.width / 2, sr.top + sr.height / 2, 14);

      const kutlaSes = onluk && hedef === 10
        ? [mSes(136), mSes(137)]
        : [cSes('hepsi_' + hedef), mSes(137)];
      void ses.soyle(kutlaSes).then(() => {
        sonra(700, () => {
          if (turIdx + 1 < turlar.length) {
            turIdx++;
            turKur();
          } else {
            bitti();
          }
        });
      });
    }

    onayBtn.onclick = kontrolEt;
    guncelleDurum();

    aktifHedef = () => {
      const n = konulanKaynak.filter(x => x !== null).length;
      if (n < hedef) return agacButonlari.find(b => !b.disabled) ?? null;
      if (n > hedef) {
        for (let idx = konulanKaynak.length - 1; idx >= 0; idx--) {
          if (konulanKaynak[idx] !== null) return sandikSlotlari[idx];
        }
      }
      return onayBtn;
    };

    sonSoz = [mSes(135), cSes('say_' + hedef)];
    void ses.soyle(sonSoz).then(() => { if (!kapali) ipucu.sıfırla(); });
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
