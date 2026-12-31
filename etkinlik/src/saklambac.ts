import { efekt } from './ses';
import { golgeKoy, Kisi, kutu, Tutucu, uzaklik, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';
import olcu from './saklambac-olcu.json';

/**
 * Dijital Etkinlik Kitabı, Saklambaç: Kino sayar, beş arkadaşı saklanır. Resmi saklandığı yere sürüklenen gülerek çıkar, resmine tik gelir.
 * Yanlış yerden sürpriz bir hayvan çıkar. Sahnedeki bütün ölçüler 2336×1752'lik asıl çizime göredir;
 * her katmanın sırası (zIndex) ayağının bastığı yüksekliktir: önde duran öndedir.
 */
const yerler = olcu.yer as unknown as Record<string, [number, number, number, number]>;
type Cocuk = 'lokum' | 'zipzip' | 'mila' | 'bulut' | 'mino';
type Yer = 'kaydirak' | 'agac' | 'cali' | 'duvar' | 'fici' | 'araba';
interface Saklanan { yer: Yer; bas: Nokta; on: Nokta; son: Nokta; tepe: number; gul: string; hiz: number; one?: number }
/** bas: saklandığı yer, on: çıkınca durduğu yer, son: kapanışta koştuğu yer, tepe: sıçrayışın en üst ayak yüksekliği */
const COCUK: Record<Cocuk, Saklanan> = {
  lokum: { yer: 'kaydirak', bas: [850, 1120], on: [790, 1255], son: [850, 1400], tepe: 900, gul: 'gul1', hiz: 1 },
  zipzip: { yer: 'agac', bas: [1850, 1085], on: [1625, 1190], son: [1530, 1330], tepe: 880, gul: 'gul2', hiz: 1, one: 500 },
  mila: { yer: 'cali', bas: [357, 975], on: [375, 1105], son: [370, 1300], tepe: 850, gul: 'gul2', hiz: 1.1 },
  bulut: { yer: 'duvar', bas: [2150, 960], on: [2180, 1085], son: [1900, 1270], tepe: 860, gul: 'gul1', hiz: .92 },
  mino: { yer: 'fici', bas: [170, 1630], on: [580, 1690], son: [620, 1690], tepe: 1290, gul: 'gul2', hiz: .95 },
};
/** Hazır çizimler: gizli duruş, sıçrayış, ayakta duruş ve her birinin sahnedeki boyu. */
const POZ: Record<Cocuk, { sakli: [string, number]; cikar: [string, number]; iner: [string, number] }> = {
  lokum: { sakli: ['saklambac/lokum-bakar', 325], cikar: ['hece/lokum-zipla', 470], iner: ['saklambac/lokum-durur', 450] },
  zipzip: { sakli: ['nehir/tilki', 540], cikar: ['saklambac/zipzip-ziplar', 590], iner: ['saklambac/zipzip-durur', 560] },
  mila: { sakli: ['saklambac/mila-sakli', 490], cikar: ['saklambac/mila-ziplar', 550], iner: ['saklambac/mila-durur', 500] },
  bulut: { sakli: ['kopru/mert-dur', 560], cikar: ['saklambac/bulut-ziplar', 580], iner: ['kopru/mert-dur', 560] },
  mino: { sakli: ['vazo/kedi', 590], cikar: ['pazar/mino-sevin', 640], iner: ['ucan/kedi-sevin', 600] },
};
const KINO: Record<'bakar' | 'gosterir' | 'sevinir', string> = { bakar: 'foto/kopek-on', gosterir: 'bulut/kino-bak', sevinir: 'bulut/kino-sevin' }, KINO_BOY = 625, KINO_YER: Nokta = [1202, 1342];
/** Saklananın durduğu yer ve dışarıda kalan parçası (sol, üst, en, boy). */
const GIZLI: Record<Cocuk | 'tavsan', { ayak: Nokta; gorunen: [number, number, number, number] }> = {
  lokum: { ayak: [866, 1168], gorunen: [776, 845, 185, 323] }, zipzip: { ayak: [1874, 1085], gorunen: [1700, 550, 260, 535] }, mila: { ayak: [367, 980], gorunen: [222, 495, 290, 150] },
  bulut: { ayak: [2150, 1090], gorunen: [2050, 540, 200, 140] }, mino: { ayak: [285, 1640], gorunen: [335, 1060, 130, 580] }, tavsan: { ayak: [1490, 1555], gorunen: [1410, 1270, 160, 130] },
};
/** Yerin tabanı (katman sırası) ve oradan çıkan hayvan: gizli duruş → göründüğü duruş. */
const YER: Record<Yer, { taban: number; hayvan: string; cizim: string; ses: string; bas: Nokta; ust: Nokta; boy: number }> = {
  cali: { taban: 985, hayvan: 'kirpi', cizim: 'saklambac/kirpi', ses: 'kirpi', bas: [470, 985], ust: [470, 800], boy: 274 },
  kaydirak: { taban: 1150, hayvan: 'kurbaga', cizim: 'kurbaga/kurbaga-zipla', ses: 'kurbaga', bas: [905, 740], ust: [575, 1120], boy: 235 },
  fici: { taban: 1655, hayvan: 'fare', cizim: 'golge/fare', ses: 'fare', bas: [165, 1420], ust: [165, 1215], boy: 290 },
  agac: { taban: 1100, hayvan: 'sincap', cizim: 'saklambac/sincap', ses: 'sincap', bas: [1830, 900], ust: [1690, 900], boy: 272 },
  duvar: { taban: 920, hayvan: 'karga', cizim: 'karga/karga', ses: 'karga', bas: [2150, 950], ust: [2150, 760], boy: 290 },
  araba: { taban: 1560, hayvan: 'tavsan', cizim: 'sapka/tavsan-sevinc', ses: 'boing', bas: [1490, 1560], ust: [1490, 1450], boy: 330 },
};
const SIRA: Cocuk[] = ['lokum', 'zipzip', 'mila', 'bulut', 'mino'];
const YERLER = Object.keys(YER) as Yer[];
const isikAdi = (y: Yer): string => (y === 'duvar' ? 'duvar-isik' : y);

function kur(s: Sayfa): () => Promise<void> {
  const bahce = s.sahne;
  /** Asıl çizimden ayrılmış katman, kendi yerine. */
  function katman(ad: string, z: number): HTMLImageElement {
    const r = s.resim(ad, bahce), [x, y, w, h] = yerler[ad];
    Object.assign(r.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', zIndex: String(z) });
    return r;
  }
  // ───── sahne ─────
  const isik = {} as Record<Yer, HTMLImageElement>;
  for (const y of YERLER) { katman(y, YER[y].taban); isik[y] = katman('isik-' + y, YER[y].taban); isik[y].className = 'isik'; }
  /** Ayağı (x, y) noktasına basan duruş; saklanma yerinin katmanı önünü kapatır. */
  function dur(ad: string, [x, y]: Nokta, boy: number, z: number): HTMLImageElement {
    const r = s.resim(ad, bahce), [w, h] = s.olcu(ad), en = w * boy / h; Object.assign(r.style, { left: x - en / 2 + 'px', top: y - boy + 'px', width: en + 'px', height: boy + 'px', zIndex: String(z), transformOrigin: '50% 100%' }); return r;
  }
  const sakli = {} as Record<Cocuk | 'tavsan' | 'kino', HTMLImageElement>;
  const onde: Record<Cocuk, number> = { lokum: 1145, zipzip: 1095, mila: 980, bulut: 915, mino: 1650 };
  for (const c of SIRA) sakli[c] = dur(POZ[c].sakli[0], GIZLI[c].ayak, POZ[c].sakli[1], onde[c]);
  sakli.tavsan = dur('sapka/tavsan-sevinc', GIZLI.tavsan.ayak, 285, 1); sakli.kino = dur('saklambac/kino-sayar', KINO_YER, KINO_BOY, 1340);
  /** Ayağı görünen saklananın gölgesi; çocuk çıkınca kalkar. */
  const yerde: Partial<Record<Cocuk, HTMLImageElement>> = { lokum: golgeKoy(s, 866, 1163, 218, onde.lokum - 1), zipzip: golgeKoy(s, 1866, 1082, 280, onde.zipzip - 1), mino: golgeKoy(s, 300, 1634, 300, onde.mino - 1) };
  const kisi = (l: [string, number][]): Kisi => new Kisi(s, '', l.map(([a]) => a), Object.fromEntries(l.map(([a, b]) => [a, b / s.olcu(a)[1]])));
  const cocuk = Object.fromEntries(SIRA.map((c) => [c, kisi([POZ[c].cikar, POZ[c].iner])])) as Record<Cocuk, Kisi>;
  const hayvan = Object.fromEntries(YERLER.map((y) => [y, kisi([[YER[y].cizim, YER[y].boy]])])) as Record<Yer, Kisi>;
  hayvan.kaydirak.poz(YER.kaydirak.cizim).style.scale = '-1 1'; const kino = kisi(Object.values(KINO).map((a): [string, number] => [a, KINO_BOY])), kinoGolge = golgeKoy(s, KINO_YER[0], KINO_YER[1] - 6, 340, 1339);
  kino.golgeli(340, 0, 6); for (const c of SIRA) cocuk[c].golgeli(c === 'mino' ? 300 : 250, 0, 4); hayvan.kaydirak.golgeli(170, 0, 4);
  // Arabadaki tavşan kasanın içindedir: ön tahtanın alt çizgisinden aşağısı hiç görünmez.
  const kasa = document.createElement('div'); Object.assign(kasa.style, { left: '0', top: '0', width: s.t.W + 'px', height: s.t.H + 'px', zIndex: String(YER.araba.taban - 1), pointerEvents: 'none', clipPath: 'polygon(0 0, 100% 0, 100% 1470px, 1702px 1470px, 1476px 1534px, 1357px 1484px, 0 1484px)' });
  bahce.append(kasa); kasa.append(sakli.tavsan, hayvan.araba.el); for (const e of [sakli.tavsan, hayvan.araba.el]) e.style.position = 'absolute';

  // ───── resim kartları ─────
  const kart = {} as Record<Cocuk, HTMLButtonElement>;
  for (const c of SIRA) {
    const b = document.createElement('button'); b.setAttribute('aria-label', c === 'zipzip' ? 'Zıpzıp' : c[0].toUpperCase() + c.slice(1)); b.dataset.ad = c;
    s.resim('kart', b); s.resim('kart-' + c, b).className = 'yuz'; s.kartlar.append(b); kart[c] = b; s.resim('kart-tamam-' + c);
  }
  const orta = (y: Yer): Nokta => { const [a, b, w, h] = yerler[isikAdi(y)]; return [a + w / 2, b + h / 2]; };

  // ───── oyun ─────
  const bulunan = new Set<Cocuk>(), yanlis = new Map<Cocuk, number>(), mesgul = new Set<Yer>();
  const anlat = (ad: string): Promise<void> => s.anlat(ad, /^(basla|bul|ipucu)/.test(ad));
  /** Parmağın altındaki saklanma yeri; saklanan çocuğun görünen yanına bırakmak da orayı göstermektir. */
  function yerBul(x: number, y: number): Yer | null {
    const pay = Math.max(60, 26 / s.oran);
    let en: Yer | null = null, enAz = 1e9;
    for (const a of YERLER) {
      const c = SIRA.find((k) => COCUK[k].yer === a && !bulunan.has(k)), [ox, oy] = orta(a);
      let u = uzaklik(yerler[isikAdi(a)], x, y);
      if (c || a === 'araba') u = Math.min(u, uzaklik(GIZLI[c ?? 'tavsan'].gorunen, x, y));
      const puan = u * 10 + Math.hypot(x - ox, y - oy) * .1;
      if (u < pay && puan < enAz) { enAz = puan; en = a; }
    }
    return en;
  }
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (hedef) => { const c = hedef.closest<HTMLElement>('.kartlar button')?.dataset.ad as Cocuk | undefined; return c && !bulunan.has(c) ? c : null; },
    cizim: (c) => ({ ad: 'kart-' + c, en: s.boy > 110 ? s.boy * .8 : s.boy * 1.08, kaynak: kart[c as Cocuk] }),
    tut: (c) => { bahce.classList.add('tutuyor'); for (const a of YERLER) isik[a].classList.add('acik'); void anlat('bul-' + c); },
    ust: (c, x, y) => {
      const yer = c ? yerBul(x, y) : null; for (const a of YERLER) isik[a].classList.toggle('ustunde', a === yer);
      if (!c) { bahce.classList.remove('tutuyor'); for (const a of YERLER) isik[a].classList.remove('acik'); }
    },
    birak: (ad, x, y, u) => { const c = ad as Cocuk, yer = yerBul(x, y); if (!yer) void u.don(); else if (COCUK[c].yer === yer) void dogru(c, u); else void yanlisYer(c, u, yer); },
    bos: (hedef) => {
      const c = hedef.closest<HTMLElement>('.kartlar button')?.dataset.ad as Cocuk | undefined;
      if (c) { const k = cocuk[c]; efekt(COCUK[c].gul); k.poz(POZ[c].cikar[0]); void k.git([k.x, k.y], 460, k.y - 90).then(() => { if (!s.bitti) k.poz(POZ[c].iner[0]); }); }
      else if (s.pencere.contains(hedef)) { efekt('al'); s.cagir(); }
    },
  });
  async function dogru(c: Cocuk, u: Ucan): Promise<void> {
    const d = COCUK[c], k = cocuk[c]; bulunan.add(c);
    void u.git(d.bas[0], d.bas[1] - 150, .1, 170).then(() => u.kaldir());
    const b = kart[c]; b.classList.remove('tutuldu', 'sira'); b.classList.add('tamam');
    (b.querySelector('.yuz') as HTMLImageElement).src = '../assets/etkinlik/saklambac/kart-tamam-' + c + '.webp';
    s.tikKoy(b);
    if (d.yer === 'cali' || d.yer === 'agac') efekt('hisir');
    efekt('hop', d.hiz);
    sakli[c].style.visibility = 'hidden'; yerde[c]?.remove(); k.poz(POZ[c].cikar[0]); k.koy(...d.bas, YER[d.yer].taban - 3);
    s.sonra(d.one ?? 400, () => { if (!s.bitti) k.sira(d.on[1]); });
    kinoBak(); const soz = anlat('dogru-' + c); s.sonra(520, () => efekt(d.gul, d.hiz));
    await k.git(d.on, 760, d.tepe, .35, d.on[0] < d.bas[0] ? -8 : 8);
    k.yere(POZ[c].iner[0]);
    if (bulunan.size < SIRA.length) { nefes(c); return; }
    if (s.bitti) return;
    s.bitti = true; await soz; await s.bekle(150); await son();
  }
  /** Bulunan çocuk boş durmaz: ara sıra zıplar. */
  function nefes(c: Cocuk): void {
    const k = cocuk[c];
    const tur = async (): Promise<void> => {
      await s.bekle(2600 + Math.random() * 3200);
      if (s.bitti) return;
      k.poz(POZ[c].cikar[0]); await k.git([k.x, k.y], 460, k.y - 70);
      if (s.bitti) return;
      k.poz(POZ[c].iner[0]).animate([{ transform: 'scale(1.07,.9)' }, { transform: 'none' }], 220); void tur();
    };
    void tur();
  }
  let kinoSaat = 0;
  function kinoBak(): void {
    sakli.kino.style.visibility = kinoGolge.style.visibility = 'hidden'; kino.poz(KINO.bakar); kino.koy(...KINO_YER); clearTimeout(kinoSaat);
    kinoSaat = s.sonra(1500, () => { if (!s.bitti) { kino.gizle(); sakli.kino.style.visibility = kinoGolge.style.visibility = 'visible'; } });
  }
  async function yanlisYer(c: Cocuk, u: Ucan, yer: Yer): Promise<void> {
    void u.don(420);
    const orada = SIRA.find((q) => COCUK[q].yer === yer && bulunan.has(q));
    if (orada) { const k = cocuk[orada]; efekt(COCUK[orada].gul); k.poz(POZ[orada].cikar[0]); await k.git([k.x, k.y], 480, k.y - 110); if (!s.bitti) k.poz(POZ[orada].iner[0]); return; }
    const n = (yanlis.get(c) ?? 0) + 1; yanlis.set(c, n);
    const soz = anlat(YER[yer].hayvan);
    if (!mesgul.has(yer)) void hayvanCik(yer);
    await soz; await s.bekle(120);
    if (n < 2 || bulunan.has(c) || tutucu.tutulan) return;
    const g = sakli[c]; void anlat('ipucu-' + c); g.classList.add('ipucu'); s.sonra(2050, () => g.classList.remove('ipucu'));
    if (n >= 3) { const b = kutu(kart[c]); void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(...orta(COCUK[c].yer))); }
  }
  async function hayvanCik(yer: Yer): Promise<void> {
    mesgul.add(yer);
    const t = YER[yer], k = hayvan[yer], c = SIRA.find((q) => COCUK[q].yer === yer);
    // Çalının ve duvarın arkasındaki çocuk hayvan çıkarken eğilir.
    const egilen = c && (yer === 'cali' || yer === 'duvar') && !bulunan.has(c) ? sakli[c] : null;
    const egil = egilen?.animate([{ scale: '1 1' }, { scale: '1.06 .7' }], { duration: 160, fill: 'forwards' });
    if (yer === 'araba') sakli.tavsan.style.visibility = 'hidden';
    k.poz(t.cizim); efekt('hop', 1.15); s.sonra(190, () => efekt(t.ses));
    if (yer === 'kaydirak') {
      const golge = k.el.querySelector<HTMLElement>('.yer-golge')!; golge.style.visibility = 'hidden';
      k.koy(...t.bas, t.taban + 1); efekt('kayma');
      await k.git([820, 800], 150); await k.git([660, 1030], 250); await k.git(t.ust, 160); golge.style.visibility = '';
      k.yere(t.cizim); await s.bekle(650); k.sira(1240); efekt('hop', 1.3); await k.git([330, 1330], 520, 900); await k.git([-150, 1400], 420, 1130);
    } else {
      const yatay = yer === 'agac';
      k.koy(...t.bas, t.taban - 1); await k.git(t.ust, 240, yatay ? undefined : t.ust[1] - 60, .45);
      await s.biter(k.el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(0)' }], { duration: 420, iterations: 3 }));
      await s.biter(k.el.animate([{ transform: 'none' }, { transform: `translate(${t.bas[0] - t.ust[0]}px,${t.bas[1] - t.ust[1] + (yatay ? 0 : 40)}px) scale(${yatay ? .4 : .6})` }], { duration: 230, easing: 'ease-in' }));
    }
    k.gizle();
    if (yer === 'araba') sakli.tavsan.style.visibility = 'visible';
    if (egil) { egil.cancel(); egilen?.animate([{ scale: '1.06 .7' }, { scale: '1 1' }], { duration: 260, easing: 'cubic-bezier(.3,1.4,.6,1)' }); }
    mesgul.delete(yer);
  }
  /** Kapanış: herkes Kino'nun yanına zıplar, hep birlikte zıplar. */
  async function son(): Promise<void> {
    clearTimeout(kinoSaat); sakli.kino.style.visibility = kinoGolge.style.visibility = 'hidden'; kino.poz(KINO.gosterir); kino.koy(...KINO_YER);
    efekt('kos'); const soz = anlat('bitti');
    await Promise.all(SIRA.map(async (c, i) => {
      const k = cocuk[c], d = COCUK[c];
      await s.bekle(i * 45); k.sira(Math.max(d.son[1], k.y));
      k.poz(POZ[c].cikar[0]); const ara: Nokta = [(k.x + d.son[0]) / 2, (k.y + d.son[1]) / 2]; await k.git(ara, 310, Math.min(k.y, ara[1]) - 60); await k.git(d.son, 310, Math.min(ara[1], d.son[1]) - 60); k.sira(d.son[1]); k.poz(POZ[c].iner[0]);
    }));
    efekt('yasasin'); kino.poz(KINO.sevinir);
    const zipla = async (k: Kisi, i: number, c?: Cocuk): Promise<void> => {
      await s.bekle(i * 55);
      for (let n = 0; n < 2; n++) { if (c) k.poz(POZ[c].cikar[0]); await k.git([k.x, k.y], 430, k.y - 130 + i * 8); if (c) k.poz(POZ[c].iner[0]); }
    };
    await Promise.all([zipla(kino, 0), ...SIRA.map((c, i) => zipla(cocuk[c], i + 1, c))]);
    kino.poz(KINO.gosterir); s.tamamla(); await soz;
  }

  s.cagir = () => { if (!tutucu.tutulan) s.sirayla(SIRA.filter((c) => !bulunan.has(c)).map((c) => kart[c])); };
  /** Saklananlar kıpırdar: kulaklar iner kalkar, Zıpzıp ağacın ardından bakar. */
  function kipir(c: Cocuk | 'tavsan', k: string, ms: number): void {
    sakli[c].animate([{ transform: 'none' }, { transform: k }, { transform: 'none' }, { transform: 'none' }], { duration: ms, iterations: Infinity, easing: 'ease-in-out' });
  }

  return async () => {
    kipir('mino', 'translateX(-22px)', 2100); kipir('lokum', 'rotate(-3deg)', 1700); kipir('mila', 'scale(1,.96)', 2600); kipir('bulut', 'scale(1,.96)', 3100); kipir('zipzip', 'translateX(14px) rotate(2deg)', 2300); kipir('tavsan', 'scale(1,.93)', 1500);
    s.cagir(); s.soru = 'basla'; await s.anlat('say');
    if (!bulunan.size && !tutucu.tutulan) void anlat('basla');
  };
}
export const saklambac: Tanim = { ad: 'Saklambaç', klasor: 'saklambac', fon: 'bahce', W: 2336, H: 1752, kart: 5, ust: .88, kur };
