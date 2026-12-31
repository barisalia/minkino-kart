import { efekt } from './ses';
import { Kisi, kutu, Tutucu, uzaklik, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Kimin Eşyası: beş arkadaş eşyalarıyla durur, karga hepsini kaçırır. Çocuk kimde ne olduğunu hatırlayıp geri verir.
 * Yanlış kişi eşyayı bir an takar, hep birlikte gülünür.
 */
type Cocuk = 'emre' | 'ece' | 'arya' | 'defne' | 'mert';
type Esya = 'sapka' | 'gozluk' | 'tac' | 'toka' | 'ayakkabi';
const COCUKLAR: Cocuk[] = ['emre', 'ece', 'arya', 'defne', 'mert'];
const SIRA: Esya[] = ['ayakkabi', 'tac', 'sapka', 'toka', 'gozluk'];
const ETIKET: Record<Esya, string> = { sapka: 'Şapka', gozluk: 'Gözlük', tac: 'Taç', toka: 'Toka', ayakkabi: 'Ayakkabı' };
const KIMIN: Record<Esya, Cocuk> = { sapka: 'emre', gozluk: 'ece', tac: 'arya', toka: 'defne', ayakkabi: 'mert' };
const EN: Record<Esya, number> = { sapka: 225, gozluk: 280, tac: 300, toka: 95, ayakkabi: 190 };
const X: Record<Cocuk, number> = { emre: 400, ece: 880, arya: 1360, defne: 1840, mert: 2320 }, YERDE = 1410;
/** Gülen duruşta göz ve tepe yüksekliği (ayaktan yukarı) */
const GOZ: Record<Cocuk, number> = { emre: 491, ece: 479, arya: 477, defne: 449, mert: 537 }, TEPE: Record<Cocuk, number> = { emre: 629, ece: 632, arya: 629, defne: 611, mert: 690 };

function kur(s: Sayfa): () => Promise<void> {
  const k = Object.fromEntries(COCUKLAR.map((c) => [c, new Kisi(s, c, ['tamam', 'sasar', 'guler'], 1).golgeli(330)])) as Record<Cocuk, Kisi>;
  for (const c of COCUKLAR) { k[c].poz('tamam'); k[c].koy(X[c], YERDE); }
  /** Eşya taşınırken parlayan çocuğun gölgesi saklanır, beyaz çizgi yalnız gövdeyi sarar. */
  const golgeler = (acik: boolean): void => { for (const c of COCUKLAR) { const g = k[c].el.querySelector<HTMLElement>('.yer-golge'); if (g) g.style.visibility = acik || !k[c].el.classList.contains('hedef') ? '' : 'hidden'; } };
  const karga = new Kisi(s, 'karga', ['kacar', 'uzgun'], .95).golgeli(420);
  const kart = {} as Record<Esya, HTMLButtonElement>;
  for (const e of SIRA) { kart[e] = s.kartEkle(e, ETIKET[e], e, false); kart[e].classList.add('bekliyor'); }
  const tamam = new Set<Esya>(), yanlis = new Map<Esya, number>(); let hazir = false, olmaz = 0;

  const kisiBul = (x: number, y: number): Cocuk | null => {
    let en: Cocuk | null = null, az = 130;
    for (const c of COCUKLAR) { const u = uzaklik([X[c] - 170, 500, 340, 930], x, y); if (u < az) { az = u; en = c; } }
    return en;
  };
  const eksik = (c: Cocuk): boolean => !tamam.has(SIRA.find((e) => KIMIN[e] === c) as Esya);
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (h) => { const e = h.closest<HTMLElement>('.kartlar button')?.dataset.ad as Esya | undefined; return e && !tamam.has(e) && !kart[e].classList.contains('bekliyor') ? e : null; },
    cizim: (e) => ({ ad: e, en: Math.max(EN[e as Esya] * s.oran, e === 'toka' ? s.boy * .5 : s.boy * .66), kaynak: kart[e as Esya].querySelector('.yuz') as HTMLElement, kalk: .6 }),
    tut: () => { s.sahne.classList.add('tutuyor'); for (const c of COCUKLAR) k[c].el.classList.toggle('hedef', eksik(c)); golgeler(false); },
    ust: (e, x, y) => { const c = e ? kisiBul(x, y) : null; for (const a of COCUKLAR) k[a].el.classList.toggle('ustunde', a === c); if (!e) { s.sahne.classList.remove('tutuyor'); golgeler(true); } },
    birak: (e, x, y, u) => { const c = kisiBul(x, y); if (!c) void u.don(); else if (KIMIN[e as Esya] === c) void dogru(e as Esya, c, u); else void ters(e as Esya, c, u); },
    bos: (h, x, y) => { const c = s.pencere.contains(h) ? kisiBul(x, y) : null; if (c && hazir) { efekt(c === 'emre' || c === 'mert' ? 'gul1' : 'gul2'); void k[c].zipla(80); } else efekt('al'); if (hazir) s.cagir(); },
  });
  /** Eşyanın bu çocuğun üstünde duracağı yer. */
  const takili = (e: Esya, c: Cocuk): Nokta => [X[c] + (e === 'toka' ? 95 : 0), YERDE - (e === 'gozluk' ? GOZ[c] : e === 'toka' ? GOZ[c] + 80 : TEPE[c] - (e === 'sapka' ? 20 : e === 'tac' ? 115 : -35))];

  async function dogru(e: Esya, c: Cocuk, u: Ucan): Promise<void> {
    tamam.add(e); k[c].el.classList.remove('hedef', 'ustunde');
    const b = kart[e], son = tamam.size === SIRA.length; b.classList.remove('sira'); b.classList.add('tamam'); s.tikKoy(b); if (son) s.bitti = true;
    const soz = s.anlat('e-' + e); void u.git(X[c], YERDE - GOZ[c], .5, 120).then(() => { u.kaldir(); (b.querySelector('.yuz') as HTMLElement).classList.remove('tutuldu'); });
    efekt('hop'); k[c].poz('guler'); s.sonra(230, () => k[c].poz('tamam')); s.sonra(380, () => efekt(c === 'emre' || c === 'mert' ? 'gul1' : 'gul2'));
    await k[c].git([X[c], YERDE], 520, YERDE - 150, 1, 6); k[c].yere('tamam');
    if (!son) return;
    await soz; karga.poz('uzgun').style.scale = '1 1'; karga.koy(1185, 1495, 3000); efekt('karga', .8); // sözü 18 Ocak'taki kayıtla gelecek: eskisi başka birinin adını söylüyor
    await karga.git([1185, 1495], 420, 1330, .4); karga.yere('uzgun', false); await s.bekle(500);
    efekt('yasasin'); await Promise.all(COCUKLAR.map((a, i) => s.bekle(i * 60).then(() => k[a].zipla(130)))); await Promise.all(COCUKLAR.map((a) => k[a].zipla(100))); s.tamamla();
  }
  async function ters(e: Esya, c: Cocuk, u: Ucan): Promise<void> {
    const n = (yanlis.get(e) ?? 0) + 1, bos = eksik(c), ki = k[c]; yanlis.set(e, n);
    const soz = s.anlat(n < 2 ? 'e-olmaz' + (olmaz++ % 2 + 1) : 'e-ipucu-' + e, n >= 2), [x, y] = takili(e, c);
    ki.poz(bos ? 'guler' : 'tamam'); await u.git(x, y, EN[e] * s.oran / u.el.offsetWidth, 120); efekt(c === 'emre' || c === 'mert' ? 'gul1' : 'gul2');
    for (const a of COCUKLAR) if (a !== c) s.sonra(120 + Math.random() * 260, () => void k[a].zipla(45));
    await s.biter(u.ic.animate([{ translate: '0 0' }, { translate: '0 -16px', rotate: '5deg' }, { translate: '0 0' }, { translate: '0 -16px', rotate: '-5deg' }, { translate: '0 0' }], { duration: 560, iterations: 2 }));
    await u.don(380); if (eksik(c)) ki.poz('sasar'); await soz;
    if (n < 2 || tamam.has(e) || tutucu.tutulan) return;
    const g = k[KIMIN[e]].el; g.classList.add('ipucu'); s.sonra(2050, () => g.classList.remove('ipucu'));
    if (n >= 3) { const b = kutu(kart[e]); void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(X[KIMIN[e]], YERDE - 400)); }
  }
  s.cagir = () => { if (hazir && !tutucu.tutulan) s.sirayla(SIRA.filter((e) => !tamam.has(e)).map((e) => kart[e])); };

  return async () => {
    const soz = s.anlat('e-bak'); COCUKLAR.forEach((c, i) => s.sonra(250 + i * 190, () => { efekt('hop', 1 + i * .08); void k[c].zipla(70); }));
    await Promise.all([soz, s.bekle(3000)]);
    // Karga çuvalıyla geçerken herkesin eşyasını kapar.
    s.acilis = 'sozlu'; karga.poz('kacar'); karga.koy(-360, 1500, 3000); efekt('karga');
    const zip = karga.el.animate([{ translate: '0 0' }, { translate: '0 -46px' }, { translate: '0 0' }], { duration: 250, iterations: Infinity }), kac = karga.git([3100, 1500], 2500);
    COCUKLAR.forEach((c) => {
      const e = SIRA.find((q) => KIMIN[q] === c) as Esya;
      s.sonra((X[c] + 360) / 3460 * 2500 - 60, () => {
        k[c].yere('sasar', false); efekt('pof'); const o = EN[e] / s.olcu(e)[0], [tx, ty] = takili(e, c), r = s.koy(e, tx - EN[e] / 2, e === 'ayakkabi' ? YERDE - 100 : ty - s.olcu(e)[1] * o / 2, o, 2990);
        void s.biter(r.animate([{ transform: 'none' }, { transform: 'translate(120px,-120px) rotate(60deg)', offset: .35 }, { transform: `translate(560px,${e === 'ayakkabi' ? -260 : 330}px) rotate(200deg) scale(.3)` }], { duration: 460, easing: 'ease-in' })).then(() => r.remove());
      });
    });
    for (const t of [1000, 2000]) s.sonra(t, () => efekt('karga', 1.15));
    await kac; zip.cancel(); karga.gizle(); await s.bekle(250);
    for (const e of SIRA) { kart[e].classList.remove('bekliyor'); efekt('birak'); kart[e].querySelector('.yuz')?.animate([{ transform: 'translateY(-160%) rotate(40deg)' }, { transform: 'scale(1.1,.85)', offset: .8 }, { transform: 'none' }], { duration: 340, easing: 'ease-in' }); await s.bekle(150); }
    s.acilis = 'yok'; hazir = true; s.cagir(); s.soru = 'e-basla'; if (!tamam.size && !tutucu.tutulan) await s.anlat('e-basla', true);
  };
}
export const esya: Tanim = { ad: 'Kimin Eşyası?', klasor: 'esya', fon: 'fon', W: 2720, H: 1530, kart: 5, ust: .9, bitisUst: true, kur };
