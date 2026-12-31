// Minik Doktor vakalarının ortak etkileri (yalnız kod: çizim üretmez, var olan çizimi canlandırır). Hepsi transform ve
// saydamlıkla çalışır; kurulum anında bir kez hazırlanır, oyun sırasında yeni katman ya da filtre istemez.
// Şimdilik "Mino'nun Kurabiyeli Dişleri" (dis/) kullanır; "Dikenli Pati"deki (vaka/sahne.ts) eşleriyle aynı kurallar.
import { SAHNE, type Kutu, type Nokta } from './veri';

const el = <K extends keyof HTMLElementTagNameMap>(etiket: K, sinif: string): HTMLElementTagNameMap[K] => { const e = document.createElement(etiket); e.className = sinif; return e; };

/** 3×3 komşu ortalaması (dışarısı 0). Önce satır, sonra sütun toplanır: sonuç aynı, vaka açılırken ekranı tutan iş dörtte bire iner. */
export function yumusat(b: Float32Array, g: number, y: number): Float32Array<ArrayBuffer> {
  const satir = new Float32Array(b.length), a = new Float32Array(b.length);
  for (let yy = 0; yy < y; yy++) for (let xx = 0, i = yy * g; xx < g; xx++, i++) satir[i] = (xx ? b[i - 1] : 0) + b[i] + (xx < g - 1 ? b[i + 1] : 0);
  for (let yy = 0; yy < y; yy++) for (let xx = 0, i = yy * g; xx < g; xx++, i++) a[i] = ((yy ? satir[i - g] : 0) + satir[i] + (yy < y - 1 ? satir[i + g] : 0)) / 9;
  return a;
}

/**
 * Elde tutulan aletin gölgesi: çizimin silueti küçük bir tuvale bir kez çizilir ve yumuşatılır; ekranda büyütülerek durur
 * (her karede filtre yok). `.vk-golge` sınıfıyla neredeyse saydam bekler; görünürlüğünü ele alınma animasyonu verir.
 */
export function golgeYap(r: HTMLImageElement, g: number, y: number, kucult = 7, tur = 2, koyu = 0.3): HTMLCanvasElement {
  const c = el('canvas', 'vk-golge'); c.width = Math.max(8, Math.round(g / kucult)); c.height = Math.max(8, Math.round(y / kucult));
  c.style.width = g + 'px'; c.style.height = y + 'px';
  const x = c.getContext('2d', { willReadFrequently: true })!;
  if (!r.naturalWidth) return c;
  x.drawImage(r, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height);
  let a = new Float32Array(c.width * c.height);
  for (let i = 0; i < a.length; i++) a[i] = d.data[i * 4 + 3];
  for (let t = 0; t < tur; t++) a = yumusat(a, c.width, c.height);
  for (let i = 0; i < a.length; i++) { d.data[i * 4] = 43; d.data[i * 4 + 1] = 36; d.data[i * 4 + 2] = 64; d.data[i * 4 + 3] = Math.round(a[i] * koyu); }
  x.putImageData(d, 0, 0);
  return c;
}

/**
 * Çizimin kendi yer gölgesi var mı (ör. zıplayan pozun ayaklarının altındaki gri elips): alt beşte birde gri (doygunluğu düşük, orta
 * koyulukta) pikseller binde 4'ten çoksa var sayılır. Varsa oturma gölgesi eklenmez (çift gölge olmasın).
 */
export function kendiGolgesiVar(r: HTMLImageElement): boolean {
  const g = Math.max(8, Math.round(r.naturalWidth / 4)), y = Math.max(8, Math.round(r.naturalHeight / 4));
  const c = document.createElement('canvas'); c.width = g; c.height = y;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(r, 0, 0, g, y);
  const y0 = Math.floor(y * 0.8), d = x.getImageData(0, y0, g, y - y0).data;
  let gri = 0;
  for (let i = 0; i < d.length; i += 4) {
    const k = d[i], ye = d[i + 1], m = d[i + 2];
    if (d[i + 3] > 60 && Math.abs(k - ye) < 14 && Math.abs(ye - m) < 14 && k > 70 && k < 190) gri++;
  }
  return gri / (g * y) > 0.004;
}

/**
 * Oturma gölgesi (Barış, 26 Kasım: "üstüne tam oturtamamışsın"): karakter ya da eşya durduğu yüzeye otursun diye arkasında
 * tek, yumuşak ama kenarı belli, biraz aşağı kaymış bir siluet. Elde tutulan aletin gölgesinden (golgeYap) keskindir: dörtte bir
 * çözünürlük, tek yumuşatma. Kurulumda bir kez çizilir; katmanın (yığının) ilk çocuğu olarak eklenir, onunla birlikte gizlenir.
 */
export function oturmaGolgesi(r: HTMLImageElement | undefined, g: number, y: number, kayma: Nokta = { x: 6, y: 14 }, koyu = 0.2): HTMLCanvasElement | null {
  if (!r?.naturalWidth || kendiGolgesiVar(r)) return null;
  const c = golgeYap(r, g, y, 4, 1, koyu);
  c.className = 'vk-oturma';
  Object.assign(c.style, { left: kayma.x + 'px', top: kayma.y + 'px' });
  return c;
}

/**
 * Ekran sahneden (16:9) uzun ya da genişse kalan kenarda düz renkli boş bant kalmaz: görünümün kenarındaki pikseller
 * dışarı doğru uzar. Dört ince tuval; boyları CSS'ten (--ty, --td; vaka.css → .vk-tasma) gelir. Katmanlar alttan üste
 * verilir; kenardan bir piksel içerideki sıra alınır (kenar yumuşatmasının dışı).
 */
export function kenarUzat(gorunum: HTMLElement, katmanlar: readonly (readonly [HTMLImageElement | undefined, Kutu])[]): void {
  const kutu = el('div', 'vk-tasma');
  for (const kenar of ['ust', 'alt', 'sol', 'sag'] as const) {
    const yatay = kenar === 'ust' || kenar === 'alt';
    const c = el('canvas', 'vk-t-' + kenar); c.width = yatay ? SAHNE.g : 1; c.height = yatay ? 1 : SAHNE.y;
    const g = c.getContext('2d', { willReadFrequently: kenar === 'ust' })!;
    const yer = kenar === 'ust' || kenar === 'sol' ? 1 : (yatay ? SAHNE.y : SAHNE.g) - 2;
    for (const [r, k] of katmanlar) {
      if (!r || !r.naturalWidth) continue;
      if (yatay) { if (yer >= k.ust && yer < k.ust + k.y) g.drawImage(r, 0, Math.floor(((yer - k.ust) / k.y) * r.naturalHeight), r.naturalWidth, 1, k.sol, 0, k.g, 1); }
      else if (yer >= k.sol && yer < k.sol + k.g) g.drawImage(r, Math.floor(((yer - k.sol) / k.g) * r.naturalWidth), 0, 1, r.naturalHeight, 0, k.ust, 1, k.y);
    }
    // Üst kenarda çizgi, çerçeve ya da duvar deseni varsa 1 px şeridi dikey uzatmak kutu/şerit dikişi üretir;
    // kenar tek renk değilse üst duvarın baskın düz rengiyle doldur.
    if (kenar === 'ust') {
      try {
        const d = g.getImageData(0, 0, c.width, 1).data;
        const ornekler: [number, number, number][] = [];
        for (let i = 0; i < 32; i++) {
          const idx = Math.floor(((i + 0.5) / 32) * c.width) * 4;
          if (d[idx + 3] > 200) ornekler.push([d[idx], d[idx + 1], d[idx + 2]]);
        }
        if (ornekler.length >= 6) {
          const acik = ornekler.filter(([r, gr, b]) => r + gr + b > 260);
          const havuz = acik.length >= 4 ? acik : ornekler;
          const med = (k: 0 | 1 | 2) => { const s = havuz.map(p => p[k]).sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
          const mr = med(0), mg = med(1), mb = med(2);
          const sapma = ornekler.filter(([r, gr, b]) => Math.abs(r - mr) + Math.abs(gr - mg) + Math.abs(b - mb) > 45).length;
          if (sapma >= 3) {
            g.fillStyle = `rgb(${mr},${mg},${mb})`;
            g.fillRect(0, 0, c.width, 1);
          } else {
            // düz duvarda çizimin tanecikleri yukarı uzayınca ince dikey çizgiler oluyordu: duvar rengine yakın pikseller tek renge
            // iner, gerçek çizgi (karo arası gibi) kalır
            const satir = g.getImageData(0, 0, c.width, 1), p = satir.data;
            for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - mr) + Math.abs(p[i + 1] - mg) + Math.abs(p[i + 2] - mb) < 24) { p[i] = mr; p[i + 1] = mg; p[i + 2] = mb; p[i + 3] = 255; }
            g.putImageData(satir, 0, 0);
          }
        }
      } catch { /* cross-origin canvas */ }
    }
    kutu.append(c);
  }
  gorunum.prepend(kutu);
}

/**
 * Yıldız parçacıkları (parıltı, yıldız yağmuru): Astra'nın yıldız çizimi, baştan boyalı bir havuzdan (`.vk-yildiz-p`).
 * Havuzdaki yıldız kendi başına neredeyse saydam durur; görünürlüğünü animasyon verir.
 */
export function yildizEtkisi(yildiz: () => HTMLImageElement, sure: (ms: number) => number, tasma: { yan: number; dik: number }) {
  const yeri = (q: Nokta, aci: number, k: number) => `translate(${(q.x - 50).toFixed(1)}px, ${(q.y - 50).toFixed(1)}px) rotate(${aci.toFixed(0)}deg) scale(${k.toFixed(3)})`;
  return {
    havuz: (kati: HTMLElement, adet: number): HTMLImageElement[] => Array.from({ length: adet }, () => { const r = yildiz(); kati.append(r); return r; }),
    /** p noktasından çevreye saçılır */
    sac(havuz: HTMLImageElement[], p: Nokta, adet: number, uzaklik = 210, boy = 64) {
      for (let i = 0; i < adet; i++) {
        const r = havuz.pop(); if (!r) return;
        const a = (i / adet) * Math.PI * 2 + Math.random() * 0.6, d = uzaklik * (0.65 + Math.random() * 0.5), k = (boy * (0.7 + Math.random() * 0.6)) / 100, don = (Math.random() < 0.5 ? -1 : 1) * (140 + Math.random() * 160);
        const uc = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d };
        const geri = () => { havuz.push(r); };
        void r.animate([
          { transform: yeri(p, 0, k * 0.3), opacity: 1 },
          { transform: yeri({ x: p.x + (uc.x - p.x) * 0.85, y: p.y + (uc.y - p.y) * 0.85 }, don * 0.7, k), opacity: 1, offset: 0.55 },
          { transform: yeri({ x: uc.x, y: uc.y + 36 }, don, k * 0.5), opacity: 0 },
        ], { duration: sure(520 + Math.random() * 180), easing: 'cubic-bezier(.15,.7,.3,1)' }).finished.then(geri, geri);
      }
    },
    /** ekranın tamamına yukarıdan aşağı yağar */
    yagdir(havuz: HTMLImageElement[], adet: number) {
      for (let i = 0; i < adet; i++) {
        const r = havuz.pop(); if (!r) return;
        const x = -tasma.yan + 80 + Math.random() * (SAHNE.g + 2 * tasma.yan - 160), k = (54 + Math.random() * 70) / 100, don = (Math.random() < 0.5 ? -1 : 1) * (200 + Math.random() * 340), kay = (Math.random() - 0.5) * 220;
        const geri = () => { havuz.push(r); };
        void r.animate([
          { transform: yeri({ x, y: -90 - tasma.dik }, 0, k), opacity: 1 },
          { transform: yeri({ x: x + kay, y: SAHNE.y + tasma.dik + 110 }, don, k), opacity: 1 },
        ], { duration: sure(1150 + Math.random() * 750), delay: sure(Math.random() * 320), easing: 'cubic-bezier(.4,0,.85,.75)' }).finished.then(geri, geri);
      }
    },
  };
}

/** Zıplama (kutlamadaki hasta): çömelir, yukarı çıkar, inerken basılır. Dönme noktası ayaklardadır (50% 91%). */
export const ZIPLAMA_KARELERI: Keyframe[] = [
  // poz değişimi (veri.ts → ziplamaKaresi) çömelme anlarına denk gelir: kalkış 0,2 ve iniş 0,78
  { transform: 'translateY(0) scale(1)', easing: 'ease-in-out' },
  { transform: 'translateY(0) scale(1.045, .93)', offset: 0.2, easing: 'cubic-bezier(.2,.7,.4,1)' },
  { transform: 'translateY(-38px) scale(.99, 1.02)', offset: 0.48, easing: 'cubic-bezier(.6,0,.9,.5)' },
  { transform: 'translateY(0) scale(1.045, .93)', offset: 0.78, easing: 'ease-out' },
  { transform: 'translateY(0) scale(1)' },
];
