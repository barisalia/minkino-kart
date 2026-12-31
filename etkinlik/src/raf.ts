import { ingilizce } from '../../src/dil/tercih';
import { bookTitle } from './english';
import { kilitli } from '../../src/engine/erisim';
import kilitResmi from '../../assets/ortak/dugme/kilit.webp';
import { efekt } from './ses';
import { Kaydirma } from './kaydirma';
import { DOSEME, DUKKAN, duzen, GOVDE, HIZ, KITAPLAR, KITAPLIK, okunusu, ONDEKILER, onYeri, sokakta, type KitapAd, type KitapBilgi, type Renk, type Yer } from './raf-veri';
import { parmakYakala, birakmayiDinle, kitapNoktasi, type Sayfa, type Tanim } from './sahne';

/**
 * Kitapçı sokağı: her kitap kendi dükkânının vitrininde durur, çocuk sokağı parmağıyla sağa sola kaydırır. Gök, dükkânlar ve
 * öndeki eşyalar ayrı hızda gider. Dokununca çıngırak çalar, kapı açılır, kitap vitrinden öne gelir. Veri raf-veri.ts'dedir.
 */
/** Bundan az oynayan parmak kaydırmıyor, dokunuyordur (ekran pikseli). */
const DOKUNMA = 12;
/** Bir kitabın sırası (ms): kapak 3 sn oynar, ampuller yanar, sıra öbürüne geçer. */
const TUR = 5400;
/** İlk açılışta sokak bu kadar yandan kayarak gelir (sahne noktası); açılış yalnız bu aralıktaki çizimleri bekler. Tam bir dükkân: ilk karede de hiçbir kitap kenardan kesilmez. */
export const RAF_PAY = DUKKAN.en;
/** Seçilen kitapta ne olacağını kitap.ts söyler. kalan: soldaki dükkân; acilan: son açılan kitap. */
export const rafta = {
  kalan: null as KitapAd | null, acilan: null as KitapAd | null, tanitildi: false,
  sec: (_ad: KitapAd, _el: HTMLElement): void => {}, kilit: (_ad: KitapAd): void => {}, hatirla: (_ad: KitapAd): void => {},
  ilerleme: (_ad: KitapAd): { biten: number; toplam: number } => ({ biten: 0, toplam: 0 }),
};
/** Vitrinde duran kitap; açılırken ve kapanırken yerini bu öğe verir. */
export const rafResmi = (s: Sayfa, ad: KitapAd): HTMLElement => s.sahne.querySelector<HTMLElement>(`[data-kitap="${ad}"]`)!;
/** Kitabın premium anahtarı (src/engine/erisim.ts). */
export const erisimAdi = (ad: KitapAd): string => 'etkinlik/' + ad;

const yerlestir = (e: HTMLElement, { x, y, w, h }: Yer): void => { Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); };
interface Dukkan { k: KitapBilgi; el: HTMLElement; kitap: HTMLElement; kapak: HTMLElement | null; kapi: HTMLElement | null; cingirak: HTMLElement | null; kilit: HTMLImageElement; dugme: HTMLButtonElement; yuklu: boolean; katli: boolean; istendi: boolean }

export const raf: Tanim = {
  ad: 'Kitaplık', klasor: 'raf', fon: 'raf/kagit', W: 2720, H: 1530, kart: 0, ust: .6,
  kur(s: Sayfa) {
    (s.sahne.firstElementChild as HTMLElement).style.opacity = '0'; s.pencere.style.background = '#8fd3f7';
    const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches, B = DUKKAN.kitap, bh = B.en * GOVDE.h / GOVDE.w, on = GOVDE.on;
    const kutu = (ust: HTMLElement, sinif: string): HTMLElement => { const e = document.createElement('div'); e.className = sinif; ust.append(e); return e; };
    const kat = { gok: kutu(s.sahne, 'raf-serit raf-gok'), dukkan: kutu(s.sahne, 'raf-serit raf-dukkanlar'), on: kutu(s.sahne, 'raf-serit raf-on') }, KATLAR = ['gok', 'dukkan', 'on'] as const;
    /** Dükkânların çizimleri: açılışta yalnız ekrana girecek dükkânınkiler iner, kalanı kitaplık açılınca. */
    const uzakta = new Map<HTMLElement, HTMLImageElement[]>(), getir = (el: HTMLElement): void => { uzakta.get(el)?.forEach((r) => s.getir(r)); uzakta.delete(el); };
    const parca = (ad: string, ust: HTMLElement, sinif: string, yer: Yer): HTMLImageElement => { const l = uzakta.get(ust), r = s.resim(ad, ust, !!l); l?.push(r); r.className = sinif; yerlestir(r, yer); return r; };
    /** Sokak parçası; çizimi gelmediyse yeri boş kalır. */
    const sokak = (ad: string, ust: HTMLElement, sinif: string, yer: Yer): HTMLImageElement | null => (sokakta(ad) ? parca('sokak/' + ad, ust, sinif, yer) : null);
    const bina = (renk: Renk): HTMLElement => { const el = kutu(kat.dukkan, 'raf-dukkan'); uzakta.set(el, []); const cam = renk === 'mavi' ? 'vitrin-ici' : 'vitrin-ici-' + renk; sokak(cam, el, 'raf-vitrin', DUKKAN.vitrin); if (!sakin) for (let i = 0; i < 3; i++) sokak(cam, el, `raf-vitrin raf-ampul a${i}`, { ...DUKKAN.vitrin, h: 70 }); sokak(sokakta('dukkan-' + renk) ? 'dukkan-' + renk : 'dukkan-mavi', el, 'raf-cephe', { x: -1, y: 0, w: DUKKAN.en + 2, h: DUKKAN.boy }); return el; // komşuyla birer nokta biner, arada dikiş görünmez
     };
    // Sokak uçlarda bitmez: ilk dükkânın solunda ve son dükkânın sağında, uçtan çekince görünen birer komşu durur.
    const komsu = [bina('kirmizi'), bina('sari')];
    const dukkanlar = KITAPLIK.map((k): Dukkan => {
      const el = bina(k.renk), kitap = kutu(el, 'raf-kitap'), kilit = new Image(), dugme = document.createElement('button'); kitap.dataset.kitap = k.kitap; yerlestir(kitap, { x: B.orta - B.en / 2, y: B.yer - bh, w: B.en, h: bh });
      const kapak = k.katmanlar ? kutu(kitap, 'kapak-katlar') : null; if (kapak) Object.assign(kapak.style, { left: on.x / GOVDE.w * 100 + '%', top: on.y / GOVDE.h * 100 + '%', width: on.w / GOVDE.w * 100 + '%', height: on.h / GOVDE.h * 100 + '%' });
      const kapi = sokak('kapi-acik', el, 'raf-kapi', DUKKAN.kapi), cingirak = sokak('cingirak', el, 'raf-cingirak', DUKKAN.cingirak); sokak('tabela', el, 'raf-tabela', DUKKAN.tabela);
      const [w0, h0] = s.olcu('yas-' + k.yas), t = DUKKAN.tabela, w = w0 * DUKKAN.yazi / h0; if (ingilizce()) {
        const age = kutu(el, 'raf-yas en-age');
        age.textContent = 'Age ' + k.yas;
        yerlestir(age, t);
        const title = kutu(kitap, 'en-title');
        title.textContent = bookTitle(k.kitap);
      } else parca('yas-' + k.yas, el, 'raf-yas', { x: t.x + (t.w - w) / 2, y: t.y + (t.h - DUKKAN.yazi * .9) / 2, w, h: DUKKAN.yazi }); // Ş'nin kuyruğu ortalamaya katılmaz
      kilit.src = kilitResmi; kilit.alt = ''; kilit.className = 'raf-kilit'; yerlestir(kilit, DUKKAN.kilit); dugme.className = 'raf-dugme'; dugme.type = 'button'; el.append(kilit); kitap.append(dugme);
      return { k, el, kitap, kapak, kapi, cingirak, kilit, dugme, yuklu: false, katli: false, istendi: false };
    });
    let d = duzen(1, KITAPLIK.length), V = 1, secildi = false, canli = -1, bekleyen = -1, basladi = 0;
    const bilgi = (): void => {
      for (const { k, kitap, kilit, dugme } of dukkanlar) {
        const kapali = kilitli(erisimAdi(k.kitap)), { biten, toplam } = rafta.ilerleme(k.kitap); kilit.style.visibility = kapali ? '' : 'hidden'; kitap.dataset.biten = String(biten); kitap.dataset.toplam = String(toplam);
        dugme.setAttribute('aria-label', ingilizce() ? `Age ${k.yas}, ${bookTitle(k.kitap)}, ${biten} of ${toplam} complete${kapali ? ', Premium' : ''}` : `${okunusu(k)}, ${toplam} oyundan ${biten} tanesi bitti${kapali ? ', Premium' : ''}`);
      }
    };
    /** Uzaktaki kitabın çizimi, yaklaşınca yüklenir; açılışta yalnız ekrana girenler. */
    const yakin = (sol: number, x: number): boolean => (s.basladi ? sol <= x + V * 1.6 && sol + DUKKAN.en >= x - V * .6 : sol < x + V && sol + DUKKAN.en > x + 2);
    const yukle = (x: number): void => { if (uzakta.size) { [d.x[0] - DUKKAN.en, d.x[KITAPLIK.length - 1] + DUKKAN.en].forEach((q, i) => { if (yakin(q, x)) getir(komsu[i]); }); dukkanlar.forEach((q, i) => { if (yakin(d.x[i], x)) getir(q.el); }); }
      dukkanlar.forEach((q, i) => { if (q.yuklu || !yakin(d.x[i], x)) return; q.yuklu = true; const r = s.resim(q.k.kitap + (ingilizce() ? '-kapanis' : '')); r.className = 'raf-kapak'; q.kitap.prepend(r); if (ingilizce()) {
        for (const m of q.k.katmanlar ?? []) {
          if (m.resim.endsWith('-yazi')) continue;
          const layer = s.resim(m.resim, q.kapak);
          layer.className = 'kapak-kat ' + m.hareket;
          layer.style.setProperty('--sure', (m.sure ?? 2400) + 'ms');
          layer.style.setProperty('--boy', String(m.boy ?? 1));
          layer.style.setProperty('--kac', String(m.kac ?? 1));
          if (m.mil) layer.style.transformOrigin = m.mil;
        }
        q.katli = true;
      } }); };
    const ciz = (x: number): void => { for (const a of KATLAR) kat[a].style.transform = `translate3d(${s.gor.x0 - x * HIZ[a]}px,0,0)`; yukle(x); };
    const sol = (i: number): number => d.x[i] + B.orta - B.en / 2, gorur = (i: number, x: number): boolean => sol(i) >= x - 2 && sol(i) + B.en <= x + V + 2;
    const tam = (): number[] => dukkanlar.map((_, i) => i).filter((i) => gorur(i, kay.x));
    /** Kapağın katmanları: hepsi çözülünce kapak canlanır; o ana dek duran kapak görünür. İlk ekranla yarışmasın diye kitaplık açılınca iner. */
    const katla = (i: number): void => {
      const q = dukkanlar[i]; if (ingilizce() || !q?.kapak || q.istendi || !s.basladi) return; q.istendi = true;
      const l = q.k.katmanlar!.map((m) => { const r = s.resim(m.resim, q.kapak); r.className = 'kapak-kat ' + m.hareket; r.style.setProperty('--sure', (m.sure ?? 2400) + 'ms'); r.style.setProperty('--boy', String(m.boy ?? 1)); r.style.setProperty('--kac', String(m.kac ?? 1)); if (m.mil) r.style.transformOrigin = m.mil; return s.coz(r); });
      void Promise.all(l).then(() => { q.katli = true; if (bekleyen === i && s.yasiyor && !secildi) { gecir(i); return; } if (s.yasiyor && canli === i && !sakin && !secildi) { basladi = performance.now(); q.kitap.classList.add('canli'); } });
    };
    /** Yalnız bir kitabın kapağı canlıdır: önce ortaya en yakın olan, sonra ekranda tam duran öbürü. Kapak bir kez oynar ve dinlenir, ardından o vitrinin ampulleri sırayla yanar. */
    const canlandir = (sirayla: boolean): void => {
      const l = tam(); if (!l.length) return; const uzak = (i: number): number => Math.abs(sol(i) + B.en / 2 - kay.x - V / 2);
      const yeni = sirayla ? l[(l.indexOf(canli) + 1) % l.length] : l.reduce((a, b) => (uzak(b) < uzak(a) ? b : a)); if (!sirayla && yeni === canli && performance.now() - basladi < TUR) return;
      const eski = dukkanlar[canli], q = dukkanlar[yeni];
      if (yeni !== canli && eski?.kapak && eski.katli && q.kapak && !q.katli && !sakin && !ingilizce()) { bekleyen = yeni; katla(yeni); return; } // yenisinin katları inene dek eskisi canlı kalır
      gecir(yeni);
    };
    const gecir = (yeni: number): void => {
      bekleyen = -1; canli = yeni; basladi = performance.now(); dukkanlar[canli].kitap.classList.remove('canli'); void dukkanlar[canli].kitap.offsetWidth; // hareket baştan başlar
      dukkanlar.forEach((q, i) => {
        if (i === canli) katla(i);
        q.kitap.classList.toggle('canli', i === canli && !sakin && (!q.kapak || q.katli));
      });
    };
    /** Soldaki ilk tam kitap: raf bir daha buradan açılır. */
    const sakla = (): void => { const i = tam()[0]; if (i !== undefined) { rafta.kalan = KITAPLAR[i]; rafta.hatirla(rafta.kalan); } };
    const kay = new Kaydirma((x) => { if (s.yasiyor) ciz(x); else kay.dur(); }, () => { sakla(); canlandir(false); });
    /** Kitabın tam göründüğü duraklardan verilen yere en yakını. */
    const gorunur = (i: number, yer = kay.x): number => d.durak.filter((q) => gorur(i, q)).reduce((a, b) => (Math.abs(b - yer) < Math.abs(a - yer) ? b : a), d.durak.find((q) => gorur(i, q)) ?? d.son);
    const kaydir = (i: number): Promise<void> => { if (gorur(i, kay.x) && !kay.akiyor) return Promise.resolve(); const h = gorunur(i); if (Math.abs(h - kay.x) < 2) { kay.koy(h); return Promise.resolve(); } kay.git(h); return s.bekle(430); };

    let ilk = true;
    s.yerlesince = () => {
      const kalan = ilk ? Math.max(0, KITAPLAR.indexOf(rafta.kalan ?? KITAPLAR[0])) : tam()[0] ?? 0; V = s.gor.x1 - s.gor.x0; d = duzen(V, KITAPLIK.length); Object.assign(kay, { durak: d.durak, son: d.son, V });
      dukkanlar.forEach((q, i) => { q.el.style.left = d.x[i] + 'px'; }); komsu[0].style.left = d.x[0] - DUKKAN.en + 'px'; komsu[1].style.left = d.x[KITAPLIK.length - 1] + DUKKAN.en + 'px';
      const dose = (nere: HTMLElement, { resim, y, w, h }: (typeof DOSEME)['gok'], hiz: number): void => { nere.querySelectorAll('.raf-parca').forEach((e) => e.remove()); for (let i = -1; i * w < V + d.son * hiz + DUKKAN.en; i++) { const r = sokak(resim, nere, 'raf-parca', { x: i * w, y, w: w + 1, h }); if (r) nere.prepend(r); } };
      dose(kat.gok, DOSEME.gok, HIZ.gok); dose(kat.dukkan, DOSEME.yol, 1);
      kat.on.replaceChildren(); const yer = Math.min(1512, s.gor.y1 - 12); d.durak.forEach((q, i) => { for (const e of ONDEKILER[i % ONDEKILER.length]) sokak(e.resim, kat.on, 'raf-esya' + (e.resim === 'on-kedi' && !sakin ? ' nefesli' : ''), { x: onYeri(q, e.x) - e.w / 2, y: yer - e.h, w: e.w, h: e.h }); });
      // Kapanan kitap ekranda tam durmalı: raf kaldığı yerde ona yer yoksa ona kayar.
      let x = gorunur(kalan, d.x[kalan]); const a = rafta.acilan ? KITAPLAR.indexOf(rafta.acilan) : -1; if (ilk && a >= 0 && !gorur(a, x)) x = gorunur(a, x);
      kay.koy(x); if (ilk) { ilk = false; bilgi(); canlandir(false); if (!rafta.tanitildi && !sakin && d.son > 1) kay.koy(x + RAF_PAY > d.son ? Math.max(0, x - RAF_PAY) : x + RAF_PAY); }
    };

    const ac = async (i: number): Promise<void> => {
      if (secildi) return; const q = dukkanlar[i], ad = q.k.kitap; secildi = true;
      efekt('cingirak'); q.cingirak?.animate([0, 22, -18, 13, -8, 0].map((a) => ({ rotate: a + 'deg' })), { duration: 620, easing: 'ease-in-out' }); await kaydir(i); if (!s.yasiyor) return;
      if (kilitli(erisimAdi(ad))) { secildi = false; efekt('birak'); q.kilit.animate([0, -14, 12, -8, 0].map((a) => ({ rotate: a + 'deg' })), { duration: 420 }); rafta.kilit(ad); return; }
      kay.dur(); sakla(); rafta.acilan = ad; q.kitap.classList.remove('canli', 'sira'); efekt('kapiac'); if (q.kapi) q.kapi.style.visibility = 'visible'; q.kapi?.animate([{ transform: 'scaleX(.45)' }, { transform: 'scaleX(1.05)', offset: .7 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      // Kitap camın önüne geçer, büyüyerek çocuğa gelir; açılış oradan sürer.
      q.el.style.zIndex = '5'; q.kitap.style.zIndex = '9'; q.kitap.animate([{ transform: 'none' }, { transform: 'translateY(-26px) scale(1.12)' }], { duration: 340, easing: 'cubic-bezier(.3,1.4,.6,1)', fill: 'forwards' }); rafta.sec(ad, q.kitap);
    };

    // ── parmak ──
    let parmak = -1, bas: [number, number] = [0, 0], basX = 0, cekiyor = false, tutuldu = false;
    const nokta = (e: PointerEvent): [number, number] => kitapNoktasi(e.clientX, e.clientY);
    s.el.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || parmak >= 0 || secildi || !s.basladi || e.button > 0) return;
      // Akan sokağa değen parmak onu durdurur; bu değiş kitap açmaz.
      if (!parmakYakala(e)) return; tutuldu = kay.akiyor && Math.abs(kay.hiz) > .35; parmak = e.pointerId; bas = nokta(e); basX = kay.x; cekiyor = false; kay.dur();
    });
    s.el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== parmak) return; const [x, y] = nokta(e), dx = x - bas[0];
      if (!cekiyor) { if (Math.hypot(dx, y - bas[1]) < DOKUNMA) return; cekiyor = true; bas = [x, y]; basX = kay.x; efekt('hisir', .5); return; }
      kay.cek(basX - dx / s.oran, e.timeStamp);
    });
    const birakti = (e: PointerEvent): void => {
      if (e.pointerId !== parmak) return; parmak = -1; if (cekiyor || tutuldu || e.type !== 'pointerup') { cekiyor = false; kay.birak(e.timeStamp); return; }
      // Dükkânın her yeri kitabını açar: vitrin, tabela, kapı, çıngırak.
      const [px, y] = s.sahnede(...bas), x = px - s.gor.x0 + kay.x, i = d.x.findIndex((q) => x >= q && x < q + DUKKAN.en); if (i >= 0 && y > DUKKAN.tabela.y - 40 && y < 1420) void ac(i); else kay.birak();
    };
    birakmayiDinle(s.el, birakti);
    // ── fare tekerleği ve dokunmatik yüzey ──
    let teker = 0;
    s.el.addEventListener('wheel', (e) => { if (secildi || !s.basladi || parmak >= 0) return; e.preventDefault(); kay.cek(Math.max(0, Math.min(d.son, kay.x + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / s.oran))); clearTimeout(teker); teker = s.sonra(130, () => kay.birak()); }, { passive: false });
    // ── klavye: sekme ve ok tuşları kitaptan kitaba gider, Enter açar ──
    dukkanlar.forEach(({ dugme }, i) => { dugme.addEventListener('focus', () => { if (!secildi && s.basladi) void kaydir(i); }); dugme.addEventListener('click', () => void ac(i)); });
    const tus = (e: KeyboardEvent): void => {
      if (!s.yasiyor) { removeEventListener('keydown', tus); return; } if (secildi || !s.basladi || e.altKey || e.ctrlKey || e.metaKey) return;
      const odak = dukkanlar.findIndex((q) => q.dugme === document.activeElement); if (odak < 0 && document.activeElement !== document.body) return;
      const simdi = tam()[0] ?? 0, n = e.key === 'ArrowRight' ? (odak < 0 ? simdi : odak + 1) : e.key === 'ArrowLeft' ? (odak < 0 ? simdi : odak - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? dukkanlar.length - 1 : -1;
      if (n >= 0 && n < dukkanlar.length) { e.preventDefault(); dukkanlar[n].dugme.focus({ preventScroll: true }); }
    };
    addEventListener('keydown', tus);
    // Tarayıcı odağı göstermek için sahneyi kendisi kaydırmasın.
    s.el.addEventListener('scroll', (e) => { const h = e.target as HTMLElement; h.scrollLeft = h.scrollTop = 0; }, true);

    s.cagir = () => { if (!secildi && !cekiyor && !kay.akiyor) s.sirayla(tam().map((i) => dukkanlar[i].kitap)); };
    s.her(500, () => { if (performance.now() - basladi > TUR && s.basladi && !secildi && !cekiyor && !kay.akiyor) canlandir(true); });
    const yenile = (): void => { if (s.yasiyor) bilgi(); else removeEventListener('minkino:erisim', yenile); }; addEventListener('minkino:erisim', yenile);
    return async () => {
      [...uzakta.keys()].forEach(getir); yukle(kay.x); katla(canli);
      if (!rafta.tanitildi) { rafta.tanitildi = true; const h = gorunur(Math.max(0, KITAPLAR.indexOf(rafta.kalan ?? KITAPLAR[0])), d.x[Math.max(0, KITAPLAR.indexOf(rafta.kalan ?? KITAPLAR[0]))]); if (Math.abs(h - kay.x) > 1) { efekt('hisir', .5); kay.git(h, 0, .0048); } }
      s.sonra(1700, () => s.cagir()); await s.anlat('rf-basla', true);
    };
  },
};
