import { efekt } from './ses';
import { belir, kutu, salla, Tutucu, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Film Karıştı: dört karenin sırası bozuk. Çocuk kareleri yer değiştirir, pembe düğmeye basar, film kurduğu sırayla oynar.
 * Yanlış sıra saçma bir film olur; anlatıcı da olanı aynen anlatır.
 */
const FILM: { ad: string; kar: number[]; ses: string[] }[] = [
  { ad: 'sakiz', kar: [3, 1, 4, 2], ses: ['ham', 'pof', 'tukur', 'gum'] }, { ad: 'yumurta', kar: [4, 2, 1, 3], ses: ['tavuk', 'birak', 'tukur', 'kus'] }, { ad: 'kardan', kar: [2, 4, 3, 1], ses: ['hisir', 'lap', 'yasasin', 'ham'] },
];
function kur(s: Sayfa): () => Promise<void> {
  const [kw, kh] = s.olcu('sakiz1'), EN = 520, BOY = EN * kh / kw, YY = 1276, EK = { x: 1360, y: 640, en: 1190, boy: 776 };
  const perde = document.createElement('div'); Object.assign(perde.style, { left: EK.x - EK.en / 2 + 'px', top: EK.y - EK.boy / 2 + 'px', width: EK.en + 'px', height: EK.boy + 'px', overflow: 'hidden', zIndex: '20' }); s.sahne.append(perde);
  // Beyaz perdeyi karenin içi doldurur; mor çerçeve perdenin dışında kalır.
  const PEN = { x: 149 / 2016, y: 146 / 1490, w: 1718 / 2016 }, pw = (EK.en + 16) / PEN.w, ph = pw * kh / kw, PERDE = { position: 'absolute', maxWidth: 'none', left: -8 - pw * PEN.x + 'px', top: EK.boy / 2 - ph / 2 - 28 + 'px', width: pw + 'px', height: ph + 'px' };
  const pr: Record<string, HTMLImageElement> = {};
  for (const f of FILM) for (let i = 1; i <= 4; i++) { const r = s.resim(f.ad + i, perde); Object.assign(r.style, PERDE, { opacity: '0' }); pr[f.ad + i] = r; }
  const perdede = (ad: string | null): void => { for (const k in pr) pr[k].style.opacity = k === ad ? '1' : '0'; };
  const oynat = s.koy('robot/oynat', 0, 0, 300 / s.olcu('robot/oynat')[0], 40); let X: number[] = [0, 0, 0, 0], OY = 0, OX = 0, olc = 1, n = 0, mesgul = true, yanlis = 0, oynadi = false;
  const kare = [1, 2, 3, 4].map(() => { const e = document.createElement('div'); e.style.zIndex = '30'; const r = s.resim('sakiz1', e); Object.assign(r.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' }); s.sahne.append(e); return { e, r, no: 1 }; });
  const yerles = (): void => kare.forEach((k, i) => Object.assign(k.e.style, { left: X[i] - EN * olc / 2 + 'px', top: YY - BOY * olc / 2 + 'px', width: EN * olc + 'px', height: BOY * olc + 'px' }));
  s.yerlesince = () => {
    const ara = Math.min(s.gor.x1 - s.gor.x0 - 60, 2560) / 4, m = (s.gor.x0 + s.gor.x1) / 2; olc = Math.min(.98, (ara - 26) / EN); X = [-1.5, -.5, .5, 1.5].map((a) => m + a * ara); yerles();
    OX = Math.min(2400, s.gor.x1 - 190); OY = EK.y + 100; Object.assign(oynat.style, { left: OX - 150 + 'px', top: OY - 150 + 'px' });
  };
  const bul = (x: number, y: number, pay = 0): number => X.findIndex((a) => Math.abs(x - a) < EN * olc / 2 + pay && Math.abs(y - YY) < BOY * olc / 2 + pay);
  const koy = (): void => kare.forEach((k, i) => { k.no = FILM[n].kar[i]; k.r.src = `../assets/etkinlik/film/${FILM[n].ad}${k.no}.webp`; belir(k.e, 300, i * 90); s.sonra(i * 90, () => efekt('birak', 1 + i * .06)); });
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { const i = mesgul ? -1 : bul(x, y); return i < 0 || (tutucu.tutulan && tutucu.tutulan !== String(i)) ? null : String(i); },
    cizim: (i) => ({ ad: FILM[n].ad + kare[Number(i)].no, en: EN * olc * s.oran * .96, kaynak: kare[Number(i)].e, kalk: .55 }),
    tut: (i) => { s.sahne.classList.add('tutuyor'); kare.forEach((k, j) => k.e.classList.toggle('hedef', String(j) !== i)); },
    ust: (i, x, y) => { const b = i ? bul(x, y, 30) : -1; kare.forEach((k, j) => k.e.classList.toggle('ustunde', j === b && String(j) !== i)); if (!i) s.sahne.classList.remove('tutuyor'); },
    birak: (i, x, y, u) => { const a = Number(i), b = bul(x, y, 60); if (b < 0 || b === a) void u.don(); else void degis(a, b, u); },
    bos: (_, x, y) => { if (mesgul) return; if (Math.hypot(x - OX, y - OY) < 185) { oynat.animate([{ scale: '1' }, { scale: '1.18' }, { scale: '1' }], { duration: 200 }); void izle(); } else { efekt('al'); s.cagir(); } },
  });
  async function degis(a: number, b: number, u: Ucan): Promise<void> {
    mesgul = true; const dx = X[a] - X[b];
    await Promise.all([u.git(X[b], YY, 1, 140), s.biter(kare[b].e.animate([{ transform: 'none' }, { transform: `translate(${dx / 2}px,-60px)` }, { transform: `translate(${dx}px,0)` }], { duration: 240, easing: 'ease-in-out', fill: 'forwards' }))]);
    [kare[a], kare[b]] = [kare[b], kare[a]]; kare[a].e.getAnimations().forEach((q) => q.cancel()); yerles(); u.kaldir(); kare[b].e.classList.remove('tutuldu'); efekt('birak'); mesgul = false; s.sonIs = performance.now();
    if (kare.every((k, i) => k.no === i + 1)) s.sirayla([oynat]);
  }
  async function izle(): Promise<void> {
    mesgul = true; oynadi = true; const f = FILM[n], sira = kare.map((k) => k.no), dogru = sira.every((q, i) => q === i + 1); efekt('film');
    for (let i = 0; i < 4; i++) {
      const ad = f.ad + sira[i]; perdede(ad); pr[ad].classList.remove('los'); pr[ad].animate([{ transform: 'scale(.93)', opacity: .3 }, { transform: 'scale(1.02)' }, { transform: 'none', opacity: 1 }], { duration: 240 });
      kare[i].e.animate([{ scale: '1' }, { scale: '1.07' }, { scale: '1' }], { duration: 420 }); efekt(f.ses[sira[i] - 1]);
      if (!dogru && i && sira[i] < sira[i - 1]) s.sonra(500, () => efekt('gul' + (i % 2 + 1)));
      await Promise.all([s.anlat('fi-' + ad), s.bekle(1150)]);
    }
    if (dogru) {
      efekt('yasasin'); s.tikSahne(EK.x + EK.en / 2 - 30, EK.y + 300, 190).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }); kare.forEach((k, i) => s.sonra(i * 80, () => void k.e.animate([{ translate: '0 0' }, { translate: '0 -40px' }, { translate: '0 0' }], { duration: 320 })));
      n++; yanlis = 0; if (n === FILM.length) s.bitti = true; await s.anlat('fi-oldu' + n);
      if (s.bitti) { const son = s.anlat('fi-bitti'); s.tamamla(); await son; return; }
      perdede(null); efekt('sayfa'); koy(); await s.bekle(420); await bozuk(); mesgul = false; s.cagir(); await s.anlat('fi-' + FILM[n].ad, true); return;
    }
    yanlis++; kare.forEach((k, i) => { if (k.no !== i + 1) salla(k.e, 3, 500); }); await s.anlat(sira[0] === 4 ? 'fi-ters1' : 'fi-ters2'); pr[FILM[n].ad + sira[3]].classList.add('los'); mesgul = false; if (yanlis < 2 || tutucu.tutulan) { s.cagir(); return; }
    const i = kare.findIndex((k, j) => k.no !== j + 1), g = kare[kare.findIndex((k) => k.no === i + 1)].e; void s.anlat(i ? 'fi-ipucu' : 'fi-ilk'); g.classList.add('ipucu'); s.sonra(2050, () => g.classList.remove('ipucu'));
    if (yanlis >= 3) { const b = kutu(g); void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(X[i], YY)); }
  }
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla([...kare.map((k) => k.e), oynat]); };
  /** Bozuk film, açılışta bir kez gülünç hâliyle geçer; son karesi perdede soluk kalır. */
  const bozuk = async (): Promise<void> => { efekt('film'); for (const k of kare) { const ad = FILM[n].ad + k.no; perdede(ad); pr[ad].classList.remove('los'); efekt(FILM[n].ses[k.no - 1]); k.e.animate([{ scale: '1' }, { scale: '1.07' }, { scale: '1' }], { duration: 420 }); await s.bekle(620); } pr[FILM[n].ad + kare[3].no].classList.add('los'); efekt('gul2'); };
  return async () => { koy(); const soz = s.anlat('fi-basla'); await s.bekle(420); await bozuk(); mesgul = false; s.cagir(); await soz; if (!oynadi) await s.anlat('fi-sakiz', true); else s.soru = 'fi-sakiz'; };
}
export const film: Tanim = { ad: 'Film Karıştı', klasor: 'film', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
