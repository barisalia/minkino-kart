import type { Nokta } from '../vaka/veri';

/**
 * Hareketi gösteren şey aletin kendisidir: tepsideki aletin soluk bir eşi yerinden kalkar, yapılacak yere gider (14 Aralık: gezen
 * yıldızdan hangi aletin nereye gideceği anlaşılmıyordu). Yeni çizim yok; düğmenin içindeki çizim kullanılır. Düğmenin çizimi
 * yoksa (görünmez dokunma alanı) null döner, çağıran yıldızı kullanır. Dönen öğenin ortası (0, 0)'dır.
 */
export function aletGolgesi(dugme: HTMLElement, S: number): HTMLElement | null {
  const r = dugme.getBoundingClientRect();
  const kaynaklar = (dugme.matches('img, canvas') ? [dugme] : [...dugme.querySelectorAll<HTMLElement>('img, canvas')])
    .filter(x => { const c = getComputedStyle(x); return c.visibility !== 'hidden' && c.display !== 'none' && Number(c.opacity) > 0.5 && !!x.getBoundingClientRect().width && (!(x instanceof HTMLImageElement) || x.naturalWidth > 1); });
  if (!kaynaklar.length || !r.width) return null;
  const dis = document.createElement('div');
  for (const x of kaynaklar) {
    const g = x.offsetWidth, y = x.offsetHeight, k = x.getBoundingClientRect();
    if (!g || !y) continue;
    const kopya = document.createElement('canvas'), en = x instanceof HTMLImageElement ? x.naturalWidth : (x as HTMLCanvasElement).width, boy = x instanceof HTMLImageElement ? x.naturalHeight : (x as HTMLCanvasElement).height;
    if (!en || !boy) continue;
    const oran = Math.min(1, 320 / Math.max(en, boy));
    kopya.width = Math.max(1, Math.round(en * oran)); kopya.height = Math.max(1, Math.round(boy * oran));
    kopya.getContext('2d')!.drawImage(x as HTMLImageElement | HTMLCanvasElement, 0, 0, kopya.width, kopya.height);
    const c = getComputedStyle(x);
    // dönük simge (yatık termometre) dönük kalır: ortası ekrandaki ortasına, boyu kendi boyuna
    let aci = c.rotate && c.rotate !== 'none' ? c.rotate : '0deg';
    let derece = parseFloat(aci);
    if (c.transform && c.transform !== 'none') { const m = new DOMMatrix(c.transform); derece += (Math.atan2(m.b, m.a) * 180) / Math.PI; }
    // dönük bir sarmalın içindeki çizim (termometrenin göstergesi) sarmalla birlikte döner
    for (let u = x.parentElement; u && u !== dugme; u = u.parentElement) { const d = getComputedStyle(u); if (d.rotate && d.rotate !== 'none') derece += parseFloat(d.rotate); if (d.transform && d.transform !== 'none') { const m = new DOMMatrix(d.transform); derece += (Math.atan2(m.b, m.a) * 180) / Math.PI; } }
    aci = `${derece.toFixed(1)}deg`;
    const mx = (k.left + k.width / 2 - r.left - r.width / 2) / S, my = (k.top + k.height / 2 - r.top - r.height / 2) / S;
    Object.assign(kopya.style, { position: 'absolute', width: g + 'px', height: y + 'px', left: mx - g / 2 + 'px', top: my - y / 2 + 'px', rotate: aci, objectFit: c.objectFit });
    dis.append(kopya);
  }
  if (!dis.childElementCount) return null;
  const kat = document.createElement('div'); kat.className = 'vk-katman vk-hareket-ipucu vk-alet-golgesi';
  Object.assign(dis.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0', scale: '1.12', filter: 'opacity(.8)' });
  Object.assign(kat.style, { left: '0', top: '0', width: '0', height: '0', zIndex: '7', pointerEvents: 'none' });
  kat.append(dis);
  return kat;
}

/** Düğmenin soluk eşini yol boyunca gezdirir ve söndürür; eklenen öğeyi döner (çocuk dokununca çağıran kaldırır). */
export function golgeyiGezdir(dugme: HTMLElement, kat: HTMLElement, sahne: HTMLElement, S: number, yol: (bas: Nokta) => readonly Nokta[]): HTMLElement | null {
  const r = dugme.getBoundingClientRect(), s = sahne.getBoundingClientRect();
  // ipucu hareketin yalnız başını gösterir (uzun ovma yolu hızlı ve telaşlı görünmesin)
  const bas = { x: (r.left + r.width / 2 - s.left) / S, y: (r.top + r.height / 2 - s.top) / S }, noktalar = yol(bas).slice(0, 9);
  const golge = noktalar.length ? aletGolgesi(dugme, S) : null;
  if (!golge) return null;
  kat.append(golge);
  const h = golge.animate(ornekYol([bas, ...noktalar]), { duration: noktalar.length > 3 ? 2300 : 1500, easing: 'ease-in-out' });
  h.onfinish = () => golge.remove();
  return golge;
}

/** Çantadaki sıradaki aletin tepsideki yerine gidişi (masadaki tek iş). */
export function tepsiyeGosterir(sira: { kaynak: HTMLElement; goz: HTMLElement } | null, kat: HTMLElement, sahne: HTMLElement, S: number): HTMLElement | null {
  if (!sira) return null;
  const g = sira.goz.getBoundingClientRect(), s = sahne.getBoundingClientRect();
  return golgeyiGezdir(sira.kaynak, kat, sahne, S, () => [{ x: (g.left + g.width / 2 - s.left) / S, y: (g.top + g.height / 2 - s.top) / S }]);
}

/**
 * Dokunup bırakan çocuk da işi yapabilsin: alet, örnek yolunu kendisi bir kez dolaşır ve gerçek işini yapar. `adim` aletin ucunu
 * koyar; false dönerse (iş bitti, alet bırakıldı) yürüyüş durur. Her noktada kısa bir an durur ki ölçen ve bekleyen işler de olsun.
 */
export function aletiYurut(noktalar: readonly Nokta[], sure: (ms: number) => number, adim: (p: Nokta) => boolean, bitti: () => void, sonBekleme = 900): void {
  const parca: { a: Nokta; b: Nokta; bas: number; son: number }[] = [];
  let t = 0;
  for (let i = 1; i < noktalar.length; i++) {
    const a = noktalar[i - 1], b = noktalar[i], ms = Math.max(70, Math.hypot(b.x - a.x, b.y - a.y) / (i === 1 ? 1.5 : 0.9));
    parca.push({ a, b, bas: t, son: t + ms });
    t += ms + (i === 1 ? 160 : 0);
  }
  const toplam = t + sonBekleme;
  // vakaların kare saatiyle aynı (bir kare en çok 64 ms): cihaz bir an donarsa alet işini bitirmeden dönmesin (23 Aralık)
  let gecen = 0, son = performance.now();
  const kare = () => {
    const simdi = performance.now(); gecen += Math.min(64, simdi - son); son = simdi;
    const an = gecen / Math.max(0.001, sure(1000) / 1000);
    const p = parca.find(x => an <= x.son) ?? parca[parca.length - 1];
    const k = Math.max(0, Math.min(1, (an - p.bas) / (p.son - p.bas))), o = k * k * (3 - 2 * k);
    if (!adim({ x: p.a.x + (p.b.x - p.a.x) * o, y: p.a.y + (p.b.y - p.a.y) * o })) return;
    if (an < toplam) requestAnimationFrame(kare); else bitti();
  };
  if (parca.length) requestAnimationFrame(kare); else bitti();
}

/** Hastaya dokunmadan, aletin izleyeceği hareketi gösteren tek yıldız.
 * Noktalar sahne pikselidir. Başlangıç düğmenin o andaki gerçek konumudur. */
export function ornekYol(noktalar: readonly Nokta[]): Keyframe[] {
  const kareler: Keyframe[] = [];
  let yol = 0;
  for (const [i, p] of noktalar.entries()) {
    if (i) {
      const once = noktalar[i - 1];
      yol += Math.hypot(p.x - once.x, p.y - once.y);
    }
    kareler.push({ transform: 'translate3d(' + p.x + 'px,' + p.y + 'px,0)', offset: yol });
  }
  if (yol < 1) return [];
  // Önce aletin üzerinde belirir, hedefte bir an bekleyip söner.
  for (const k of kareler) k.offset = 0.12 + 0.72 * Number(k.offset) / yol;
  return [
    { ...kareler[0], offset: 0, opacity: 0 }, { ...kareler[0], opacity: 1 },
    ...kareler.slice(1, -1), { ...kareler[kareler.length - 1], opacity: 1 },
    { ...kareler[kareler.length - 1], offset: 1, opacity: 0 },
  ];
}

/** yolda bir noktada bekleme (arama, tarama, içirme gibi süre isteyen işler) */
export const dur = (p: Nokta, ms: number): Nokta[] => Array.from({ length: Math.ceil(ms / 70) + 1 }, () => p);

export function daireIzi(m: Nokta, rx: number, ry: number): Nokta[] {
  return Array.from({ length: 17 }, (_, i) => ({
    x: m.x + rx * Math.cos(i * Math.PI / 8), y: m.y + ry * Math.sin(i * Math.PI / 8),
  }));
}
