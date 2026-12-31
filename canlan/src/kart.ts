/**
 * "Nasıl çizdim?" tekrarı ve paylaşılabilir resim kartı.
 */
import { cevir, metinCevir } from '../../src/dil';
import kalemResmi from '../../assets/alfabe/kelime/kalem.webp';
import type { Cizgi } from '../../src/ui/tuval';
import { yolD } from './canlandir';
import { uzunluk } from './puan';

const NS = 'http://www.w3.org/2000/svg';
const sv = <K extends keyof SVGElementTagNameMap>(ad: K, a: Record<string, string | number> = {}) => {
  const e = document.createElementNS(NS, ad);
  for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
  return e;
};

/** Kâğıt koordinatlarında ham çizgiler ve çocuğun boyadığı gerçek maskeler. */
export function tekrarOynat(sahne: HTMLElement, cizgiler: Cizgi[], sinyal: AbortSignal): Promise<void> {
  const s = sv('svg', { viewBox: '0 0 1 1', class: 'cc-tekrar-katman', 'aria-hidden': 'true' });
  s.append(sv('rect', { width: 1, height: 1, class: 'cc-tekrar-kagit' }));
  // Hareketli parçaların dönüşümlerini taşımadan yalnız boya yüzeylerini al.
  const renkler = Array.from(sahne.querySelectorAll('.cc-canli .cc-boya-resim'), (resim) => {
    const iz = resim.cloneNode(true) as SVGImageElement;
    iz.setAttribute('class', 'cc-tekrar-boya');
    iz.setAttribute('opacity', '0');
    s.append(iz);
    return iz;
  });
  const uzun = cizgiler.map((c) => Math.max(0.02, uzunluk(c.noktalar)));
  const toplam = uzun.reduce((a, b) => a + b, 0);
  const sure = Math.min(4300, 1200 + toplam * 900);
  let zaman = 100;
  const yollar = cizgiler.map((c, i) => {
    const p = sv('path', {
      d: yolD(c.noktalar), fill: 'none', stroke: c.renk,
      'stroke-width': c.kalinlik, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      pathLength: 1, class: 'cc-tekrar-cizgi',
    });
    s.append(p);
    const bas = zaman;
    const ms = uzun[i] / toplam * sure;
    zaman += ms + Math.min(100, 650 / cizgiler.length);
    return { p, bas, ms, boy: p.getTotalLength() };
  });
  const kalem = sv('image', { href: kalemResmi, width: .29, height: .29, x: -.145, y: -.024 });
  const renkMs = Math.min(350, 1250 / Math.max(1, renkler.length));
  const bitis = zaman + renkler.length * renkMs + 850;
  s.append(kalem);
  sahne.append(s);
  return new Promise((coz) => {
    let kare = 0, bas = performance.now(), parmak = -1, tutulanAn = 0;
    function kapat() {
      cancelAnimationFrame(kare);
      sinyal.removeEventListener('abort', kapat);
      s.remove();
      coz();
    }
    function goster(t: number) {
      let uc = false;
      for (const { p, bas, ms, boy } of yollar) {
        const oran = Math.max(0, Math.min(1, (t - bas) / ms));
        p.style.strokeDashoffset = String(1 - oran);
        p.style.visibility = oran ? 'visible' : 'hidden';
        if (t >= bas && t <= bas + ms + 100) {
          const { x, y } = p.getPointAtLength(oran * boy);
          // Uç çizgiden ayrılmadan kâğıdın sağ kenarına yaklaştıkça içeri eğilir.
          const aci = -143 - 74 * Math.max(0, Math.min(1, (x - .58) / .32));
          kalem.setAttribute('transform', `translate(${x} ${y}) rotate(${aci})`);
          uc = true;
        }
      }
      kalem.style.visibility = uc ? 'visible' : 'hidden';
      renkler.forEach((iz, i) => {
        iz.setAttribute('opacity', String(Math.max(0, Math.min(1, (t - zaman) / renkMs - i))));
      });
      s.style.opacity = String(Math.min(1, (bitis + 420 - t) / 420));
    }
    function ilerle(an: number) {
      if (an - bas >= bitis + 420 || !s.isConnected) return kapat();
      goster(an - bas);
      kare = requestAnimationFrame(ilerle);
    }
    function sar(e: PointerEvent) {
      if (parmak !== e.pointerId) return;
      const r = s.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (bitis - 620);
      tutulanAn = t;
      goster(t);
    }
    s.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (parmak !== -1) return;
      parmak = e.pointerId;
      s.setPointerCapture(parmak);
      cancelAnimationFrame(kare);
      sar(e);
    });
    s.addEventListener('pointermove', sar);
    s.addEventListener('lostpointercapture', (e) => {
      if (parmak !== e.pointerId) return;
      parmak = -1;
      bas = performance.now() - tutulanAn;
      kare = requestAnimationFrame(ilerle);
    });
    sinyal.addEventListener('abort', kapat, { once: true });
    kare = requestAnimationFrame(ilerle);
  });
}

/** Adresi veri adresine çevirir. */
export async function veriAdresi(url: string): Promise<string> {
  const b = await (await fetch(url)).blob();
  return new Promise((coz) => {
    const o = new FileReader();
    o.onload = () => coz(String(o.result));
    o.readAsDataURL(b);
  });
}

/** Canlı SVG'yi (o anki kareyle) bağımsız bir resme çevirir: sınıf stilleri özniteliğe yazılır. */
async function svgResmi(kaynak: SVGSVGElement, boyut: number): Promise<HTMLImageElement> {
  const k = kaynak.cloneNode(true) as SVGSVGElement;
  k.setAttribute('xmlns', NS);
  k.setAttribute('width', String(boyut));
  k.setAttribute('height', String(boyut));
  k.removeAttribute('class');
  k.querySelectorAll('.cc-hayalet').forEach((e) => e.remove());
  // kartta resim düz duruşunda: hareket dönüşümleri sıfırlanır (sahnedeki yeri kalır)
  k.querySelectorAll('.cc-tum, .cc-tepki, [data-parca], .cc-kenar, .cc-yer > g').forEach((e) => e.removeAttribute('transform'));
  k.querySelectorAll('.cc-alt').forEach((e) => {
    e.setAttribute('stroke', '#fff');
    e.setAttribute('opacity', '0.95');
  });
  k.querySelectorAll('.cc-alt, .cc-cizgi').forEach((e) => {
    e.setAttribute('fill', 'none');
    e.setAttribute('stroke-linecap', 'round');
    e.setAttribute('stroke-linejoin', 'round');
  });
  k.querySelectorAll('.cc-golge').forEach((e) => e.setAttribute('fill', 'rgba(40,20,0,0.18)'));
  // resim olarak çizilen SVG dışarıdan dosya yükleyemez: süslerin çizimi içine gömülür
  await Promise.all(Array.from(k.querySelectorAll('image'), async (e) => {
    const u = e.getAttribute('href');
    if (u && !u.startsWith('data:')) await veriAdresi(u).then((v) => e.setAttribute('href', v), () => e.remove());
  }));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(k)], { type: 'image/svg+xml' }));
  return resimYukle(url).finally(() => setTimeout(() => URL.revokeObjectURL(url), 1000));
}

function resimYukle(url: string): Promise<HTMLImageElement> {
  return new Promise((coz, red) => {
    const i = new Image();
    i.onload = () => coz(i);
    i.onerror = red;
    i.src = url;
  });
}

function yildizYolu(x: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  x.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    x.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
  }
  x.closePath();
}

/** Paylaşılabilir kart (1080×1350 PNG): sahne + canlanan çizim + yıldızlar + "Benim Balığım". */
export async function kartYap(o: { svg: SVGSVGElement; sahneUrl?: string; baslik: string; yildiz: number }): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d')!;
  await document.fonts?.ready;
  // zemin
  const zemin = x.createLinearGradient(0, 0, 0, H);
  zemin.addColorStop(0, '#fff8ea');
  zemin.addColorStop(1, '#ffe9c7');
  x.fillStyle = zemin;
  x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(90,54,23,0.06)';
  for (let i = 0; i < W; i += 36) for (let j = 0; j < H; j += 36) x.fillRect(i, j, 3, 3);
  // resim çerçevesi
  const [rx, ry, rs] = [80, 90, 920];
  const yuvarla = (px: number, py: number, w: number, h: number, r: number) => {
    // roundRect iOS 16'dan önce yok (dağıtım hedefi iOS 15): köşeler elle çizilir
    x.beginPath();
    x.moveTo(px + r, py);
    x.arcTo(px + w, py, px + w, py + h, r);
    x.arcTo(px + w, py + h, px, py + h, r);
    x.arcTo(px, py + h, px, py, r);
    x.arcTo(px, py, px + w, py, r);
    x.closePath();
  };
  x.fillStyle = 'rgba(90,54,23,0.18)';
  yuvarla(rx, ry + 16, rs, rs, 56);
  x.fill();
  x.save();
  yuvarla(rx, ry, rs, rs, 56);
  x.clip();
  x.fillStyle = '#bfe6ff';
  x.fillRect(rx, ry, rs, rs);
  if (o.sahneUrl) {
    try {
      x.drawImage(await resimYukle(o.sahneUrl), rx, ry, rs, rs);
    } catch {
      /* sahnesiz */
    }
  }
  x.drawImage(await svgResmi(o.svg, rs), rx, ry, rs, rs);
  x.restore();
  x.lineWidth = 14;
  x.strokeStyle = '#5a3617';
  yuvarla(rx, ry, rs, rs, 56);
  x.stroke();
  // yıldızlar
  for (let i = 0; i < 3; i++) {
    const cx = W / 2 + (i - 1) * 120;
    const r = i === 1 ? 52 : 44;
    yildizYolu(x, cx, 1110 - (i === 1 ? 8 : 0), r);
    x.fillStyle = i < o.yildiz ? '#FFC72C' : '#eadcc3';
    x.fill();
    x.lineWidth = 8;
    x.lineJoin = 'round';
    x.strokeStyle = '#5a3617';
    x.stroke();
  }
  // başlık
  x.font = '700 86px Fredoka, "Arial Rounded MT Bold", system-ui, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineJoin = 'round';
  x.lineWidth = 16;
  x.strokeStyle = '#5a3617';
  x.strokeText(metinCevir(o.baslik), W / 2, 1240);
  x.fillStyle = '#FF8A2B';
  x.fillText(metinCevir(o.baslik), W / 2, 1240);
  x.font = '600 30px Fredoka, system-ui, sans-serif';
  x.fillStyle = 'rgba(90,54,23,0.6)';
  x.textAlign = 'right';
  x.fillText(`Minkino · ${new Date().toLocaleDateString(cevir('tr-TR', 'en-US'))}`, W - 60, H - 34);
  return new Promise((coz) => c.toBlob((b) => coz(b!), 'image/png'));
}

/**
 * Kart penceresindeki kaydetme ipucu. Android uygulamasının WebView'ında resmi basılı tutunca kaydetme menüsü yok
 * (Web Share da yok): orada söz verilemez, ekran görüntüsü önerilir. iOS'ta "Fotoğraflar'a ekle" çıkar
 * (Info.plist → NSPhotoLibraryAddUsageDescription), tarayıcıda "Resmi kaydet".
 */
export function kartKayitIpucu(platform: 'ios' | 'android' | null): string {
  return platform === 'android' ? 'Kaydetmek için ekran görüntüsü alabilirsin.' : 'Resmi basılı tutup kaydedebilirsin.';
}

/** Web Share ile paylaşır; olmazsa 'goster' (görseli basılı tutup kaydetmek için). */
export async function kartPaylas(b: Blob, ad: string): Promise<'paylasildi' | 'iptal' | 'goster'> {
  const dosya = new File([b], ad, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [dosya] })) {
    try {
      await nav.share({ files: [dosya], title: 'Çiz Canlansın', text: 'Benim resmim canlandı!' });
      return 'paylasildi';
    } catch {
      return 'iptal';
    }
  }
  return 'goster';
}
