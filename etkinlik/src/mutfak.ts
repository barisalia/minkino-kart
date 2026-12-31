import { efekt } from './ses';
import { firlat, golgeKoy, Kisi, kutu, Tutucu, uzaklik, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Ters Mutfak: balık kafeste, makarna perde olmuş, ananas lamba, Can'ın başında çizme, Arya saksıdan içiyor.
 * Çocuk doğru eşyayı yerine götürür; yanlış eşya da bir an orada durur ve komik görünür.
 */
type Esya = 'fanus' | 'perde' | 'lamba' | 'sapka' | 'bardak';
const SIRA: Esya[] = ['lamba', 'bardak', 'perde', 'fanus', 'sapka'];
const ETIKET: Record<Esya, string> = { fanus: 'Balık fanusu', perde: 'Perde', lamba: 'Lamba', sapka: 'Şapka', bardak: 'Süt bardağı' };
/** alan: bırakılacak yer (x, y, en, boy), as: yanlış eşyanın duracağı nokta, en: eşyanın sahnedeki eni */
const YER: Record<Esya, { alan: number[]; as: Nokta; en: number }> = {
  fanus: { alan: [185, 300, 420, 730], as: [346, 560], en: 251 },
  perde: { alan: [530, 235, 660, 660], as: [857, 560], en: 560 },
  lamba: { alan: [1480, 290, 270, 450], as: [1614, 540], en: 210 },
  sapka: { alan: [1010, 620, 440, 830], as: [1230, 760], en: 400 },
  bardak: { alan: [1740, 800, 440, 650], as: [1880, 1080], en: 140 },
};

function kur(s: Sayfa): () => Promise<void> {
  // ───── sahne ─────
  /** Orta noktası x olacak biçimde koyar; çizimler sahnedeki boylarında ölçülüdür. */
  const ort = (ad: string, x: number, y: number, z: number): HTMLImageElement => s.koy(ad, x - s.olcu(ad)[0] / 2, y, 1, z);
  const kafes = ort('kafes-balik', 346, 316, 20), kafesBos = ort('kafes', 346, 316, 20), kafesKus = ort('kafes-kus', 346, 316, 20);
  const fanus = ort('fanus', 401, 772, 40), fanusDolu = ort('fanus-balik', 401, 772, 41), balik = ort('balik', 346, 451, 60);
  const spagetti = ort('spagetti', 857, 256, 20), perde = ort('perde', 857, 244, 20), makarna = ort('makarna', 2367, 692, 30);
  const ananas = ort('ananas', 1614, 306, 20), lamba = ort('lamba', 1614, 306, 21), meyve = ort('ananas-meyve', 1614, 607, 30);
  for (const k of ['kase', 'tencere']) { const [, , x, y] = s.olcu(k); s.koy(k, x, y, 1, 35); } // fondaki kapların önü: ananas ve makarna içine düşer
  const cizme = ort('cizme', 915, 1215, 1400), saksi = ort('saksi', 857, 664, 22), cizmeGolge = golgeKoy(s, 915, 1436, 230, 1399);
  const can = new Kisi(s, 'can', ['sasar', 'guler', 'tamam'], 1).golgeli(350, 0, 14), arya = new Kisi(s, 'arya', ['sasar', 'guler', 'tamam'], 1).golgeli(250, 0, 10);
  const gizli = [kafesBos, kafesKus, fanus, fanusDolu, balik, perde, makarna, lamba, meyve, cizme, saksi, cizmeGolge];
  for (const r of gizli) r.style.visibility = 'hidden';
  const goster = (r: HTMLElement, v = true): void => { r.style.visibility = v ? 'visible' : 'hidden'; };
  for (const r of [fanus, fanusDolu, cizme, saksi]) r.classList.add('masada');
  can.poz('sasar'); can.koy(1230, 1450); arya.poz('sasar'); arya.koy(1960, 1450);
  const hedefler: Record<Esya, HTMLElement> = { fanus: kafes, perde: spagetti, lamba: ananas, sapka: can.el, bardak: arya.el };
  kafes.style.transformOrigin = ananas.style.transformOrigin = lamba.style.transformOrigin = kafesBos.style.transformOrigin = kafesKus.style.transformOrigin = '50% 0';
  spagetti.style.transformOrigin = perde.style.transformOrigin = '50% 0';

  const kart = {} as Record<Esya, HTMLButtonElement>;
  for (const e of SIRA) kart[e] = s.kartEkle(e, ETIKET[e], e, false);

  // ───── oyun ─────
  const tamam = new Set<Esya>(), yanlis = new Map<Esya, number>(); let olmaz = 0;
  const yerBul = (x: number, y: number): Esya | null => {
    let en: Esya | null = null, az = Math.max(90, 30 / s.oran);
    for (const e of SIRA) { const u = uzaklik(YER[e].alan, x, y); if (u < az) { az = u; en = e; } }
    return en;
  };
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (h) => { const e = h.closest<HTMLElement>('.kartlar button')?.dataset.ad as Esya | undefined; return e && !tamam.has(e) ? e : null; },
    cizim: (e) => ({ ad: e, en: Math.max(s.boy * .62, YER[e as Esya].en * s.oran * (e === 'perde' ? .7 : 1)), kaynak: kart[e as Esya].querySelector('.yuz') as HTMLElement, kalk: .6 }),
    tut: () => { s.sahne.classList.add('tutuyor'); for (const e of SIRA) hedefler[e].classList.toggle('hedef', !tamam.has(e)); },
    ust: (e, x, y) => {
      const yer = e ? yerBul(x, y) : null; for (const a of SIRA) hedefler[a].classList.toggle('ustunde', a === yer);
      if (!e) s.sahne.classList.remove('tutuyor');
    },
    birak: (e, x, y, u) => { const yer = yerBul(x, y); if (!yer) void u.don(); else if (yer === e) void dogru(yer, u); else void ters(e as Esya, yer, u); },
    bos: (h, x, y) => {
      const yer = yerBul(x, y), e = h.closest<HTMLElement>('.kartlar button')?.dataset.ad as Esya | undefined;
      if (e) { efekt('gul1'); return; }
      if (yer) void oyna(yer);
      efekt('al'); s.cagir();
    },
  });
  /** Dokunulan şey sallanır, dokunulan çocuk zıplar. */
  async function oyna(e: Esya): Promise<void> {
    if (e === 'sapka') { efekt('hop'); await can.zipla(80); return; }
    if (e === 'bardak') { efekt('hop', 1.2); await arya.zipla(80); return; }
    const r = e === 'fanus' ? (tamam.has(e) ? kafesKus : kafes) : e === 'perde' ? (tamam.has(e) ? perde : spagetti) : tamam.has(e) ? lamba : ananas;
    if (e === 'fanus') efekt(tamam.has(e) ? 'kus' : 'su');
    await s.biter(salla(r, 7, 500, 2));
  }
  const salla = (r: HTMLElement, a: number, ms: number, n: number): Animation => r.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${a}deg)` }, { transform: `rotate(${-a}deg)` }, { transform: 'rotate(0)' }], { duration: ms, iterations: n, easing: 'ease-in-out' });

  async function dogru(e: Esya, u: Ucan): Promise<void> {
    tamam.add(e); hedefler[e].classList.remove('hedef', 'ustunde');
    const b = kart[e]; b.classList.remove('sira'); b.classList.add('tamam'); s.tikKoy(b); u.kaldir(); (b.querySelector('.yuz') as HTMLElement).classList.remove('tutuldu');
    const son = tamam.size === SIRA.length, soz = s.anlat('m-' + e); if (son) s.bitti = true;
    if (e === 'fanus') {
      goster(fanus); fanus.animate([{ transform: 'translateY(-60px)' }, { transform: 'scale(1.08,.9)', offset: .7 }, { transform: 'none' }], 260); efekt('birak');
      await s.bekle(200); goster(kafes, false); goster(kafesBos); goster(balik); efekt('hop', 1.2); void s.biter(salla(kafesBos, 8, 420, 2));
      await firlat(s, balik, 55, 340, 620, 190, 120, .7); goster(balik, false); goster(fanus, false); goster(fanusDolu); efekt('su');
      fanusDolu.animate([{ transform: 'scale(1.14,.86)' }, { transform: 'scale(.95,1.08)', offset: .5 }, { transform: 'none' }], 420);
      await s.bekle(650); goster(kafesBos, false); goster(kafesKus); efekt('kus'); await s.biter(salla(kafesKus, 9, 420, 2));
    } else if (e === 'perde') {
      void firlat(s, spagetti, 2367 - 857, 170, 700, 260, 200, .2).then(() => { goster(spagetti, false); goster(makarna); efekt('lap'); makarna.animate([{ transform: 'scale(1.3,.5)' }, { transform: 'scale(.9,1.2)', offset: .5 }, { transform: 'none' }], 380); });
      goster(perde); efekt('cark'); await s.biter(perde.animate([{ transform: 'scaleY(.1)' }, { transform: 'scaleY(1.06)', offset: .7 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' })); await s.bekle(400);
    } else if (e === 'lamba') {
      goster(ananas, false); goster(meyve); efekt('hop'); void s.biter(meyve.animate([{ transform: 'translate(0,-140px)' }, { transform: 'translate(-70px,-230px)', offset: .4 }, { transform: 'none', offset: .85 }, { transform: 'scale(1.08,.92)', offset: .92 }, { transform: 'none' }], { duration: 620 })).then(() => efekt('birak'));
      goster(lamba); void s.biter(salla(lamba, 10, 520, 2)); await s.bekle(500); efekt('cark'); lamba.classList.add('yanik'); await s.bekle(500);
    } else {
      const k = e === 'sapka' ? can : arya, p = e === 'sapka' ? cizme : saksi; k.poz('guler'); efekt('hop'); goster(p);
      const bas: Nokta = e === 'sapka' ? [1215 - 915, 705 - 1330] : [1865 - 857, 1098 - 779];
      p.animate([{ transform: `translate(${bas[0]}px,${bas[1]}px) rotate(${e === 'sapka' ? 170 : -20}deg)` }, { transform: `translate(${bas[0] * .5}px,${Math.min(bas[1], 0) - 260}px) rotate(${e === 'sapka' ? 60 : 180}deg)`, offset: .45 }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' }).finished.then(() => { if (!s.yasiyor) return; efekt(e === 'sapka' ? 'gum' : 'birak'); if (e === 'sapka') goster(cizmeGolge); }).catch(() => {});
      await k.git([k.x, k.y], 480, k.y - 130); k.yere('tamam'); efekt(e === 'sapka' ? 'gul1' : 'gul2'); await s.bekle(500);
    }
    if (!son) return;
    await soz; efekt('yasasin'); const soz2 = s.anlat('m-bitti'); void s.biter(salla(kafesKus, 9, 420, 2));
    await Promise.all([can.zipla(140), s.bekle(90).then(() => arya.zipla(140))]); await Promise.all([can.zipla(110), arya.zipla(110)]); s.tamamla(); await soz2;
  }
  /** Yanlış eşya bir an orada durur: çizmeli Can'ın başında fanus, pencerede bardak… */
  async function ters(e: Esya, yer: Esya, u: Ucan): Promise<void> {
    const y = YER[yer], n = (yanlis.get(e) ?? 0) + 1; yanlis.set(e, n);
    const soz = s.anlat(n < 2 ? 'm-olmaz' + (olmaz++ % 2 + 1) : 'm-ipucu-' + e, n >= 2); efekt('hop', .9);
    await u.git(y.as[0], y.as[1], 1, 140);
    if (yer === 'sapka') void can.zipla(60); if (yer === 'bardak') void arya.zipla(60);
    s.sonra(150, () => efekt(yer === 'bardak' ? 'gul2' : 'gul1'));
    await s.biter(u.ic.animate([{ rotate: '0deg' }, { rotate: '12deg' }, { rotate: '-12deg' }, { rotate: '0deg' }], { duration: 380, iterations: 2 })); await u.don(380); await soz;
    if (n < 2 || tamam.has(e) || tutucu.tutulan) return;
    const g = hedefler[e]; g.classList.add('ipucu'); s.sonra(2050, () => g.classList.remove('ipucu'));
    if (n >= 3) { const k = kutu(kart[e]), [ax, ay, aw, ah] = YER[e].alan; void s.elGoster([k.x + k.w / 2, k.y + k.h / 2], s.ekranda(ax + aw / 2, ay + ah / 2)); }
  }
  s.cagir = () => { if (!tutucu.tutulan) s.sirayla(SIRA.filter((e) => !tamam.has(e)).map((e) => kart[e])); };
  return async () => {
    for (const [r, ms] of [[kafes, 2600], [ananas, 3100]] as const) r.animate([{ transform: 'rotate(-2.5deg)' }, { transform: 'rotate(2.5deg)' }, { transform: 'rotate(-2.5deg)' }], { duration: ms, iterations: Infinity, easing: 'ease-in-out' });
    s.cagir(); await s.anlat('m-basla', true);
  };
}
export const mutfak: Tanim = { ad: 'Ters Mutfak', klasor: 'mutfak', fon: 'fon', W: 2720, H: 1530, kart: 5, ust: .6, kur };
