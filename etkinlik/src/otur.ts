import { efekt } from './ses';
import { Kisi, salla, Tutucu, uzaklik, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Otur Bakalım (3 yaş): büyük, orta ve küçük. Çocuk sandalyeyi sahibine götürür; dar gelen sandalye Arda'nın arkasına
 * yapışır, dev sandalyede farenin yalnız kulakları görünür. Herkes oturunca tabaklar aynı ölçüyle dağıtılır.
 */
type Boy = 'buyuk' | 'orta' | 'kucuk';
type Kim = 'arda' | 'mino' | 'fare';
const BOY: Boy[] = ['buyuk', 'orta', 'kucuk'], KIM: Kim[] = ['arda', 'mino', 'fare'], ONUN: Record<Kim, Boy> = { arda: 'buyuk', mino: 'orta', fare: 'kucuk' };
const YER = 1075, X: Record<Kim, number> = { arda: 700, mino: 1400, fare: 2020 }, RAF_Y = 1500;
/** Sandalyeler ve tabaklar önde, karakterlerin ayak aralarında, sahiplerinin sırasıyla aynı olmayan bir dizilişte bekler. */
const RAF: Record<Boy, number> = { orta: 480, kucuk: 1045, buyuk: 1710 };
/** Sahibine uymayan sandalyede ne olduğu: karakterin duruşu. */
const UYMAZ: Record<Kim, Partial<Record<Boy, string>>> = { arda: { orta: 'ayakta', kucuk: 'sikisir' }, mino: { buyuk: 'sallanir', kucuk: 'ayakta' }, fare: { buyuk: 'kaybolur', orta: 'kaybolur' } };
/** Karakterin büyütmesi; sandalyesi de onun ölçüsüyle büyür. RAFTA: önde beklerken, en küçüğü de küçük parmağın tutacağı boydadır. KUCAKTA: tabağın dizdeki boyu. */
const BUYUT: Record<Kim, number> = { arda: 1.06, mino: 1.08, fare: 1.35 }, GERCEK: Record<Boy, number> = { buyuk: BUYUT.arda, orta: BUYUT.mino, kucuk: BUYUT.fare };
const RAFTA: Record<string, Record<Boy, number>> = { sandalye: { buyuk: .66, orta: .83, kucuk: 1.22 }, tabak: { buyuk: 1.08, orta: 1.1, kucuk: 1.34 } }, KUCAKTA: Record<Boy, number> = { buyuk: .56, orta: .57, kucuk: .7 };
const BOYU: Record<Kim, number> = { arda: 760 * BUYUT.arda, mino: 560 * BUYUT.mino, fare: 300 * BUYUT.fare };
const rafOlc = (ad: string): number => { const [t, b] = ad.split('-'); return RAFTA[t][b as Boy]; };

function kur(s: Sayfa): () => Promise<void> {
  const kisi = {} as Record<Kim, Kisi>, esya = {} as Record<string, HTMLImageElement>, oturan = new Set<Kim>(), yiyen = new Set<Kim>();
  let mesgul = true, yanlis = 0; const evre = (): 'sandalye' | 'tabak' => (oturan.size < 3 ? 'sandalye' : 'tabak');
  for (const k of KIM) { kisi[k] = new Kisi(s, k, ['ayakta', 'oturur', ...(k === 'arda' ? ['sikisir'] : k === 'mino' ? ['sallanir'] : ['kaybolur'])], BUYUT[k]).golgeli(k === 'arda' ? 540 : k === 'mino' ? 330 : 230); kisi[k].poz('ayakta'); kisi[k].koy(X[k], YER, 300); }
  /** Eşyayı tabanı (x, y) olacak biçimde koyar. */
  const yerlestir = (ad: string, x: number, y: number, z: number, olc = 1): void => { const [w, h] = s.olcu(ad); Object.assign(esya[ad].style, { left: x - w * olc / 2 + 'px', top: y - h * olc + 'px', width: w * olc + 'px', height: h * olc + 'px', zIndex: String(z) }); };
  for (const t of ['sandalye', 'tabak']) for (const b of BOY) { const ad = `${t}-${b}`; esya[ad] = s.koy(ad, 0, 0, 1, 500); esya[ad].classList.add('yerde'); yerlestir(ad, RAF[b], RAF_Y, 500, RAFTA[t][b]); if (t === 'tabak') esya[ad].style.visibility = 'hidden'; }
  const golge = (k: Kim, var_: boolean): void => { kisi[k].el.querySelector<HTMLElement>('.yer-golge')!.style.visibility = var_ ? '' : 'hidden'; };
  const tikle = (k: Kim): void => { s.tikSahne(X[k] + BOYU[k] * .42, YER - BOYU[k], 140).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1600, fill: 'forwards' }); };
  async function otur(k: Kim, b: Boy, u: Ucan): Promise<void> {
    mesgul = true; const ad = 'sandalye-' + b, q = kisi[k], dogru = ONUN[k] === b, buyur = GERCEK[b] / RAFTA.sandalye[b], h = s.olcu(ad)[1]; await u.git(X[k], YER - h * GERCEK[b] / 2, buyur, 150); u.kaldir(); yerlestir(ad, X[k], YER, 290, GERCEK[b]); efekt('lap');
    if (dogru) { yanlis = 0; oturan.add(k); await q.zipla(70); q.yere('oturur'); efekt('yasasin', .8); tikle(k); await s.anlat('ot-tamam-' + k); await sirada(); return; }
    yanlis++; const d = UYMAZ[k][b]!; await q.zipla(70);
    if (d === 'sikisir') { esya[ad].style.visibility = 'hidden'; q.yere('sikisir'); efekt('boing'); const z = s.anlat('ot-dar-arda'); await q.git([X[k] + 170, YER], 520); await q.git([X[k] - 60, YER], 560); await z; await q.git([X[k], YER], 260); efekt('pof'); q.yere('ayakta'); }
    else if (d === 'ayakta') { q.yere('ayakta'); salla(esya[ad], 6); await Promise.all([s.anlat(k === 'arda' ? 'ot-dar-arda' : 'ot-dar-mino'), s.bekle(900)]); }
    else { esya[ad].style.zIndex = d === 'kaybolur' ? '310' : '290'; q.yere(d); if (d === 'kaybolur') { q.koy(X[k], YER + 620 * BUYUT[k] - h * GERCEK[b], 300); golge(k, false); } efekt(k === 'fare' ? 'fare' : 'gul2'); await Promise.all([s.anlat('ot-genis-' + k), s.bekle(1100)]); q.koy(X[k], YER, 300); golge(k, true); q.yere('ayakta'); }
    // Sandalye kendi yerine zıplayarak döner.
    esya[ad].style.visibility = 'visible'; yerlestir(ad, RAF[b], RAF_Y, 500, RAFTA.sandalye[b]); efekt('hop'); const dx = X[k] - RAF[b], dy = YER - RAF_Y - h * (GERCEK[b] - RAFTA.sandalye[b]) / 2; await s.biter(esya[ad].animate([{ transform: `translate(${dx}px,${dy}px) scale(${buyur})` }, { transform: `translate(${dx / 2}px,${dy - 260}px) scale(${(1 + buyur) / 2})` }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' })); await sirada();
  }
  async function ye(k: Kim, b: Boy, u: Ucan): Promise<void> {
    mesgul = true; const ad = 'tabak-' + b, q = kisi[k], dogru = ONUN[k] === b, ay = YER - BOYU[k] * .34, kucak = KUCAKTA[b], h = s.olcu(ad)[1]; await u.git(X[k], ay, kucak / RAFTA.tabak[b], 150); u.kaldir(); yerlestir(ad, X[k], ay + h * kucak / 2, 420, kucak); efekt('birak');
    if (dogru) { yanlis = 0; yiyen.add(k); efekt('ham'); void q.zipla(30); tikle(k); await s.anlat('ot-yer-' + k); await sirada(); return; }
    yanlis++; efekt(b === 'buyuk' ? 'gum' : 'gul2'); salla(q.el, 5); await s.anlat(BOY.indexOf(b) < BOY.indexOf(ONUN[k]) ? 'ot-cok' : 'ot-az'); const x0 = X[k] - RAF[b], y0 = ay - RAF_Y + h * RAFTA.tabak[b] / 2; yerlestir(ad, RAF[b], RAF_Y, 500, RAFTA.tabak[b]); efekt('hop'); await s.biter(esya[ad].animate([{ transform: `translate(${x0}px,${y0}px) scale(${kucak / RAFTA.tabak[b]})` }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' })); await sirada();
  }
  async function sirada(): Promise<void> {
    if (yiyen.size === 3) { s.bitti = true; efekt('yasasin', 1.1); const z = s.anlat('ot-bitti'); for (const k of KIM) { void kisi[k].zipla(40); await s.bekle(220); } await s.bekle(900); s.tamamla(); await z; return; }
    const yeni = oturan.size === 3 && !yiyen.size && esya['tabak-orta'].style.visibility === 'hidden';
    if (yeni) for (const [i, b] of BOY.entries()) { const r = esya['tabak-' + b]; r.style.visibility = 'visible'; r.animate([{ transform: 'translateY(400px)' }, { transform: 'translateY(-30px)', offset: .7 }, { transform: 'none' }], { duration: 420, delay: i * 90, fill: 'backwards' }); s.sonra(300 + i * 90, () => efekt('birak')); }
    mesgul = false; s.cagir(); if (yeni) await s.anlat('ot-2', true);
    else if (yanlis >= 2) { const [a, b] = yolu(); void s.elGoster(s.ekranda(...a), s.ekranda(...b)); }
  }
  const yolu = (): [Nokta, Nokta] => { const k = KIM.find((q) => !(evre() === 'tabak' ? yiyen : oturan).has(q))!; return [[RAF[ONUN[k]], RAF_Y - 120], [X[k], YER - BOYU[k] / 2]]; };
  s.elYolu = () => (mesgul || yiyen.size === 3 ? null : yolu());
  const duran = (): string[] => BOY.filter((b) => !(evre() === 'tabak' ? yiyen : oturan).has(KIM.find((k) => ONUN[k] === b)!)).map((b) => `${evre()}-${b}`);
  const kime = (x: number, y: number): Kim | null => { let en: Kim | null = null, az = 130; for (const k of KIM) { if ((evre() === 'tabak' ? yiyen : oturan).has(k)) continue; const u = uzaklik([X[k] - BOYU[k] * .36, YER - BOYU[k], BOYU[k] * .72, BOYU[k]], x, y); if (u < az) { az = u; en = k; } } return en; };
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul) return null; let en: string | null = null, az = 90; for (const ad of duran()) { const o = rafOlc(ad), [w, h] = s.olcu(ad), rx = RAF[ad.split('-')[1] as Boy], u = uzaklik([rx - w * o / 2, RAF_Y - h * o, w * o, h * o], x, y); if (u < az) { az = u; en = ad; } } return en; },
    cizim: (ad) => ({ ad, en: s.olcu(ad)[0] * rafOlc(ad) * s.oran, kaynak: esya[ad], kalk: .6 }),
    tut: () => s.sahne.classList.add('tutuyor'), ust: (a, x, y) => { if (!a) s.sahne.classList.remove('tutuyor'); const h = a ? kime(x, y) : null; for (const k of KIM) kisi[k].el.classList.toggle('parlak', k === h); },
    birak: (ad, x, y, u) => { const k = kime(x, y), [t, b] = ad.split('-') as [string, Boy]; if (!k) void u.don(); else void (t === 'tabak' ? ye : otur)(k, b, u); },
    bos: (_, x, y) => { const k = KIM.find((q) => Math.abs(x - X[q]) < BOYU[q] * .35 && y < YER && y > YER - BOYU[q]); if (k && !mesgul) { efekt(k === 'fare' ? 'fare' : 'hop'); void kisi[k].zipla(40); } },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(duran().map((a) => esya[a])); };
  return async () => { mesgul = false; await s.giris('ot-basla', 'ot-1'); };
}
export const otur: Tanim = { ad: 'Otur Bakalım', klasor: 'otur', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .95, bitisUst: true, kur };
