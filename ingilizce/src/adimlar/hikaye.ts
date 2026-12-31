/**
 * Hikâye (Seviye 3 ve Masal Kitaplığı): dört resimlik kısa bir hikâye. Ceren Türkçe bir cümleyle neyin anlatılacağını
 * söyler, Polly her resmi bir cümleyle anlatır (sözcükler sırayla yanar).
 * 14 Aralık 2026 (Barış): masal kesintisiz akar. Cümle bitince sayfa kendiliğinden çevrilir, ileri düğmesi yoktur; resme
 * dokununca resim sözü kesmeden sıçrar. Anlama soruları hemen ardından Masal Oyunu'nda (masaloyun.ts) gelir.
 */
import { h, TEST_MODU } from '../../../src/ui/dom';
import type { Ifade } from '../icerik2';
import { cumleBandi, gorselCiz } from '../gorsel';
import { dugme, harfleriYak, hareket, ipucuKur, kutla, noktalar, salla } from '../kit';
import { tik } from '../ses';
import { oyunDuzeni, ovgu, yasam, type AdimKurucu } from './ortak';

/** cümle bittikten sonra resme bakma payı */
const SAYFA_SONU_MS = 1100;

export const hikayeKur: AdimKurucu<'hikaye'> = (b, a) => {
  const y = yasam();
  const sayfalar = a.hikaye.sayfalar;
  let no = 0, anlatiyor = false;
  // yeniden dinle: sayfa baştan anlatılır, hikâye oradan akar
  const tekrar = () => { if (anlatiyor) void sayfaGoster(); };
  const { masa } = oyunDuzeni(b.alan, 'ing-hikaye ing-hikaye-akar', tekrar);
  const baslik = h('h2.ing-hikaye-baslik', {}, h('span', { lang: 'en-US' }, a.hikaye.en), h('small', {}, a.hikaye.tr));
  const sayfaYeri = h('div.ing-hikaye-sayfa');
  const bantYeri = h('div.ing-hikaye-bant');
  const sayac = h('div.ing-hikaye-sayac');
  // 22 Kasım 2026 (Barış: "görseller tam oturmamış"): resim kırpılmadan büyük durur, altında söz bandı; sayfa çevrilirken
  // resim kayarak gelir, okunurken yavaşça yaklaşır
  const kitap = h('div.ing-masal-sahne', {}, sayfaYeri, bantYeri);
  masa.append(baslik, kitap, sayac);
  masa.classList.add('ing-masalda');

  async function sayfaGoster() {
    const f = sayfalar[no];
    const surer = y.yeniAkis();
    anlatiyor = true;
    sayac.replaceChildren(noktalar(sayfalar.length, no));
    if (no > 0) { tik.sec(); kitap.classList.remove('ing-cevir'); void kitap.offsetWidth; kitap.classList.add('ing-cevir'); }
    const gorsel = gorselCiz(f.g);
    const resimKutusu = dugme('ing-hikaye-resim', f.tr, () => {
      tik.pop();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) gorsel.animate([{ transform: 'none' }, { transform: 'translateY(-3%) scale(1.05)' }, { transform: 'scale(.99)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
    }, gorsel);
    sayfaYeri.replaceChildren(resimKutusu);
    const bant = cumleBandi(f, 'ing-kur-bant');
    bantYeri.replaceChildren(bant);
    harfleriYak(bant, 1600);
    if (!(await y.soyle(f.ses)) || !surer()) return;
    // testte beklemeler sıfıra yakın: sayfa gözlenebilsin diye kısa bir an durur
    if (TEST_MODU) await new Promise((r) => setTimeout(r, 400));
    if (!(await y.dur(SAYFA_SONU_MS)) || !surer()) return;
    if (no + 1 < sayfalar.length) { no++; void sayfaGoster(); return; }
    anlatiyor = false;
    kutla(sayfaYeri);
    if (!(await y.soyle('en/g-the-end'))) return;
    b.bitti();
  }

  b.tekrarla(tekrar);
  // giriş sözü 11 saniye sürüyor: tahta boş durmasın, ilk resim baştan görünür (14 Aralık)
  sayac.replaceChildren(noktalar(sayfalar.length, 0));
  sayfaYeri.replaceChildren(h('div.ing-hikaye-resim', {}, gorselCiz(sayfalar[0].g)));
  void (async () => {
    if (!(await y.soyle('tr/c-hikaye-giris', a.aciklama, 'en/g-story-time'))) return;
    void sayfaGoster();
  })();
  return () => y.kapat();
};

/** Sıraya Diz: hikâyenin resimleri karışık durur; çocuk önce olana, sonra sıradakine dokunarak hikâyeyi yeniden kurar */
export const siralaKur: AdimKurucu<'sirala'> = (b, a) => {
  const y = yasam();
  let siradaki = 0, kilit = true, yanlis = 0;
  const { masa } = oyunDuzeni(b.alan, 'ing-sirala', () => {});
  const serit = h('div.ing-sirala-serit');
  const resimler = h('div.ing-sirala-resimler');
  const bantYeri = h('div.ing-hikaye-bant');
  masa.append(serit, resimler, bantYeri);
  serit.replaceChildren(...a.sayfalar.map((_, i) => h('span.ing-sirala-yuva', {}, h('b', {}, String(i + 1)))));
  const dogruResim = () => resimler.querySelector<HTMLElement>(`[data-ifade="${a.sayfalar[siradaki]?.id}"]:not(.ing-kullanildi)`);

  async function dokun(f: Ifade, d: HTMLButtonElement) {
    if (kilit || d.classList.contains('ing-kullanildi')) return;
    if (f.id !== a.sayfalar[siradaki].id) {
      if (yanlis === 0) b.hata();
      yanlis++;
      salla(d);
      if (yanlis >= 2) dogruResim()?.classList.add('ing-parla');
      return;
    }
    kilit = true; yanlis = 0;
    ipucuKur(undefined);
    tik.yapis();
    resimler.querySelectorAll('.ing-parla').forEach((x) => x.classList.remove('ing-parla'));
    d.classList.add('ing-kullanildi');
    const yuva = serit.children[siradaki] as HTMLElement;
    yuva.replaceChildren(gorselCiz(f.g));
    yuva.classList.add('ing-dolu');
    const bant = cumleBandi(f, 'ing-kur-bant');
    bantYeri.replaceChildren(bant);
    harfleriYak(bant, 1600);
    siradaki++;
    if (!(await y.soyle(f.ses))) return;
    if (siradaki < a.sayfalar.length) { kilit = false; ipucuKur(() => dogruResim(), 5000, () => { yanlis ||= 1; }); return; }
    serit.classList.add('ing-tamam');
    kutla(serit);
    void hareket('polly', 'sevin');
    if (!(await y.soyle(ovgu()))) return;
    b.bitti();
  }

  resimler.replaceChildren(...a.karisik.map((f, i) => {
    const d = dugme('ing-sirala-resim', f.tr, () => void dokun(f, d), gorselCiz(f.g));
    d.dataset.ifade = f.id;
    d.style.setProperty('--n', String(i));
    if (TEST_MODU) d.dataset.sira = String(a.sayfalar.findIndex((x) => x.id === f.id));
    return d;
  }));

  void (async () => {
    if (!(await y.soyle('tr/c-sirala-giris'))) return;
    kilit = false;
    ipucuKur(() => dogruResim(), 5000, () => { yanlis ||= 1; });
  })();
  return () => y.kapat();
};
