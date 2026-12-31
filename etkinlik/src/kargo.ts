import { efekt } from './ses';
import { belir, golgeKoy, Kisi, kutu, salla, Tutucu, uzaklik, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Asansörlü Kargo: Emre paketleri tarife göre kapılara götürür (kat, sağ–sol, altında, karşısında).
 * Yanlış kapıyı şaşkın komşu açar; kimin nerede oturduğunu görmek sonraki tarife yarar.
 */
type Komsu = 'arda' | 'lokum' | 'mino' | 'kino' | 'kedi' | 'bulut';
/** KAT: katın alt çizgisi, DUVAR: duvarın yere değdiği çizgi (kapı eşiği), YER: koridorda yürünen çizgi. */
const KAT = [490, 981, 1464], DUVAR = [417, 900, 1399], YER = [462, 948, 1440], SOL = 860, SAG = 1860, ORTA = 1360, KO = .358;
const KAPI: Record<Komsu, [number, number, string]> = { arda: [SOL, 0, 'bal'], mino: [SAG, 0, 'atki'], lokum: [SOL, 1, 'firca'], kino: [SAG, 1, 'dondurma'], kedi: [SOL, 2, 'yumak'], bulut: [SAG, 2, 'havuc'] };
const KOMSULAR = Object.keys(KAPI) as Komsu[], SIRA: Komsu[] = ['arda', 'lokum', 'kino', 'mino', 'kedi', 'bulut'];

function kur(s: Sayfa): () => Promise<void> {
  s.elNesne = () => (mesgul || n ? [] : [yuk]);
  const kapi = {} as Record<Komsu, { el: HTMLDivElement; kapali: HTMLImageElement; bos: HTMLImageElement; mutlu: HTMLImageElement }>;
  for (const k of KOMSULAR) {
    const [x, kat] = KAPI[k], el = document.createElement('div'), [w, h] = s.olcu(k), g = w * KO, y = h * KO;
    Object.assign(el.style, { left: x - g / 2 + 'px', top: DUVAR[kat] + 30 * KO - y + 'px', width: g + 'px', height: y + 'px', zIndex: '10', transformOrigin: '50% 100%' }); s.sahne.append(el);
    const c = (ad: string): HTMLImageElement => { const r = s.resim(ad, el); Object.assign(r.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' }); return r; };
    kapi[k] = { el, bos: c(k), mutlu: c(k + '-mutlu'), kapali: c('kapi') };
  }
  const goster = (k: Komsu, d: 'kapali' | 'bos' | 'mutlu'): void => { const q = kapi[k]; q.mutlu.style.opacity = d === 'mutlu' ? '1' : '0'; q.bos.style.opacity = d === 'bos' ? '1' : '0'; q.kapali.style.opacity = d === 'kapali' ? '1' : '0'; };
  for (const k of KOMSULAR) goster(k, 'kapali');
  // Kat koridorlarının eşyaları; parlamaz, yalnız süs.
  const tel = matchMedia('(min-aspect-ratio: 19/10)').matches;
  for (const [ad, x, y, h] of [['cicek', 505, 440, 235], ['saat', 2230, 372, 130], ['tablo', tel ? 225 : 400, 790, 190], ['bisiklet', 2270, 925, 205], ['ayakkabilik', 480, 1424, 165], ['semsiye', 2215, 1424, 220], ['bisiklet', 2640, 440, 205], ['semsiye', 20, 925, 220], ['cicek', 2640, 925, 235], ['cicek', 20, 1424, 235], ['ayakkabilik', 2662, 1424, 165]] as [string, number, number, number][]) {
    const [w0, h0] = s.olcu(ad), o = h / h0; if (ad !== 'saat' && ad !== 'tablo') { const en = w0 * o * ({ cicek: .62, semsiye: .95, bisiklet: .88, ayakkabilik: 1.08 }[ad] ?? .8); golgeKoy(s, x, y - 1, en, 4, Math.min(.27, 42 / en)); } s.koy(ad, x - w0 * o / 2, y - h, o, 5);
  }
  const [aw, ah] = s.olcu('asansor'), AO = 424 / ah, kabin = s.koy('asansor', ORTA - aw * AO / 2, KAT[2] - 424, AO, 4);
  const EL = 'yilan/zipzip-sevinir', EO = 262 / s.olcu('emre-dur')[1], emre = new Kisi(s, 'emre', ['dur', 'yuru', EL], { dur: EO, yuru: EO, [EL]: 262 / s.olcu(EL)[1] }); emre.golgeli(170, 0, 4).poz('dur'); emre.koy(ORTA, KAT[2] - 34, 50);
  // Paket, Zıpzıp'ın avuçlarında durur; verince iki elini sallar.
  const yuk = document.createElement('div'); emre.el.append(yuk); Object.assign(yuk.style, { position: 'absolute', left: '-105px', top: '-396px', width: '210px', height: '168px' });
  const yr = s.resim('bal', yuk); for (const k of KOMSULAR) s.resim(KAPI[k][2]);
  Object.assign(yr.style, { position: 'absolute', left: '0', bottom: '0', width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%' });
  let n = 0, kat = 2, mesgul = true, yanlis = 0; const verilen = new Set<Komsu>();
  const paket = (): string => KAPI[SIRA[n]][2], soru = (): string => 'kr-' + paket();
  const yukle = (): void => { yr.src = '../assets/etkinlik/kargo/' + paket() + '.webp'; yuk.style.visibility = 'visible'; emre.poz('dur'); belir(yr); efekt('hop', 1.2); };
  const kapiBul = (x: number, y: number): Komsu | null => { let en: Komsu | null = null, az = 90; for (const k of KOMSULAR) { const u = uzaklik([KAPI[k][0] - 130, KAT[KAPI[k][1]] - 410, 260, 420], x, y); if (u < az) { az = u; en = k; } } return en; };

  const asansor = async (yeni: number): Promise<void> => {
    if (yeni === kat) return;
    const d = KAT[kat] - KAT[yeni], ms = 240 + Math.abs(yeni - kat) * 260; efekt('cark', .8); kat = yeni;
    kabin.style.top = KAT[kat] - 424 + 'px'; void s.biter(kabin.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' }));
    emre.koy(ORTA, KAT[kat] - 34, 50); await s.biter(emre.el.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' })); efekt('tik', 1.4);
  };
  const yuru = async (x: number): Promise<void> => {
    const r = emre.poz('yuru'); r.style.scale = x < emre.x ? '-1 1' : '1 1';
    const say = s.her(170, () => efekt('lap', 1.5)), a = emre.el.animate([{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 260, iterations: Infinity });
    await emre.git([x, x === ORTA ? KAT[kat] - 34 : YER[kat]], Math.abs(x - emre.x) * .95); a.cancel(); clearInterval(say); emre.poz(yuk.style.visibility === 'hidden' ? EL : 'dur');
  };
  async function gotur(k: Komsu): Promise<void> {
    mesgul = true; const [x, kt] = KAPI[k], yan = x < ORTA ? 1 : -1, dogru = k === SIRA[n];
    if (dogru) verilen.add(k);
    await asansor(kt); await yuru(x + yan * 215); efekt('kapi'); salla(kapi[k].el, 1.5, 260); await s.bekle(300);
    if (dogru) {
      yuk.style.visibility = 'hidden'; emre.poz(EL); goster(k, 'mutlu'); efekt('yasasin', 1.15); s.tikSahne(x + 120, KAT[kt] - 40, 120).style.zIndex = '60';
      void s.biter(kapi[k].el.animate([{ transform: 'scale(1.05,.95)' }, { transform: 'scale(.97,1.06)' }, { transform: 'none' }], { duration: 340 }));
      const soz = s.anlat('kr-' + k); void emre.zipla(60); n++; yanlis = 0; const bu = n;
      if (n === SIRA.length) {
        s.bitti = true; await soz; efekt('yasasin'); const son = s.anlat('kr-bitti');
        KOMSULAR.forEach((q, i) => s.sonra(i * 90, () => void kapi[q].el.animate([{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], { duration: 260, iterations: 4 })));
        await yuru(ORTA); await emre.zipla(90); await emre.zipla(90); s.tamamla(); await son; return;
      }
      s.sonra(420, () => void yuru(ORTA).then(() => { yukle(); mesgul = false; })); await soz; await s.bekle(120); if (n !== bu || s.bitti) return; if (!tutucu.tutulan) await s.anlat(soru(), true); else s.soru = soru();
      return;
    }
    yanlis++; goster(k, 'bos'); efekt('kos', 1.2); const soz = s.anlat('kr-yok-' + k); salla(kapi[k].bos, 2.2, 600); void salla(yr, 14, 700); s.sonra(500, () => efekt('gul1'));
    await Promise.all([soz, s.bekle(1500)]); goster(k, verilen.has(k) ? 'mutlu' : 'kapali'); efekt('kapi', .8); await yuru(ORTA); mesgul = false;
    await s.anlat(soru(), true); if (yanlis < 2 || mesgul || tutucu.tutulan) return;
    const g = kapi[SIRA[n]].el; g.classList.add('ipucu'); s.sonra(2050, () => g.classList.remove('ipucu'));
    if (yanlis >= 3) { const b = kutu(yuk); void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(KAPI[SIRA[n]][0], KAT[KAPI[SIRA[n]][1]] - 200)); }
  }
  const kapilar = (): HTMLElement[] => KOMSULAR.filter((k) => !verilen.has(k)).map((k) => kapi[k].el);
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => (!mesgul && Math.abs(x - emre.x) < 190 && y > emre.y - 450 && y < emre.y + 40 ? 'yuk' : null),
    cizim: () => ({ ad: paket(), en: Math.max(230 * s.oran, 74), kaynak: yuk, kalk: .6 }),
    tut: () => { s.sahne.classList.add('tutuyor'); for (const k of kapilar()) k.classList.add('hedef'); },
    ust: (e, x, y) => { const b = e ? kapiBul(x, y) : null; for (const k of KOMSULAR) kapi[k].el.classList.toggle('ustunde', k === b); if (!e) { s.sahne.classList.remove('tutuyor'); for (const k of KOMSULAR) kapi[k].el.classList.remove('hedef'); } },
    birak: (_, x, y, u: Ucan) => { const k = kapiBul(x, y); if (!k || verilen.has(k)) { void u.don(); return; } void u.don(160).then(() => { if (!mesgul) void gotur(k); }); },
    bos: (_, x, y) => { const k = kapiBul(x, y); if (k && !mesgul && !verilen.has(k)) void gotur(k); else if (k) { efekt('kapi', 1.2); salla(kapi[k].el, 2); } else { efekt('al'); s.cagir(); } },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) { const r = yuk; r.classList.remove('cagri'); void r.offsetWidth; r.classList.add('cagri'); s.sonra(260, () => { if (!mesgul && !tutucu.tutulan) s.sirayla(kapilar()); }); } };
  return async () => {
    yukle(); void emre.zipla(60); mesgul = false; s.cagir(); await s.anlat('kr-basla'); if (n === 0 && !tutucu.tutulan && !mesgul) await s.anlat(soru(), true); else if (n === 0) s.soru = soru();
  };
}
export const kargo: Tanim = { ad: 'Asansörlü Kargo', klasor: 'kargo', fon: 'fon', W: 2720, H: 1530, kart: 0, boyTam: true, bitisUst: true, tekrarAlt: true, kur };
