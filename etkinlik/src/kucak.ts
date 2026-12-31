import './kucak.css';
import { efekt } from './ses';
import { dokun, Kisi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Aç Kucağını (2 yaş, Başlangıç): çocuk birine dokunur, o kollarını açıp "Gel!" der; bebek Umut emekleyip kucağına gider.
 * Mino'yla sallanırlar, Kino'yla devrilirler, Arda Öğretmen'in kollarında Umut kaybolur. Sonda kolları Umut açar.
 * Yanlış yoktur; dokunulmazsa bekleyen iş bir süre sonra kendi yürür.
 */
type Kim = 'mino' | 'kino' | 'arda'; type Evre = 'bas' | 'sec' | 'gel' | 'oturdu' | 'sakli' | 'kollar' | 'son';
/** Emekleme: i. pozdan sonrakine geçerken basan elin geriye kaydığı yol (çizimden ölçüldü). Beden tam o kadar ilerler, poz da o kadar uzun durur: el halıda kaymaz, gidiş hızı değişmez. */
const ADIM = [40, 107, 43, 40, 90, 45, 109, 66], TUR = ADIM.reduce((a, b) => a + b), TUR_MS = 760;
const BOY = .88, YAKIN = 622 * BOY, HEPSI: Kim[] = ['mino', 'kino', 'arda'];
/** Herkesin yeri. Umut ortada oturur. */
const EV: Nokta = [1345, 1432], YER: Record<Kim, Nokta> = { mino: [512, 1330], kino: [2160, 1330], arda: [1345, 1085] }, DEVRIK: Nokta = [2045, 1345];

function kur(s: Sayfa): () => Promise<void> {
  const umut = new Kisi(s, 'umut', ['bekler', ...ADIM.map((_, i) => 'e' + i), 'uzanir', 'kinoya', 'ardaya', 'acar'], BOY).golgeli(330, 0, 2, .2), hepsi = new Kisi(s, '', ['hepsi'], 1).golgeli(1080, 0, 0, .12);
  const kisi: Record<Kim, Kisi> = { mino: new Kisi(s, 'mino', ['bekler', 'acik', 'uzanir', 'sarilir'], BOY).golgeli(330, 0, 2, .2), kino: new Kisi(s, 'kino', ['bekler', 'acik', 'uzanir', 'sarilir', 'dustu'], BOY).golgeli(360, 0, 2, .2), arda: new Kisi(s, 'arda', ['bekler', 'acik', 'uzanir', 'sarilir'], BOY).golgeli(400, 0, 2, .2) };
  // Umut'un Arda'nın kollarından çıkan yüzü: alt kenarı kolun üstünde kesilir, aşağıdan yukarı çıkar.
  const CE = .66, kap = document.createElement('div'), ce = s.resim('umut-cee', kap), [cw, ch] = s.olcu('umut-cee'); kap.className = 'kucak-ce'; Object.assign(kap.style, { left: -cw * CE / 2 + 'px', top: -244 - ch * CE + 'px', width: cw * CE + 'px', height: ch * CE + 'px' });
  // Umut saklanınca kolların arkasından saçının tepesi görünür: Arda, saç, Arda'nın kolu üst üste tek parça gibi oynar.
  const sakli = document.createElement('div'), govde = s.resim('arda-sarilir', sakli), tutam = s.resim('arda-tutam', sakli), [aw, ah] = s.olcu('arda-sarilir'); s.resim('arda-kol', sakli); const ayak = ['sol', 'sag'].map((q) => { const r = s.resim('arda-ayak-' + q, sakli); r.style.transformOrigin = q === 'sol' ? '43% 73%' : '57% 73%'; return r; }); sakli.className = 'kucak-tutam'; Object.assign(sakli.style, { width: aw * BOY + 'px', height: ah * BOY + 'px', left: -aw * BOY / 2 + 'px' }); kisi.arda.el.append(sakli, kap);
  /** Saklanma boyunca Arda öne gelip büyür: oyunun en komik anı ekranın en küçük yerinde kalmaz. */
  const one = (e: boolean): void => { const q = kisi.arda; q.el.style.transition = e ? 'scale .46s cubic-bezier(.3,1.35,.5,1),translate .46s ease-out' : 'scale .26s ease-in-out,translate .26s ease-in-out'; q.el.style.scale = e ? '1.38' : '1'; q.el.style.translate = e ? '0 212px' : '0 0'; q.sira(YER.arda[1] + (e ? 200 : 0)); };

  let evre: Evre = 'bas', mesgul = false, say = 0, cagiran: Kim | null = null, devam: (() => void) | null = null, kuyruk = 0, sira: Promise<void> = Promise.resolve(); const sarilan = new Set<Kim>();
  const yaz = (): void => { Object.assign(s.sahne.dataset, { kucak: evre, mesgul: mesgul ? '1' : '0', kim: cagiran ?? '', say: String(say), sarilan: [...sarilan].join('+') }); };
  const cizim = (k: Kisi): HTMLElement => k === kisi.arda && sakli.classList.contains('acik') ? sakli : k.poz(k.simdi), kalan = (): Kim[] => HEPSI.filter((k) => !sarilan.has(k));
  const bas = (e: HTMLElement, g = 1, ms = 320): void => { e.animate([{ transform: 'none' }, { transform: `scale(${1 + .06 * g},${1 - .09 * g})` }, { transform: `scale(${1 - .03 * g},${1 + .05 * g})` }, { transform: 'none' }], { duration: ms }); };
  /** Sözler üst üste binmez; ikiden çok söz birikirse yenisi söylenmez. */
  const soz = (ad: string): Promise<void> => { if (kuyruk > 1) return sira; kuyruk++; return (sira = sira.then(() => s.anlat(ad.includes('-') ? ad : 'kuc-' + ad)).then(() => { kuyruk--; })); };
  /** Çocuğun dokunmasını bekler; dokunmazsa `ms` sonra iş kendi yürür. */
  const dokunusBekle = (e: Evre, soru: string, ms: number): Promise<void> => new Promise((r) => {
    evre = e; mesgul = false; s.soru = 'kuc-' + soru; yaz(); s.cagir(); let bitti = false; const bit = (): void => { if (bitti) return; bitti = true; devam = null; mesgul = true; s.sirayla([]); s.soru = ''; yaz(); r(); }; devam = bit; s.sonra(ms, bit);
  });

  // ── Umut'un yolu ──
  const yon = (sagda: boolean): void => { umut.el.style.scale = sagda ? '-1 1' : ''; };
  /** Verilen yere emekler; yol tam adıma bölünür, son poz hep aynı yerde biter. */
  async function emekle(x: number, y: number, hiz = 1): Promise<void> {
    const x0 = umut.x, y0 = umut.y, yol = Math.hypot(x - x0, y - y0); let top = 0, git = 0; const l: number[] = [];
    for (let i = 7; top + ADIM[i] * BOY * .5 < yol; i = (i + 7) % 8) { l.unshift(i); top += ADIM[i] * BOY; } const k = yol / Math.max(1, top); yon(x > x0);
    for (const i of l) { const o = git / yol; umut.poz('e' + i); umut.koy(x0 + (x - x0) * o, y0 + (y - y0) * o); if (i % 4 === 0) efekt('adim-terlik', 1.25, .5); await s.bekle(TUR_MS * ADIM[i] / TUR / hiz); git += ADIM[i] * BOY * k; }
    umut.koy(x, y);
  }
  /** Oturan Umut yola çıkmadan önce sevinip öne eğilir. */
  async function heves(): Promise<void> { const u = umut.poz('bekler'); efekt('gul-bebek', 1, .7); await s.biter(u.animate([{ transform: 'none' }, { transform: 'scale(1.05,.9)', offset: .5 }, { transform: 'scale(.98,1.05) rotate(-7deg)' }], { duration: 300, easing: 'ease-in-out' })); }
  function otur(p: 'bekler' | 'acar' = 'bekler'): void { yon(false); umut.yere(p, false); efekt('pof', 1.5, .4); }
  async function evine(): Promise<void> { if (Math.hypot(umut.x - EV[0], umut.y - EV[1]) > 60) await emekle(EV[0], EV[1], 1.35); umut.koy(...EV); otur(); }

  // ── sarılmalar: herkesinki başka ──
  async function mino(kisa: boolean): Promise<void> {
    const m = kisi.mino; await emekle(m.x + YAKIN, m.y + 14); m.poz('uzanir'); umut.poz('uzanir'); umut.koy(m.x + 527 * BOY, m.y); cizim(umut).animate([{ transform: 'translateY(34px) rotate(-9deg) scale(1.05,.9)' }, { transform: 'none' }], { duration: 150, easing: 'ease-out' });
    await s.bekle(110); await umut.git([m.x + 307 * BOY, m.y], 190); umut.gizle(); const r = m.poz('sarilir'); efekt('pof-yastik', 1.2, .6); if (!kisa) void soz('canim');
    const sag = { transform: 'rotate(4.5deg)' }, sol = { transform: 'rotate(-4.5deg)' }, ek = kisa ? [sag] : [sag, sol, sag, sol]; await s.biter(r.animate([{ transform: 'scale(1.05,.95) rotate(-3deg)' }, { transform: 'scale(.98,1.03) rotate(-5deg)', offset: .1 }, ...ek, { transform: 'none' }], { duration: kisa ? 1300 : 2900, easing: 'ease-in-out' }));
    m.yere('bekler', false); yon(true); umut.poz('e0'); umut.koy(m.x + 500, 1400);
  }
  async function kino(kisa: boolean): Promise<void> {
    const k = kisi.kino; await emekle(k.x - YAKIN, k.y + 14); yon(false); k.poz('uzanir'); umut.poz('kinoya'); umut.koy(k.x - 545 * BOY, k.y); cizim(umut).animate([{ transform: 'translateY(34px) rotate(9deg) scale(1.05,.9)' }, { transform: 'none' }], { duration: 150, easing: 'ease-out' });
    await s.bekle(110); await umut.git([k.x - 330 * BOY, k.y], 190); umut.gizle(); const r = k.poz('sarilir'); efekt('pof-yastik', 1.2, .6); r.style.transformOrigin = '81% 100%';
    // Umut hızlı gelir, ikisi arkaya devrilir.
    await s.biter(r.animate([{ transform: 'scale(1.05,.95)' }, { transform: 'rotate(-3deg)', offset: .4 }, { transform: 'rotate(26deg)' }], { duration: 480, easing: 'ease-in' })); k.koy(...DEVRIK); const d = k.poz('dustu'); efekt('pof', .8, .9); efekt('gum', 1.3, .4); s.sars([[0, 7], [0, -3]], 240); if (!kisa) void soz('devrildik'); efekt('gul-bebek', 1, .9); s.sonra(260, () => efekt('gul1', 1, .7));
    d.style.transformOrigin = '50% 100%'; await s.biter(d.animate([{ transform: 'rotate(-7deg) scale(1.05,.9)' }, { transform: 'rotate(2deg) scale(.98,1.05)', offset: .12 }, ...[-2, 2, -2, 2].map((a) => ({ transform: `rotate(${a}deg) scale(1.01,.985)` })), { transform: 'none' }], { duration: kisa ? 1100 : 2100 }));
    k.koy(...YER.kino); k.yere('bekler', false); efekt('hop', 1.1, .6); umut.poz('e0'); umut.koy(k.x - 500, 1400);
  }
  async function arda(): Promise<void> {
    const a = kisi.arda, [ax, ay] = YER.arda; yon(false); umut.poz('ardaya'); a.poz('uzanir');
    // Arkasını dönüp diz üstünde sallana sallana yaklaşır; Arda'nın bacağı görünsün diye giderken sağa açılır.
    for (let i = 0; i < 4; i++) { efekt('adim-terlik', 1.2, .5); await umut.git([umut.x + (ax + 105 - umut.x) / (4 - i), umut.y + (ay + 95 - umut.y) / (4 - i)], 190, umut.y - 26, 1, i % 2 ? 4 : -4); umut.sira(umut.y); }
    await umut.git([ax + 40, ay + 20], 200, ay - 40); umut.gizle(); a.poz('sarilir').style.opacity = '0'; govde.style.opacity = tutam.style.opacity = '1'; sakli.classList.add('acik'); one(true); efekt('pof-yastik', 1, .7); bas(sakli, 1.2, 420); await s.bekle(500); void soz('nerede'); let bekliyor = true, tur = 0;
    void (async () => { while (bekliyor && s.yasiyor) { await s.bekle(760); if (bekliyor) { salla(sakli, 1.6, 420); tutam.animate([{ transform: 'none' }, { transform: 'translateY(-20px) rotate(3deg)', offset: .35 }, { transform: 'translateY(-15px) rotate(-3deg)', offset: .65 }, { transform: 'none' }], { duration: 560, easing: 'ease-in-out' }); ayak[tur++ % 2].animate([{ transform: 'none' }, { transform: 'scale(1.24) rotate(-9deg)', offset: .25 }, { transform: 'scale(1.24) rotate(9deg)', offset: .5 }, { transform: 'scale(1.24) rotate(-7deg)', offset: .75 }, { transform: 'none' }], { duration: 640, easing: 'ease-in-out' }); efekt('hisir', 1.3, .35); } } })(); await s.bekle(700); await dokunusBekle('sakli', 'nerede', 4300); bekliyor = false;
    // Ce-e!
    await s.biter(tutam.animate([{ transform: 'none', clipPath: 'inset(0 0 292px 0)' }, { transform: 'translateY(58px)', clipPath: 'inset(0 0 350px 0)' }], { duration: 130, easing: 'ease-in', fill: 'forwards' })); tutam.style.opacity = '.0015'; tutam.getAnimations().forEach((q) => q.cancel());
    bas(sakli, .9, 300); kap.classList.add('acik'); efekt('hop', 1.3, .8); void soz('ce'); ce.style.transform = 'none'; await s.biter(ce.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(-4%)', offset: .7 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' })); efekt('gul-bebek', 1.1, .9); bas(ce, .5, 420); await s.bekle(1150);
    one(false); await s.biter(ce.animate([{ transform: 'none' }, { transform: 'translateY(101%)', offset: .65 }, { transform: 'translateY(101%)' }], { duration: 260, easing: 'ease-in' })); ce.style.transform = ''; kap.classList.remove('acik'); sakli.classList.remove('acik'); a.yere('acik', false); umut.poz('bekler'); umut.koy(ax, ay + 60, EV[1]); efekt('hop', 1.2, .6); await umut.git(EV, 380, ay - 60, .85); a.poz('bekler');
  }

  // ── oyun ──
  async function cagir(k: Kim): Promise<void> {
    mesgul = true; const yeni = !sarilan.has(k); if (yeni) say++; cagiran = k; evre = 'gel'; s.sirayla([]); s.soru = ''; const q = kisi[k]; q.yere('acik'); yaz(); void soz(k); if (yeni && say === 1) void soz('geliyor'); let cagiriyor = true;
    void (async () => { while (cagiriyor && s.yasiyor) { await s.bekle(520); if (cagiriyor && q.simdi === 'acik') bas(cizim(q), .6, 440); } })(); await s.bekle(420); await heves();
    if (yeni && k === 'kino') {
      // Ters yöne gidip oturur, çocuğa bakar; dokununca döner, koşa koşa gider.
      await emekle(EV[0] - 215, EV[1]); otur(); efekt('gul-bebek', 1.2, .5); void soz('oturdu'); await s.bekle(500); void soz('dokun'); await dokunusBekle('oturdu', 'dokun', 5200); evre = 'gel'; yaz(); await heves();
    }
    const kisa = !yeni || say === 1; cagiriyor = false; if (k === 'mino') await mino(kisa); else if (k === 'kino') await kino(kisa); else await arda(); sarilan.add(k); cagiran = null; yaz();
    if (k !== 'arda') await evine(); else otur();
    if (kalan().length) { evre = 'sec'; mesgul = false; yaz(); s.cagir(); s.soru = 'kuc-kim'; void soz('kim'); } else await kapanis();
  }
  async function kapanis(): Promise<void> {
    cagiran = null; await s.bekle(250); otur('acar'); efekt('gul-bebek', 1, .8); void soz('kollar'); await s.bekle(500); await dokunusBekle('kollar', 'kollar', 5600); evre = 'son'; yaz(); bas(cizim(umut), 1.2); void soz('hepsi');
    const { mino: m, kino: k, arda: a } = kisi, [x, y] = EV; efekt('kos', 1, .7); m.poz('acik'); k.poz('acik'); a.poz('acik'); m.sira(1425); k.sira(1425);
    void a.git([x, y - 90], 620, 1000, 1, 3);
    for (const t of [0, 1]) { efekt('hop', 1 + t * .12, .6); void m.git([m.x + (t ? 190 : 380), 1380], 330, 1250, 1, 4); await k.git([k.x - (t ? 190 : 380), 1380], 330, 1250, 1, -4); }
    for (const q of [m, k, a, umut]) q.gizle(); hepsi.poz('hepsi'); hepsi.koy(x, 1455, 1460); const r = cizim(hepsi); r.style.transformOrigin = '50% 100%'; efekt('pof', .8, 1); efekt('yasasin', 1, .8); s.sars([[0, 9], [0, -4]], 260); s.sonra(300, () => efekt('gul1', 1, .7)); s.sonra(900, () => efekt('gul2', 1, .7)); s.sonra(1500, () => efekt('gul-bebek', 1, .9));
    await s.biter(r.animate([{ transform: 'scale(1.07,.9)' }, { transform: 'scale(.97,1.05)', offset: .08 }, ...[-1, 1, -1, 1].map((g) => ({ transform: `translateX(${g * 95}px) rotate(${g * 5}deg)` })), { transform: 'none' }], { duration: 2700, easing: 'ease-in-out' }));
    const b = soz('bitti'); bas(r, .5, 520); await b; s.tamamla();
  }

  // ── dokunma ──
  s.cagir = () => { if (s.bitti || mesgul) return; s.sirayla(evre === 'sec' ? kalan().map((k) => cizim(kisi[k])) : evre === 'oturdu' || evre === 'kollar' ? [cizim(umut)] : evre === 'sakli' ? [sakli] : []); };
  s.elYolu = () => { if (s.bitti || mesgul) return null; const yer = (k: Kim): Nokta => k === 'arda' ? [YER.arda[0], 610] : [YER[k][0], 1020]; return evre === 'sec' ? [yer(kalan()[0])] : evre === 'oturdu' || evre === 'kollar' ? [[umut.x, 1120]] : evre === 'sakli' ? [[YER.arda[0], 1030]] : null; };
  dokun(s, (x, y) => {
    s.el.querySelector('.el')?.remove(); if (s.bitti || evre === 'bas' || evre === 'son') return; if (devam) { efekt('al'); devam(); return; }
    const umutta = umut.el.style.visibility !== 'hidden' && Math.abs(x - umut.x) < 200 && y > umut.y - 580 && y < umut.y + 40;
    const k: Kim | null = umutta ? null : x < 735 && y > 640 ? 'mino' : x > 1840 && y > 640 ? 'kino' : Math.abs(x - YER.arda[0]) < 330 && y > 380 && y < (sakli.classList.contains('acik') ? 1330 : 1100) ? 'arda' : null;
    if (umutta) { efekt('gul-bebek', 1.1, .7); bas(cizim(umut), 1.1); if (evre === 'sec' && !mesgul) s.cagir(); return; }
    if (mesgul || evre !== 'sec') { if (k) { efekt('hop', 1.3, .4); bas(cizim(kisi[k]), .7); } return; }
    if (k) { void cagir(k); return; }
  });

  // Bekleyenler sırayla kıpırdanır.
  let n = 0; s.her(1900, () => { if (s.bitti || evre === 'son') return; if (mesgul) return; n++; if (evre === 'sec') { const l = kalan(); bas(cizim(kisi[l[n % l.length]]), .5, 480); if (n % 3 === 0) bas(cizim(umut), .5, 480); } else if (evre === 'kollar') { bas(cizim(umut), .8, 480); efekt('gul-bebek', 1.1, .35); } });
  for (const k of HEPSI) { kisi[k].poz('bekler'); kisi[k].koy(...YER[k]); } umut.poz('bekler'); umut.koy(...EV); yaz();
  return async () => { evre = 'sec'; yaz(); await s.giris('kuc-basla', 'kuc-kim'); };
}
export const acKucagini: Tanim = { ad: 'Aç Kucağını', klasor: 'kucak', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, enAz: [2200, 1376], bitisUst: true, kur };
