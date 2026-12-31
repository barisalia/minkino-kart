import { efekt } from './ses';
import { belir, golgeKoy, kutu, Tutucu, uzaklik, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Tırtılın Ayakkabıları: ayakkabılar kurala göre dizilir. Kural tutarsa tırtıl ritimle yürür (pat pat fış, pat pat fış),
 * bozulursa ayakları dolanır. Örüntü, yürüyüşün kendisidir.
 */
type Ayak = 'cizme' | 'palet' | 'paten' | 'terlik';
const SECENEK: Ayak[] = ['cizme', 'palet', 'paten', 'terlik'], ETIKET: Record<Ayak, string> = { cizme: 'Çizme', palet: 'Palet', paten: 'Paten', terlik: 'Tavşan terlik' };
const SES: Record<Ayak, [string, number]> = { cizme: ['lap', .85], palet: ['su', 1.8], paten: ['kayma', 2], terlik: ['pof', 1.3] };
/** En, bacağa göre sol kenar, dönüş, bacağın altından gizlenen pay: her ayakkabı bacağa kendi ağzından geçer. */
const SEKIL: Record<Ayak, [number, number, number, number]> = { cizme: [185, -74, 0, 90], palet: [200, -46, -24, 62], paten: [185, -72, 0, 90], terlik: [195, -65, 0, 34] };
/** Kuyruktan başa diziliş; boş: çocuğun giydireceği ayaklar. */
export const TUR: { dizi: Ayak[]; bos: number[] }[] = [
  { dizi: ['cizme', 'cizme', 'palet', 'cizme', 'cizme', 'palet', 'cizme', 'cizme', 'palet'], bos: [6, 7, 8] },
  { dizi: ['terlik', 'paten', 'cizme', 'terlik', 'paten', 'cizme', 'terlik', 'paten', 'cizme'], bos: [4, 6, 8] },
  { dizi: ['palet', 'terlik', 'terlik', 'paten', 'palet', 'terlik', 'terlik', 'paten', 'palet'], bos: [4, 5, 6, 8] }, // kural palet ile başlar: ilk tur hep dolu durur, ipucu da onu okur
];
/** İpucunda okunan ayaklar: kuralın baştan ilk tam turu. */
export const ornek = (n: number): number[] => TUR[n].dizi.map((_, j) => j).filter((j) => !TUR[n].bos.includes(j)).slice(0, n === 2 ? 4 : 3);
const N = 9, GO = .86, ARA = 196, YER = 1160, AB = 190, BO = .95;

function kur(s: Sayfa): () => Promise<void> {
  const t = document.createElement('div'); Object.assign(t.style, { left: '0', top: '0', zIndex: '20' }); s.sahne.append(t);
  const [gw, gh] = s.olcu('govde'), [bw, bh] = s.olcu('bas'), [aw, ah] = s.olcu('bacak'), GY = YER - AB - gh * GO + 62;
  const koy = (ad: string, ana: HTMLElement, o: Partial<CSSStyleDeclaration>): HTMLImageElement => { const r = s.resim(ad, ana); Object.assign(r.style, { position: 'absolute' }, o); return r; };
  const seg = Array.from({ length: N }, (_, i) => {
    const e = document.createElement('div'); Object.assign(e.style, { position: 'absolute', left: i * ARA + 'px', top: '0', width: '0', height: '0', zIndex: String(10 + i) }); t.append(e);
    const b = koy('bacak', e, { left: -aw * BO * .32 - 22 + 'px', top: YER - ah * BO + 'px', width: aw * BO + 'px', zIndex: '1' }), a = document.createElement('div');
    Object.assign(a.style, { position: 'absolute', left: '-105px', top: YER - 170 + 'px', width: '210px', height: '170px', zIndex: '2' }); e.append(a);
    koy('govde', e, { left: -gw * GO / 2 + 'px', top: GY + 'px', width: gw * GO + 'px', zIndex: '3' });
    return { e, a, b, giyili: null as HTMLImageElement | null, ad: null as Ayak | null };
  });
  const bas = document.createElement('div'); Object.assign(bas.style, { position: 'absolute', left: N * ARA - 70 + 'px', top: GY + gh * GO * .78 - bh * 1.15 + 'px', width: bw * 1.15 + 'px', height: bh * 1.15 + 'px', zIndex: '40', transformOrigin: '30% 90%' }); t.append(bas);
  const yuz = ['bas', 'bas-sasar'].map((a) => koy(a, bas, { left: '0', bottom: '0', width: '100%' })), sasir = (v: boolean): void => { yuz[0].style.opacity = v ? '0' : '1'; yuz[1].style.opacity = v ? '1' : '0'; }; sasir(false);
  for (let i = 0; i < N; i++) { const g = golgeKoy(s, i * ARA + 8, YER - 6, 175, 1); g.style.position = 'absolute'; t.append(g); }
  const BE = 1020, butunGolge = golgeKoy(s, 0, YER, BE * .8, 49); butunGolge.style.visibility = 'hidden';
  const butun = (ad: string): HTMLImageElement => koy(ad, s.sahne, { width: BE + 'px', top: YER - BE * s.olcu(ad)[1] / s.olcu(ad)[0] + 30 + 'px', zIndex: '50', opacity: '0' }), dustu = butun('dustu'), dans = butun('dans');
  const kart = Object.fromEntries(SECENEK.map((a) => [a, s.kartEkle(a, ETIKET[a], a, false)])) as Record<Ayak, HTMLButtonElement>;
  let tx = 400, n = 0, mesgul = true, yanlis = 0; const ayakX = (i: number): number => tx + i * ARA;
  s.yerlesince = () => { const m = (s.gor.x0 + s.gor.x1) / 2; tx = Math.max(s.gor.x0 + 130, m - (N * ARA + 190) / 2 + 60); t.style.left = tx + 'px'; dustu.style.left = dans.style.left = m - BE / 2 + 'px'; butunGolge.style.left = m - BE * .4 + 'px'; };
  const giy = (i: number, a: Ayak | null, gec = 0): void => { const q = seg[i]; q.giyili?.remove(); q.giyili = null; q.ad = a; q.b.style.clipPath = a ? `inset(0 0 ${SEKIL[a][3]}px 0)` : ''; if (!a) return; const [en, sol, don] = SEKIL[a]; q.giyili = koy(a, q.a, { left: 105 + sol + 'px', bottom: a === 'palet' ? '-14px' : '0', width: en + 'px', transform: `rotate(${don}deg)` }); belir(q.giyili, 240, gec); };
  const tur = (): void => TUR[n].dizi.forEach((a, i) => giy(i, TUR[n].bos.includes(i) ? null : a, i * 60));
  const ayakBul = (x: number, y: number): number | null => { let en: number | null = null, az = 130; for (const i of TUR[n].bos) { const u = uzaklik([ayakX(i) - 85, YER - 330, 170, 350], x, y) + Math.abs(x - ayakX(i)) * .2; if (u < az) { az = u; en = i; } } return en; };
  const dalga = (): void => seg.forEach((q, i) => void q.e.animate([{ transform: 'none' }, { transform: 'translateY(-26px)' }, { transform: 'none' }], { duration: 320, delay: i * 45 }));
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (h, x, y) => {
      if (mesgul) return null; const ad = h.closest<HTMLElement>('.kartlar button')?.dataset.ad; if (ad) return ad; if (tutucu.tutulan) return null;
      const i = ayakBul(x, y), a = i === null ? null : seg[i].ad; if (i === null || !a) return null; giy(i, null); return a; // giydirdiğini çıkarabilir
    },
    cizim: (a) => ({ ad: a, en: Math.max(210 * s.oran * 1.1, 56), kaynak: kart[a as Ayak].querySelector('.yuz') as HTMLElement, kalk: .7 }),
    tut: () => { s.sahne.classList.add('tutuyor'); for (const i of TUR[n].bos) if (!seg[i].ad) seg[i].b.classList.add('hedef'); },
    ust: (a, x, y) => { const b = a ? ayakBul(x, y) : null; seg.forEach((q, i) => q.b.classList.toggle('ustunde', i === b)); if (!a) { s.sahne.classList.remove('tutuyor'); seg.forEach((q) => q.b.classList.remove('hedef')); } },
    birak: (a, x, y, u) => { const i = ayakBul(x, y); if (i === null) void u.don(); else void tak(a as Ayak, i, u); },
    bos: (_, x, y) => { if (!mesgul && y > GY - 260 && y < YER && x > tx - 100 && x < tx + N * ARA + 300) { efekt('gul2'); dalga(); } else { efekt('al'); s.cagir(); } },
  });
  async function tak(a: Ayak, i: number, u: Ucan): Promise<void> {
    giy(i, a); const r = seg[i].giyili as HTMLImageElement, tamam = TUR[n].bos.every((b) => seg[b].ad); r.style.visibility = 'hidden'; if (tamam) mesgul = true;
    await u.git(ayakX(i), YER - 80, 1, 110); u.kaldir(); kart[a].querySelector('.yuz')?.classList.remove('tutuldu'); r.style.visibility = ''; efekt(...SES[a]);
    await s.biter(seg[i].e.animate([{ transform: 'none' }, { transform: 'translateY(-34px)' }, { transform: 'none' }], { duration: 240 })); if (tamam) await yuruyus();
  }
  async function yuruyus(): Promise<void> {
    const dizi = TUR[n].dizi, hata = dizi.findIndex((a, i) => seg[i].ad !== a); let y = 0;
    // Ayaklar kuyruktan başa sırayla basar; kural sesten de duyulur.
    for (let i = 0; i < N && i !== hata; i++) {
      efekt(...SES[seg[i].ad as Ayak]); y += 14; void s.biter(seg[i].e.animate([{ transform: 'none' }, { transform: 'translateY(-52px) rotate(-6deg)' }, { transform: 'none' }], { duration: 260 }));
      bas.animate([{ transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 250 }); t.style.transform = `translateX(${y}px)`; await s.bekle(i % 3 === 2 && n < 2 ? 330 : 230);
    }
    if (hata < 0) {
      efekt('yasasin'); dalga(); s.tikSahne(tx + N * ARA * .5, GY - 60, 200).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }); n++; yanlis = 0; if (n === TUR.length) s.bitti = true; await s.anlat('ki-oldu' + n);
      if (s.bitti) { t.style.visibility = 'hidden'; dans.style.opacity = '1'; butunGolge.style.visibility = 'visible'; const son = s.anlat('ki-bitti'); efekt('gul2'); await s.biter(dans.animate([{ transform: 'rotate(-3deg)' }, { transform: 'translateY(-60px) rotate(3deg)' }, { transform: 'rotate(-3deg)' }], { duration: 440, iterations: 4 })); s.tamamla(); await son; return; }
      await s.biter(t.animate([{ transform: `translateX(${y}px)` }, { transform: 'translateX(2700px)' }], { duration: 650, easing: 'ease-in' })); t.style.transform = 'none'; tur(); efekt('hop');
      await s.biter(t.animate([{ transform: 'translateX(-2600px)' }, { transform: 'none' }], { duration: 650, easing: 'ease-out' })); mesgul = false; s.cagir(); await s.anlat('ki-' + (n + 1), true); return;
    }
    yanlis++; sasir(true); efekt('kayma'); await s.biter(t.animate([{ transform: `translateX(${y}px)` }, { transform: `translateX(${y + 40}px) translateY(-90px) rotate(4deg)` }, { transform: `translateX(${y + 70}px) translateY(40px) rotate(9deg)` }], { duration: 360 }));
    t.style.visibility = 'hidden'; dustu.style.opacity = '1'; butunGolge.style.visibility = 'visible'; efekt('gum'); s.sonra(250, () => efekt('gul1')); dustu.animate([{ transform: 'scale(1.1,.85)' }, { transform: 'scale(.97,1.05)' }, { transform: 'none' }], { duration: 360 });
    await Promise.all([s.anlat('ki-yok' + (yanlis % 2 + 1)), s.bekle(1300)]); dustu.style.opacity = '0'; butunGolge.style.visibility = 'hidden'; sasir(false); t.style.transform = 'none'; t.style.visibility = 'visible';
    for (const i of TUR[n].bos) if (seg[i].ad !== dizi[i]) giy(i, null); efekt('hop'); dalga(); mesgul = false; await s.anlat('ki-' + (n + 1), true);
    const i = TUR[n].bos.find((b) => !seg[b].ad); if (yanlis < 2 || mesgul || tutucu.tutulan || i === undefined) return;
    // Kuralın bir turu sesle ve zıplayarak gösterilir.
    ornek(n).forEach((j, q) => s.sonra(q * 330, () => { efekt(...SES[dizi[j]]); void seg[j].e.animate([{ transform: 'none' }, { transform: 'translateY(-40px)' }, { transform: 'none' }], { duration: 300 }); }));
    if (yanlis >= 3) s.sonra(1300, () => { const b = kutu(kart[dizi[i]]); if (!tutucu.tutulan && !mesgul) void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(ayakX(i), YER - 90)); });
  }
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(SECENEK.map((a) => kart[a])); };
  return async () => { tur(); dalga(); mesgul = false; s.cagir(); await s.anlat('ki-basla'); if (n === 0 && !TUR[0].bos.some((i) => seg[i].ad)) await s.anlat('ki-1', true); else if (n === 0) s.soru = 'ki-1'; };
}
export const kirk: Tanim = { ad: 'Tırtılın Ayakkabıları', klasor: 'kirk', fon: 'fon', W: 2720, H: 1530, kart: 4, ust: .9, kur };
