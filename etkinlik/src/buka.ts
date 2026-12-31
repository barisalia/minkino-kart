import { efekt } from './ses';
import { belir, firlat, golgeKoy, Kisi, kutu, salla, Tutucu, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Leylek Görmesin: bukalemun üç ana boyayla karışıp arkasındaki yerin rengine bürünür.
 * Renk tutmazsa leylek dürbünle bulur ve kahkahayı basar; tutarsa başını kaşır.
 */
type Ana = 'kirmizi' | 'sari' | 'mavi';
type Renk = 'beyaz' | Ana | 'turuncu' | 'yesil' | 'mor' | 'kahve';
const ANA: Ana[] = ['kirmizi', 'sari', 'mavi'], KX: Record<Ana, number> = { kirmizi: 860, sari: 1270, mavi: 1680 }, KY = 1490, KO = .42;
const RENK = ['beyaz', ...ANA, 'turuncu', 'yesil', 'mor', 'kahve'] as Renk[];
const TUR: { renk: Renk; boya: Ana[] }[] = [{ renk: 'turuncu', boya: ['kirmizi', 'sari'] }, { renk: 'yesil', boya: ['sari', 'mavi'] }, { renk: 'mor', boya: ['kirmizi', 'mavi'] }, { renk: 'kahve', boya: ['kirmizi', 'sari', 'mavi'] }];
const karisim = (b: Set<Ana>): Renk => (b.size === 3 ? 'kahve' : b.size === 0 ? 'beyaz' : b.size === 1 ? [...b][0] : !b.has('mavi') ? 'turuncu' : !b.has('kirmizi') ? 'yesil' : 'mor');
const BX = 1200, BY = 1085, YO = 1.02;

function kur(s: Sayfa): () => Promise<void> {
  s.elNesne = () => (mesgul ? [] : [kova[ANA[0]]]); // iki kova birden gösterilirse karışım söylenmiş olur
  const yer = {} as Record<string, HTMLImageElement>;
  for (const t of TUR) { const ad = 'yer-' + t.renk, [w, h] = s.olcu(ad); yer[t.renk] = s.koy(ad, BX - w * YO / 2, BY + 6 - h * YO, YO, 100); yer[t.renk].style.visibility = 'hidden'; }
  const b = new Kisi(s, '', [], 1).golgeli(560, -20, 18); b.el.style.visibility = 'visible';
  const O = .86, kat = {} as Record<string, HTMLImageElement>; const [w0, h0] = s.olcu('beyaz');
  for (const r of [...RENK, 'sasar']) { const i = s.resim(r, b.el); Object.assign(i.style, { width: w0 * O + 'px', height: h0 * O + 'px', left: -w0 * O / 2 + 'px', opacity: '0', transition: 'opacity .28s' }); kat[r] = i; }
  const goster = (r: string): void => { for (const k in kat) { kat[k].style.opacity = k === r ? '1' : '0'; kat[k].style.zIndex = k === r ? '2' : '1'; } }; goster('beyaz'); b.koy(BX, BY, 300);
  const leylek = new Kisi(s, 'leylek', ['ara', 'gul', 'sas'], 1).golgeli(300, 0, 14); leylek.poz('ara'); const LX = 2140, LY = 1150; leylek.koy(3300, LY, 320);
  const kova = {} as Record<Ana, HTMLImageElement>;
  for (const a of ANA) { const [w, h] = s.olcu('kova-' + a); golgeKoy(s, KX[a], KY - 12, w * KO * .86, 999); kova[a] = s.koy('kova-' + a, KX[a] - w * KO / 2, KY - h * KO, KO, 1000); kova[a].classList.add('masada'); }
  let n = 0, mesgul = true, yanlis = 0; let boya = new Set<Ana>();
  const bul = (x: number, y: number): Ana | null => { const a = ANA.find((q) => Math.abs(x - KX[q]) < 200); return a && y > KY - 350 ? a : null; };
  const ustunde = (x: number, y: number): boolean => Math.abs(x - BX) < 520 && y > 480 && y < 1190;
  const yuz = async (dx: number, ms: number, el: HTMLElement): Promise<void> => s.biter(el.animate([{ translate: '0 0' }, { translate: dx + 'px 0' }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }));
  const yeni = async (): Promise<void> => { // sıradaki saklanma yeri gelir
    const y = yer[TUR[n].renk]; y.style.visibility = 'visible'; efekt('hisir'); s.sonra(520, () => efekt('gum', 1.3));
    await s.biter(y.animate([{ transform: 'translateX(2300px)' }, { transform: 'translateX(-30px) rotate(-2deg)', offset: .85 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }));
  };
  const silkin = async (): Promise<void> => { efekt('su', 1.2); const a = salla(b.el, 6, 520); s.sonra(180, () => goster('beyaz')); boya = new Set(); await s.biter(a); };
  const gelLeylek = async (): Promise<void> => { leylek.poz('ara'); const ses = s.her(170, () => efekt('lap', .9)); await leylek.git([LX, LY], 780, LY - 60, 1, 4); clearInterval(ses); await s.biter(salla(leylek.el, 3, 460)); };
  const gitLeylek = async (): Promise<void> => { efekt('kanat'); leylek.el.style.scale = '-1 1'; await leylek.git([3300, LY], 640, LY - 240, 1, 8); leylek.el.style.scale = '1 1'; };
  async function dok(a: Ana, u: Ucan): Promise<void> {
    mesgul = true; const y = boya.has(a); await u.git(BX - 30, BY - 500, .9, 150);
    u.ic.animate([{ transform: 'none' }, { transform: 'rotate(112deg)', offset: .4 }, { transform: 'rotate(112deg)', offset: .75 }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' });
    s.sonra(190, () => efekt('su', 1.35)); await s.bekle(250); boya.add(a); const r = karisim(boya); goster(r);
    void s.biter(b.el.animate([{ transform: 'none' }, { transform: 'scale(1.08,.86)' }, { transform: 'scale(.95,1.1)' }, { transform: 'none' }], { duration: 420 })); s.sonra(120, () => efekt('pof')); await s.bekle(370); void u.don(280);
    const t = TUR[n];
    if (r === t.renk) {
      yanlis = 0; const soz = s.anlat('bu-oldu-' + t.renk); s.tikSahne(BX + 400, BY - 470, 170); await gelLeylek(); leylek.poz('sas'); efekt('hop', .8);
      void s.biter(kat[r].animate([{ opacity: 1 }, { opacity: .55 }, { opacity: 1 }], { duration: 900 })); await Promise.all([soz, s.bekle(1000)]); const g = gitLeylek(); n++;
      if (n === TUR.length) { s.bitti = true; efekt('yasasin'); await g; const son = s.anlat('bu-bitti'); void b.git([BX, BY], 420, BY - 120); await s.bekle(430); s.tamamla(); await son; return; }
      const eski = yer[t.renk]; s.sahne.querySelectorAll('img[src$="/tik.webp"]').forEach((q) => q.remove()); void yuz(-2500, 620, eski).then(() => { eski.style.visibility = 'hidden'; }); await Promise.all([g, silkin(), s.bekle(200).then(yeni)]); mesgul = false; s.cagir(); await s.anlat('bu-soru-' + TUR[n].renk, true); return;
    }
    if (boya.size < t.boya.length) { mesgul = false; const g = s.anlat(y ? 'bu-ayni' : 'bu-' + r); await g; if (!mesgul && boya.size) s.sirayla(ANA.filter((q) => !boya.has(q)).map((q) => kova[q])); return; }
    yanlis++; await gelLeylek(); leylek.poz('gul'); efekt('gul2', 1.1); goster('sasar'); salla(leylek.el, 4, 700); void firlat(s, b.el, 0, 0, 380, 110); const soz = s.anlat('bu-yok-' + r); s.sonra(650, () => efekt('gul1'));
    await Promise.all([soz, s.bekle(1500)]); b.el.getAnimations().forEach((q) => q.cancel()); await Promise.all([gitLeylek(), silkin()]); mesgul = false; await s.anlat('bu-soru-' + t.renk, true); if (yanlis < 2 || mesgul || tutucu.tutulan) return;
    for (const q of t.boya) { kova[q].classList.add('ipucu'); s.sonra(2050, () => kova[q].classList.remove('ipucu')); }
    if (yanlis >= 3) { const k = kutu(kova[t.boya[0]]); void s.elGoster([k.x + k.w / 2, k.y + k.h / 2], s.ekranda(BX, BY - 200)); }
  }
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => (mesgul ? null : bul(x, y)),
    cizim: (a) => ({ ad: 'kova-' + a, en: s.olcu('kova-' + a)[0] * KO * s.oran, kaynak: kova[a as Ana], kalk: .6 }),
    tut: () => { s.sahne.classList.add('tutuyor'); b.el.classList.add('hedef'); },
    ust: (a, x, y) => { b.el.classList.toggle('ustunde', !!a && ustunde(x, y)); if (!a) { s.sahne.classList.remove('tutuyor'); b.el.classList.remove('hedef'); } },
    birak: (a, x, y, u) => { if (ustunde(x, y)) void dok(a as Ana, u); else void u.don(); },
    bos: (_, x, y) => { if (ustunde(x, y) && !mesgul) { efekt('hop', 1.3); salla(b.el, 5); } else { efekt('al'); s.cagir(); } },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(ANA.map((a) => kova[a])); };
  return async () => { ANA.forEach((a, i) => belir(kova[a], 260, i * 90)); const soz = s.anlat('bu-basla'); await yeni(); mesgul = false; s.cagir(); await soz; if (n === 0 && !boya.size && !tutucu.tutulan && !mesgul) await s.anlat('bu-soru-turuncu', true); else if (n === 0) s.soru = 'bu-soru-turuncu'; };
}
export const buka: Tanim = { ad: 'Leylek Görmesin', klasor: 'buka', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .95, kur };
