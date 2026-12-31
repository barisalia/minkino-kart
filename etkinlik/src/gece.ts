import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, kitapNoktasi, Kisi, salla, uzaklik, type Sayfa, type Tanim } from './sahne';

/**
 * Karanlıkta Ne Var: ışıklar sönünce her şey canavara benzer. Çocuk tarifi dinler, el feneriyle o gölgeyi bulur.
 * Karar çocuğundur: fener bir şeyin üstünde bırakılınca (ya da uzun durunca) seçilir; yanlış eşya kendi sesiyle kendini ele verir.
 * Son iki canavarın sırasını çocuk seçer. Işık gerçekten aydınlatır: aynı oda, altta karanlık, üstte fenerin gezdiği yerde renkli.
 */
type Sey = 'aski' | 'sepet' | 'dal' | 'saat' | 'robot' | 'baba';
/** orta x, alt y, boy; göz: çizim, orta (x, y) ve en */
const SEY: Record<Sey, { x: number; y: number; olc: number; golge?: number; goz: [string, number, number, number] }> = {
  aski: { x: 440, y: 1290, olc: 1, golge: 250, goz: ['goz2', 440, 624, 118] }, dal: { x: 1362, y: 650, olc: 1, goz: ['goz4', 1489, 434, 104] }, saat: { x: 1977, y: 574, olc: 1, goz: ['goz1', 1977, 446, 118] },
  robot: { x: 1915, y: 1240, olc: 1, golge: 190, goz: ['goz5', 1915, 972, 104] }, baba: { x: 2205, y: 1468, olc: 1, golge: 520, goz: ['goz3', 2280, 984, 118] }, sepet: { x: 1690, y: 1462, olc: 1, golge: 260, goz: ['goz1', 1690, 1258, 112] },
};
const SEYLER = Object.keys(SEY) as Sey[], SIRA: Sey[] = ['aski', 'sepet', 'saat', 'dal', 'robot', 'baba'], R = 250, SES: Partial<Record<Sey, string>> = { saat: 'tiktak', baba: 'horul' }, KENDI: Record<Sey, string> = { aski: 'hisir', sepet: 'miyav', dal: 'ruzgar', saat: 'zil', robot: 'cark', baba: 'horul' }, SECIM = 4;

function kur(s: Sayfa): () => Promise<void> {
  s.surukle = true; s.elNesne = () => [fener]; s.elAcilis = false;
  const fon = s.sahne.firstElementChild as HTMLImageElement; fon.classList.add('karanlik');
  const koy = (ad: string, x: number, y: number, o: number, ana: HTMLElement, z: number): HTMLImageElement => { const r = s.resim(ad, ana), [w, h] = s.olcu(ad); Object.assign(r.style, { position: 'absolute', left: x - w * o / 2 + 'px', top: y - h * o + 'px', width: w * o + 'px', height: h * o + 'px', zIndex: String(z) }); return r; };
  const golge = {} as Record<Sey, HTMLImageElement>, acik = {} as Record<Sey, HTMLImageElement>, gozler = {} as Record<Sey, HTMLImageElement>, yer: Partial<Record<Sey, HTMLImageElement[]>> = {};
  const isik = document.createElement('div'); isik.className = 'fener-isigi'; Object.assign(isik.style, { width: s.t.W + 'px', height: s.t.H + 'px', zIndex: '2000' });
  s.resim('fon', isik).style.cssText = `position:absolute;left:0;top:0;width:${s.t.W}px;height:${s.t.H}px`;
  for (const a of SEYLER) {
    const d = SEY[a]; if (d.golge) { const r = golgeKoy(s, d.x, d.y - 14, d.golge); r.style.position = 'absolute'; yer[a] = [r, isik.appendChild(r.cloneNode() as HTMLImageElement)]; } golge[a] = koy(a, d.x, d.y, d.olc, s.sahne, d.y); golge[a].classList.add('golge'); acik[a] = koy(a, d.x, d.y, d.olc, isik, d.y);
    const [g, gx, gy, en] = d.goz, r = s.resim(g, s.sahne), [w, h] = s.olcu(g); Object.assign(r.style, { left: gx - en / 2 + 'px', top: gy - en * h / w / 2 + 'px', width: en + 'px', zIndex: '1900' }); r.classList.add('goz'); r.style.animationDelay = -Math.random() * 3 + 's'; gozler[a] = r;
  }
  const yatak = new Kisi(s, 'yatak', ['korku', 'gul'], 1); yatak.koy(1075, 1440, 1440); yatak.poz('korku'); yatak.el.classList.add('los'); yatak.golgeli(860, 0, 70);
  const yatak2 = new Kisi(s, 'yatak', ['korku', 'gul'], 1); isik.append(yatak2.el); yatak2.el.style.position = 'absolute'; yatak2.koy(1075, 1440, 1440); yatak2.poz('korku'); yatak2.golgeli(860, 0, 70);
  s.sahne.append(isik);
  const fener = s.resim('fener', s.sahne), [fw, fh] = s.olcu('fener'), FO = 330 / fw; Object.assign(fener.style, { width: 330 + 'px', height: fh * FO + 'px', left: '0', top: '0', zIndex: '2100' }); fener.classList.add('fener');
  s.yerlesince = () => { // dar ekranda kenardakiler içeri gelir
    const yeni: Partial<Record<Sey, number>> = { aski: Math.max(440, s.gor.x0 + 195) }; yeni.baba = Math.min(2205, s.gor.x1 - 285); yeni.robot = Math.min(1915, yeni.baba - 290);
    for (const a of ['aski', 'baba', 'robot'] as Sey[]) { const x = yeni[a]!, f = x - SEY[a].x; if (!f) continue; SEY[a].x = x; SEY[a].goz[1] += f; for (const r of [golge[a], acik[a], gozler[a], ...yer[a]!]) r.style.left = Number.parseFloat(r.style.left) + f + 'px'; }
  };
  let lx = 1250, ly = 820, n = 0, mesgul = true, tut = -1, ust: Sey | null = null, ustT = 0, yanlis = 0; const bulunan = new Set<Sey>(), sira = [...SIRA];
  const ciz = (): void => { isik.style.clipPath = `circle(${R}px at ${lx}px ${ly}px)`; fener.style.transform = `translate(${lx + R * .42}px,${ly + R * .42}px)`; };
  ciz();
  const seyBul = (): Sey | null => {
    let en: Sey | null = null, az = 60;
    for (const a of SEYLER) { if (bulunan.has(a)) continue; const d = SEY[a], [w, h] = s.olcu(a), u = uzaklik([d.x - w * d.olc * .42, d.y - h * d.olc, w * d.olc * .84, h * d.olc], lx, ly) + Math.hypot(lx - d.x, ly - (d.y - h * d.olc / 2)) * .12; if (u < az) { az = u; en = a; } }
    return en;
  };
  const tasi = (e: PointerEvent): void => { const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)); lx = Math.max(s.gor.x0, Math.min(s.gor.x1, x - R * .5)); ly = Math.max(s.gor.y0, Math.min(s.gor.y1, y - R * .5)); ciz(); const a = seyBul(); if (a !== ust) { ust = a; ustT = performance.now(); } };
  s.el.addEventListener('pointerdown', (e) => { if (!e.isPrimary || !s.basladi || s.bitti) return; if (!parmakYakala(e)) return; tut = e.pointerId; fener.classList.remove('cagri'); efekt('tik', 1.5); ustT = performance.now(); tasi(e); });
  s.el.addEventListener('pointermove', (e) => { if (e.pointerId === tut) { tasi(e); s.sonIs = performance.now(); } });
  const birak = (e: PointerEvent): void => { if (e.pointerId !== tut) return; tut = -1; if (!mesgul && ust && e.type === 'pointerup') sec(ust); };
  function sec(a: Sey): void { if (n === SECIM && a !== sira[n]) sira.push(sira.splice(n, 1)[0]); if (a === sira[n]) void bul(); else void degil(a); }
  birakmayiDinle(s.el, birak);
  // Işık aranan şeyin üstünde uzun durursa parmak kalkmadan da bulunur. Yanlış yalnız parmak kalkınca sayılır; üstünde oyalanmak yanlış değildir.
  s.her(90, () => { if (tut !== -1 && !mesgul && ust && (n === SECIM || ust === sira[n]) && performance.now() - ustT > 1400) { ustT = Infinity; sec(ust); } });

  const soyle = async (): Promise<void> => {
    if (n === SECIM) { for (const b of sira.slice(n)) gozler[b].animate([{ scale: '1' }, { scale: '1.4' }, { scale: '1' }], { duration: 500, iterations: 3 }); await s.anlat('g-sec', true); return; }
    const a = sira[n]; if (SES[a]) efekt(SES[a]!); gozler[a].animate([{ scale: '1' }, { scale: '1.3' }, { scale: '1' }], { duration: 500, iterations: 2 }); await s.anlat('g-' + a, true); };
  async function bul(): Promise<void> {
    if (mesgul) return; mesgul = true; const a = sira[n]; bulunan.add(a); ust = null; yanlis = 0;
    golge[a].classList.remove('golge'); golge[a].style.zIndex = String(SEY[a].y); gozler[a].style.display = 'none'; efekt('pof'); salla(golge[a], 4); salla(acik[a], 4);
    if (a === 'sepet') efekt('miyav'); if (a === 'robot') efekt('cark', 1.5); if (a === 'saat') efekt('zil');
    s.tikSahne(SEY[a].x + 90, SEY[a].y - 40, 130).style.zIndex = '2050'; yatak.poz('gul'); yatak2.poz('gul'); s.sonra(250, () => { efekt('gul1'); efekt('gul2'); }); void yatak.zipla(26, 'gul'); n++;
    const soz = s.anlat('g-' + a + '-bu');
    if (n < sira.length) { await soz; yatak.poz('korku'); yatak2.poz('korku'); mesgul = false; await soyle(); return; }
    s.bitti = true; await soz;
    // Işık açılır: bütün oda tanıdıktır.
    efekt('tik', .8); fon.classList.remove('karanlik'); yatak.el.classList.remove('los'); isik.style.display = 'none'; fener.style.display = 'none'; const son = s.anlat('g-bitti'); efekt('yasasin');
    SEYLER.forEach((q, i) => s.sonra(i * 110, () => { salla(golge[q], 5); efekt('hop', 1 + i * .06); })); await yatak.zipla(40, 'gul'); await yatak.zipla(40, 'gul'); s.tamamla(); await son;
  }
  async function degil(a: Sey): Promise<void> {
    yanlis++; mesgul = true; salla(acik[a], 5, 500); salla(golge[a], 5, 500); efekt(KENDI[a]); yatak.poz('gul'); yatak2.poz('gul'); s.sonra(450, () => efekt('gul2')); gozler[a].animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 400 });
    await s.anlat('g-yok' + (yanlis % 2 + 1)); yatak.poz('korku'); yatak2.poz('korku'); mesgul = false; if (tut === -1) await soyle();
    if (yanlis >= 2 && !mesgul) { const g = gozler[sira[n]]; g.classList.add('ipucu'); s.sonra(2050, () => g.classList.remove('ipucu')); if (yanlis >= 3) { const d = SEY[sira[n]]; void s.elGoster(s.ekranda(lx, ly), s.ekranda(d.x, d.y - s.olcu(sira[n])[1] * d.olc / 2)); } }
  }
  s.cagir = () => { if (tut !== -1) return; fener.classList.remove('cagri'); void fener.offsetWidth; fener.classList.add('cagri'); };
  return async () => {
    for (const a of SEYLER) belir(gozler[a], 260, 200 + Math.random() * 700); efekt('ruzgar'); s.cagir(); void s.elOnce(900); await s.anlat('g-basla'); if (n || ust) { mesgul = false; return; } mesgul = false; await soyle();
  };
}
export const gece: Tanim = { ad: 'Karanlıkta Ne Var?', klasor: 'gece', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .9, kur };
