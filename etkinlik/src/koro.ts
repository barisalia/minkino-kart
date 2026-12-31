import { efekt } from './ses';
import { dokun, golgeKoy, Kisi, type Sayfa, type Tanim } from './sahne';

/**
 * Çiftlik Korosu: hayvanlar sırayla ses verir, çocuk aynı sırayı aklında tutup dokunur. Üçüncü turda biri susar, çocuk
 * kimin söylemediğini bulur; son turda dört sesli şarkıyı çocuk yapar, koro söyler, çocuk kendi şarkısını aklından tekrarlar.
 * Yanlış hayvanın ağzından başka hayvanın sesi çıkar; şef kulaklarını kapatır.
 */
type Hayvan = 'inek' | 'koyun' | 'horoz' | 'esek' | 'kurbaga';
const HAYVAN: Hayvan[] = ['inek', 'koyun', 'horoz', 'esek', 'kurbaga'], TERS: Record<Hayvan, string> = { inek: 'miyav', koyun: 'kurbaga', horoz: 'inek', esek: 'kus', kurbaga: 'horoz' };
const TUR: Hayvan[][] = [['inek', 'horoz'], ['koyun', 'kurbaga', 'esek'], ['horoz', 'esek', 'inek', 'kurbaga'], []];
const SUS = 2, KENDI = 3, SUSAN: Hayvan = 'koyun', UZUN = 4;

function kur(s: Sayfa): () => Promise<void> {
  s.elNesne = () => (mesgul || n || i ? [] : [h[TUR[0][0]].el]); // az önce söyleyen ilk hayvana basılır
  const O = .68, YER = 1265, h = Object.fromEntries(HAYVAN.map((a) => { const q = new Kisi(s, a, ['', 'soyle'], O); q.poz(''); q.golgeli(236, 0, 8, .165); return [a, q]; })) as Record<Hayvan, Kisi>;
  const kutuk = HAYVAN.map(() => s.koy('kutuk', 0, YER - 50, 400 / s.olcu('kutuk')[0], 1100)), yer = HAYVAN.map(() => golgeKoy(s, 0, YER + 44, 424, 1090)), defne = new Kisi(s, 'defne', ['yonet', 'dinle', 'ziplar', 'kapat'], .66); defne.poz('yonet'); defne.golgeli(330);
  s.yerlesince = () => {
    const ara = Math.min(s.gor.x1 - s.gor.x0 - 40, 2560) / 5, m = (s.gor.x0 + s.gor.x1) / 2;
    HAYVAN.forEach((a, i) => { const x = m + (i - 2) * ara; h[a].koy(x, YER, 1200 + i); kutuk[i].style.left = x - 200 + 'px'; yer[i].style.left = x - 212 + 'px'; }); defne.koy(m - ara * .5, 1010, 1010);
  };
  let n = 0, i = 0, mesgul = true, yanlis = 0, yapiyor = false, sonDokunus = 0; const sarki: Hayvan[] = [];
  const otur = async (a: Hayvan, ses: string, ms = 620): Promise<void> => {
    const q = h[a]; q.poz('soyle'); efekt(ses); void s.biter(q.el.animate([{ transform: 'none' }, { transform: 'scale(1.08,.94)' }, { transform: 'scale(.97,1.07) translateY(-16px)' }, { transform: 'none' }], { duration: 380 }));
    await s.bekle(ms); q.poz('');
  };
  async function cal(): Promise<void> {
    mesgul = true; i = 0; await s.bekle(200);
    for (const a of n === KENDI ? sarki : TUR[n]) { defne.poz('yonet').animate([{ transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 300 }); h[a].el.classList.add('parlak'); await otur(a, a, 800); h[a].el.classList.remove('parlak'); await s.bekle(90); }
    defne.poz('dinle'); mesgul = false; s.sonIs = sonDokunus = performance.now(); s.soru = n === SUS ? 'ko-sus' : 'ko-sira'; if (n !== 1 || yanlis) void s.anlat(s.soru);
  }
  /** Çocuk kendi şarkısını yapar: dokunduğu hayvan söyler, dördüncüde koro şarkıyı çalar. */
  async function besteci(): Promise<void> { sarki.length = 0; yapiyor = true; defne.poz('dinle'); mesgul = false; s.cagir(); await s.anlat('ko-4', true); }
  async function ekle(a: Hayvan): Promise<void> {
    sarki.push(a); defne.el.animate([{ translate: '0 0' }, { translate: '0 -22px' }, { translate: '0 0' }], { duration: 260 }); if (sarki.length < UZUN) { void otur(a, a, 520); return; }
    yapiyor = false; mesgul = true; defne.poz('yonet'); await otur(a, a, 700); efekt('yasasin', 1.1); await s.anlat('ko-koro'); await cal();
  }
  /** Susan hayvan aranır: söyleyen hayvan alınıp yeniden söyler, susan bulununca coşar. */
  async function sustu(a: Hayvan): Promise<void> {
    mesgul = true;
    if (a !== SUSAN) { yanlis++; await otur(a, a, 700); defne.poz('kapat'); s.sonra(200, () => efekt('gul1')); await s.anlat('ko-soyledi'); await cal(); if (yanlis >= 2 && !mesgul) { const e = h[SUSAN].el; e.classList.add('ipucu'); s.sonra(2050, () => e.classList.remove('ipucu')); } return; }
    yanlis = 0; n++; defne.poz('ziplar'); void defne.zipla(70, 'ziplar'); const soz = s.anlat('ko-oldu' + n); for (let k = 0; k < 3; k++) { h[a].poz('soyle'); efekt(a, .9 + k * .15); await h[a].zipla(60 + k * 40, 'soyle'); } h[a].poz(''); s.sonra(100, () => efekt('gul2')); await soz; await besteci();
  }
  async function bas(a: Hayvan): Promise<void> {
    if (yapiyor) { void ekle(a); return; } if (n === SUS) { void sustu(a); return; }
    const sira = n === KENDI ? sarki : TUR[n];
    if (a === sira[i]) {
      i++; if (i < sira.length) { void otur(a, a, 520); return; }
      mesgul = true; await otur(a, a, 620); yanlis = 0; n++; defne.poz('ziplar'); efekt('yasasin'); void defne.zipla(70, 'ziplar');
      if (n < TUR.length) { await s.anlat('ko-oldu' + n); await s.anlat('ko-' + (n + 1)); await cal(); return; }
      // Hep bir ağızdan: kulak zarı dayanmaz.
      s.bitti = true; await s.anlat('ko-bitti'); for (const b of HAYVAN) { h[b].poz('soyle'); efekt(b); void h[b].zipla(50, 'soyle'); await s.bekle(170); }
      defne.poz('kapat'); await s.bekle(700); efekt('gul2'); efekt('gul1'); await defne.zipla(80, 'ziplar'); HAYVAN.forEach((b) => h[b].poz('')); s.tamamla(); return;
    }
    mesgul = true; yanlis++; void otur(a, TERS[a], 900); await s.bekle(160); defne.poz('kapat'); s.sonra(420, () => efekt('gul1')); await s.bekle(820); await s.anlat('ko-yok' + (yanlis % 2 + 1)); await cal();
    if (yanlis >= 2 && !mesgul && i === 0) { const e = h[sira[0]].el; e.classList.add('ipucu'); s.sonra(2050, () => e.classList.remove('ipucu')); }
  }
  dokun(s, (x, y) => {
    sonDokunus = performance.now();
    let en: Hayvan | null = null, az = 260; if (y > 560 && y < 1430) for (const a of HAYVAN) { const u = Math.abs(x - h[a].x); if (u < az) { az = u; en = a; } }
    if (!en) { efekt('al'); if (!mesgul) s.cagir(); } else if (!mesgul) void bas(en); else h[en].el.animate([{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 200 });
  });
  // Sıra akılda tutulurken hayvanlar tek tek parlamaz (yeni ezgi sanılır): hepsi birden kıpırdar.
  s.cagir = () => { if (mesgul) return; if (yapiyor) s.sirayla(HAYVAN.map((a) => h[a].el)); else HAYVAN.forEach((a) => s.sirayla([h[a].el])); };
  // Uzun süre dokunulmazsa ezgi kendiliğinden yeniden çalar.
  s.her(1000, () => { if (s.basladi && !s.bitti && !mesgul && !yapiyor && performance.now() - sonDokunus > 16000) void cal(); });
  // Sıra unutulunca hoparlör koroyu yeniden dinletir.
  s.tekrarDinle = () => { if (yapiyor) void s.anlat('ko-4'); else if (!mesgul && !s.bitti) void cal(); return true; };
  return async () => { s.acilis = 'sozlu'; void defne.zipla(40, 'yonet'); await s.anlat('ko-basla'); s.acilis = 'yok'; await cal(); };
}
export const koro: Tanim = { ad: 'Çiftlik Korosu', klasor: 'koro', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .95, kur };
