import { efekt } from './ses';
import { belir, golgeKoy, kitapNoktasi, salla, type Sayfa, type Tanim } from './sahne';

/**
 * Kim Yardım Eder: baş, gövde ve bacaklar ayrı ayrı değişir. Resimdeki derdi çözecek mesleği çocuk bulur ve giydirir.
 * Tamamı giyilince kişi işe koşar; yanlış meslek de gelir ama işe yaramaz. Dertler bitince çocuk istediği mesleği giydirip oynar.
 */
type Is = 'itfaiye' | 'asci' | 'astro' | 'dalgic' | 'palyaco';
const ISLER: Is[] = ['itfaiye', 'palyaco', 'asci', 'dalgic', 'astro'], BOLUM = ['bas', 'ust', 'alt'] as const;
const DERT: { ad: string; is: Is; ses: string }[] = [{ ad: 'ates', is: 'itfaiye', ses: 'su' }, { ad: 'ac', is: 'asci', ses: 'ham' }, { ad: 'deniz', is: 'dalgic', ses: 'su' }, { ad: 'ay', is: 'astro', ses: 'ruzgar' }];
const ALT = 1478, O = .9;

function kur(s: Sayfa): () => Promise<void> {
  // Her parça bütün boyun tuvalindedir: baş gövdenin, gövde bacağın üstüne biner.
  const [tw, th] = s.olcu('bas-itfaiye'), en = tw * O, boy = th * O, bas0 = ALT - boy, ust = [bas0, bas0 + 534 * O, bas0 + 888 * O];
  let KX = 1780; const kisi = document.createElement('div'); Object.assign(kisi.style, { left: KX - en / 2 + 'px', top: bas0 + 'px', width: en + 'px', height: boy + 'px', zIndex: '20', transformOrigin: '50% 100%' }); s.sahne.append(kisi); const golge = golgeKoy(s, KX, ALT - 34, 560, 19);
  const kat = BOLUM.map((b, i) => {
    const el = document.createElement('div'); Object.assign(el.style, { position: 'absolute', inset: '0', zIndex: String(3 - i), transformOrigin: `50% ${[22, 55, 85][i]}%` }); kisi.append(el);
    return { el, r: ISLER.map((a) => { const r = s.resim(`${b}-${a}`, el); Object.assign(r.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0' }); return r; }) };
  });
  const sec = [1, 3, 2], [kw, kh] = s.olcu('dert-ates'), KO = 860 / kw, kart = document.createElement('div'); let KL = 420;
  Object.assign(kart.style, { left: KL + 'px', top: '455px', width: '860px', height: kh * KO + 'px', zIndex: '10' }); s.sahne.append(kart);
  const kr = DERT.flatMap((d) => ['dert-', 'oldu-'].map((o) => { const r = s.resim(o + d.ad, kart); Object.assign(r.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0' }); return r; }));
  const kartGoster = (i: number): void => kr.forEach((r, k) => { r.style.opacity = k === i ? '1' : '0'; });
  s.yerlesince = () => { KL = Math.max(s.gor.x0 + 130, Math.min(420, s.gor.x0 + 420)); kart.style.left = KL + 'px'; };
  const goster = (i: number): void => kat[i].r.forEach((r, k) => { r.style.opacity = k === sec[i] ? '1' : '0'; }); [0, 1, 2].forEach(goster); kartGoster(0);
  let n = 0, mesgul = true, dokunus = 0, serbest = false, bas: { p: number; b: number; x: number } | null = null;

  const degis = (i: number, yon: number): void => {
    const eski = kat[i].r[sec[i]]; sec[i] = (sec[i] + yon + ISLER.length) % ISLER.length; const yeni = kat[i].r[sec[i]]; goster(i);
    efekt(['tukur', 'pof', 'hop'][i], 1 + sec[i] * .07);
    eski.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-yon * 190}px) rotate(${-yon * 6}deg)` }], { duration: 170 });
    yeni.animate([{ opacity: 0, transform: `translateX(${yon * 190}px)` }, { opacity: 1, transform: `translateX(${-yon * 14}px)`, offset: .75 }, { opacity: 1, transform: 'none' }], { duration: 230 });
  };
  const bolumBul = (x: number, y: number): number => (Math.abs(x - KX) > en * .42 || y > ALT + 40 || y < ust[0] ? -1 : y < ust[1] ? 0 : y < ust[2] ? 1 : 2);
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || (s.bitti && !serbest)) return; const p = kitapNoktasi(e.clientX, e.clientY), [x, y] = s.sahnede(...p), b = bolumBul(x, y);
    if (b >= 0 && !mesgul) { bas = { p: e.pointerId, b, x: p[0] }; kat[b].el.classList.add('basili'); }
    else if (serbest) s.cagir(); else if (x > KL && x < KL + 860 && y > 440 && y < 1060) { efekt('al'); salla(kart, 1.5); if (!mesgul) void s.anlat('me-' + DERT[n].ad, true); } else if (!mesgul) s.cagir();
  });
  const son = (e: PointerEvent): void => {
    if (!bas || e.pointerId !== bas.p) return; const { b, x } = bas, dx = kitapNoktasi(e.clientX, e.clientY)[0] - x; bas = null; kat[b].el.classList.remove('basili');
    if (mesgul || e.type === 'pointercancel') return; degis(b, dx > 24 ? -1 : 1); void bak();
  };
  s.el.addEventListener('pointerup', son); s.el.addEventListener('pointercancel', son);

  async function bak(): Promise<void> {
    if (serbest) { dans(); return; }
    const d = DERT[n]; dokunus++; const a = ISLER[sec[0]];
    if (!(sec[0] === sec[1] && sec[1] === sec[2])) {
      if (dokunus % 9 === 0) { const i = sec.findIndex((q) => ISLER[q] !== d.is); if (i >= 0) { kat[i].el.classList.add('ipucu'); s.sonra(2050, () => kat[i].el.classList.remove('ipucu')); } } else if (dokunus % 3 === 0) { efekt(dokunus % 2 ? 'gul1' : 'gul2'); salla(kisi, 4, 500); }
      return;
    }
    mesgul = true; await s.bekle(230); const dogru = a === d.is; efekt(dogru ? 'yasasin' : 'hop');
    const git = KL + 620 - KX; // kişi karta koşar
    await s.biter(kisi.animate([{ transform: 'none' }, { transform: 'scale(1.06,.9)', offset: .15 }, { transform: 'translateY(-110px) scale(.97,1.06)', offset: .4 }, { transform: 'scale(1.05,.92)', offset: .65 }, { transform: 'none' }], { duration: 520 }));
    if (dogru) {
      golge.style.visibility = 'hidden'; await s.biter(kisi.animate([{ transform: 'none' }, { transform: `translate(${git * .55}px,-260px) scale(.6) rotate(-10deg)` }, { transform: `translate(${git}px,-560px) scale(.16) rotate(-24deg)` }], { duration: 520, easing: 'ease-in', fill: 'forwards' }));
      kisi.style.visibility = 'hidden'; efekt(d.ses); kartGoster(n * 2 + 1); void s.biter(kart.animate([{ transform: 'scale(1.1) rotate(2deg)' }, { transform: 'scale(.97) rotate(-1deg)' }, { transform: 'none' }], { duration: 420 }));
      const t = s.tikSahne(KL + 830, 1010, 200); await s.anlat('me-' + d.ad + '-oldu'); t.remove(); n++; dokunus = 0;
      if (n === DERT.length) {
        s.bitti = true; kisi.getAnimations().forEach((q) => q.cancel()); kisi.style.visibility = golge.style.visibility = 'visible'; const bitti = s.anlat('me-bitti'); efekt('yasasin');
        for (let k = 0; k < 6; k++) { await s.bekle(230); degis(k % 3, 1); if (k % 3 === 2) salla(kisi, 4); } await ortaya(); s.tamamla(); await bitti; mesgul = false; serbest = true; s.cagir(); return;
      }
      kartGoster(n * 2); belir(kart, 340); efekt('sayfa'); kisi.getAnimations().forEach((q) => q.cancel()); kisi.style.visibility = golge.style.visibility = 'visible'; void karistir(); await s.bekle(320); mesgul = false; await s.anlat('me-' + DERT[n].ad, true); return;
    }
    // Yanlış meslek de işe koşar; resme toslar, sallana sallana geri döner.
    void s.biter(kisi.animate([{ transform: 'none' }, { transform: `translateX(${git * .42}px) rotate(-9deg)`, offset: .25 }, { transform: `translateX(${git * .36}px) rotate(7deg) scale(1.04,.95)`, offset: .34 }, { transform: `translateX(${git * .36}px) rotate(-5deg)`, offset: .46 }, { transform: `translateX(${git * .36}px) rotate(4deg)`, offset: .58 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' }));
    golge.animate([{ transform: 'none' }, { transform: `translateX(${git * .42}px)`, offset: .25 }, { transform: `translateX(${git * .36}px)`, offset: .34 }, { transform: `translateX(${git * .36}px)`, offset: .58 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' });
    s.sonra(380, () => { efekt('gum'); salla(kart, 4); }); s.sonra(620, () => efekt('gul1')); await Promise.all([s.anlat('me-yok-' + a), s.bekle(1500)]); mesgul = false; await s.anlat('me-' + d.ad, true);
  }
  /** Dertler bitti: çocuk istediğini giydirir. Karışık kılık sallanır, tamamlanan meslek zıplayıp adını söyler. */
  function dans(): void {
    if (!(sec[0] === sec[1] && sec[1] === sec[2])) { if (++dokunus % 2 === 0) { efekt(dokunus % 4 ? 'gul1' : 'gul2'); salla(kisi, 4, 500); } return; }
    efekt('yasasin'); void s.anlat('me-ol-' + ISLER[sec[0]]); void s.biter(kisi.animate([{ transform: 'none' }, { transform: 'scale(1.06,.9)', offset: .15 }, { transform: 'translateY(-110px) scale(.97,1.06)', offset: .4 }, { transform: 'scale(1.05,.92)', offset: .65 }, { transform: 'none' }], { duration: 560 }));
  }
  /** Oyun bitince resim çekilir, Lokum sahnenin ortasına koşar: bitiş okları ayaklarını örtmez, pabuçları da değiştirilebilir. */
  async function ortaya(): Promise<void> {
    const d = KX - 1270; KX = 1270; kisi.style.left = KX - en / 2 + 'px'; golge.style.left = KX - 280 + 'px'; efekt('kos'); void s.biter(kart.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.7)', opacity: 0 }], { duration: 300, fill: 'forwards' }));
    golge.animate([{ transform: `translateX(${d}px)` }, { transform: 'none' }], 640); await s.biter(kisi.animate([0, .25, .5, .75, 1].map((q, i) => ({ transform: `translate(${d * (1 - q)}px,${i % 2 ? -46 : 0}px) rotate(${i % 2 ? -4 : 0}deg)` })), 640));
  }
  /** Parçalar yeniden karışır; hiçbiri doğru yerinde durmaz. */
  async function karistir(): Promise<void> { const d = ISLER.indexOf(DERT[n].is), f = [[2, 4, 1], [1, 3, 4], [4, 1, 2], [3, 2, 1]][n]; for (let i = 0; i < 3; i++) { sec[i] = (d + f[i] - 1 + ISLER.length) % ISLER.length; degis(i, 1); await s.bekle(90); } }
  s.cagir = () => { if (!mesgul) s.sirayla(kat.map((k) => k.el)); };
  return async () => { belir(kart, 340); void karistir(); await s.bekle(330); mesgul = false; s.cagir(); await s.anlat('me-basla'); if (!dokunus) await s.anlat('me-ates', true); else s.soru = 'me-ates'; };
}
export const meslek: Tanim = { ad: 'Kim Yardım Eder?', klasor: 'meslek', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .95, kur };
