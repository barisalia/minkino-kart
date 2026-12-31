import type { Asama, Nokta } from './rota';

export interface Izgara {
  sutun: number;
  satir: number;
  sinir: number;
}

export interface GokDefteri {
  sayfa: number;
  yollar: Nokta[][];
}

export function izgara(tur: Asama): Izgara {
  if (tur === 'dokun') return { sutun: 5, satir: 3, sinir: 8 };
  if (tur === 'yon') return { sutun: 6, satir: 4, sinir: 12 };
  return { sutun: 8, satir: 5, sinir: 16 };
}

export const ayni = (a: Nokta, b: Nokta) => a[0] === b[0] && a[1] === b[1];

export function eklenebilir(yol: Nokta[], p: Nokta, g: Izgara) {
  return yol.length < g.sinir &&
    Number.isInteger(p[0]) && p[0] >= 0 && p[0] < g.sutun &&
    Number.isInteger(p[1]) && p[1] >= 0 && p[1] < g.satir &&
    (!yol.length || !ayni(p, yol[yol.length - 1]));
}

export function gokDefteriniOku(veri: string | null, g: Izgara): GokDefteri {
  const defter: GokDefteri = { sayfa: 0, yollar: [[], [], []] };
  if (!veri || veri.length > 2048) return defter;
  try {
    const v = JSON.parse(veri);
    if (Number.isInteger(v?.sayfa) && v.sayfa >= 0 && v.sayfa < defter.yollar.length) defter.sayfa = v.sayfa;
    defter.yollar.forEach((yol, i) => {
      if (!Array.isArray(v?.yollar?.[i])) return;
      for (const p of v.yollar[i]) {
        if (Array.isArray(p) && p.length === 2 && eklenebilir(yol, [p[0], p[1]], g)) yol.push([p[0], p[1]]);
      }
    });
  } catch { /* Kayıt yarım kaldıysa boş çizimle aç. */ }
  return defter;
}

/**
 * Hızlı sürüklemede parmağın iki bildirimi arasında kalan yıldızları da sırayla yakala.
 * Noktalar bir hücre aralığı birimiyle ifade edilir. Köşeye yakın geçişler yan sıraya atlamaz.
 */
export function gecilenYildizlar(a: Nokta, b: Nokta, g: Izgara) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d2 = dx * dx + dy * dy;
  const secilen: { t: number; nokta: Nokta }[] = [];
  for (let y = 0; y < g.satir; y++) for (let x = 0; x < g.sutun; x++) {
    const pay = (x - a[0]) * dx + (y - a[1]) * dy;
    const t = d2 ? Math.max(0, Math.min(1, pay / d2)) : 0;
    const uzaklik = Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y);
    if (uzaklik <= .39) secilen.push({ t, nokta: [x,y] });
  }
  return secilen.sort((a, b) => a.t - b.t).map(p => p.nokta);
}

/** Her yıldız çifti için bir soru. Sadece orta sütuna çizilmişse yukarı-aşağı eşleştir. */
export function ikizPlani(yol: readonly Nokta[], g: Izgara) {
  const w = g.sutun - 1, h = g.satir - 1;
  const yatay = yol.every(([x]) => 2*x === w);
  const yansit = ([x,y]: Nokta): Nokta => yatay ? [x,h-y] : [w-x,y];
  const gorulen = new Set<string>();
  const ciftler: { kaynak: Nokta; hedef: Nokta }[] = [];
  for (const p of yol) {
    const q = yansit(p);
    if (ayni(p, q) || gorulen.has(p.join(','))) continue;
    gorulen.add(p.join(','));
    gorulen.add(q.join(','));
    ciftler.push({kaynak:p, hedef:q});
  }
  // Uzun bir çizimde sorular hem başladığı hem bittiği bölgeden gelsin.
  const adet = Math.min(g.satir - 1, ciftler.length);
  const sorular = Array.from({length: adet}, (_, i) =>
    ciftler[Math.round(i * (ciftler.length - 1) / Math.max(1, adet - 1))]);
  return { yatay, yansit, sorular, iz: yol.map(yansit) };
}
