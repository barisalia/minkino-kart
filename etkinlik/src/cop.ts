import { efekt } from './ses';
import { golgeKoy, Kisi, kutu, Tutucu, uzaklik, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Piknikten Sonra: acıkmış dört çöp kutusu. Doğru çöpü yutar, yanlış çöpü tükürür; çöp yerleri süpüren Kino'nun başına konar.
 * Kutular geri dönüşüm durağının içinde durur; Duru sepeti, Mila tabakları toplar.
 */
type Kova = 'mavi' | 'sari' | 'yesil' | 'kahve';
type Cop = 'gazete' | 'kutu' | 'sise' | 'deterjan' | 'kavanoz' | 'camsise' | 'muz' | 'elma';
const KOVALAR: Kova[] = ['mavi', 'sari', 'yesil', 'kahve'];
const KX: Record<Kova, number> = { mavi: 1010, sari: 1420, yesil: 1830, kahve: 2220 }, KY = 1032, DEN = 1560, ARA = 312, AY = 1088;
/** Yerdeki yeri (orta, alt), boyu, yatıklığı */
const COP: Record<Cop, { kova: Kova; x: number; y: number; olc: number; aci: number; ad: string }> = {
  gazete: { kova: 'mavi', x: 520, y: 1330, olc: 1, aci: -6, ad: 'Gazete' }, muz: { kova: 'kahve', x: 850, y: 1290, olc: 1, aci: 0, ad: 'Muz kabuğu' },
  elma: { kova: 'kahve', x: 1080, y: 1480, olc: 1, aci: 12, ad: 'Elma artığı' }, sise: { kova: 'sari', x: 1330, y: 1300, olc: 1, aci: 74, ad: 'Su şişesi' },
  kavanoz: { kova: 'yesil', x: 1560, y: 1475, olc: 1, aci: 0, ad: 'Kavanoz' }, kutu: { kova: 'mavi', x: 1820, y: 1335, olc: 1, aci: 0, ad: 'Koli' },
  deterjan: { kova: 'sari', x: 2060, y: 1485, olc: 1, aci: -8, ad: 'Deterjan şişesi' }, camsise: { kova: 'yesil', x: 2195, y: 1262, olc: 1, aci: -72, ad: 'Cam şişe' },
};
const COPLER = Object.keys(COP) as Cop[];

function kur(s: Sayfa): () => Promise<void> {
  const kova = Object.fromEntries(KOVALAR.map((a) => { const k = new Kisi(s, a, ['', 'ac', 'pof'], 1); k.poz(''); k.koy(KX[a], KY); k.golgeli(300); Object.assign(k.el.querySelector<HTMLElement>('.yer-golge')!.style, { height: '32px', bottom: '-14px' }); return [a, k]; })) as Record<Kova, Kisi>;
  const duru = new Kisi(s, 'duru', ['is', 'gul'], .94), kino = new Kisi(s, 'kino', ['is', 'sas'], 1), mila = new Kisi(s, 'mila', ['is', 'gul'], 1), arkadas = [duru, kino, mila];
  for (const k of arkadas) k.poz('is'); duru.golgeli(290, 28); kino.golgeli(280, -10); mila.golgeli(210);
  const [dw, dh] = s.olcu('durak'), durakYer = golgeKoy(s, 0, KY + 26, DEN * 1.02, 890), durak = s.koy('durak', 0, KY + 32 - dh * DEN / dw, DEN / dw, 900); Object.assign(durakYer.style, { height: '80px', top: KY - 4 + 'px' });
  const golge = {} as Record<Cop, HTMLImageElement>, r = {} as Record<Cop, HTMLImageElement>;
  for (const c of COPLER) {
    const d = COP[c], [w, h] = s.olcu(c), yan = Math.abs(d.aci) > 45, boy = yan ? w * d.olc : h * d.olc;
    r[c] = s.koy(c, d.x - w * d.olc / 2, d.y - boy / 2 - h * d.olc / 2, d.olc, d.y); r[c].style.rotate = d.aci + 'deg'; golge[c] = golgeKoy(s, d.x, d.y - 4, (yan ? h : w) * d.olc * 1.08, d.y - 1);
  }
  let kay = 0;
  // Tablette yanlar kesilir: kutular ve çocuklar görünen yere toplanır.
  s.yerlesince = () => {
    const { x0, x1 } = s.gor, dar = x1 - x0 < 2400; kay = dar ? -40 : 0; const orta = dar ? x0 + 1230 : 1600;
    KOVALAR.forEach((a, i) => { KX[a] = orta + (i - 1.5) * ARA; kova[a].koy(KX[a], KY); });
    durak.style.left = orta - DEN / 2 + 'px'; durakYer.style.left = orta - DEN * .51 + 'px';
    duru.koy(dar ? x0 + 190 : 420, AY); kino.koy(dar ? x0 + 452 : 760, AY + 10); mila.koy(dar ? x1 - 140 : 2480, AY);
    for (const c of COPLER) golge[c].style.left = COP[c].x + kay - parseFloat(golge[c].style.width) / 2 + 'px';
    for (const c of COPLER) r[c].style.left = COP[c].x + kay - s.olcu(c)[0] * COP[c].olc / 2 + 'px';
  };
  const tamam = new Set<Cop>(), yanlis = new Map<Cop, number>(), sayi: Record<Kova, number> = { mavi: 0, sari: 0, yesil: 0, kahve: 0 };

  const alan = (a: Kova): number[] => [KX[a] - 145, KY - 500, 290, 520];
  const kovaBul = (x: number, y: number): Kova | null => { let en: Kova | null = null, az = 70; for (const a of KOVALAR) { const u = uzaklik(alan(a), x, y); if (u < az) { az = u; en = a; } } return en; };
  const copBul = (x: number, y: number): Cop | null => {
    let en: Cop | null = null, az = Math.max(70, 30 / s.oran);
    for (const c of COPLER) { if (tamam.has(c) || r[c].classList.contains('tutuldu')) continue; const d = COP[c], [w, h] = s.olcu(c), yan = Math.abs(d.aci) > 45, W = (yan ? h : w) * d.olc, H = (yan ? w : h) * d.olc, u = uzaklik([d.x + kay - W / 2, d.y - H, W, H], x, y); if (u < az) { az = u; en = c; } }
    return en;
  };
  const mesgul = new Set<Kova>();
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => (tutucu.tutulan && kovaBul(x, y) ? null : copBul(x, y)),
    cizim: (c) => ({ ad: c, en: Math.max(s.olcu(c)[0] * COP[c as Cop].olc * 1.12 * s.oran, 34), kaynak: r[c as Cop], kalk: .55 }),
    tut: (c) => { for (const q of COPLER) if (!tamam.has(q) && !r[q].classList.contains('tutuldu')) golge[q].style.visibility = 'visible'; golge[c as Cop].style.visibility = 'hidden'; s.sahne.classList.add('tutuyor'); for (const a of KOVALAR) kova[a].el.classList.add('hedef'); },
    ust: (c, x, y) => {
      const yer = c ? kovaBul(x, y) : null;
      for (const a of KOVALAR) if (!mesgul.has(a)) { const ac = a === yer; if (ac !== (kova[a].simdi === 'ac')) { kova[a].poz(ac ? 'ac' : ''); if (ac) efekt('cark'); } }
      if (!c) { s.sahne.classList.remove('tutuyor'); for (const a of KOVALAR) kova[a].el.classList.remove('hedef'); }
    },
    birak: (c, x, y, u) => { const yer = kovaBul(x, y); if (!yer) void u.don().then(() => { if (tutucu.tutulan !== c) golge[c as Cop].style.visibility = 'visible'; }); else if (COP[c as Cop].kova === yer) void dogru(c as Cop, yer, u); else void tukur(c as Cop, yer, u); },
    bos: (_, x, y) => {
      const a = kovaBul(x, y), k = arkadas.find((q) => Math.abs(q.x - x) < 120 && y > q.y - 530 && y < q.y);
      if (a && !mesgul.has(a)) { efekt('gegir'); kova[a].poz('ac'); void kova[a].zipla(40, 'ac').then(() => { if (!mesgul.has(a)) kova[a].poz(''); }); } else if (k) { efekt(k === kino ? 'gul1' : 'gul2'); void k.zipla(80); } else { efekt('al'); s.cagir(); }
    },
  });
  const agza = async (a: Kova, u: Ucan): Promise<void> => { mesgul.add(a); kova[a].poz('ac'); await u.git(KX[a], KY - 500, .85, 130); efekt('kayma', 1.3); await u.git(KX[a], KY - 345, .25, 130); };

  /** Duru ile Mila gülerek zıplar, sonra işine döner; Kino süpürgesiyle zıplar. */
  const sevin = (k: Kisi, h: number): void => { if (k !== kino) { k.poz('gul'); s.sonra(900, () => { if (!s.bitti) k.poz('is'); }); } void k.zipla(h); };

  async function dogru(c: Cop, a: Kova, u: Ucan): Promise<void> {
    tamam.add(c); sayi[a]++; const k = kova[a], son = tamam.size === COPLER.length; if (son) s.bitti = true;
    await agza(a, u); u.kaldir(); r[c].style.display = 'none'; efekt('ham'); k.poz(''); const soz = s.anlat(`c-${a}${sayi[a]}`);
    const t = s.tikSahne(KX[a] + (sayi[a] === 1 ? -78 : 78), KY - 20, 130); t.style.zIndex = '1100';
    const l = k.el.animate([{ transform: 'scale(1.14,.86)' }, { transform: 'scale(.93,1.08)' }, { transform: 'scale(1.08,.93)' }, { transform: 'none' }], { duration: 620 });
    sevin(arkadas[tamam.size % 3], 70); await s.biter(l); if (sayi[a] === 2) { efekt('gegir'); void k.zipla(60); } mesgul.delete(a);
    if (!son) return;
    await soz; efekt('yasasin'); const soz2 = s.anlat('c-bitti');
    await Promise.all([...arkadas.map((q, i) => s.bekle(i * 70).then(() => q.zipla(130, q === kino ? 'is' : 'gul'))), ...KOVALAR.map((b, i) => s.bekle(120 + i * 90).then(() => kova[b].zipla(80, 'ac')))]);
    await Promise.all(arkadas.map((q) => q.zipla(100))); for (const b of KOVALAR) kova[b].poz(''); s.tamamla(); await soz2;
  }
  async function tukur(c: Cop, a: Kova, u: Ucan): Promise<void> {
    const n = (yanlis.get(c) ?? 0) + 1, k = kova[a], d = COP[c], g = r[c]; yanlis.set(c, n);
    await agza(a, u); u.el.style.visibility = 'hidden'; k.poz('pof'); const soz = s.anlat('c-yok-' + a); efekt('tukur');
    void s.biter(k.el.animate([{ transform: 'scale(1.1,.86)' }, { transform: 'scale(.92,1.12)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'none' }], 620));
    // Ağızdan fırlar, Mert'in başına konar, oradan yerine yuvarlanır.
    const [w, h] = s.olcu(c), ox = d.x + kay, oy = Number.parseFloat(g.style.top) + h * d.olc / 2, yari = (Math.abs(d.aci) > 45 ? w : h) * d.olc / 2, bas: Nokta = [KX[a] - ox, KY - 345 - oy], kafa: Nokta = [kino.x + 10 - ox, kino.y - 496 - yari + 26 - oy];
    u.kaldir(); g.classList.remove('tutuldu'); g.style.zIndex = '4000';
    const yay = (p: Nokta, q: Nokta, y: number, a0: number, a1: number, o0: number): Keyframe[] => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return { translate: `${p[0] + (q[0] - p[0]) * t}px ${p[1] + (q[1] - p[1]) * t - y * 4 * t * (1 - t)}px`, rotate: `${d.aci + a0 + (a1 - a0) * t}deg`, scale: String(o0 + (1 - o0) * Math.min(1, t * 3)) }; });
    await s.biter(g.animate(yay(bas, kafa, 210, 0, 360, .3), { duration: 620, fill: 'forwards' })); efekt('birak'); kino.poz('sas'); s.sonra(120, () => efekt('gul1')); s.sonra(260, () => efekt('gul2'));
    sevin(duru, 60); sevin(mila, 50);
    await s.biter(g.animate([0, 9, 0, -9, 0].map((b) => ({ translate: `${kafa[0]}px ${kafa[1] - (b ? 14 : 0)}px`, rotate: `${d.aci + b}deg` })), { duration: 760, fill: 'forwards' }));
    k.poz(''); mesgul.delete(a); void kino.zipla(50, 'is'); await s.biter(g.animate(yay(kafa, [0, 0], 120, 0, -360, 1), { duration: 560, fill: 'forwards' })); g.getAnimations().forEach((x) => { if (!(x instanceof CSSAnimation)) x.cancel(); }); g.style.zIndex = String(d.y); if (tutucu.tutulan !== c) golge[c].style.visibility = 'visible'; efekt('birak'); await soz;
    if (n < 2 || tamam.has(c) || tutucu.tutulan) return;
    void s.anlat('c-ipucu-' + c, true); const e = kova[d.kova].el; e.classList.add('ipucu'); s.sonra(2050, () => e.classList.remove('ipucu'));
    if (n >= 3) { const b = kutu(g); void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(KX[d.kova], KY - 260)); }
  }
  s.cagir = () => { if (!tutucu.tutulan) s.sirayla(COPLER.filter((c) => !tamam.has(c)).map((c) => r[c])); };
  return async () => {
    s.cagir(); KOVALAR.forEach((a, i) => s.sonra(500 + i * 260, () => { if (mesgul.has(a)) return; kova[a].poz('ac'); efekt('cark'); void kova[a].zipla(36, 'ac').then(() => { if (!mesgul.has(a) && !tutucu.tutulan) kova[a].poz(''); }); }));
    await s.anlat('c-basla', true);
  };
}
export const cop: Tanim = { ad: 'Piknikten Sonra', klasor: 'cop', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .92, kur };
