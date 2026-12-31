/**
 * Masal 2.0: tam ekran sahne masalı (veri: masal2-veri.ts).
 *
 * 22 Kasım akşamı (Barış göl masalını "zayıf, slayt gibi" buldu; yönetici: tam ekran sahne, katmanlı karakter, kamera,
 * küçük canlılık, akıcı geçiş, her sayfada etkileşim, sözcükler oyunun parçası):
 *   - Sahne ekranın tamamını kaplar (çerçeve yok). 1600 × 1200 tuval bir "sahne"dir; kamera onu ekranı kaplayacak ölçüde
 *     büyütür, istenen noktayı ortalar, kenardan taşmaz. Cümle okunurken kamera `bas`'tan `son`'a yavaşça kayar; dokununca
 *     o şeye doğru yaklaşır, ses bitince geri çekilir. Sayfa çevrilirken eski resim yeni resme erirken kamera da kayar.
 *   - Ayrı çizilmiş katmanlar (karakterler) fonun üstünde durur; nefes alır, sallanır, göz kırpar.
 *   - Kesintisiz akar (14 Aralık 2026, Barış): cümle okunur, sayfanın olayı kendiliğinden oynar (inek möö der, rüzgâr
 *     şapkayı uçurur, ördek şapkayla çıkar), sayfa çevrilir. Hiçbir yerde dokunma beklenmez; anlama soruları masaldan
 *     hemen sonra Masal Oyunu'nda. Çocuk sahnedeki şeye dokunursa o şey sözü kesmeden kıpırdar ve adı üstünde yazılır.
 *   - Anlatıcı Polly köşede küçük durur, konuşurken ağzı oynar; dokununca sayfa baştan anlatılır; girişte Ceren.
 * Dokunulacak yerler sahnenin üstünde saydam düğmelerdir (klavyeyle de seçilir); çizim kırpılmaz.
 */
import { h, TEST_MODU } from '../../../src/ui/dom';
import { kelimeBul } from '../icerik';
import { cumleBandi } from '../gorsel';
import { cizim, dugme, harfleriYak, hareket, kisi, kutla, noktalar } from '../kit';
import { efektCal, sus, tik } from '../ses';
import { resim } from '../varlik';
import { yasam, type AdimKurucu } from './ortak';
import { M2_TUVAL, masal2Bul, sayfaOlaylari, type Dokunus, type Kamera, type Katman, type Kutu, type Masal2Sayfa, type SayfaOlayi } from './masal2-veri';
import './masal2.css';

/** olay bitince sayfanın çevrilmesine kadar geçen süre (çocuk sahneye bir an baksın) */
const SAYFA_SONU_MS = 700;
/** olayın, önceki ses bittikten sonra başlaması */
const OLAY_MS = 250;
/**
 * Polly'nin efektin üstüne girdiği an (ms). Ördek sesi 0,3 sn arayla "vak"lardır; 0,5–0,6 sn arası sessiz: iki vaktan sonra
 * kesmek temizdir. İneğin "möö"sü 0,3–1,8 sn boyunca tek ses: kesilmez, bitmesi beklenir (listede yok).
 */
const EFEKT_KESIMI: Readonly<Record<string, number>> = { 'efekt/duck': 550 };
/** kamera kayma süreleri (ms) */
const KAMERA = { okuma: 6500, sayfa: 800, dokun: 700 } as const;
const azHareket = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const px = (k: Kutu) => ({ left: `${k[0]}px`, top: `${k[1]}px`, width: `${k[2]}px`, height: `${k[3]}px` });
const merkez = (k: Kutu) => `${((k[0] + k[2] / 2) / M2_TUVAL.en) * 100}% ${((k[1] + k[3] / 2) / M2_TUVAL.boy) * 100}%`;
const ortasi = (k: Kutu) => ({ x: k[0] + k[2] / 2, y: k[1] + k[3] / 2 });
/**
 * Açılır kitap dünyası (piksel): masa 2000 × 1500; kitap Astra'nın açık kitabı (`oyun/acik-kitap`, 1600 × 1100; sayfalar
 * x 55–1545, y 55–1010); sahne 4:3, sayfa alanına oturur (1273 × 955). Kamera yakınlık 1'de kitabın tamamını gösterir.
 */
const KITAP = { x: 200, y: 250, en: 1600, boy: 1100 } as const;
const SAYFA = { x: KITAP.x + 55 + (1490 - 1273) / 2, y: KITAP.y + 55, olcek: 1273 / 1600 } as const;
const GORUS = { en: 1720, boy: 1220 } as const;
/** kamera verilmemiş sayfa: kitabın tamamı, okunurken sayfaya hafifçe yaklaşır */
const VARSAYILAN: { bas: Kamera; son: Kamera } = { bas: { x: 800, y: 600, yakin: 1 }, son: { x: 800, y: 600, yakin: 1.15 } };
/** yakın an (C "sinema anı"): kamera sayfanın içine dalar, karakterler ekranı doldurur */
const YAKIN_AN = 2.3;
/** kâğıt sesi (sayfa çevirme) */
const KAGIT_SESI = new URL('../../../assets/hazirlik/ses/kres_kagit_ac.mp3', import.meta.url).href;
const kameraSon = (s: Masal2Sayfa) => s.kamera?.son ?? s.kamera?.bas ?? VARSAYILAN.son;

/** Sıradaki çizimler önceden indirilir (sayfa çevrilince boş sahne görünmesin) */
const onYukle = (yollar: readonly string[]) => { for (const y of yollar) { const a = resim(y); if (a) { const i = new Image(); i.decoding = 'async'; i.src = a; } } };

export const masal2Kur: AdimKurucu<'masal2'> = (b, a) => {
  const y = yasam();
  const m = masal2Bul(a.masal)!;
  let no = 0, cizimAdi = '', anlatiyor = false;
  const sayfa = () => m.sayfalar[no];
  // yeniden dinle: sayfa baştan anlatılır, masal oradan akmaya devam eder
  const tekrar = () => { if (anlatiyor) void sayfaGoster(); };

  // ---- açılır kitap (22 Kasım kararı, UI-2 B): görüş alanı > kamera (dünya: masa, kitap, sayfa) > sayfa (sahne ölçeğinde)
  //      > kıpırtı > sahne (fon, katmanlar, yerler; 1600 × 1200 tuval pikseli). Polly kitabın kenarında oturur;
  //      sayfa kâğıt sesiyle kendiliğinden çevrilir.
  const sahne = h('div.ing-m2-sahne');
  const kipir = h('div.ing-m2-kipir', {}, sahne);
  const sayfaKutu = h('div.ing-m2-sayfa', {}, kipir);
  Object.assign(sayfaKutu.style, { left: `${SAYFA.x}px`, top: `${SAYFA.y}px`, width: `${M2_TUVAL.en}px`, height: `${M2_TUVAL.boy}px`, transform: `scale(${SAYFA.olcek})` });
  const kitapResmi = cizim('oyun/acik-kitap', 'ing-m2-kitap');
  if (kitapResmi) Object.assign(kitapResmi.style, { left: `${KITAP.x}px`, top: `${KITAP.y}px`, width: `${KITAP.en}px`, height: `${KITAP.boy}px` });
  const ceren = kisi('ceren', 'ing-m2-anlatici-kisi');
  const polly = kisi('polly', 'ing-m2-anlatici-kisi');
  const anlatici = dugme('ing-m2-anlatici', 'Polly’yi yeniden dinle', () => { tik.dokun(); tekrar(); }, ceren, polly);
  polly.hidden = true;
  const kamera = h('div.ing-m2-kamera', {}, ...(kitapResmi ? [kitapResmi] : []), sayfaKutu);
  const cerceve = h('div.ing-m2-cerceve', { 'data-masal': m.ad }, kamera);
  const bantYeri = h('div.ing-m2-bant');
  const sayac = h('div.ing-m2-sayac');
  const kok = h('section.ing-m2.ing-m2-kitapli', {}, cerceve, bantYeri, sayac, anlatici);
  b.alan.replaceChildren(kok);
  // tam ekran sahnede dersin üst şeridi (geri, ses, adım noktaları) sahnenin üstünde durur: şeridin boş yerleri dokunuşu
  // sahneye geçirir (yukarıdaki şapkaya dokunulamıyordu), yalnız düğmeleri dokunuş alır
  const ustSerit = b.alan.closest('.ing')?.querySelector<HTMLElement>('.ing-ust') ?? document.querySelector<HTMLElement>('.ing-ust');
  ustSerit?.classList.add('ing-ust-gecirgen');
  let yerler: HTMLButtonElement[] = [];
  let katmanlar = new Map<string, HTMLElement>();

  // ---- kamera: yakınlık 1'de kitabın tamamı ekrana sığar; daha yakında sayfanın içine girer (yakın an ≈ 2,3: karakterler
  //      ekranı doldurur). Kamera noktası sahne (tuval) pikselidir, dünyaya çevrilir.
  let kam: Kamera = VARSAYILAN.bas;
  const tabanOlcek = () => Math.min(cerceve.clientWidth / GORUS.en, cerceve.clientHeight / GORUS.boy);
  function kameraUygula(k: Kamera, ms: number) {
    kam = k;
    const vw = cerceve.clientWidth, vh = cerceve.clientHeight;
    if (!vw || !vh) return;
    const s = tabanOlcek() * k.yakin;
    // yakınlık 1'de kitabın ortası, yaklaştıkça sahnenin istenen noktası ortalanır
    const t = Math.min(1, Math.max(0, (k.yakin - 1) / 0.35));
    const wx = KITAP.x + KITAP.en / 2 + ((SAYFA.x + k.x * SAYFA.olcek) - (KITAP.x + KITAP.en / 2)) * t;
    const wy = KITAP.y + KITAP.boy / 2 - 30 + ((SAYFA.y + k.y * SAYFA.olcek) - (KITAP.y + KITAP.boy / 2 - 30)) * t;
    const tx = vw / 2 - wx * s, ty = vh / 2 - wy * s;
    const sure = azHareket() ? 0 : ms;
    kamera.style.transition = sure ? `transform ${sure}ms cubic-bezier(.45,.05,.35,1)` : 'none';
    kamera.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
  }
  const boyGozcu = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => kameraUygula(kam, 0)) : null;
  boyGozcu?.observe(cerceve);

  /** Fonu değiştirir: yeni fon eskinin üstünde erir, eskisi sonra kalkar (bellekte en çok iki fon) */
  function cizimKoy(yol: string, tur: 'cevir' | 'gecis') {
    cizimAdi = yol;
    sahne.dataset.cizim = yol.split('/').pop();
    const img = cizim(yol, `ing-m2-resim ing-m2-${tur}`);
    const eski = [...sahne.querySelectorAll<HTMLElement>('.ing-m2-resim')];
    const yeni = img ?? h('span.ing-m2-resim.ing-m2-yer-tutucu', {}, yol.split('/').pop() ?? '');
    sahne.insertBefore(yeni, sahne.querySelector('.ing-m2-katman, .ing-m2-yer'));
    // sayfa çevrilince eski sahne sayfaya yatar, yenisi sayfadan kalkar (açılır kitap)
    if (tur === 'cevir') eski.forEach((e) => e.classList.add('ing-m2-yat'));
    y.sonra(() => eski.forEach((e) => e.remove()), tur === 'gecis' ? 450 : 750);
    katmanGorunurlugu();
  }

  /** yalnız belli bir çizimde görünen katmanlar (şapkalı ördek sudan çıkınca gagasındaki şapka) */
  let katmanVeri = new Map<string, Katman>();
  function katmanGorunurlugu() {
    katmanlar.forEach((el, id) => { const k = katmanVeri.get(id); if (k?.cizimde) el.hidden = cizimAdi !== k.cizimde; });
  }

  /** Sayfanın katmanları: kendi kutusunda, canlılığıyla; göz kırpan katmanın gözü kapalı karesi ara ara görünür */
  function katmanlariKur(liste: readonly Katman[]) {
    katmanlar.forEach((k) => k.remove());
    katmanlar = new Map();
    katmanVeri = new Map(liste.map((k) => [k.id, k]));
    liste.forEach((k, i) => {
      // kalkış (dış kap) ve canlılık (iç kap) ayrı: ikisi aynı öğede birbirinin animasyonunu ezerdi
      const resmi = cizim(k.resim, 'ing-m2-katman-resim');
      const ic = h('span.ing-m2-katman-ic', {}, resmi ?? h('span.ing-m2-yer-tutucu', {}, k.id));
      const el = h('span.ing-m2-katman.ing-m2-kalkar', { 'data-katman': k.id }, ic);
      Object.assign(el.style, px(k.kutu));
      // katmanlar sahneden sonra, birer birer kalkar
      el.style.animationDelay = `${260 + i * 140}ms`;
      if (k.canlilik) ic.classList.add(`ing-m2-${k.canlilik}`);
      ic.style.setProperty('--gecikme', `${-(k.kutu[0] % 1700)}ms`);
      const goz = k.goz ? cizim(k.goz, 'ing-m2-katman-resim ing-m2-goz') : null;
      if (goz) {
        ic.append(goz);
        const kirp = () => { goz.classList.add('ing-m2-kapali'); y.sonra(() => goz.classList.remove('ing-m2-kapali'), 140); y.sonra(kirp, 2600 + Math.random() * 2600); };
        y.sonra(kirp, 1200 + Math.random() * 2000);
      }
      sahne.insertBefore(el, sahne.querySelector('.ing-m2-yer'));
      katmanlar.set(k.id, el);
    });
    katmanGorunurlugu();
  }

  /** O çizimin dokunulacak yerleri: listede önce gelen üstte durur (ördek ineğin önünde) */
  let aktifListe: readonly Dokunus[] = [];
  function yerleriKur(liste: readonly Dokunus[]) {
    aktifListe = liste;
    yerler.forEach((d) => d.remove());
    yerler = liste.map((d, i) => {
      const yer = dugme('ing-m2-yer', d.kelime ? (kelimeBul(d.kelime)?.en ?? d.id) : d.id, () => dokun(d));
      Object.assign(yer.style, px(d.kutu));
      yer.style.zIndex = String(10 + liste.length - i);
      yer.dataset.yer = d.id;
      return yer;
    });
    sahne.append(...yerler);
  }

  /** Sözcük sahnede, o şeyin üstünde kısa bir an parlar (harfleri sırayla yanar) */
  function sozcukGoster(kelimeId: string, k: Kutu) {
    sahne.querySelectorAll('.ing-m2-sozcuk').forEach((x) => x.remove());
    const w = kelimeBul(kelimeId);
    const el = h('span.ing-m2-sozcuk', { lang: 'en-US', 'aria-hidden': 'true' }, ...(w?.en ?? kelimeId).split('').map((c, i) => {
      const harf = h('span', {}, c);
      harf.style.animationDelay = `${120 + i * 70}ms`;
      return harf;
    }));
    const o = ortasi(k);
    el.style.left = `${o.x}px`;
    // sözcük nesnenin hemen üstünde, küçük bir okla nesneyi gösterir (nesnenin üstünü ya da iki karakterin arasını örtmez);
    // sahnenin üst kenarına yakın şeyde altına yazılır, ok yukarı bakar (üstteki düğme ve noktaların altında kalmasın)
    if (k[1] < 240) { el.style.top = `${k[1] + k[3] + 16}px`; el.classList.add('ing-m2-altta'); } else el.style.top = `${k[1] - 16}px`;
    sahne.append(el);
    y.sonra(() => el.remove(), 2000);
  }

  function canlan(d: Dokunus) {
    kipir.style.transformOrigin = merkez(d.kutu);
    kipir.classList.remove('ing-m2-sek', 'ing-m2-ruzgar', 'ing-m2-sicra');
    void kipir.offsetWidth;
    kipir.classList.add(`ing-m2-${d.canlanma}`);
    if (d.canlanma === 'sicra') {
      // su halkaları: dokunulan yerin ortasından iki halka açılır
      for (let i = 0; i < 2; i++) {
        const halka = h('span.ing-m2-halka', { 'aria-hidden': 'true' });
        halka.style.setProperty('--x', `${d.kutu[0] + d.kutu[2] / 2}px`);
        halka.style.setProperty('--y', `${d.kutu[1] + d.kutu[3] * 0.62}px`);
        halka.style.animationDelay = `${i * 180}ms`;
        sahne.append(halka);
        y.sonra(() => halka.remove(), 1400);
      }
    }
  }

  /** Çocuk dokundu: o şey kıpırdar, adı üstünde yazılır; masalın sözü kesilmez */
  function dokun(d: Dokunus) {
    if (d.kodEfekt) tik[d.kodEfekt](); else tik.pop();
    canlan(d);
    if (d.kelime) sozcukGoster(d.kelime, d.kutu);
  }

  /** Bir yerin olayı: kamera yaklaşır, şey canlanır, sesi ve sözü gelir; geçişle gelen çizimin olayı hemen arkasından oynar */
  async function oynat(d: Dokunus, surer: () => boolean): Promise<boolean> {
    if (d.kodEfekt) tik[d.kodEfekt]();
    canlan(d);
    // yakın anda (hikâyenin doruğu) kamera sayfanın içine dalar, karakterler ekranı doldurur
    const o = ortasi(d.kutu);
    cerceve.classList.toggle('ing-m2-yakin-an', !!d.yakin);
    kameraUygula({ x: o.x, y: o.y, yakin: d.yakin ? YAKIN_AN : Math.min(1.45, Math.max(kam.yakin, 1.15) * 1.08) }, KAMERA.dokun);
    const sesler = [...d.sesler];
    const efekt = sesler[0]?.startsWith('efekt/') ? sesler.shift()! : null;
    // geçişsizde sözcük efektten önce (Polly'nin sözü efekti keser); geçişte önce resim değişir, sonra sözcük
    const sozcuk = async () => {
      if (!d.kelime) return true;
      sozcukGoster(d.kelime, d.kutu);
      return (await y.soyle(`en/w-${d.kelime}`)) && surer();
    };
    if (!d.gecis && !(await sozcuk())) return false;
    const efektSesi = efekt ? efektCal(efekt) : null;
    const t = performance.now();
    if (d.gecis && d.gecis !== cizimAdi) {
      if (!(await y.dur(efekt ? 250 : 160)) || !surer()) return false;
      cizimKoy(d.gecis, 'gecis');
      yerleriKur(sayfa().sonraki?.[d.gecis] ?? []);
      void hareket('polly', 'sevin');
      if (!(await sozcuk())) return false;
    }
    if (efektSesi) {
      const kesim = EFEKT_KESIMI[efekt!];
      await (kesim ? Promise.race([efektSesi, y.dur(Math.max(0, kesim - (performance.now() - t)))]) : efektSesi);
      if (!surer()) return false;
    }
    if (sesler.length && (!(await y.soyle(...sesler)) || !surer())) return false;
    const oto = d.gecis ? aktifListe.find((x) => x.oto) : undefined;
    if (oto) return (await y.dur(OLAY_MS)) && surer() && oynat(oto, surer);
    return true;
  }

  /** Katman (şapka, deniz yıldızı) verilen noktalardan geçerek kendiliğinden süzülür */
  async function suzul(o: Extract<SayfaOlayi, { tip: 'suzul' }>, surer: () => boolean): Promise<boolean> {
    const el = katmanlar.get(o.nesne), veri = katmanVeri.get(o.nesne);
    if (!el || !veri) return true;
    const b0 = ortasi(veri.kutu);
    const ms = 900;
    el.style.transition = `translate ${ms}ms cubic-bezier(.45,.05,.35,1),scale .5s ease-in,opacity .5s ease-in`;
    for (const [i, n] of o.noktalar.entries()) {
      const son = i === o.noktalar.length - 1;
      (son && o.duser ? tik.sip : tik.firt)();
      if (son && o.duser) el.classList.add('ing-m2-dusuyor');
      el.style.translate = `${n[0] - b0.x}px ${n[1] - b0.y}px`;
      if (!(await y.dur(ms)) || !surer()) return false;
    }
    if (o.duser) el.hidden = true;
    return true;
  }

  async function sayfaGoster(ilk = false) {
    const s = sayfa();
    const surer = y.yeniAkis();
    anlatiyor = true;
    sus();
    cerceve.classList.remove('ing-m2-yakin-an');
    sayac.replaceChildren(noktalar(m.sayfalar.length, no));
    // sayfa geçişi: yeni fon erirken kamera yeni sayfanın başlangıcına kayar; okunurken sonuna doğru süzülür
    if (cizimAdi !== s.resim) cizimKoy(s.resim, 'cevir');
    katmanlariKur(s.katmanlar ?? []);
    yerleriKur(s.dokunuslar);
    sahne.querySelectorAll('.ing-m2-sozcuk').forEach((x) => x.remove());
    kameraUygula(s.kamera?.bas ?? VARSAYILAN.bas, ilk ? 0 : KAMERA.sayfa);
    // okunurken yavaş kayma yalnız cümle sürüyorsa başlar (kısa cümlede olayın kadrajını ezmesin)
    let okunuyor = true;
    y.sonra(() => { if (okunuyor && surer()) kameraUygula(kameraSon(s), KAMERA.okuma); }, ilk ? 60 : KAMERA.sayfa);
    onYukle([...Object.keys(s.sonraki ?? {}), ...(s.katmanlar ?? []).map((k) => k.resim), ...(m.sayfalar[no + 1] ? [m.sayfalar[no + 1].resim] : [])]);
    const bant = cumleBandi({ id: `${m.ad}-${no + 1}`, en: s.en, tr: s.tr }, 'ing-kur-bant');
    bantYeri.replaceChildren(bant);
    harfleriYak(bant, 1600);
    const okundu = await y.soyle(s.ses);
    okunuyor = false;
    if (!okundu || !surer()) return;
    for (const o of sayfaOlaylari(s)) {
      if (!(await y.dur(OLAY_MS)) || !surer()) return;
      if (o.tip === 'soz') { if (!(await y.soyle(...o.sesler)) || !surer()) return; continue; }
      if (o.tip === 'suzul') { if (!(await suzul(o, surer))) return; continue; }
      const d = aktifListe.find((x) => x.id === o.yer);
      if (d && !(await oynat(d, surer))) return;
    }
    // testte beklemeler sıfıra yakın: sayfa gözlenebilsin diye kısa bir an durur
    if (TEST_MODU) await new Promise((r) => setTimeout(r, 400));
    if (!(await y.dur(SAYFA_SONU_MS)) || !surer()) return;
    cerceve.classList.remove('ing-m2-yakin-an');
    // kamera kitabın tamamına çekilir, sayfa kitapta çevrilir (yakında kalırsa yaprak ekranı düz bir panel gibi örtüyordu)
    kameraUygula({ x: 800, y: 600, yakin: 1 }, 380);
    if (!(await y.dur(380)) || !surer()) return;
    if (no + 1 < m.sayfalar.length) { sayfaCevir(); no++; void sayfaGoster(); return; }
    anlatiyor = false;
    kutla(cerceve);
    if (!(await y.soyle('en/g-the-end'))) return;
    b.bitti();
  }

  /** Sayfa çevrilir: sağ sayfa kâğıt sesiyle sırttan sola döner, arkasından yeni sayfanın katmanları kalkar */
  function sayfaCevir() {
    try { const ses = new Audio(KAGIT_SESI); ses.volume = 0.7; void ses.play().then(() => y.sonra(() => ses.pause(), 900)).catch(() => {}); } catch { /* ses yoksa sessiz */ }
    const yaprak = h('span.ing-m2-yaprak', { 'aria-hidden': 'true' });
    Object.assign(yaprak.style, { left: `${KITAP.x + 800}px`, top: `${KITAP.y + 55}px`, width: `${745}px`, height: `${955}px` });
    kamera.append(yaprak);
    y.sonra(() => yaprak.remove(), 800);
  }

  b.tekrarla(tekrar);
  // giriş: ilk sayfa baştan görünür (ekran boş kalmasın), Ceren köşede tanıtır, sonra Polly anlatıcı olur
  cizimKoy(m.sayfalar[0].resim, 'cevir');
  katmanlariKur(m.sayfalar[0].katmanlar ?? []);
  kameraUygula(m.sayfalar[0].kamera?.bas ?? VARSAYILAN.bas, 0);
  sayac.replaceChildren(noktalar(m.sayfalar.length, 0));
  onYukle([m.sayfalar[1]?.resim].filter(Boolean) as string[]);
  void (async () => {
    // Ceren ilk resim ekranda belirince başlar (yavaş cihazda boş sahneye konuşmasın); en çok 1,5 sn beklenir
    const ilkResim = sahne.querySelector<HTMLImageElement>('img.ing-m2-resim');
    if (ilkResim && !TEST_MODU) await Promise.race([ilkResim.decode().catch(() => {}), y.dur(1500)]);
    if (!(await y.soyle(m.giris.id))) return;
    ceren.hidden = true;
    polly.hidden = false;
    anlatici.classList.add('ing-m2-polly');
    if (!(await y.soyle('en/g-story-time'))) return;
    void sayfaGoster(true);
  })();
  return () => { boyGozcu?.disconnect(); ustSerit?.classList.remove('ing-ust-gecirgen'); y.kapat(); };
};
