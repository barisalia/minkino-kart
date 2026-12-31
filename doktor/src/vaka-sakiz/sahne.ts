// Minik Doktor · Y13 "Polly'nin Sakızı" (sekiz adım; veri.ts başındaki senaryo). İskelet vaka-kit'te; burada yakın planın
// katmanları, el hareketleri ve Polly'nin tepkileri. Çizimler Astra'dan (assets/doktor/sakiz/; defter ve damga Dikenli Pati'den).
// Yalnız ?oyun=sakiz önizlemesi. Klinik sırasına eklenmez.
import { onYukleyici } from '../vaka-kit/onyukle';
import { cesitKur, oncekiKurulum, oynayisRast, tohumVerildi } from '../vaka-kit/cesit';
import './sakiz.css';
import { TEST_MODU } from '../../../src/ui/dom';
import { gizliKino } from '../vaka/gizli';
import { konusmaSirasi } from './konusma';
import { defterKur } from '../vaka/defter-ek';
import { ortalamaHiz } from '../vaka-kit/ortak';
import { eksikCizimleri, el, koy, ortala, pop, sure, vakaBaslat, ziplat, type Iskelet, type Nokta, type Tutulan, type Yas } from '../vaka-kit/iskelet';
import {
  ORTAK_SKZ, ALETLER, CIRP_HIZI, EFEKT, EFEKTLER, ELMA_RENK, HASTA_DUGMESI, KAPANIS, KARE_MS, MASA, PAYLASILAN, SAKIZ_DOSYALAR, SAKIZ_RENK, SES_ADLARI, SKZ, SOY_HIZI, YAG_MS, YAKIN, ZORLUK,
  soyleyis, yakin, type Asama,
  sakizCesitSec, sahneDosyalari,
  DUSUNME_5,
} from './veri';

export const eksikCizimler = (): string[] => eksikCizimleri('sakiz', SAKIZ_DOSYALAR, PAYLASILAN);
const soz = (ad: string) => (TEST_MODU ? ad : soyleyis(ad, Math.random));

export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; onyukle?: boolean } = {}): void {
  // Açılış ve yakın çekimde aynı sakız, çantada ve tepside aynı elma.
  const rast = TEST_MODU && !tohumVerildi()
    ? ((t = 13) => () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648)()
    : oynayisRast(13);
  const ilkGelis = !tohumVerildi() && !TEST_MODU && !oncekiKurulum('sakiz');
  const sec = (r: () => number) => {
    const aday = sakizCesitSec(r, ZORLUK[yas].parca);
    return ilkGelis ? { ...aday, renk: 0, elmaRenk: 1 } : aday;
  };
  const cesit = secenek.onyukle ? sec(rast) : cesitKur('sakiz', sec, rast, 3);
  const [bekle, kanat, kirp] = SKZ.gelis[cesit.renk];
  vakaBaslat(kok, yas, secenek, {
    oyun: 'sakiz', klasor: 'sakiz', dusunme: DUSUNME_5, dosyalar: secenek.onyukle ? SAKIZ_DOSYALAR : sahneDosyalari(cesit.renk, cesit.elmaRenk), paylasilan: PAYLASILAN,
    hasta: { ad: 'Polly', kutu: MASA.polly, bekleme: [bekle, kanat], kirp, sevinc: [SKZ.masaSevinc[0], SKZ.masaSevinc[1]],
      son: SKZ.masaSon, yildizNoktalari: MASA.yildizNoktalari,
      dokunma: MASA.gaga, dugme: HASTA_DUGMESI, gogus: MASA.gogus, yaklasma: MASA.yaklasma },
    cantaAletleri: [SKZ.kasik, SKZ.yag, SKZ.bez, SKZ.elma[cesit.elmaRenk]], seritAletleri: [SKZ.kasik, SKZ.yag, SKZ.bez],
    yakinFon: SKZ.fon,
    sesler: [...SES_ADLARI, ...EFEKTLER],
    sozler: { giris: soz('pp-mmh'), canta: '', son: soz('pp-son') },
    kapanis: KAPANIS,
  }, I => kur(I, cesit, rast));
}

function kur(I: Iskelet, { renk, elmaRenk, parcalar }: ReturnType<typeof sakizCesitSec>, rast: () => number) {
  const Z = ZORLUK[I.yas];
  const { resim, yigin, ses, oynat, parilti } = I;
  const konusma = konusmaSirasi(I);
  const soyle = (ad: string, gerekli?: () => boolean) => konusma.soyle(soz(ad), gerekli);
  const B = SKZ.bas;
  const balonYerleri = YAKIN.balon.slice(0, Z.balon);

  // durum
  let patlayan = 0, kasikMs = 0, mat = false, soyId = -1, soyBas: Nokta | null = null, soyHiz = 0, soyuldu = false, boingSayisi = 0;
  const yaglandi = parcalar.map(() => false), silinen = parcalar.map(() => 0), temiz = parcalar.map(() => false);
  let yagUstunde = -1, yagMs = 0, gagayaYag = 0;
  let cirpId = -1, cirpSon: Nokta | null = null, cirpYan = -1, cirpSayi = 0, cirpHiz = 0, sapkaUctu = false;
  let parlatYol = 0, parlatKademe = 0, yedi = false;
  const y = I.yakin;
  const katman = (adlar: readonly string[], sol: number, ust: number, g: number, y: number, sinif: string) => {
    const r = yigin(adlar, 'vk-katman sk-poz ' + sinif);
    koy(r.kutu, { sol, ust, g, y });
    return r;
  };
  const basY = katman(SKZ.poz, 160, 0, 1520, 962, 'sk-polly');
  const hekim = katman(SKZ.hekim, 1372, 368, 606, 613, 'sk-hekim');
  const selam = katman(SKZ.selam, 1500, 496, 490, 478, 'sk-selam');
  let ucus = -1, sicrama = -1;
  // Kitin yardım dokunuşu etkin kalır. Bu kadrajın kendi Kino pozu gagayla aynı ölçektedir.
  if (I.kinoYakin) {
    koy(I.kinoYakin, { sol: 1372, ust: 368, g: 606, y: 613 });
    I.kinoYakin.classList.add('sk-yardim');
  }
  const lastik = SKZ.sakiz[renk], sert = SKZ.mat[renk];
  const sakizY = katman([...lastik, sert], 855, 334, 850, 344, 'sk-sakiz');
  const sapka = resim(SKZ.sapka, 'vk-katman sk-sapka');
  koy(sapka, { sol: 592, ust: 3, g: 494, y: 295 });
  let burna = -1, cirpBas = -1, cirpBitti = false, tepkiSon = 0, tepki = 0, elmaAn = -1;
  let ozelYuz = '', ozelSon = 0, basSimdi = '';
  const basGoster = (ad: string) => { if (ad !== basSimdi) { basSimdi = ad; basY.goster(ad); } };
  const yuz = (ad: string, ms: number) => { ozelYuz = ad; ozelSon = performance.now() + ms; };
  function kinoTepki(poz: 'sasir' | 'sevin', ms: number) {
    tepki = poz === 'sasir' ? 1 : 3; tepkiSon = performance.now() + ms;
  }
  const goster = (e: HTMLElement, acik: boolean) => e.classList.toggle('sk-yok', !acik);
  const soyY = katman(SKZ.soy[renk], 850, 444, 242, 470, 'sk-soy');
  let soyKare = 0;
  function soyGoster(i: number) {
    soyKare = i;
    if (i >= 0) soyY.goster(SKZ.soy[renk][i]);
    goster(soyY.kutu, i >= 0);
    goster(sakizY.kutu, i < 0 && !soyuldu);
  }
  soyGoster(-1);
  goster(selam.kutu, false);
  const durbun = resim(SKZ.durbun, 'vk-katman sk-durbun');
  ortala(durbun, { x: 906, y: 660 }, 540, 365);
  durbun.hidden = true;
  let durbunSayisi = 0;
  const balonlar = balonYerleri.map(p => {
    const b = el('button', 'vk-katman sk-balon'); b.type = 'button'; b.setAttribute('aria-label', 'Sakız balonu');
    const boy = Math.round(111 + rast() * 24);
    ortala(b, p, boy, boy); b.append(resim(SKZ.balon[renk], 'vk-tam'));
    b.addEventListener('pointerdown', e => {
      if (e.button !== 0 || I.tutulan() || asama() !== 'balon' || b.hidden) return;
      b.hidden = true; patlayan++;
      void oynat(SKZ.balonPit, p, 180, 180, KARE_MS.pit); ses(EFEKT.pit, 0.8, 1 + patlayan * 0.1); yuz(B.kirp, 140); kinoTepki('sevin', 300);
      if (patlayan >= balonlar.length) { soyle('pp-mmh'); gec('kasik'); if (!I.soruAcik()) ziplat(dokKasik); }
    });
    return b;
  });
  const parcaEl = parcalar.map(p => { const r = yigin([SKZ.parca[renk], SKZ.parcaYagli[renk]], 'vk-katman'); ortala(r.kutu, p, 97, 97); return r; });
  const kenar = el('button', 'vk-katman sk-kenar'); kenar.type = 'button'; kenar.setAttribute('aria-label', 'Sakızın kenarı'); ortala(kenar, YAKIN.kenar, 220, 160); kenar.hidden = true;
  const cirpAlani = el('div', 'vk-katman sk-cirp'); koy(cirpAlani, { sol: YAKIN.yan[0].x - 220, ust: 460, g: YAKIN.yan[1].x - YAKIN.yan[0].x + 440, y: 420 }); cirpAlani.hidden = true;
  const basHedef = el('div', 'vk-katman sk-bas-hedef'); ortala(basHedef, YAKIN.bas, 360, 260);
  y.append(basY.kutu, hekim.kutu, selam.kutu, sapka, ...parcaEl.map(r => r.kutu), sakizY.kutu, soyY.kutu, ...balonlar, kenar, cirpAlani, basHedef, durbun);

  // şerit: soğuk kaşık, yağ, bez, elma
  const dokKasik = I.dokDugmesi(0, SKZ.kasik, 'Soğuk kaşık'), dokYag = I.dokDugmesi(1, SKZ.yag, 'Yağ şişesi');
  const dokBez = I.dokDugmesi(2, SKZ.bez, 'Bez'), dokElma = I.dokDugmesi(3, SKZ.elma[elmaRenk], 'Elma dilimi');
  const bezY = yigin([SKZ.bez, SKZ.bezIzli[renk]], 'vk-alet-yigin'), elmaY = yigin([SKZ.elma[elmaRenk], SKZ.elmaIsirik[elmaRenk]], 'vk-alet-yigin');
  I.aletEkle('kasik', ALETLER.kasik, [resim(SKZ.kasik)], SKZ.kasik);
  I.aletEkle('yag', ALETLER.yag, [resim(SKZ.yag)], SKZ.yag);
  I.aletEkle('bez', ALETLER.bez, [bezY.kutu], SKZ.bez);
  I.aletEkle('elma', ALETLER.elma, [elmaY.kutu], SKZ.elma[elmaRenk]);
  I.aletDugmesi(dokKasik, 'kasik', () => asama() === 'kasik');
  I.aletDugmesi(dokYag, 'yag', () => asama() === 'yag');
  I.aletDugmesi(dokBez, 'bez', () => asama() === 'sil' || asama() === 'parlat');
  I.aletDugmesi(dokElma, 'elma', () => asama() === 'elma' && !yedi);
  // 5+ "Hangi alet?" (vaka-kit/dusunme.ts; veri.ts → DUSUNME_5): soru aşaması gelince açılır; yanlış alet hastaya uçar, işe yaramaz
  I.hangiAlet(DUSUNME_5[0], dokKasik, [dokBez, dokElma], () => YAKIN.gaga);
  // 5+ "Önce hangisi?": sonraki aşamanın aleti önce seçilirse işe yaramaz, Kino sırayı söyler
  I.hangiAlet(DUSUNME_5[1], dokYag, [dokElma], () => YAKIN.gaga);

  const asama = () => I.asama() as Asama;
  const gec = (a: Asama) => I.asamaGec(a);

  // 3 · soy: kenarı tutup yavaşça çek
  kenar.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'soy' || soyuldu || burna >= 0 || soyId >= 0) return;
    soyId = e.pointerId; soyBas = I.noktaya(e); soyHiz = 0; soyOnce = { p: soyBas, an: performance.now() }; try { kenar.setPointerCapture(e.pointerId); } catch { /* */ }
    soyGoster(0);
  });
  let soyOnce: { p: Nokta; an: number } | null = null;
  addEventListener('pointermove', e => {
    if (e.pointerId !== soyId || !soyBas) return;
    const p = I.noktaya(e), an = performance.now();
    if (soyOnce) soyHiz = ortalamaHiz(soyHiz, Math.hypot(p.x - soyOnce.p.x, p.y - soyOnce.p.y) / Math.max(1, an - soyOnce.an), an - soyOnce.an);
    soyOnce = { p, an };
    if (!boingSayisi && soyHiz > SOY_HIZI) {
      // yanlış hamle: hızlı çekiş; sakız lastik gibi uzar, Kino'nun burnuna kadar gider, "boing" geri yapışır
      soyId = -1; soyBas = null; soyOnce = null; boingSayisi++;
      soyGoster(-1); sakizY.goster(lastik[0]); burna = an; kenar.hidden = true;
      return;
    }
    const oran = Math.hypot(p.x - soyBas.x, p.y - soyBas.y) / Z.soyYolu;
    soyGoster(Math.min(6, Math.floor(oran * 7)));
    if (oran >= 1) {
      soyId = -1; soyBas = null; soyOnce = null; soyuldu = true; kenar.hidden = true;
      // Son iki çizimde kopan sakız kıvrılıp toplanır.
      for (const [i, poz] of [7, 8, -1].entries()) {
        setTimeout(() => { if (I.calisiyor()) soyGoster(poz); }, (i + 1) * KARE_MS.poz);
      }
      ses(EFEKT.cek, 0.9); yuz(B.acik, 1200); soyle('pp-konus'); kinoTepki('sevin', 900);
      parcaEl.forEach(r => pop(r.kutu, 200));
      gec('yag'); if (!I.soruAcik()) ziplat(dokYag);
    }
  }, { signal: I.iptal });
  function bitir(e: PointerEvent) {
    if (e.pointerId === soyId) {
      soyId = -1; soyBas = null; soyOnce = null;
      if (!soyuldu) { soyGoster(-1); sakizY.goster(sert); }
    }
    if (e.pointerId === cirpId) { cirpId = -1; cirpSon = null; cirpAn = 0; cirpYan = -1; }
  }
  addEventListener('pointerup', bitir, { signal: I.iptal });
  addEventListener('pointercancel', bitir, { signal: I.iptal });

  function suruklemeyiKes() {
    if (soyId >= 0) { soyId = -1; soyBas = null; soyOnce = null; soyGoster(-1); sakizY.goster(sert); }
    cirpId = -1; cirpSon = null; cirpAn = 0; cirpYan = -1;
  }
  addEventListener('blur', suruklemeyiKes, { signal: I.iptal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) suruklemeyiKes(); }, { signal: I.iptal });

  // 6 · çırp: iki yan arasında sağa sola
  cirpAlani.addEventListener('pointerdown', e => { if (e.button !== 0 || I.tutulan() || asama() !== 'cirp' || cirpId >= 0 || cirpBitti) return; cirpId = e.pointerId; cirpSon = I.noktaya(e); cirpHiz = 0; cirpAn = performance.now(); cirpYan = cirpSon.x < 1000 ? 0 : 1; try { cirpAlani.setPointerCapture(e.pointerId); } catch { /* */ } });
  let cirpAn = 0;
  addEventListener('pointermove', e => {
    if (e.pointerId !== cirpId || !cirpSon || asama() !== 'cirp') return;
    const p = I.noktaya(e), an = performance.now();
    if (cirpAn) cirpHiz = ortalamaHiz(cirpHiz, Math.abs(p.x - cirpSon.x) / Math.max(1, an - cirpAn), an - cirpAn);
    cirpAn = an; cirpSon = p;
    const yan = p.x < (YAKIN.yan[0].x + YAKIN.yan[1].x) / 2 - 180 ? 0 : p.x > (YAKIN.yan[0].x + YAKIN.yan[1].x) / 2 + 180 ? 1 : -1;
    if (yan >= 0 && yan !== cirpYan) {
      if (cirpYan >= 0) {
        cirpSayi++;
        if (cirpBas < 0) cirpBas = an;
        ses(EFEKT.cirp, 0.8, 1 + cirpSayi * 0.05);
        void oynat(ORTAK_SKZ.damla, { x: yan ? 1080 : 440, y: 272 }, 190, 140, KARE_MS.damla, { kayX: yan ? 178 : -178, kay: 130 });
        if (cirpSayi === 2) sicrama = an;
      }
      cirpYan = yan;
    }
    if (cirpSayi > 0 && cirpHiz > CIRP_HIZI && !sapkaUctu) {
      // yanlış hamle: çok hızlı çırpma; şapka havaya fırlar, Kino'nun başına konar
      sapkaUctu = true; ucus = an; sapka.classList.add('sk-uctu'); ses(EFEKT.sapka, 0.9);
      sapka.animate([
        { transform: 'translate(0,0)' },
        { transform: 'translate(590px,0) rotate(16deg)', offset: .44 },
        { transform: 'translate(1090px,318px) rotate(14deg) scale(.72)', offset: .88 },
        { transform: 'translate(1090px,300px) rotate(12deg) scale(.72)' },
      ], { duration: 680, fill: 'forwards', easing: 'ease-in-out' });
      kinoTepki('sasir', 950);
    }
    if (cirpSayi >= Z.cirp) {
      cirpId = -1; cirpAlani.hidden = true; cirpBitti = true;
    }
  }, { signal: I.iptal });

  // defter ve gizli sürpriz
  const defter = defterKur(I, SKZ.cikartma, () => void kutla(), 'skd');
  // Ortak defterin basılı portresini yalnız bu vakada Polly ile değiştir.
  const portre = resim(SKZ.portre, 'vk-katman');
  ortala(portre, { x: 526, y: 441 }, 436, 436);
  const defterFon = y.querySelector<HTMLImageElement>('.skd-defter .vk-fon')!;
  defterFon.after(portre);
  // Yalnız defter masasının boş dış kenarlarını taşır. Sayfa ve dokunma hedefleri yerinde.
  defterFon.parentElement!.style.borderImage = `url("${defterFon.src}") 6 / 1200px / 1200px stretch`;
  async function kutla() {
    sapka.getAnimations().forEach(a => a.cancel());
    // pp-son, kamera masaya dönünce kit tarafından bir kez çalınır.
    kinoTepki('sevin', 800);
    await Promise.all([konusma.bitince(), new Promise(r => setTimeout(r, sure(600)))]);
    if (!I.calisiyor()) return;
    gec('kutlama'); void I.kutla();
  }
  const gizli = gizliKino(I, () => {
    // papağan şakası: Polly, Kino'nun son sözünü tiz ve hızlı tekrarlar (yeni kayıt yok)
    konusma.tekrarla(() => yuz(B.acik, 1600), () => { kinoTepki('sasir', 700); ses('e-hihi', 0.6, 1.2); });
  }, () => basHedef, ['giris', 'canta', 'defter', 'kutlama', 'son']);

  const siradaki = (): HTMLElement[] => {
    // Otomatik sözlü ipucunu taklit bitene kadar beklet. Aletler kullanılabilir.
    if (konusma.taklitte()) return [];
    const a = asama();
    return a === 'balon' ? balonlar.filter(b => !b.hidden).slice(0, 1) : a === 'kasik' ? [dokKasik] : a === 'soy' ? [kenar] : a === 'yag' ? [dokYag]
      : a === 'sil' || a === 'parlat' ? [dokBez] : a === 'cirp' ? [cirpAlani] : a === 'elma' ? [dokElma] : defter.siradaki();
  };

  // Dizinin 7 numaralı pozunda temas başlar. Uç burunda ezilir, kıvrılıp geri döner.
  const yay = [0, 1, 2, 3, 4, 5, 7, 6, 8, 9, 10, 11];
  const kanat = SKZ.cirp;
  const lokma = SKZ.lokma;
  let temas = false;
  function oyunculuk(an: number) {
    if (burna >= 0) {
      const i = Math.max(0, Math.floor((an - burna) / KARE_MS.poz));
      if (i >= 7 && !temas) {
        temas = true; ses(EFEKT.boing, .9); kinoTepki('sasir', 850);
      }
      if (i < yay.length) sakizY.goster(lastik[yay[i]]);
      else {
        burna = -1; kenar.hidden = false; sakizY.goster(sert);
        soyle('pp-boing'); yuz(B.kisik, 640);
        void soyle('kp-yavas', () => asama() === 'soy' && !soyuldu);
      }
    }
    const islandi = sicrama >= 0 && an - sicrama < 390;
    const selamVer = ucus >= 0 && an - ucus > 670 && an - ucus < 1580;
    goster(selam.kutu, islandi || selamVer);
    goster(hekim.kutu, !islandi && !selamVer);
    if (islandi || selamVer) selam.goster(SKZ.selam[islandi ? 0 : 1]);
    const kirp = an % 3750;
    hekim.goster(SKZ.hekim[an < tepkiSon ? tepki : kirp < 110 ? 2 : 0]);
    if (cirpBas >= 0) {
      const i = Math.max(0, Math.floor((an - cirpBas) / KARE_MS.poz));
      if (i < kanat.length) { basGoster(kanat[i]); return; }
      cirpBas = -1;
      if (cirpBitti) {
        yuz(B.gulen, 630); ses('e-cin', .6, 1.2); kinoTepki('sevin', 600);
        bezY.goster(SKZ.bez); gec('parlat'); ziplat(dokBez);
      }
    }
    if (yedi) {
      basGoster(lokma[Math.max(0, Math.floor((an - elmaAn) / KARE_MS.poz))] ?? B.gulen);
      return;
    }
    if (burna >= 0) { basGoster(B.kapali); return; }
    if (an < ozelSon && ozelYuz) {
      if (ozelYuz === B.urper) basGoster(ozelSon - an > 760 || ozelSon - an < 140 ? B.serin : B.urper);
      else if (ozelYuz === B.acik && soyuldu) basGoster([B.acik, B.konus, B.kapali, B.konus][Math.floor((ozelSon - an) / 110) % 4]);
      else basGoster(ozelYuz);
      return;
    }
    const t = an % 3200;
    basGoster(t < 250 ? (t >= 80 && t < 170 ? B.kirp : B.kisik) : soyuldu ? B.konus : B.kapali);
  }

  function kare(dt: number, an: number, h: Tutulan | null, uc: Nokta | null, yol: number) {
    const a = asama();
    // 2 · soğuk kaşık sakızın üstünde tutulur
    if (h && uc && a === 'kasik' && h.ad === 'kasik' && yakin(uc, YAKIN.gaga, 150)) {
      kasikMs += dt;
      if (!mat && kasikMs >= Z.kasikMs / 2) { mat = true; sakizY.goster(sert); yuz(B.urper, 730); soyle('pp-soguk'); ses(EFEKT.soguk, 0.6, 1.3); }
      if (kasikMs >= Z.kasikMs) { I.birak(h); ses('e-cin', 0.6, 1.2); gec('soy'); kenar.hidden = false; ziplat(kenar); }
    }
    // 4 · yağ şişesi parçaların üstünde tutulur; gagaya götürülürse şişe geri kalkar
    if (h && uc && a === 'yag' && h.ad === 'yag') {
      if (yakin(uc, YAKIN.gaga, 120)) {
        I.birak(h); yagUstunde = -1; yagMs = 0;
        if (gagayaYag && an - gagayaYag < 1800) return;
        gagayaYag = an; soyle('kp-gaga'); kinoTepki('sasir', 800); return;
      }
      const i = parcalar.findIndex((p, k) => !yaglandi[k] && yakin(uc, p, 90));
      if (i !== yagUstunde) { yagUstunde = i; yagMs = 0; }
      if (i >= 0) {
        yagMs += dt;
        if (yagMs >= YAG_MS) {
          yaglandi[i] = true; yagUstunde = -1; parcaEl[i].goster(SKZ.parcaYagli[renk]);
          void oynat(SKZ.yagDamla, { x: parcalar[i].x, y: parcalar[i].y - 80 }, 80, 130, KARE_MS.damla, { kay: 60 }); ses(EFEKT.damla, 0.7, 1 + i * 0.1); parilti(parcalar[i], 120);
          if (yaglandi.every(Boolean)) { I.birak(h); gec('sil'); ziplat(dokBez); }
        }
      }
    }
    // 5 · bezle parçaları ov
    if (h && uc && a === 'sil' && h.ad === 'bez' && yol > 0.5) {
      const i = parcalar.findIndex((p, k) => !temiz[k] && yakin(uc, p, 110));
      if (i >= 0) {
        silinen[i] += Math.min(40, yol);
        if (an % 260 < 20) ses(EFEKT.sil, 0.5, 1.1);
        if (silinen[i] >= Z.silYolu) {
          temiz[i] = true; goster(parcaEl[i].kutu, false); bezY.goster(SKZ.bezIzli[renk]); parilti(parcalar[i], 160); ses('e-cin', 0.5, 1 + i * 0.1);
          if (temiz.every(Boolean)) { I.birak(h); yuz(B.gulen, 800); kinoTepki('sevin', 700); gec('cirp'); cirpAlani.hidden = false; }
        }
      }
    }
    // 7 · bezle gagayı parlat
    if (h && uc && a === 'parlat' && h.ad === 'bez' && yakin(uc, YAKIN.gaga, 130) && yol > 0.5) {
      parlatYol += Math.min(40, yol);
      const k = Math.min(Z.parlat, Math.floor((parlatYol / Z.parlatYolu) * Z.parlat));
      if (k > parlatKademe) {
        parlatKademe = k;
        void oynat([ORTAK_SKZ.gagaParla[Math.min(2, k - 1)]], { x: 1080, y: 427 }, 168, 168, 320, { hedef: I.elKati });
        ses(EFEKT.parla, 0.7, 1 + k * 0.1);
        if (k >= Z.parlat) { I.birak(h); yuz(B.kirp, 210); parilti(YAKIN.gaga, 260); gec('elma'); void soyle('kp-elma'); ziplat(dokElma); }
      }
    }
    // 8 · elma dilimini gagaya uzat
    if (h && uc && a === 'elma' && h.ad === 'elma' && !yedi && yakin(uc, YAKIN.gaga, 140)) {
      yedi = true; elmaAn = an; elmaY.goster(SKZ.elmaIsirik[elmaRenk]); ses(EFEKT.krak, 0.9);
      setTimeout(() => { if (I.calisiyor()) ses(EFEKT.krak, 0.8, 1.1); }, 350);
      setTimeout(() => { if (!I.calisiyor()) return; if (I.tutulan() === h) I.birak(h); soyle('pp-elma'); ses(EFEKT.konfeti, 0.8);
        [0, 1, 2].forEach(i => setTimeout(() => void oynat(ORTAK_SKZ.konfeti, { x: 1000 + (i - 1) * 380, y: 240 }, 360, 360, KARE_MS.konfeti, { kay: -120 }), sure(i * 140)));
        kinoTepki('sevin', 1000);
        setTimeout(() => { if (I.calisiyor()) { gec('defter'); defter.ac(); } }, 1400); }, 850);
    }
    defter.kare(h, uc);
    oyunculuk(an);
  }

  const durum = () => ({
    durbunSayisi, patlayan, hedefBalon: balonlar.length, mat, kasikMs: Math.round(kasikMs), soyuldu, boing: boingSayisi, yaglandi: yaglandi.filter(Boolean).length, gagayaYag: gagayaYag > 0,
    temiz: temiz.filter(Boolean).length, hedefParca: parcalar.length, cirp: cirpSayi, sapkaUctu, parlat: parlatKademe, yedi, renk: SAKIZ_RENK[renk], elma: ELMA_RENK[elmaRenk],
    ...defter.durum(), bas: basSimdi, soyKare, hedef: Z,
  });
  function ornek(): Nokta[] {
    const p = YAKIN.gaga;
    switch (asama()) {
      case 'balon': return balonYerleri.filter((_, i) => !balonlar[i].hidden).slice(0, 1);
      case 'kasik': case 'elma': return [p];
      case 'soy': return [YAKIN.kenar, { x: YAKIN.kenar.x, y: YAKIN.kenar.y + Z.soyYolu + 20 }];
      case 'cirp': return [...YAKIN.yan, ...YAKIN.yan, ...YAKIN.yan];
      case 'yag': return parcalar.filter((_, i) => !yaglandi[i]).slice(0, 1);
      case 'sil': {
        const q = parcalar.find((_, i) => !temiz[i]);
        return q ? Array.from({ length: 7 }, (_, i) => ({ x: q.x + (i % 2 ? 60 : -60), y: q.y })) : [];
      }
      case 'parlat': return [p, ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ x: p.x + 86 * Math.cos(i), y: p.y + 86 * Math.sin(i) }))];
      default: return [];
    }
  }
  return {
    ornek, ornekBekleme: () => asama() === 'kasik' ? Z.kasikMs + 160 : YAG_MS + 120,
    yaklasinca: () => { gec('balon'); ziplat(balonlar[0]); },
    kare,
    kutlamaYeri: { x: YAKIN.gaga.x, y: YAKIN.gaga.y - 160 },
    siradaki,
    kinoSasirsin: () => false,
    bosDokunus: (p: Nokta) => {
      if (Math.abs(p.x - 906) < 101 && p.y > 754 && p.y < 963 && asama() !== 'defter' && !I.soruAcik()) {
        if (!durbun.hidden) return;
        durbun.hidden = false; durbunSayisi++; pop(durbun, 210); ses('e-hihi', .7, 1.3);
        setTimeout(() => { if (I.calisiyor()) durbun.hidden = true; }, 1450);
        return;
      }
      if (Math.abs(p.x - 1000) < 400 && p.y < 940) { yuz(B.kirp, 165); ses('e-hihi', 0.4, 1.2); } },
    kalkinca: (t: Tutulan) => {
      defter.kalkinca(t);
      if (t.ad === 'yag') { yagUstunde = -1; yagMs = 0; }
      if (t.ad === 'kasik' && asama() === 'kasik') kasikMs = Math.max(0, kasikMs - 200);
      return false;
    },
    test: {
      durum, gizli: () => gizli.sayi(),
      balon: (i: number) => I.ekrana(balonYerleri[i]), gaga: () => I.ekrana(YAKIN.gaga), kenar: () => I.ekrana(YAKIN.kenar), bas: () => I.ekrana(YAKIN.bas),
      parca: (i: number) => I.ekrana(parcalar[i]), yan: (i: number) => I.ekrana(YAKIN.yan[i]),
      ...defter.test,
    },
  };
}

/** oda boştayken sıradaki vakayı önyükler (vaka-kit/onyukle.ts): çizimler çözülür, sesler yüklenir; sahne kurulmaz */
export const onYukle = onYukleyici(baslat);
