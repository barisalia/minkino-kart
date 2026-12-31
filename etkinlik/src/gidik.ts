import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, kitapNoktasi, Kisi, type Sayfa, type Tanim } from './sahne';

/**
 * Gıdıkla! (3 yaş): Arda Öğretmen uyuyakalmış. Çocuk tüyü bedeninde gezdirir; kulağı, göbeği, ayağı başka başka güldürür.
 * Önce kendi keşfeder, sonra adı söylenen yeri bulur. Üç kez bulunca Arda gülerek uyanır.
 */
type Bolum = 'kulak' | 'gobek' | 'ayak';
const BOLUM: Bolum[] = ['kulak', 'gobek', 'ayak'], SOR: Bolum[] = ['ayak', 'kulak', 'gobek'];
const AX = 1330, AY = 1250, TUY = { x: 2310, y: 560 };
/** Uyurken bölümlerin merkezi ve yarıçapı (sahnede). */
const YERI: Record<Bolum, [number, number, number]> = { kulak: [640, 890, 230], gobek: [1290, 990, 270], ayak: [2080, 1040, 230] };
/** Bir bölümün gıdıklanması için tüyün orada gezeceği yol (sahne ölçüsünde). */
const YOL = 520;

function kur(s: Sayfa): () => Promise<void> {
  golgeKoy(s, AX, AY - 40, 1560, 90, .17); const arda = new Kisi(s, 'arda', ['uyur', 'kulak', 'gobek', 'ayak', 'kalkar'], 1); arda.poz('uyur'); arda.koy(AX, AY, 200);
  const [tw, th] = s.olcu('tuy'), tuy = s.koy('tuy', TUY.x - tw / 2, TUY.y - th / 2, 1, 900); tuy.style.transformOrigin = '50% 85%';
  const bulunan = new Set<Bolum>(); let mesgul = true, tutan = -1, son: [number, number] = [0, 0], yol = 0, uzerinde: Bolum | null = null, soru = -1, yanlis = 0, hisir = 0;
  const horla = (): void => { if (arda.simdi === 'uyur' && !s.bitti && tutan < 0) { efekt('horul', .5); arda.poz('uyur').animate([{ scale: '1' }, { scale: '1.02 1.05' }, { scale: '1' }], { duration: 1500 }); } };
  s.her(5200, horla);
  const tuyKoy = (x: number, y: number): void => { Object.assign(tuy.style, { left: x - tw / 2 + 'px', top: y - th * .3 + 'px' }); };
  const eve = (): void => { const x0 = parseFloat(tuy.style.left), y0 = parseFloat(tuy.style.top); tuyKoy(TUY.x, TUY.y - th * .2); tuy.style.rotate = ''; tuy.animate([{ transform: `translate(${x0 - parseFloat(tuy.style.left)}px,${y0 - parseFloat(tuy.style.top)}px)` }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); };
  /** Gıdıklanan bölüm: Arda kıvranıp güler. */
  async function gul(b: Bolum): Promise<void> {
    mesgul = true; const dogru = soru < 0 || SOR[soru] === b; arda.yere(b, false); efekt(b === 'gobek' ? 'gum' : 'boing', .6);
    const el = arda.poz(b); el.animate(b === 'gobek' ? [{ transform: 'none' }, { transform: 'scale(1.04,.95)' }, { transform: 'scale(.97,1.05)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateX(-14px) rotate(-1.5deg)' }, { transform: 'translateX(14px) rotate(1.5deg)' }, { transform: 'none' }], { duration: 260, iterations: 7 });
    if (soru < 0) { bulunan.add(b); await s.anlat('gd-' + b); } else if (dogru) { yanlis = 0; const [x, y] = YERI[b]; s.tikSahne(x + 60, y - 260, 150).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' }); await s.anlat('gd-evet-' + b); } else { yanlis++; await s.anlat('gd-hayir-' + b); }
    if (soru < 0 && bulunan.size === BOLUM.length) { soru = 0; arda.yere('uyur', false); yol = 0; mesgul = false; await s.anlat('gd-sor-' + SOR[0], true); return; }
    if (soru >= 0 && dogru && ++soru === SOR.length) {
      s.bitti = true; birak(); arda.yere('kalkar'); efekt('yasasin', 1.1); const z = s.anlat('gd-bitti'); await s.bekle(300); void arda.zipla(40); await s.bekle(350); suzul(); await s.bekle(1050); s.tamamla(); await z; return;
    }
    arda.yere('uyur', false); yol = 0; mesgul = false;
    if (soru >= 0) { if (yanlis >= 2) { const [x, y] = YERI[SOR[soru]]; void s.elGoster(s.ekranda(TUY.x, TUY.y), s.ekranda(x, y)); } await s.anlat('gd-sor-' + SOR[soru], true); } else if (tutan < 0) s.cagir();
  }
  // Oyun bitince tüy süzülüp örtüye konar; sağ üst köşe düğmelere kalır.
  const suzul = (): void => { const dx = 590 - TUY.x, dy = 1185 - TUY.y; tuy.style.zIndex = '60'; tuy.animate([{ translate: '0px 0px', rotate: '0deg' }, { translate: `${dx * .3}px ${dy * .1}px`, rotate: '35deg', offset: .3 }, { translate: `${dx * .68}px ${dy * .3}px`, rotate: '-20deg', offset: .65 }, { translate: `${dx}px ${dy}px`, rotate: '72deg' }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' }); };
  const birak = (): void => { if (tutan < 0) return; tutan = -1; s.sahne.classList.remove('tutuyor'); eve(); };
  /** Tüy başka yere giderken bir bölümün üstünden geçebilir: yanlış yalnız orada gezdirip bırakınca sayılır. */
  const aranan = (b: Bolum): boolean => soru < 0 || SOR[soru] === b;
  const gez = (x: number, y: number): void => {
    const d = Math.hypot(x - son[0], y - son[1]); tuy.style.rotate = Math.max(-28, Math.min(28, (x - son[0]) * .7)) + 'deg'; son = [x, y]; tuyKoy(x, y); if (mesgul) return;
    const b = BOLUM.find((k) => Math.hypot(x - YERI[k][0], y - YERI[k][1]) < YERI[k][2]) ?? null; if (b !== uzerinde) { uzerinde = b; yol = 0; } if (!b) return;
    // Tüy değdikçe Arda uykusunda kıpırdanır; yeterince gezince uyanır gibi güler.
    yol += Math.min(d, 90); if (yol - hisir > 170 || yol < hisir) { hisir = yol; efekt('hisir', .5); arda.poz('uyur').animate([{ transform: 'none' }, { transform: `rotate(${b === 'ayak' ? 1.4 : -1.4}deg)` }, { transform: 'none' }], { duration: 220 }); } if (yol > YOL && aranan(b)) { yol = 0; void gul(b); }
  };
  const nokta = (e: PointerEvent): [number, number] => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || s.bitti || tutan >= 0 || !s.pencere.contains(e.target as Node)) return; const [x, y] = nokta(e);
    // Tüyü tutmak kolaydır; doğrudan Arda'ya dokunan parmağa tüy kendiliğinden gelir.
    if (Math.hypot(x - TUY.x, y - TUY.y) > 330 && !BOLUM.some((k) => Math.hypot(x - YERI[k][0], y - YERI[k][1]) < YERI[k][2] + 60)) return;
    if (!parmakYakala(e)) return; tutan = e.pointerId; son = [x, y]; yol = 0; hisir = 0; s.el.querySelector('.el')?.remove(); efekt('al'); s.sahne.classList.add('tutuyor'); gez(x, y); if (!mesgul && Math.hypot(x - TUY.x, y - TUY.y) > 330) yol = YOL * .4;
  });
  s.el.addEventListener('pointermove', (e) => { if (e.pointerId === tutan) { s.sonIs = performance.now(); gez(...nokta(e)); } });
  birakmayiDinle(s.el, (e) => { if (e.pointerId !== tutan) return; const b = uzerinde, gezdi = yol; birak(); if (e.type === 'pointerup' && !mesgul && !s.bitti && b && !aranan(b) && gezdi > YOL * .6) { yol = 0; void gul(b); } });
  s.cagir = () => { if (!mesgul && tutan < 0) s.sirayla([tuy]); };
  s.elYolu = () => { if (mesgul || tutan >= 0) return null; const [x, y] = YERI[soru < 0 ? (['gobek', 'kulak', 'ayak'] as Bolum[]).find((k) => !bulunan.has(k))! : SOR[soru]]; return [[TUY.x, TUY.y], [x, y]]; };
  return async () => { horla(); belir(tuy); mesgul = false; await s.giris('gd-basla', 'gd-1'); };
}
export const gidik: Tanim = { ad: 'Gıdıkla!', klasor: 'gidik', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, bitisUst: true, kur };
