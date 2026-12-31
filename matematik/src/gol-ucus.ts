import './gol-ucus.css';

const kaynak = import.meta.glob<string>('../../assets/macera-ates/ates-[0-5].webp', {
  eager: true, query: '?url', import: 'default',
});
const pozlar = Array.from({ length: 6 }, (_, i) => kaynak['../../assets/macera-ates/ates-' + i + '.webp']);
type Nokta = { x: number; y: number };
const yumusak = (t: number) => t * t * (3 - 2 * t);
const yay = (t: number) => Math.sin(Math.PI * t) ** 2;

// Açık gözlü yukarı/aşağı kanat çırpışı. 4, gözleri kapalı sevinç ve dinleme pozu.
function kanat(ms: number) {
  const t = ms % 424;
  return t < 86 ? 0 : t < 147 ? 1 : t < 205 ? 2 : t < 290 ? 3 : t < 351 ? 2 : 1;
}
function yol(a: Nokta, b: Nokta, t: number): Nokta {
  const p = yumusak(t);
  const dx = b.x - a.x, dy = b.y - a.y;
  const yuksel = Math.max(0, Math.min(6.5, Math.min(a.y, b.y) - 10, Math.hypot(dx, dy) * .35));
  return { x: a.x + dx * p, y: a.y + dy * p - yuksel * Math.sin(Math.PI * p) };
}
function oge(parent: HTMLElement, sinif: string) {
  const el = document.createElement('div');
  el.className = sinif;
  parent.append(el);
  return el;
}
function oyuncu(kat: HTMLElement, sinif: string) {
  const el = oge(kat, 'pu-bocek ' + sinif);
  const kareler = pozlar.map(src => {
    const im = new Image();
    im.draggable = false;
    im.alt = '';
    im.src = src;
    el.append(im);
    return im;
  });
  let poz = -1;
  function goster(kare: number, parlaklik: number) {
    if (poz !== kare) {
      kareler[poz]?.classList.remove('pu-acik');
      kareler[kare].classList.add('pu-acik');
      poz = kare;
    }
    el.style.setProperty('--pu-isik', parlaklik.toFixed(2));
  }
  return { el, goster };
}

/** Tüm konumlar sahnenin yüzdesi. Görüntü boyutu ve iki yanağın teması aynı CSS ölçüsünü kullanır. */
export function golUcus(kat: HTMLElement, sakin: boolean) {
  const zemin = oge(kat, 'pu-ucus');
  zemin.setAttribute('aria-hidden', 'true');
  const iz = oge(zemin, 'pu-iz');
  const kiv = Array.from({ length: 9 }, (_, i) => oge(iz, i % 3 === 1 ? 'pu-yildiz' : 'pu-toz'));
  const yuva = oge(zemin, 'pu-yuva');
  const anne = oyuncu(yuva, 'pu-anne');
  const p = oyuncu(zemin, 'pu-pirpir');
  const sevinc = Array.from({ length: 5 }, () => oge(yuva, 'pu-yildiz'));
  const tercih = matchMedia('(prefers-reduced-motion: reduce)');
  let yer: Nokta = { x: 85, y: 32 };
  let kare = 0, kapali = false, dinliyor = false;
  let son: (() => void) | undefined;
  function yerlestir(el: HTMLElement, nokta: Nokta) {
    el.style.left = nokta.x + '%';
    el.style.top = nokta.y + '%';
  }
  function goster(konum: Nokta, poz: number, isik: number) {
    yer = konum;
    yerlestir(p.el, yer);
    p.goster(poz, isik);
  }
  function dur() {
    cancelAnimationFrame(kare);
    kare = 0;
    dinliyor = false;
    son = undefined;
    iz.hidden = true;
    for (const isik of sevinc) isik.hidden = true;
  }
  function kapida() {
    yuva.hidden = false;
    yerlestir(yuva, { x: 21.5, y: 35 });
    yuva.style.setProperty('--pu-ayrilik', '1.06');
    anne.goster(0, .72);
  }
  function kon(x: number, y: number) {
    dur();
    kapida();
    goster({ x, y }, 0, .55);
  }
  // Tek saat, uçuş kesilirse kalan kareler yeni konumun üstüne yazılmaz.
  function oynat(ms: number, ciz: (t: number, gecen: number) => void) {
    if (kapali) return;
    dur();
    if (sakin || tercih.matches || !Number.isFinite(ms) || ms <= 0) {
      ciz(1, 0);
      return;
    }
    const bas = performance.now();
    son = () => { dur(); ciz(1, ms); };
    function adim() {
      const gecen = performance.now() - bas;
      if (gecen >= ms) { son?.(); return; }
      ciz(gecen / ms, gecen);
      kare = requestAnimationFrame(adim);
    }
    adim();
  }
  const azalt = () => { if (tercih.matches) son?.(); };
  tercih.addEventListener('change', azalt);

  function uc(x: number, y: number, ms: number) {
    const ilk = yer, hedef = { x, y };
    kapida();
    oynat(ms, (t, gecen) => {
      if (t === 1) { goster(hedef, 5, .65); return; }
      goster(yol(ilk, hedef, t), kanat(gecen), .62 + .32 * yay(gecen / 330));
      // Aynı yolun gerisinde kalan kısa ışık izi. Birikmez, inişte kuyruğa yetişir.
      iz.hidden = false;
      const aralik = Math.min(35 / ms, .09);
      kiv.forEach((el, i) => {
        const once = t - (i + 1) * aralik;
        el.hidden = once < 0;
        if (el.hidden) return;
        const merkez = yol(ilk, hedef, once);
        merkez.y += i * .085 * Math.sin(i + gecen / 147);
        yerlestir(el, merkez);
        el.style.opacity = ((1 - i / 10) * Math.min(1, (1 - t) * 6)).toFixed(2);
      });
    });
  }

  function dinle() {
    // Tekrar dinleye art arda dokunulunca yükseldiği noktayı yeni durak sayma.
    if (dinliyor) return;
    const ilk = yer;
    kapida();
    oynat(1300, (t, ms) => {
      if (t === 1) { goster(ilk, 1, .68); return; }
      const poz = ms < 270 ? kanat(ms) : ms < 365 ? 2 : ms < 500 ? 1 : ms < 845 ? 4 : ms < 998 ? 1 : 5;
      goster({ x: ilk.x - .55 * yay(t), y: ilk.y - 1.55 * yay(t) }, poz, .5 + .47 * yay(t));
    });
    dinliyor = kare !== 0;
  }

  function kavus(x: number, y: number) {
    const ilk = yer;
    yuva.hidden = false;
    oynat(2250, (t, ms) => {
      // Önce kapıda birbirlerini görürler, sonra iki yanağı değdirip birlikte yükselirler.
      const yaklas = Math.min(1, t / .39);
      const saril = yumusak(Math.min(1, Math.max(0, (t - .19) / .2)));
      const z = Math.max(0, (t - .39) / .61);
      const hop = z < .6 ? 3.3 * yay(z / .6) : 1.2 * yay((z - .6) / .4);
      const a = yol(ilk, { x, y }, yaklas);
      a.x += .95 * yay(yaklas);
      a.y -= 2.3 * yay(yaklas) + hop;
      goster(a, yaklas < 1 ? kanat(ms) : 4, .66 + .32 * Math.min(1, hop));
      yerlestir(yuva, { x: x + (21.5 - x) * (1 - yumusak(yaklas)), y: y - (1 - yaklas) - hop });
      yuva.style.setProperty('--pu-ayrilik', (1.06 - saril * .17).toFixed(3));
      anne.goster(yaklas < .86 ? kanat(ms + 152) : 4, .72 + .24 * Math.min(1, hop));
      sevinc.forEach((el, i) => {
        const r = (t - .39 - i * .035) / .43;
        el.hidden = r <= 0 || r >= 1;
        if (el.hidden) return;
        const aci = (i - 2) * .57;
        const mesafe = .42 + .67 * (1 - (1 - r) ** 2);
        el.style.left = (50 + 100 * mesafe * Math.sin(aci)) + '%';
        el.style.top = (45 - 100 * mesafe * Math.cos(aci)) + '%';
        el.style.opacity = String(yay(r));
      });
    });
  }
  function kapat() {
    kapali = true;
    dur();
    tercih.removeEventListener('change', azalt);
    zemin.remove();
  }
  kon(85, 32);
  return { kon, uc, dinle, kavus, dur, kapat };
}
