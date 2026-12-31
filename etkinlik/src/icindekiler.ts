import { ingilizce } from '../../src/dil/tercih';
import { bookTitle } from './english';
import { efekt } from './ses';
import { belir, dokun, Kisi, type Sayfa, type Tanim } from './sahne';
import type { KitapAd } from './raf-veri';

/** Açılan kitabın ilk yaprağı: oyunların küçük resimleri. Bitenlerde tik durur, sıradaki parlar; çocuk istediğine basar. */
export const icindekiler = {
  kitap: 'y4-baslangic' as KitapAd, sayfalar: [] as string[], bitti: new Set<string>(), sirada: '',
  sec: (_klasor: string): void => {},
};
const EN = 640, BOY = 480;
/** Sayfa kâğıdı kitabın kapağının açık rengindedir. */
const RENK: Record<string, string> = { 'y2-baslangic': '#ffd6b3', 'y3-baslangic': '#c4ecb4', baslangic: '#ffe48a', tatli: '#b5e0ff', usta: '#ffc4bd' };

export const icindekilerSayfa: Tanim = {
  ad: 'İçindekiler', klasor: 'icindekiler', fon: 'raf/kagit', W: 2720, H: 1530, kart: 0, ust: .5,
  kur(s: Sayfa) {
    s.elAcilis = false;
    const { kitap, sayfalar, bitti, sirada } = icindekiler, SUTUN = sayfalar.length < 6 ? 3 : 5, satir = Math.ceil((sayfalar.length + 1) / SUTUN); // az oyunlu kitapta resimler büyür
    const kutular = sayfalar.map((a) => {
      const k = document.createElement('div'); k.className = 'kucuk'; k.dataset.ad = a; s.sahne.append(k);
      s.resim('raf/k-' + a, k).className = 'kucuk-resim'; s.resim('raf/cerceve', k).className = 'kucuk-cerceve'; if (bitti.has(a)) s.resim('saklambac/tik', k).className = 'kucuk-tik'; return k;
    });
    const [yas, tur] = kitap.split('-'); s.pencere.style.background = RENK[kitap] ?? RENK[tur]; (s.sahne.firstElementChild as HTMLElement).style.opacity = '.3';
    const adlar = ['raf/yas-' + yas.slice(1), 'raf/ad-' + tur].map((a) => ({ a, r: ingilizce() ? Object.assign(s.sahne.appendChild(document.createElement('span')), {
      className: 'en-heading', textContent: a.includes('yas-') ? 'Age ' + yas.slice(1) : bookTitle(kitap),
    }) : s.resim(a, s.sahne) }));
    const mino = new Kisi(s, 'raf/mino', ['bak', 'goster'], 1); mino.golgeli(260); mino.poz('goster'); let secildi = false, acildi = false, erken = -1;
    const parlayan = kutular[Math.max(0, sayfalar.indexOf(sirada))];
    s.yerlesince = () => {
      // Üstte düğmelerin payı kalır; resimler kalan yere sığan en büyük boydadır.
      const { x0, x1, y0, y1 } = s.gor, ara = SUTUN === 3 ? 90 : 34, ust = y0 + 216, en = x1 - x0 - 120, boy = y1 - ust - 40;
      const w = Math.min((en - (SUTUN - 1) * ara) / SUTUN, ((boy - (satir - 1) * ara) / satir) * EN / BOY), h = w * BOY / EN, X = (x0 + x1 - SUTUN * w - (SUTUN - 1) * ara) / 2, sira = ara + Math.min(64, (boy - satir * h - (satir - 1) * ara) / (satir + 1)), Y = ust + (boy - satir * h - (satir - 1) * sira) * (satir === 1 ? .62 : .5); // uzun ekranda satırların arası açılır
      // Son satırda birden çok göz boşsa kalan resimler Mino'nun iki yanına eşit dağılır.
      const n = sayfalar.length, son = n - n % SUTUN, genis = satir * SUTUN - n > 1 && (n - son) % 2 === 0, orta = Math.floor(SUTUN / 2), yari = (n - son) / 2;
      // Kalan resim tek sayıdaysa sıra Mino'yla birlikte ortalanır, Mino en sağda durur.
      const kay = !genis && satir * SUTUN - n > 1 ? (SUTUN - (n - son) - 1) / 2 : 0;
      const goz = (i: number): number => (genis && i >= son ? son + orta - yari + (i - son) + (i - son >= yari ? 1 : 0) : i);
      const yer = (j: number): [number, number] => { const i = goz(j); return [X + ((i % SUTUN) + (j >= son ? kay : 0)) * (w + ara), Y + Math.floor(i / SUTUN) * (h + sira)]; };
      kutular.forEach((k, i) => { const [x, y] = yer(i); Object.assign(k.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); });
      // Başlık: yaş harfleri ile kitabın kurdelesi yan yana, ortada.
      const pay = adlar.map(({ a }) => { const [w0, h0] = s.olcu(a); return w0 / h0; }), by = Math.min(158 + (Y - ust) * .25, (x1 - x0 - 190) / (pay[0] + pay[1])), en2 = pay.map((q) => by * q); let bx = (x0 + x1 - en2[0] - en2[1] - 30) / 2;
      adlar.forEach(({ r }, i) => { Object.assign(r.style, { left: bx + 'px', top: y0 + 34 + (Y - ust) * .45 + 'px', width: en2[i] + 'px', height: by + 'px', maxWidth: 'none' }); bx += en2[i] + 30; });
      // Boş gözde Mino durur, resimleri gösterir.
      mino.el.style.scale = String(h / 470); mino.koy(X + (genis ? orta : SUTUN - 1 - kay) * (w + ara) + w / 2, Y + (satir - 1) * (h + sira) + h, 900);
    };
    s.cagir = () => { if (!secildi) s.sirayla([parlayan]); };
    /** Seçilen resim bir kez açılır. */
    const ac = (i: number): void => { if (secildi) return; secildi = true; icindekiler.sec(sayfalar[i]); };
    // Sayfa daha çevrilirken görünen resme basan çocuk beklemez: resim hemen zıplar, sayfa oturunca o oyun açılır. Kıvrımın altında kalan resim dokunma almaz.
    s.el.addEventListener('pointerdown', (e) => {
      if (acildi || !e.isPrimary) return;
      const i = kutular.findIndex((k) => { const r = k.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; });
      if (i >= 0 && i !== erken) { erken = i; efekt('al'); void belir(kutular[i], 260); }
    });
    dokun(s, (px, py) => {
      if (secildi) return;
      const i = kutular.findIndex((k) => { const l = parseFloat(k.style.left), t = parseFloat(k.style.top); return px > l - 15 && px < l + parseFloat(k.style.width) + 15 && py > t - 15 && py < t + parseFloat(k.style.height) + 15; });
      if (i < 0) { if (Math.hypot(px - mino.x, py - mino.y + 180) < 230) { efekt('hop'); void mino.zipla(50); } return; }
      efekt('al'); void mino.zipla(60); void belir(kutular[i], 260); ac(i);
    });
    return async () => { acildi = true; if (erken >= 0) { ac(erken); return; } s.sonra(400, () => s.cagir()); await s.anlat('ic-basla', true); };
  },
};
