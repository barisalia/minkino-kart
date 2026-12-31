// Ceren'in Deney Masası · Batar mı, yüzer mi? (yeni sahne; eski deneyin bilimi ve kayıtları).
// Akış: Ceren sorar → (4+) çocuk tahmin kabına dokunur → çocuk nesneyi
// suya sürükler veya önce nesneye sonra leğene dokunur. Yüzen yüzeyde sallanır, batan kabarcıklar çıkararak dibe
// iner; Ceren sonucu söyler. Yanlış tahminde Kino şaşırır (ceza yok).
// Masa kenarına bırakılan nesne sekip sepete geri döner. Kısa dokunuşta suya giden yolu gösteririz.
// Gizli sürpriz (4+): kabuklu portakal yüzer; çocuk parmağını kabuğun üstünde kaydırıp SOYAR (dört parça kabuk uçar), soyulmuş
// portakal bırakılınca batar; Ceren nedenini söyler (kabuk can yeleği). Oyuncak ördek suya düşünce vaklayıp yüzer.
// 5+: sonunda suda olanları ayırma sepetlerine çıkarır (batanlar taşlı sepete, yüzenler ördekli sepete).
import { NESNE_ADI, YUZER, gelisNesneleri, sonucSozu, sorSozu, type Nesne, type YasKumesi } from '../deney-mantik';
import { sepetOnde, sepetIci, sepetBoyu, BY2_SEPET, BY2_SIRA, halSec, karistirTohum, AYIR, BIRAKMA, KABUK_PARCA, LEGEN, NESNE_BOY, SEPET, SOYMA_YOLU, SU_TABANI, SU_YUZEYI, byAkis, icinde, orta, sepetYeri, sudakiYer, acilisSozu } from './kurallar';
import { tahminMasasi } from './yuzme-kaplari';
import { agirGiris, dibeVurdu, halka, sicrama, suItti, tepkiOnYukle } from './suda-tepki';
import './yuzme.css';
import { cizim, coz, parca, kareYap, resimGoster, suZemini, yer } from './cizimler';
import { HAPSU_CIZIMLERI, KABUK } from './hareketler';
import { halIstegi, AZ_HAREKET, bekle, bitis, bosta, fonNoktasi, isaretle, kaydir, konum, poz, salla, surukle, zipla, type Sahne } from './sahne';
import { efekt, onYukle, sirayla, soyle } from './ses';

const merkez = (el: HTMLElement) => ({
  x: (parseFloat(el.style.left) + parseFloat(el.style.width) / 2) * 16.72,
  y: (parseFloat(el.style.top) + parseFloat(el.style.height) / 2) * 9.41,
});
const soymaKareleri = ['by-soy-1','by-soy-2','by-soy-3','by-portakal-soyulmus'];
const nesneCizimi = (n: Nesne) => 'by-' + n;

export async function batarYuzer(s: Sahne, kume: YasKumesi, gelis: number, masaya: () => void) {
  // İkinci hâl (tek gelişlerde; 2–3 yaşta yok, çünkü önce tahmin ister): önce tahmin et, sonra dene.
  if ((halIstegi() ?? halSec('batar-yuzer', gelis)) === 2 && kume !== 'minik') return batarYuzer2(s, kume, gelis, masaya);
  const akis0 = byAkis(kume, gelis);
  [...KABUK, ...HAPSU_CIZIMLERI].forEach(ad => void coz(cizim(ad)));
  // Her oynayışta nesnelerin sırası değişir; ilk ikisi yine ayrı sonuçlu (çocuk iki sonucu da hemen görür).
  const sira = karistirTohum(akis0.adimlar, gelis + 7);
  const ayrik = sira.findIndex((a, i) => i > 0 && YUZER[a.nesne] !== YUZER[sira[0].nesne]);
  if (ayrik > 1) [sira[1], sira[ayrik]] = [sira[ayrik], sira[1]];
  const akis = { ...akis0, adimlar: sira };
  const { kok } = s;
  onYukle(['by-giris', 'bakalim', 'cm-tahmin', 'cm-disari', ...akis.adimlar.flatMap((a) => [sorSozu(a.nesne), sonucSozu(a.nesne)])]);
  kok.dataset.deney = 'batar-yuzer';
  tepkiOnYukle();
  const legenArka = yer(parca('by-legen-arka', 'cm-legen-arka'), LEGEN);
  const suKutusu = { x: LEGEN.x + 20, y: SU_YUZEYI, w: LEGEN.w - 40, h: SU_TABANI - SU_YUZEYI + 30 };
  const suArka = suZemini(suKutusu);
  const su = yer(parca('by-su', 'cm-su'), suKutusu);
  const legenOn = yer(parca('by-legen-on', 'cm-legen-on'), LEGEN);
  const sepet = yer(parca('by-sepet', 'cm-sepet'), SEPET);
  kok.append(legenArka, suArka, su, sepet);
  const sudakiler: { n: Nesne; el: HTMLElement }[] = [];
  const nesneler = akis.adimlar.map((a, i) => {
    const el = parca(nesneCizimi(a.nesne), 'cm-nesne', NESNE_ADI[a.nesne], true);
    el.dataset.nesne = a.nesne;
    konum(el, sepetYeri(i, akis.adimlar.length), { w: sepetBoyu(SEPET), h: sepetBoyu(SEPET) });
    if (sepetOnde(i, akis.adimlar.length)) el.classList.add('cm-on-sira');
    kok.append(el);
    // Sırası gelmeyen nesneye dokunuş da tepki alır: hafifçe sallanır (her dokunuşa tepki).
    // Sırası gelmemiş ya da kapalı eşyaya dokununca kıpırdar ve tıklar: ortak dokunuş katmanı (sahne.ts) yapar, kapalı eşyada da.
    return el;
  });
  kok.append(legenOn);
  kok.dataset.adim = 'giris';
  await sirayla([acilisSozu('batar-yuzer', gelis)]);

  const masa = tahminMasasi(s);
  // Küçük grupta sıradaki nesne, önceki sonucun konuşması sürerken tutulabilir.
  let sonAnlatim = Promise.resolve();
  let onceki: { n: Nesne; el: HTMLElement; yuva: { x: number; y: number }; onde: boolean } | undefined;

  /** Sıradaki nesneye geçmeden önce son deneyi aynı eşyayla tekrarlamak serbest. */
  async function dene(n: Nesne, el: HTMLElement, tahmin: boolean, yeniden = false): Promise<void> {
    if (!s.canli()) return;
    const kaynak = { n, el, yuva: merkez(el), onde: el.classList.contains('cm-on-sira') };
    el.classList.add('cm-sira');
    zipla(el);
    if (tahmin) await soyle(sorSozu(n));
    let tahmini: boolean | undefined;
    while (tahmin && s.canli()) {
      const secim = await masa.sec(n, !yeniden && !!onceki);
      if (typeof secim === 'boolean') { tahmini = secim; break; }
      if (!onceki || !s.canli()) return;
      const eski = onceki;
      kok.dataset.adim = 'geri-al';
      el.classList.remove('cm-sira');
      el.hidden = n === 'portakal-kabuklu';
      // Tek nesneyi geri çıkar. Diğer yüzey ve dip yuvaları, ayırma sırası korunur.
      const i = sudakiler.findIndex(o => o.el === eski.el);
      if (i >= 0) sudakiler.splice(i, 1);
      eski.el.classList.remove('cm-yuzuyor', 'cm-dipte');
      eski.el.classList.add('cm-sira');
      await kaydir(eski.el, merkez(eski.el), eski.yuva, 510, 160);
      if (!s.canli()) return;
      (eski.el as HTMLButtonElement).disabled = false;
      eski.el.classList.toggle('cm-on-sira', eski.onde);
      konum(eski.el, eski.yuva, { w: sepetBoyu(SEPET), h: sepetBoyu(SEPET) });
      await dene(eski.n, eski.el, true, true);
      if (!s.canli()) return;
      el.hidden = false;
      el.classList.add('cm-sira');
      zipla(el);
      await soyle(sorSozu(n));
    }
    if (!s.canli()) return;
    if (tahmin) {
      // Öndeki tek nesne 667 px ekranda yaklaşık 62 px genişliğinde tutulabilir.
      const bas = merkez(el);
      const on = { x: orta(SEPET).x, y: 822 };
      konum(el, bas, { w: 156, h: 156 });
      void kaydir(el, bas, on, 320, 48);
    }
    kok.dataset.adim = 'birak';
    isaretle(el, true);
    const birakildi = birakmayiBekle(el);
    if (tahmin) void soyle('by-birak');
    else {
      // Bir sonraki soru, çocuk nesneyi çoktan bıraktıysa eylemin gerisinden gelmesin.
      const hazir = () => s.canli() && el.classList.contains('cm-surukle') &&
        !el.classList.contains('cm-tutuluyor') && !el.hasAttribute('aria-pressed');
      void sonAnlatim.then(async () => {
        if (hazir() && await soyle(sorSozu(n)) && hazir()) void soyle('by-birak');
      });
    }
    await birakildi;
    if (!s.canli()) return;
    isaretle(el, false);
    el.classList.remove('cm-sira');
    (el as HTMLButtonElement).disabled = true;
    kok.dataset.adim = 'dusuyor';
    // Küçük grup tahmin etmez; onlar da suyun itişini ve ağır düşüşü her seferinde görür.
    const tuttu = tahmini === undefined || tahmini === YUZER[n];
    if (tuttu) void bekle(420).then(() => { if (s.canli()) poz(s.kino, 'kino-gozluk', 'sevinc', 1900); });
    await suyaDus(n, el, tuttu);
    if (!s.canli()) return;
    kok.dataset.adim = 'gozlem';
    if (tahmini !== undefined) {
      masa.gozlem(n, tahmini);
      onceki = el.classList.contains('cm-portakal') ? undefined : kaynak;
    }
    if (tuttu) poz(s.kino, 'kino-gozluk', 'sevinc', 1200);
    else { poz(s.kino, 'kino-gozluk', 'saskin', 1400); salla(s.kino); }
    sonAnlatim = soyle(sonucSozu(n)).then(async tamam => {
      if (tamam && s.canli() && n === 'oyuncak-ordek') {
        efekt('vak'); await soyle('cm-ordek');
      }
    });
    if (tahmin) await Promise.all([sonAnlatim, bekle(1700)]);
  }
  // Parmak ucunu takip ettir. Hareket örneği gerçek nesneyi oynatmaz.
  function goster(bas: { x: number; y: number }, son = bas, yay = 0) {
    const pati = parca('th-ipucu', 'by-el');
    const yol = !AZ_HAREKET && bas !== son;
    const sure = yol ? 2100 : 1300;
    konum(pati, bas, { w: 106, h: 106 });
    kok.append(pati);
    if (!AZ_HAREKET) pati.animate([
      { opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .85 }, { opacity: 0 },
    ], { duration: sure });
    if (yol) void bekle(410).then(() => {
      if (pati.isConnected) void kaydir(pati, bas, son, 1120, yay);
    });
    void bekle(sure).then(() => pati.remove());
    return pati;
  }

  /** Tek dokunuşla seçmek de sürüklemek de aynı suya düşme animasyonuna bağlanır. */
  async function birakmayiBekle(el: HTMLElement) {
    const bas = merkez(el);
    const hedef = { x: orta(LEGEN).x, y: SU_YUZEYI + 90 };
    const dinle = new AbortController();
    let elIsareti: HTMLElement | undefined;
    function yoluGoster() {
      if (!s.canli() || el.classList.contains('cm-tutuluyor')) return;
      elIsareti?.remove();
      const buradan = { x: Math.min(bas.x + 46, 1524), y: bas.y + 26 };
      const buraya = { x: hedef.x + 46, y: hedef.y + 46 };
      elIsareti = goster(buradan, buraya, 88);
    }
    function vazgec() {
      elIsareti?.remove();
      el.removeAttribute('aria-pressed');
    }
    el.addEventListener('pointerdown', e => { if (e.isPrimary) vazgec(); }, { signal: dinle.signal });
    const durdur = bosta(kok, () => { yoluGoster(); void soyle('by-birak'); });
    const dokunarak = await new Promise<boolean>(coz => {
      const dur = () => {
        dinle.abort();
        suruklemeyiBitir();
        durdur();
        vazgec();
      };
      // Tek dokunuş yeter: eşya kendisi suya gider (14 Aralık: ikinci dokunuşu bekleyen halkalar anlaşılmıyordu).
      const sec = () => { if (s.canli()) { dur(); coz(true); } };
      const suruklemeyiBitir = surukle(kok, {
        ogeler: [el],
        birak: async (_el, p) => {
          if (icinde(p, BIRAKMA)) { dur(); coz(false); return true; }
          if (icinde(p, SEPET) || Math.hypot(p.x - bas.x, p.y - bas.y) < 102) {
            sec();
            return false;
          }
          efekt('boing');
          const kenar = { x: Math.max(184, Math.min(1488, p.x)), y: 735 };
          await kaydir(el, p, kenar, 360, 55, 'ease-in');
          if (!s.canli()) return true;
          poz(s.kino, 'kino-gozluk', 'saskin', 1200); salla(s.kino);
          void soyle('cm-disari');
          void bekle(360).then(() => { if (!dinle.signal.aborted) yoluGoster(); });
          return false;
        },
      });
      s.sinyal.addEventListener('abort', () => { dur(); coz(false); }, { once: true, signal: dinle.signal });
    });
    if (!dokunarak || !s.canli()) return;
    el.getAnimations().forEach(a => a.cancel());
    await kaydir(el, merkez(el), { x: hedef.x, y: SU_YUZEYI - 104 }, 525, 124);
  }
  const suyaDus = (n: Nesne, el: HTMLElement, canli: boolean) => suyaDusur(kok, sudakiler, n, el, NESNE_BOY, canli);

  for (const [i, a] of akis.adimlar.entries()) { await dene(a.nesne, nesneler[i], a.tahmin); if (!s.canli()) return; }
  await sonAnlatim;
  if (!s.canli()) return;

  // ----- Gizli sürpriz: portakal -----
  if (akis.surpriz && s.canli()) {
    kok.dataset.adim = 'surpriz';
    await soyle('by-surpriz');
    if (!s.canli()) return;
    for (const ad of soymaKareleri) {
      const url = cizim(ad);
      if (url) new Image().src = url;
    }
    const p = parca('by-portakal-kabuklu', 'cm-nesne cm-portakal', 'Portakal', true);
    p.dataset.nesne = 'portakal-kabuklu';
    // İki kap da görünür kalsın. Soyulmuş hali yine aynı yerden alınır.
    const surprizYeri = orta(SEPET);
    konum(p, surprizYeri, { w: NESNE_BOY, h: NESNE_BOY });
    kok.append(p);
    zipla(p);
    await dene('portakal-kabuklu', p, true);
    if (!s.canli()) return;
    await bekle(780);
    if (!s.canli()) return;
    // Soyma: portakal sudan masaya çıkar (Ceren alır), çocuk parmağını kabuğun üstünde kaydırır.
    sudakiler.pop();
    p.classList.remove('cm-yuzuyor');
    (p as HTMLButtonElement).disabled = false;
    const soymaYeri = { x: 810, y: 427 };
    await kaydir(p, merkez(p), soymaYeri, 600, 60);
    if (!s.canli()) return;
    konum(p, soymaYeri, { w: 266, h: 266 });
    // Soyma dinleyicisi portakal yerine gelir gelmez kurulur: çocuk Ceren konuşurken soymaya başlarsa ilk çekişler kaybolmaz.
    const soyuldu = soy(p);
    kok.dataset.adim = 'soy';
    await soyle('by-soy');
    if (!s.canli()) return;
    if (p.dataset.kabuk !== '0') void soyle('cm-soy-cek');
    await soyuldu;
    if (!s.canli()) return;

    p.dataset.nesne = 'portakal-soyulmus';
    p.setAttribute('aria-label', 'Soyulmuş portakal');
    await kaydir(p, soymaYeri, orta(SEPET), 460, 100);
    if (!s.canli()) return;
    konum(p, orta(SEPET), { w: NESNE_BOY, h: NESNE_BOY });
    await dene('portakal-soyulmus', p, true);
    if (!s.canli()) return;
    poz(s.kino, 'kino-gozluk', 'saskin', 1600);
    if (akis.ayir) await soyle('by-neden');
  }

  masa.temizle();
  // ----- Ayırma (5+) -----
  if (akis.ayir && s.canli()) await ayir();
  if (!s.canli()) return;
  if (s.canli() && kume === 'bes') await soyle('by-agir');
  await karsilastir(s, masaya);

  /** Kabuk parçaları: parmak portakalın üstünde SOYMA_YOLU kadar yol aldıkça bir parça kalkıp uçar. */
  function soy(p: HTMLElement) {
    return new Promise<void>((coz) => {
      let kalan = KABUK_PARCA, yol = 0;
      let parmak: number | undefined;
      let son = merkez(p), basla = son, parcada = KABUK_PARCA;
      p.dataset.kabuk = String(kalan);
      let ornek: HTMLElement | undefined;
      const ornekGoster = () => {
        if (!s.canli() || parmak !== undefined || !kalan) return;
        ornek?.remove();
        const m = merkez(p);
        ornek = goster({ x: m.x - 42, y: m.y + 46 }, { x: m.x + 133, y: m.y + 46 });
      };
      const durdur = bosta(kok, () => { ornekGoster(); void soyle('cm-soy-cek'); });
      const dinle = new AbortController();
      const ayar = {signal: dinle.signal};
      const hareket = (e: PointerEvent) => {
        if (e.pointerId !== parmak || !s.canli()) return;
        const q = fonNoktasi(kok, e);
        const m = merkez(p);
        // Yalnız meyvenin üstünden geçen kısmı say. Dışarı taşan parmak
        // ekranın karşı köşesinde kabuk koparamaz.
        const r = parseFloat(p.style.width) * 16.72 * .47;
        const uzak = Math.hypot(q.x - m.x, q.y - m.y);
        const katsayi = uzak > r ? r / uzak : 1;
        const uc = { x: m.x + (q.x-m.x)*katsayi, y: m.y + (q.y-m.y)*katsayi };
        if (uzak <= r || Math.hypot(son.x-m.x,son.y-m.y) < r-.5) {
          yol += Math.hypot(uc.x - son.x, uc.y - son.y);
        }
        son = uc;
        if (yol >= SOYMA_YOLU) kopar();
      };
      const kopar = () => {
        yol = 0; kalan--;
        p.dataset.kabuk = String(kalan);
        const i = KABUK_PARCA - kalan;
        kareYap(p, soymaKareleri[i-1]);
        efekt('kabuk');
        kabukUcur(p, i);
        if (kalan === 0) { dinle.abort(); durdur(); isaretle(p, false); coz(); }
      };
      p.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary || parmak !== undefined || e.button !== 0) return;
        e.preventDefault();
        ornek?.remove();
        parmak = e.pointerId;
        p.setPointerCapture(e.pointerId);
        son = fonNoktasi(kok, e);
        basla = son; parcada = kalan;
        isaretle(p,false);
      }, ayar);
      p.addEventListener('pointermove', hareket, ayar);
      const dur = (e: PointerEvent) => {
        if (e.pointerId !== parmak) return;
        parmak = undefined;
        // Yalnız dokunan çocukta da kabuktan bir parça kopar.
        const q = fonNoktasi(kok, e);
        if (e.type === 'pointerup' && kalan && kalan === parcada && Math.hypot(q.x - basla.x, q.y - basla.y) < 20) kopar();
      };
      p.addEventListener('pointerup', dur, ayar);
      p.addEventListener('pointercancel', dur, ayar);
      p.addEventListener('lostpointercapture', dur, ayar);
    });
  }
  function kabukUcur(p: HTMLElement, i: number) {
    if (AZ_HAREKET) return;
    const k = parca(KABUK[0], 'cm-kabuk');
    const m = merkez(p);
    const yon = i % 2 ? -1 : 1;
    yer(k, { x: m.x - 45, y: m.y - 92 + i*31, w: 90, h: 70 });
    kok.append(k);
    const sure = 1000 / 15;
    const ucus = k.animate([
      { translate: '0 0', rotate: '0deg' },
      { translate: yon*110+'% -70%', rotate: yon*65+'deg', offset: .42, opacity: 1 },
      { translate: yon*234+'% 34%', rotate: yon*136+'deg', offset: .9, opacity: .9 },
      { translate: yon*250+'% 70%', rotate: yon*160+'deg', opacity: 0 }
    ], { duration: KABUK.length * sure, easing: 'linear', fill: 'forwards' });
    // Aynı anda uçan her parçanın kendi saati var. Çizim ve konum birlikte ilerler.
    const img = k.querySelector('img')!;
    let son = 0;
    function kivril() {
      if (!k.isConnected || !s.canli()) return;
      const n = Math.min(KABUK.length - 1, Math.floor(Number(ucus.currentTime) / sure));
      if (n !== son) { resimGoster(img, cizim(KABUK[n])!); son = n; }
      if (n < KABUK.length - 1) requestAnimationFrame(kivril);
    }
    requestAnimationFrame(kivril);
    void ucus.finished.then(() => k.remove(), () => k.remove());
  }
  async function ayir() {
    sepet.remove();
    const tasli = yer(parca('by-sepet-tasli', 'cm-ayir-sepet'), AYIR.batar), ordekli = yer(parca('by-sepet-ordekli', 'cm-ayir-sepet'), AYIR.yuzer);
    const els_ayir_say = { batar: 0, yuzer: 0 };
    tasli.dataset.sepet = 'batar'; ordekli.dataset.sepet = 'yuzer';
    kok.append(tasli, ordekli);
    const kalan = new Set(sudakiler.map((x) => x.el));
    sudakiler.forEach((x) => { (x.el as HTMLButtonElement).disabled = false; x.el.classList.remove('cm-yuzuyor'); });
    let durdur = () => {}, elIsareti: HTMLElement | undefined;
    /** Parmak ucu eşyanın üstünden başlar, kendi sepetinin içinde biter. */
    const yolGoster = (el: HTMLElement) => {
      elIsareti?.remove();
      if (el.classList.contains('cm-tutuluyor')) return;
      const a = merkez(el), b = orta(AYIR[YUZER[el.dataset.nesne as Nesne] ? 'yuzer' : 'batar']);
      elIsareti = goster({ x: a.x + 36, y: a.y + 40 }, { x: b.x + 36, y: b.y + 40 }, 60);
    };
    kok.addEventListener('pointerdown', () => elIsareti?.remove(), { signal: s.sinyal });
    const ayrildi = new Promise<void>((coz) => {
      const kapat = surukle(kok, {
        ogeler: sudakiler.map((x) => x.el),
        birak: async (el, p, bas) => {
          // Yalnız dokunulan eşya boşa gitmez: zıplar, el onu hangi sepete taşıyacağını hemen gösterir (14 Aralık).
          if (Math.hypot(p.x - bas.x, p.y - bas.y) < 102) { void bekle(340).then(() => { if (s.canli() && kalan.has(el)) { zipla(el); yolGoster(el); } }); return false; }
          const n = el.dataset.nesne as Nesne, hedef = icinde(p, AYIR.batar) ? 'batar' : icinde(p, AYIR.yuzer) ? 'yuzer' : null;
          if (!hedef) return false;
          if ((hedef === 'yuzer') !== YUZER[n]) { salla(hedef === 'batar' ? tasli : ordekli); efekt('boing'); void soyle('cm-ayir-yanlis'); return false; }
          const k = AYIR[hedef];
          const yerli = els_ayir_say[hedef]++;
          el.classList.remove('cm-dipte');
          konum(el, sepetIci(k, yerli, 3), { w: sepetBoyu(k), h: sepetBoyu(k) });
          (el as HTMLButtonElement).disabled = true; efekt('tik'); zipla(hedef === 'batar' ? tasli : ordekli);
          kalan.delete(el);
          if (!kalan.size) { kapat(); coz(); }
          return true;
        },
      });
    });
    kok.dataset.adim = 'ayir';
    await soyle('by-ayir');
    durdur = bosta(kok, () => {
      const el = [...kalan][0];
      if (el) yolGoster(el);
      void soyle('by-ayir-ipucu');
    });
    await ayrildi;
    durdur();
    await soyle('by-ayir-tamam');
  }
}

/**
 * Şıp: nesne suya düşer; yüzen yüzeyde sallanır, batan kabarcıklarla dibe iner. canli: doğru tahminde (ve tahmin etmeyen
 * küçük grupta) nedeni gösteren büyük tepki (suda-tepki.ts): ağır sıçrama ve hava kabarcıkları ya da suyun yukarı itişi.
 */
export async function suyaDusur(kok: HTMLElement, sudakiler: { n: Nesne; el: HTMLElement }[], n: Nesne, el: HTMLElement, boyut = NESNE_BOY, canli = false) {
  kok.dataset.sudaTepki = canli ? (YUZER[n] ? 'itti' : 'agir') : 'sade';
  const bas = merkez(el);
  const dolu = sudakiler.filter(x => YUZER[x.n] === YUZER[n]).map(x => merkez(x.el).x);
  const yuvalar = Array.from({length: YUZER[n] ? 4 : 3}, (_, i) => sudakiYer(n, i));
  // Parmağın bıraktığı tarafa en yakın boş yer. Önceden bırakılanlar kıpırdamaz.
  const hedef = yuvalar.filter(y => dolu.every(x=> Math.abs(y.x-x)>60))
    .sort((a,b) => Math.abs(a.x-bas.x)-Math.abs(b.x-bas.x))[0] ?? yuvalar[0];
  if (boyut !== NESNE_BOY) {
    hedef.x = YUZER[n] ? 654 : 965;
    if (!YUZER[n]) hedef.y -= 20;
  }
  const boy = parseFloat(el.style.width) * 16.72;
  el.classList.remove('cm-on-sira');
  konum(el, bas, {w:boyut,h:boyut});
  const temas = {x:hedef.x, y:SU_YUZEYI - boyut*.35};
  const sure = Math.min(380, 155 + Math.hypot(bas.x-hedef.x,bas.y-temas.y)*.45);
  if (!AZ_HAREKET) el.animate([{scale:String(boy/boyut)}, {scale:'1'}], {duration:sure,easing:'ease-out'});
  // Parmağı suya kadar indiren çocukta da su düzleminde kısa bir temas yayı.
  await kaydir(el, bas, temas, sure, bas.y > SU_YUZEYI ? 60 : 0, 'ease-in');
  if (!el.isConnected) return;
  efekt('su');
  if (!canli) { halka(kok, hedef.x); sicrama(kok, hedef.x); }
  else if (!YUZER[n]) agirGiris(kok, hedef.x, el);
  if (canli && YUZER[n]) {
    void kaydir(el, temas, hedef, 260, 0, 'ease-out');
    await suItti(kok, el, hedef.x);
    if (!el.isConnected) return;
  } else if (YUZER[n]) {
    await kaydir(el, temas, hedef, 410, 0, 'cubic-bezier(.2,1.9,.46,1)');
    el.classList.add('cm-yuzuyor');
  } else {
    await kaydir(el, temas, { x: hedef.x, y: SU_YUZEYI + 55 }, 225, 0, 'ease-out');
    if (!el.isConnected) return;
    efekt('blup');
    if (!canli) kabarcik(kok, hedef.x);
    await kaydir(el, { x: hedef.x, y: SU_YUZEYI + 55 }, hedef, canli ? 520 : 760, 0, canli ? 'cubic-bezier(.5,.1,.9,.7)' : 'cubic-bezier(.3,.2,.5,1)');
    if (!el.isConnected) return;
    el.classList.add('cm-dipte');
    if (canli) await dibeVurdu(kok, n, el, hedef.x, hedef.y);
  }
  sudakiler.push({ n, el });
}
function kabarcik(kok: HTMLElement, x: number) {
  if (AZ_HAREKET) return;
  for (let i = 0; i < 5; i++) {
    const b = yer(document.createElement('i'), { x: x - 14 + (i % 3) * 14, y: SU_TABANI - 40, w: 18, h: 18 });
    b.className = 'cm-kabarcik';
    kok.append(b);
    b.animate([{ translate: '0 0', opacity: 0.9 }, { translate: '0 -' + (500 + i * 60) + '%', opacity: 0 }], { duration: 900 + i * 140, delay: i * 120, easing: 'ease-out' })
      .finished.then(() => b.remove(), () => b.remove());
  }
  efekt('kabarcik');
}

/**
 * Batar mı, yüzer mi? · ikinci hâl "önce tahmin et": nesneler raftaki gözlerde durur. Çocuk önce her birini bir tahmin sepetine
 * koyar (taşlı sepet: batar, ördekli sepet: yüzer); hepsi yerleşince sepetlerden alıp suya bırakarak dener. Tahmin tutarsa
 * nesne parlar; tutmazsa Ceren "tahminimiz başka çıktı" der, ceza yok. Nesne takımı gelişe göre (başka nesneler).
 */
export async function batarYuzer2(s: Sahne, kume: YasKumesi, gelis: number, masaya: () => void) {
  const { kok } = s;
  const liste = karistirTohum(gelisNesneleri(kume, gelis + 1), gelis);
  onYukle(['cm-by2-giris', 'cm-by2-dene', 'cm-by2-yanlis', 'cm-by2-dogru', ...liste.map((n) => sonucSozu(n))]);
  kok.dataset.deney = 'batar-yuzer'; kok.dataset.hal = '2';
  tepkiOnYukle();
  const legenArka = yer(parca('by-legen-arka', 'cm-legen-arka'), LEGEN);
  const suKutusu = { x: LEGEN.x + 20, y: SU_YUZEYI, w: LEGEN.w - 40, h: SU_TABANI - SU_YUZEYI + 30 };
  const suArka = suZemini(suKutusu);
  const su = yer(parca('by-su', 'cm-su'), suKutusu);
  const legenOn = yer(parca('by-legen-on', 'cm-legen-on'), LEGEN);
  const tasli = yer(parca('by-sepet-tasli', 'cm-ayir-sepet'), BY2_SEPET.batar), ordekli = yer(parca('by-sepet-ordekli', 'cm-ayir-sepet'), BY2_SEPET.yuzer);
  tasli.dataset.sepet = 'batar'; ordekli.dataset.sepet = 'yuzer';
  // Önce tahmin: leğen henüz yok, eşyalar masada sıra; leğen tahminler bitince gelir (dene).
  for (const e of [legenArka, suArka, su, legenOn]) e.classList.add('cm-sakli');
  kok.append(legenArka, suArka, su, tasli, ordekli);
  const els = liste.map((n, i) => {
    const el = parca(nesneCizimi(n), 'cm-nesne', NESNE_ADI[n], true);
    el.dataset.nesne = n;
    konum(el, BY2_SIRA(i, liste.length), { w: 130, h: 130 });
    kok.append(el);
    return el;
  });
  kok.append(legenOn);
  kok.dataset.adim = 'giris';
  await soyle('cm-by2-giris');
  // ----- Önce tahmin: her nesne bir sepete -----
  kok.dataset.adim = 'tahmin-sepet';
  const tahmin = new Map<HTMLElement, boolean>();
  const sayac = { batar: 0, yuzer: 0 };
  const dur = bosta(kok, () => void soyle('cm-by2-giris'));
  await new Promise<void>((coz) => {
    const kapat = surukle(kok, {
      ogeler: els,
      birak: (el, p) => {
        const hedef = icinde(p, BY2_SEPET.batar) ? 'batar' : icinde(p, BY2_SEPET.yuzer) ? 'yuzer' : null;
        if (!hedef || tahmin.has(el)) return false;
        tahmin.set(el, hedef === 'yuzer');
        (el as HTMLButtonElement).disabled = true;
        const k = BY2_SEPET[hedef], i = sayac[hedef]++;
        konum(el, sepetIci(k, i, 4), { w: sepetBoyu(k), h: sepetBoyu(k) });
        el.classList.toggle('cm-on-sira', sepetOnde(i, 4));
        el.dataset.tahmin = hedef;
        efekt('tik'); zipla(hedef === 'batar' ? tasli : ordekli);
        if (tahmin.size === els.length) { kapat(); coz(); }
        return true;
      },
    });
  });
  dur();
  if (!s.canli()) return;
  // ----- Dene: sepetlerden suya -----
  for (const e of [legenArka, suArka, su, legenOn]) e.classList.remove('cm-sakli');
  efekt('dok'); zipla(legenOn);
  await soyle('cm-by2-dene');
  if (!s.canli()) return;
  for (const el of els) (el as HTMLButtonElement).disabled = false;
  kok.dataset.adim = 'dene';
  const sudakiler: { n: Nesne; el: HTMLElement }[] = [];
  let tutan = 0;
  // Bırakılan her eşya sıraya girer: Ceren bir önceki sonucu söylerken bırakılan eşya leğenin kenarında bekler
  // (çocuğun hızlı eli boşa gitmez), sıra gelince suya düşer.
  const sira: HTMLElement[] = [];
  const sirala = () => sira.forEach((e,i) => {
    konum(e, { x: 808+(i-(sira.length-1)/2)*130, y:464 }, { w: 110, h: 110 });
  });
  let uyan: (() => void) | null = null;
  const kapat = surukle(kok, {
    ogeler: els,
    dokununca: () => orta(BIRAKMA),
    birak: (e, p) => {
      if (!icinde(p, BIRAKMA)) { efekt('boing'); return false; }
      (e as HTMLButtonElement).disabled = true;
      sira.push(e);
      if (sira.length > 1 || kok.dataset.adim !== 'dene') {
        e.classList.add('cm-sira');
        sirala();
      }
      uyan?.();
      return true;
    },
  });
  for (let k = 0; k < els.length && s.canli(); k++) {
    kok.dataset.adim = 'dene';
    if (!sira.length) await new Promise<void>((coz) => { uyan = coz; });
    uyan = null;
    const el = sira.shift()!;
    sirala();
    el.classList.remove('cm-sira');
    kok.dataset.adim = 'dene-sonuc';
    const n = el.dataset.nesne as Nesne;
    const dogru = tahmin.get(el) === YUZER[n];
    await suyaDusur(kok, sudakiler, n, el, NESNE_BOY, dogru);
    if (!s.canli()) return;
    el.dataset.sonuc = dogru ? 'tuttu' : 'tutmadi';
    await soyle(sonucSozu(n));
    if (dogru) { tutan++; efekt('ting'); poz(s.kino, 'kino-gozluk', 'sevinc', 900); }
    else { poz(s.kino, 'kino-gozluk', 'saskin', 1200); salla(s.kino); await soyle('cm-by2-yanlis'); }
  }
  kapat();
  if (!s.canli()) return;
  kok.dataset.tutan = String(tutan);
  if (tutan === els.length) await soyle('cm-by2-dogru');
  if (kume === 'bes') await soyle('by-agir');
  await karsilastir(s, masaya);
}

/** Aynı leğende iki meyve. Özellikle soyma adımı olmayan turlarda, Ceren
 * kabuğu sormadan önce iki sonucun da gözlenebilmesi gerekir. */
async function karsilastir(s: Sahne, masaya: () => void) {
  if (!s.canli()) return;
  const {kok} = s;
  kok.dataset.adim = 'karsilastir';
  const paket = Array.from(kok.querySelectorAll<HTMLElement>('.cm-nesne, .cm-ayir-sepet, .cm-sepet'));
  if (!AZ_HAREKET) await Promise.all(paket.map(el =>
    el.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'}).finished.catch(()=>{})));
  if (!s.canli()) return;
  for (const el of paket) el.hidden = true;
  const meyveler = (['portakal-kabuklu', 'portakal-soyulmus'] as const).map((n,i) => {
    const el = parca(nesneCizimi(n),'cm-karsilastir',NESNE_ADI[n],true) as HTMLButtonElement;
    el.disabled = true;
    konum(el,{x:654+i*311,y:442},{w:198,h:198});
    kok.append(el);
    return { el,n };
  });
  const indir = async () => {
    kok.dataset.portakallar = 'dusuyor';
    const su: { n: Nesne; el: HTMLElement }[] = [];
    await Promise.all(meyveler.map(({el,n})=>suyaDusur(kok,su,n,el,187,true)));
    if (s.canli()) kok.dataset.portakallar = 'suda';
  };
  await bekle(540);
  if (!s.canli()) return;
  await indir();
  if (!s.canli()) return;
  await bekle(550);
  if (!s.canli()) return;
  await bitis(s,'by-cikartma',masaya);
  if (!s.canli()) return;
  // Ödülü ve ilk yanıtı değiştirmeden çocuk iki meyveyi yeniden dener.
  const yine = async () => {
    if (kok.dataset.portakallar !== 'suda' || !s.canli()) return;
    kok.dataset.portakallar = 'yukari';
    await Promise.all(meyveler.map(({el},i) => {
      el.classList.remove('cm-yuzuyor', 'cm-dipte');
      return kaydir(el,merkez(el),{x:654+i*311,y:442},490,40);
    }));
    if (s.canli()) await indir();
  };
  for (const {el} of meyveler) { el.disabled = false; el.onclick = yine; }
}
