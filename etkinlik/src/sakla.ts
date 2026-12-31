import { efekt } from './ses';
import { belir, golgeKoy, Kisi, salla, Tutucu, uzaklik, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Ayıcığı Sakla (3 yaş): saklayan çocuk, arayan Mino. Ayıcık nereye konursa anlatıcı yerini söyler: içinde, üstünde,
 * altında. İki saklambaçtan sonra ayıcığın uykusu gelir; bu kez çocuk söylenen yere koyar.
 */
type Yer = 'kutu-ic' | 'masa-ust' | 'masa-alt' | 'yatak-ust' | 'yatak-alt';
/** Ayıcığın oturduğu nokta, ön sırası, bırakma alanı ve Mino'nun bakarken durduğu yer. */
const YERLER: Record<Yer, { x: number; y: number; z: number; alan: number[]; mino: number; egil: boolean }> = {
  'kutu-ic': { x: 570, y: 1195, z: 210, alan: [330, 780, 480, 480], mino: 900, egil: false },
  'masa-ust': { x: 1176, y: 866, z: 230, alan: [900, 540, 550, 330], mino: 1560, egil: false },
  'masa-alt': { x: 1176, y: 1240, z: 190, alan: [920, 930, 510, 370], mino: 1600, egil: true },
  'yatak-ust': { x: 2010, y: 868, z: 230, alan: [1640, 480, 740, 370], mino: 1480, egil: false },
  'yatak-alt': { x: 1980, y: 1240, z: 190, alan: [1620, 930, 740, 360], mino: 1440, egil: true },
};
const HEPSI = Object.keys(YERLER) as Yer[], EV = { x: 1400, y: 1450 }, KAPI = { x: 880, y: 1440 };
/** Uyku turunda sırayla istenen yerler. */
const ISTEK: Yer[] = ['masa-alt', 'kutu-ic', 'yatak-ust'];

function kur(s: Sayfa): () => Promise<void> {
  const koy = (ad: string, x: number, y: number, z: number, o = 1): HTMLImageElement => { const [w, h] = s.olcu(ad); return s.koy(ad, x - w * o / 2, y - h * o, o, z); };
  golgeKoy(s, 570, 1286, 540, 70); golgeKoy(s, 1176, 1284, 600, 80); golgeKoy(s, 1969, 1290, 880, 90);
  const mobilya: Record<string, HTMLElement[]> = { kutu: [koy('kutu-arka', 570, 1290, 200, .96), koy('kutu-on', 570, 1290, 220, .96)], masa: [koy('masa', 1176, 1290, 205, .88)], yatak: [koy('yatak', 1969, 1300, 205)] };
  const [aw, ah] = s.olcu('ayicik'), ayi = s.koy('ayicik', EV.x - aw / 2, EV.y - ah, 1, 700), mino = new Kisi(s, 'mino', ['sayar', 'arar', 'egilir', 'sasar', 'buldu'], 1); mino.golgeli(260); mino.poz('sayar'); mino.koy(KAPI.x, KAPI.y, 650);
  const kullanilan = new Set<Yer>(); let mesgul = true, tur = 0, yanlis = 0, saklanan: Yer | null = null, cagirdi = false, gosterdi: () => void = () => {}, kapida: Promise<void> = Promise.resolve();
  const ayiKoy = (y: Yer | null): void => { const q = y ? YERLER[y] : { ...EV, z: 700 }; if (ayi.parentElement !== s.sahne) s.sahne.append(ayi); Object.assign(ayi.style, { bottom: 'auto', animation: '', left: q.x - aw / 2 + 'px', top: q.y - ah + 'px', zIndex: String(q.z) }); };
  /** Mino bir yere bakar; orada değilse şaşırır. */
  async function ara(y: Yer, var_: boolean): Promise<void> {
    const q = YERLER[y]; mino.poz('arar'); const kos = s.her(170, () => efekt('kos', .5)); mino.el.style.scale = q.mino < mino.x ? '-1 1' : '1 1'; await mino.git([q.mino, KAPI.y], 620); clearInterval(kos); if (!var_ && cagirdi) return;
    mino.el.style.scale = q.x < q.mino ? '-1 1' : '1 1'; mino.yere(q.egil ? 'egilir' : 'arar', false); const z = s.anlat((var_ ? 'sa-var-' : 'sa-yok-') + y); if (var_) { await s.bekle(450); return; }
    const isaret = new Promise<void>((r) => { gosterdi = r; }); await Promise.race([s.bekle(620), isaret]); if (!cagirdi) { mino.yere('sasar'); await Promise.race([z, isaret]); }
  }
  async function saklandi(y: Yer, u: Ucan): Promise<void> {
    mesgul = true; const q = YERLER[y]; await u.git(q.x, q.y - ah / 2, 1, 160); u.kaldir(); ayiKoy(y); kullanilan.add(y); efekt('lap'); ayi.animate([{ scale: '1.1 .86' }, { scale: '.96 1.06' }, { scale: '1' }], { duration: 300 }); await kapida; await s.anlat('sa-' + y);
    // Önce yanlış yere bakar. Çocuk beklemek istemezse ayıcığın yerine dokunur, Mino hemen oraya koşar.
    saklanan = y; cagirdi = false; const bosyer = HEPSI.filter((h) => h.split('-')[0] !== y.split('-')[0]); await ara(bosyer[(tur * 2 + 1) % bosyer.length], false); if (!s.yasiyor) return; saklanan = null; await ara(y, true);
    // Bulunan ayıcık Mino'nun başına oturur, onunla zıplayıp yürür.
    mino.yere('buldu'); mino.el.append(ayi); Object.assign(ayi.style, { left: -aw / 2 + 20 + 'px', top: 'auto', bottom: '560px', zIndex: '1', animation: 'none' }); efekt('yasasin', 1.1); await mino.zipla(90); tur++; const son = tur >= 2; s.soru = son ? 'sa-koy-' + ISTEK[0] : 'sa-bir-daha';
    // Ayıcık başından atlar, yerine döner; Mino kapıya yürürken çocuk oynamaya başlayabilir.
    ayiKoy(null); const h0 = mino.x - EV.x, h1 = KAPI.y - 560 - EV.y; efekt('hop'); await s.biter(ayi.animate([{ transform: `translate(${h0}px,${h1}px)` }, { transform: `translate(${h0 / 2}px,${h1 - 120}px) rotate(-14deg)` }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' })); efekt('in');
    mesgul = false; s.cagir(); const z = s.anlat('sa-buldum'), bosta = (): boolean => !mesgul && !tutucu.tutulan && s.soru === (son ? 'sa-koy-' + ISTEK[0] : 'sa-bir-daha');
    kapida = (async () => { mino.poz('arar'); mino.el.style.scale = '1 1'; await mino.git([KAPI.x, KAPI.y], 520); mino.yere(son ? 'buldu' : 'sayar', false); })(); await Promise.all([kapida, z]);
    if (!bosta()) return; if (!son) { await s.anlat('sa-bir-daha', true); return; } await s.anlat('sa-uyku'); if (bosta()) await s.anlat('sa-koy-' + ISTEK[0], true);
  }
  async function uyku(y: Yer, u: Ucan): Promise<void> {
    const i = tur - 2, istenen = ISTEK[i], q = YERLER[y]; mesgul = true; await u.git(q.x, q.y - ah / 2, 1, 160); u.kaldir(); ayiKoy(y); efekt('lap'); const soz = s.anlat('sa-' + y);
    if (y === istenen) {
      yanlis = 0; s.tikSahne(q.x + 150, q.y - ah, 150).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' }); void mino.zipla(70, 'buldu'); await soz; tur++;
      if (tur - 2 === ISTEK.length) { s.bitti = true; efekt('horul'); const z = s.anlat('sa-bitti'); ayi.animate([{ scale: '1' }, { scale: '1.05 .94' }, { scale: '1' }], { duration: 1500, iterations: 3 }); await s.bekle(1700); s.tamamla(); await z; return; }
      const n = tur; s.soru = 'sa-koy-' + ISTEK[tur - 2]; await s.bekle(150); ayiKoy(null); belir(ayi); mesgul = false; s.cagir(); await s.anlat('sa-degil-' + istenen); if (tur === n && !mesgul) await s.anlat('sa-koy-' + ISTEK[tur - 2], true); return;
    }
    // Yanlış yerde uyuyamaz: ayıcık oradan hoplayıp geri gelir, ses yerini yeniden söyler.
    yanlis++; mino.yere('sasar', false); await s.bekle(520); efekt('boing'); await s.biter(ayi.animate([{ transform: 'none' }, { transform: `translate(${(EV.x - q.x) / 2}px,${-380}px) rotate(200deg)` }, { transform: `translate(${EV.x - q.x}px,${EV.y - q.y}px) rotate(360deg)` }], { duration: 620, easing: 'ease-in-out' })); ayiKoy(null); mino.yere('arar', false); mesgul = false; s.cagir(); await soz; if (mesgul || tutucu.tutulan) return;
    if (yanlis >= 2) { const h = YERLER[istenen]; void s.elGoster(s.ekranda(EV.x, EV.y - ah / 2), s.ekranda(h.x, h.y - ah / 2)); } await s.anlat('sa-koy-' + istenen, true);
  }
  const bul = (x: number, y: number): Yer | null => { let en: Yer | null = null, az = 90; for (const k of HEPSI) { const u = uzaklik(YERLER[k].alan, x, y); if (u < az) { az = u; en = k; } } return en; };
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => (!mesgul && Math.abs(x - EV.x) < aw / 2 + 60 && y > EV.y - ah - 60 ? 'ayicik' : null),
    cizim: () => ({ ad: 'ayicik', en: aw * s.oran, kaynak: ayi, kalk: .6 }),
    tut: () => s.sahne.classList.add('tutuyor'), ust: (a) => { if (!a) s.sahne.classList.remove('tutuyor'); },
    birak: (_, x, y, u) => { const k = bul(x, y); if (!k) void u.don(); else if (tur >= 2) void uyku(k, u); else if (kullanilan.has(k)) void u.don().then(() => s.anlat('sa-baska')); else void saklandi(k, u); },
    bos: (_, x, y) => {
      if (Math.abs(x - mino.x) < 160 && y > mino.y - 520) { efekt('miyav'); if (!mesgul) mino.yere(tur < 2 ? 'sayar' : 'buldu', false); else mino.poz(mino.simdi).animate([{ scale: '1.05 .93' }, { scale: '.98 1.04' }, { scale: '1' }], { duration: 280 }); return; }
      const k = bul(x, y); if (!k) return; const m = k.split('-')[0]; efekt('kapi'); mobilya[m].forEach((r) => salla(r, 1.6, 360)); if (saklanan?.split('-')[0] === m) { salla(ayi, 8, 420); cagirdi = true; gosterdi(); }
    },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla([ayi]); };
  s.elYolu = () => { if (mesgul) return null; const h = YERLER[tur >= 2 ? ISTEK[tur - 2] : (['masa-alt', 'kutu-ic', 'yatak-ust'] as Yer[]).find((k) => !kullanilan.has(k))!]; return [[EV.x, EV.y - ah / 2], [h.x, h.y - ah / 2]]; };
  return async () => { mesgul = false; await s.giris('sa-basla', 'sa-1'); };
}
export const sakla: Tanim = { ad: 'Ayıcığı Sakla', klasor: 'sakla', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .85, bitisUst: true, kur };
