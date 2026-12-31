/**
 * Obur'u Besle: Polly bir kelime söyler, çocuk o kartı Obur'a verir ve Obur yediği şeye dönüşür (23 Aralık 2026).
 * Yanlış kart da yutulur: Obur bir an yanlış şey olur, hıçkırır, kartı geri verir ve yeniden ister.
 * Dersin sonunda "Sofra senin": soru yok, çocuk en çok üç kartı istediği sırayla verir. 5+ yaşta iki özellik birleşir
 * (iki renk karışır, üstüne sayı gelir). Kartlar bitince biter; çocuk en az bir kart verip bırakırsa kendiliğinden geçer.
 */
import './obur.css';
import { h, TEST_MODU } from '../../../src/ui/dom';
import { dugme, hareket, ipucuKur, kelimeResmi, kutla, salla } from '../kit';
import type { Adim, Soru } from '../plan';
import { cumle, kelimeBul, kelimeMetni, type Kelime } from '../icerik';
import { balonYaz, oyunDuzeni, soruBalonu, yasam, type AdimKurucu } from './ortak';
import { acRenk, donusum, renkMi, sayiKelimesi, sonucSozu } from './obur-donusum';
import { oburSahnesi } from './obur-sahne';

type BesleAdimi = Extract<Adim, { tip: 'besle' }>;

/** Çizimin tuvalde kapladığı yer (sol, üst, en, boy; 0–1) ve dolu alanı. Kenar boşluğu farklı çizimler kartta eşit büyüklükte dursun diye ölçülür */
type Kaplam = readonly [sol: number, ust: number, en: number, boy: number, alan: number];
const kaplam = new Map<string, Kaplam>();
function kapladigi(img: HTMLImageElement): Kaplam {
  const eski = kaplam.get(img.src);
  if (eski) return eski;
  const n = 100, t = document.createElement('canvas');
  t.width = t.height = n;
  const c = t.getContext('2d', { willReadFrequently: true });
  if (!c) return [0, 0, 1, 1, 1];
  c.drawImage(img, 0, 0, n, n);
  const d = c.getImageData(0, 0, n, n).data;
  let sol = n, ust = n, sag = -1, alt = -1, dolu = 0;
  for (let i = 0; i < n * n; i++) if (d[i * 4 + 3] > 40) { dolu++; const x = i % n, y = (i - x) / n; sol = Math.min(sol, x); sag = Math.max(sag, x); ust = Math.min(ust, y); alt = Math.max(alt, y); }
  const k: Kaplam = sag < 0 ? [0, 0, 1, 1, 1] : [sol / n, ust / n, (sag - sol + 1) / n, (alt - ust + 1) / n, dolu / (n * n)];
  kaplam.set(img.src, k);
  return k;
}
/** Çizimi boşluğu sayılmadan kartın içine ortalar. Dolgun çizim (patates) ince çizimle (havuç) aynı büyüklükte görünsün diye alanı sınırlıdır */
const EN_COK_ALAN = 0.36;
async function doldur(kart: HTMLElement) {
  const img = kart.querySelector('img');
  if (!img) return;
  if (!img.complete || !img.naturalWidth) await img.decode().catch(() => undefined);
  const kutu = img.parentElement;
  if (!img.naturalWidth || !kutu?.clientWidth) return;
  const [sol, ust, en, boy, alan] = kapladigi(img), W = kutu.clientWidth, H = kutu.clientHeight;
  const k = Math.min(W / (en * img.naturalWidth), H / (boy * img.naturalHeight), Math.min(W, H) * Math.sqrt(EN_COK_ALAN / (alan * img.naturalWidth * img.naturalHeight))), w = k * img.naturalWidth, y = k * img.naturalHeight;
  img.style.cssText = `position:absolute;max-width:none;max-height:none;width:${(w / W) * 100}%;height:${(y / H) * 100}%;left:${((W / 2 - (sol + en / 2) * w) / W) * 100}%;top:${((H / 2 - (ust + boy / 2) * y) / H) * 100}%`;
}

export const besleKur: AdimKurucu<'besle'> = (b, a: BesleAdimi) => {
  const y = yasam();
  let no = 0, kilit = true, yanlis = 0, soru: Soru = a.sorular[0], serbest = false;
  const tekrar = () => { if (!kilit) void y.soyle(serbest ? 'tr/c-besle-serbest' : `en/w-${soru.hedef.id}`); };
  const { masa } = oyunDuzeni(b.alan, 'ing-besle', tekrar);
  const s = oburSahnesi();
  const tepsi = h('div.ing-secenekler.ing-tepsi');
  masa.append(s.mutfak, tepsi);
  const yazi = soruBalonu(masa);
  const unlem = (w: Kelime) => kelimeMetni(w).replace('.', '!');

  function kartlar(kelimeler: readonly Kelime[], sec: (w: Kelime, d: HTMLButtonElement) => void) {
    tepsi.dataset.adet = String(kelimeler.length);
    tepsi.classList.remove('ing-bosaldi');
    tepsi.replaceChildren(...kelimeler.map((w, i) => {
      const d = dugme('ing-secim', w.tr, () => sec(w, d), kelimeResmi(w));
      d.dataset.kelime = w.id;
      d.style.setProperty('--n', String(i));
      return d;
    }));
    for (const d of tepsi.children) void doldur(d as HTMLElement);
  }

  function soruKur() {
    soru = a.sorular[no];
    if (TEST_MODU) tepsi.dataset.hedef = soru.hedef.id;
    yanlis = 0; kilit = true;
    balonYaz(yazi, unlem(soru.hedef));
    s.sifirla(acRenk(soru.secenekler));
    s.poz('bekle');
    kartlar(soru.secenekler, (w, d) => void ver(w, d));
  }

  async function soruSor() {
    if (!(await y.dur(300))) return;
    s.poz('ac');
    if (!(await y.soyle(`en/w-${soru.hedef.id}`))) return;
    kilit = false;
    ipucuKur(() => tepsi.querySelector(`[data-kelime="${soru.hedef.id}"]`), 5000, () => { yanlis ||= 1; });
  }

  async function ver(w: Kelime, d: HTMLButtonElement) {
    if (kilit) return;
    kilit = true;
    const hedef = soru.hedef, dogru = w.id === hedef.id;
    // doğru kart yola çıkınca öbürleri kalkar: Obur sevinirken masa boştur, sıradaki kartlar yeni soruyla gelir
    if (dogru) { ipucuKur(undefined); tepsi.classList.add('ing-bosaldi'); }
    d.classList.add('ing-ucuyor');
    await s.ye(d, w);
    if (!y.acik) return;
    // balonda her an duyulan söz yazar: önce dönüştüğü şeyin cümlesi, sonra yeniden istediği sözcük
    balonYaz(yazi, cumle(w));
    if (!dogru) {
      if (yanlis === 0) b.hata();
      yanlis++;
      if (!(await y.soyle(`en/c-${w.id}`)) || !(await y.dur(250))) return;
      await s.geriVer(d);
      if (!y.acik) return;
      d.classList.remove('ing-ucuyor');
      salla(d);
      if (!(await y.dur(450))) return;
      s.poz('ac');
      if (yanlis >= 2) tepsi.querySelector(`[data-kelime="${hedef.id}"]`)?.classList.add('ing-parla');
      balonYaz(yazi, unlem(hedef));
      if (!(await y.soyle(`en/w-${hedef.id}`))) return;
      kilit = false;
      return;
    }
    b.cevap(hedef.id, yanlis === 0);
    kutla(s.el);
    d.classList.add('ing-yendi');
    if (no % 2 === 0) void hareket('polly', 'sevin');
    // sözcük, Obur'un dönüştüğü anda duyulur; ardından dönüşen Obur'a bakacak kısa bir an kalır
    if (!(await y.soyle(`en/c-${w.id}`)) || !(await y.dur(900))) return;
    no++;
    if (no < a.sorular.length) { soruKur(); void soruSor(); }
    else if (a.sofra && a.sofra.length > 1) void sofraSenin(a.sofra);
    else b.bitti();
  }

  /** Soru yok: çocuk seçer, sonuç seçtiği sıraya göre değişir */
  async function sofraSenin(liste: readonly Kelime[]) {
    const birlestir = b.yas === '5+', yenen: Kelime[] = [];
    serbest = true; kilit = true;
    s.sifirla(acRenk(liste));
    s.poz('ac');
    balonYaz(yazi, 'Your turn!');
    const kalan = () => [...tepsi.querySelectorAll<HTMLElement>('.ing-secim:not(.ing-yendi)')];
    const hedefle = () => { if (TEST_MODU) tepsi.dataset.hedef = kalan()[0]?.dataset.kelime ?? ''; };
    let bosta = 0;
    const bitir = () => { if (y.acik) { kilit = true; ipucuKur(undefined); b.bitti(); } };
    y.kapaninca(() => window.clearTimeout(bosta));
    kartlar(liste, (w, d) => void (async () => {
      if (kilit) return;
      kilit = true;
      window.clearTimeout(bosta);
      ipucuKur(undefined);
      const once = s.hal(), ayniTur = yenen.some((x) => (renkMi(w.id) ? renkMi(x.id) : donusum(w)?.adet && donusum(x)?.adet));
      d.classList.add('ing-ucuyor');
      tepsi.classList.add('ing-bosaldi');
      await s.ye(d, w, { birlestir, yenen });
      if (!y.acik) return;
      yenen.push(w);
      d.classList.add('ing-yendi');
      hedefle();
      const simdi = s.hal(), sonuc = sonucSozu(w, simdi);
      const parca = (renkMi(w.id) ? kelimeBul(once.renk) : sayiKelimesi(once.adet))?.en;
      // alt satır Polly'nin söylediği cümle; üstünde iki lokmanın toplamı
      balonYaz(yazi, birlestir && ayniTur && sonuc.id !== w.id && parca ? `${parca.charAt(0).toUpperCase()}${parca.slice(1)} + ${w.en}\n${cumle(sonuc)}` : cumle(sonuc));
      if (!(await y.soyle(`en/c-${sonuc.id}`)) || !(await y.dur(1200))) return;
      if (!kalan().length) { bitir(); return; }
      // sevinç bitti: söz değişir, kalan kartlar masaya ancak şimdi döner
      balonYaz(yazi, 'Your turn!');
      tepsi.classList.remove('ing-bosaldi');
      s.poz('ac');
      kilit = false;
      ipucuKur(() => kalan()[0], 5000);
      bosta = window.setTimeout(bitir, 14000);
    })());
    tepsi.classList.add('ing-serbest');
    hedefle();
    if (!(await y.soyle('tr/c-besle-serbest'))) return;
    kilit = false;
    ipucuKur(() => kalan()[0], 5000);
  }

  b.tekrarla(tekrar);
  // kartlar adımla birlikte gelir: Ceren anlatırken tahta boş durmaz
  soruKur();
  void (async () => {
    if (b.ilkKez('besle') && !(await y.soyle('tr/c-besle-giris'))) return;
    void soruSor();
  })();
  return () => y.kapat();
};
