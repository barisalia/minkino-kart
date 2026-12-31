import { cevir } from '../../src/dil';
import { efekt } from '../../src/audio/ses';
import { h, svg } from '../../src/ui/dom';
import { azHareket } from '../../src/ui/hareket';
import { CIZIM, ISARET } from '../../src/ui/ortak-dugme';
import { aynaDefteri, aynaKaydi, cevre } from './ayna-veri';
import { ezgiyiCal } from './gok-ezgisi';
import { perde, type Asama, type Nokta } from './rota';

interface Sahne {
  tur: Asama;
  mino: HTMLElement;
  gemi: HTMLElement;
  ses: HTMLElement;
  goster: () => void;
  geri: () => void;
}

export function yildizAynasi({ tur, mino, gemi, ses, goster, geri }: Sahne) {
  const { yarim, yukseklik, desenler } = aynaDefteri(tur);
  const w = yarim * 2;
  const anahtar = 'minkino-yildiz-aynasi-v1-' + tur;
  let ham = null;
  try { ham = localStorage.getItem(anahtar); } catch { /* Oturum belleği */ }
  const kayit = aynaKaydi(ham, desenler);
  const bulunan = kayit.bulunan;
  let sira = kayit.sira;
  let desen = desenler[sira];
  let saat = 0;
  let dur: (() => void) | undefined;
  let sonraUcus = 0;
  const kod = (p: Nokta) => p.join(',');
  const hedef = () => desen.yol.slice(1,-1);
  const tamam = () => bulunan.size === desen.yol.length - 2;
  const yerlestir = (el: HTMLElement, [x, y]: Nokta) => {
    el.style.left = 100 * x / w + '%';
    el.style.top = 100 * y / yukseklik + '%';
  };
  const btn = (sinif: string, ad: string, ikon: string, sec: () => void) =>
    h<'button'>(`button.yr-yuvarlak.${sinif}`, { type: 'button', 'aria-label': ad, onclick: sec }, svg(ikon));
  const don = btn('gy-don', cevir('Yıldız Rotası’na dön', 'Back to Star Trail'), CIZIM.geri, geri);
  const sayi = h('span.yr-sayi');
  const baslik = h('div.gy-baslik', { role: 'status' }, svg(ISARET.ayna), cevir('Yıldız Aynası', 'Mirror Stars'), sayi);
  const ust = h('div.yr-ust.gy-ust', {}, don, baslik, ses);
  const bak = btn('ya-bak', cevir('Eşini göster', 'Show its match'), CIZIM.goz, () => ipucu(true));
  const ileri = btn('ya-ileri', cevir('Sonraki şekil', 'Next shape'), CIZIM.ileri, sonraki);
  const dinle = btn('gy-cal', cevir('Şekli çal', 'Play the shape'), CIZIM.nota, cal);
  const yine = btn('ya-yine', cevir('Yeniden yap', 'Try again'), CIZIM.yeniden, yeniden);
  const panel = h('div.gy-panel', {}, bak, ileri, dinle, yine);
  const mesaj = h('div.yr-mesaj', { role: 'status' });
  const ns = 'http://www.w3.org/2000/svg';
  const iz = document.createElementNS(ns, 'svg');
  iz.setAttribute('aria-hidden', 'true');
  iz.setAttribute('viewBox', '0 0 ' + w + ' ' + yukseklik);
  iz.setAttribute('preserveAspectRatio', 'none');
  function yolCiz(tip: 'path' | 'polygon', sinif: string) {
    const yol = document.createElementNS(ns, tip);
    yol.setAttribute('vector-effect', 'non-scaling-stroke');
    yol.classList.add(sinif);
    iz.append(yol);
    return yol;
  }
  const dolgu = yolCiz('polygon','ya-dolgu');
  const sol = yolCiz('path','ya-ornek'), sag = yolCiz('path','ya-es');
  const kilavuz = h('div.ya-kilavuz', { 'aria-hidden': 'true' });
  const eksen = h('div.ya-eksen', { 'aria-hidden': 'true' });
  const gok = h('div.gy-ag', {}, eksen, iz, kilavuz, gemi);
  const tahta = h('div.gy-tahta', {}, gok);
  const alan = h('div.gy-alan', {}, tahta, mesaj);
  const el = h('div.gy-ekran.ya-ekran', {}, ust, h('div.gy-oyun', {}, mino, alan, panel));
  const dugmeler = new Map<string,HTMLButtonElement>();
  function yildiz(p: Nokta) { return dugmeler.get(kod(p))!; }
  function boyutlandir() {
    const boy = Math.min(tahta.clientWidth / (w + 1), tahta.clientHeight / (yukseklik + 1));
    if (boy < 1) return;
    gok.style.width = boy * w + 'px';
    gok.style.height = boy * yukseklik + 'px';
    gok.style.setProperty('--hucre', boy + 'px');
  }
  function kaydet() {
    try { localStorage.setItem(anahtar, JSON.stringify({ sira, bulunan: [...bulunan] })); } catch { /* Depolama kapalı. */ }
  }
  function kaldir() {
    window.clearTimeout(saat);
    kilavuz.hidden = true;
    for (const d of dugmeler.values()) d.classList.remove('ya-parla', 'ya-bakilan');
  }
  function hatirlat() {
    kaldir();
    if (!tamam() && !document.hidden) saat = window.setTimeout(() => ipucu(false), tur === 'dokun' ? 2800 : 6100);
  }
  function esiniGoster([x,y]: Nokta) {
    kaldir();
    goster();
    yerlestir(kilavuz, [yarim-x, y]);
    kilavuz.style.width = (100 * x / yarim) + '%';
    kilavuz.hidden = false;
    yildiz([yarim-x,y]).classList.add('ya-bakilan');
    yildiz([yarim+x,y]).classList.add('ya-parla');
  }
  function ipucu(sesli: boolean) {
    if (dur || document.hidden) return;
    if (tamam()) { if (sesli) cal(); return; }
    const p = hedef().find(n => !bulunan.has(kod(n)))!;
    if (sesli) efekt.nota(perde(p[1], yukseklik));
    esiniGoster(p);
  }
  function guncelle() {
    const bitti = tamam();
    el.dataset.sira = String(sira);
    el.dataset.adet = String(bulunan.size);
    el.dataset.durum = bitti ? 'bitti' : 'ara';
    sayi.textContent = (sira + 1) + ' / ' + desenler.length;
    mesaj.textContent = bitti ? cevir(desen.tr, desen.en) : cevir('Yıldızların eşlerini bul', 'Find the matching stars');
    bak.hidden = bitti;
    ileri.hidden = dinle.hidden = yine.hidden = !bitti;
    const solYol = desen.yol.map(([x,y]): Nokta => [yarim-x,y]);
    const sagYol = desen.yol.map(([x,y]): Nokta => [yarim+x,y]);
    const biliniyor = (i: number) => desen.yol[i][0] === 0 || bulunan.has(kod(desen.yol[i]));
    sol.setAttribute('d','M' + solYol.map(kod).join('L'));
    // İz sadece iki ucu da bulunan yıldızları bağlar. Sondan başlamak da doğru.
    let izler = '';
    for (let i = 1; i < sagYol.length; i++) {
      if (biliniyor(i-1) && biliniyor(i)) izler += 'M' + kod(sagYol[i-1]) + 'L' + kod(sagYol[i]);
    }
    sag.setAttribute('d',izler);
    dolgu.setAttribute('points', bitti ? cevre(desen,yarim).map(kod).join(' ') : '');
    const ornek = new Set(solYol.map(kod));
    const cevap = new Set(sagYol.filter((_,i) => biliniyor(i)).map(kod));
    for (const [k,d] of dugmeler) {
      const [x] = k.split(',').map(Number);
      const varMi = ornek.has(k) || cevap.has(k);
      d.classList.toggle('gy-secildi', varMi);
      d.classList.toggle('ya-sag', x > yarim);
      d.hidden = !varMi && (x <= yarim || bitti);
      d.disabled = bitti || x === yarim;
      d.setAttribute('aria-pressed', String(varMi));
    }
    hatirlat();
  }
  function duraklat() {
    window.clearTimeout(sonraUcus);
    dur?.();
  }
  function cal() {
    window.clearTimeout(sonraUcus);
    if (dur) { dur(); return; }
    if (!tamam() || document.hidden) return;
    const yol = cevre(desen,yarim);
    dinle.setAttribute('aria-pressed','true');
    dinle.querySelector('.ikon')!.innerHTML = CIZIM.duraklat;
    dinle.setAttribute('aria-label', cevir('Durdur', 'Stop'));
    let onceki: HTMLElement | undefined;
    let yon = 0;
    dur = ezgiyiCal(yol,yukseklik,{
      konum(p,aci) {
        gemi.hidden = false;
        yerlestir(gemi,p);
        if (aci !== undefined) {
          yon += ((aci - yon) % 360 + 540) % 360 - 180;
          gemi.style.rotate = yon + 'deg';
        }
      },
      vurgu(i) {
        onceki?.classList.remove('yr-nota');
        onceki = yildiz(yol[i]);
        onceki.classList.add('yr-nota');
      },
      bitti() {
        dur = undefined;
        onceki?.classList.remove('yr-nota');
        gemi.hidden = true;
        dinle.setAttribute('aria-pressed','false');
        dinle.querySelector('.ikon')!.innerHTML = CIZIM.nota;
        dinle.setAttribute('aria-label', cevir('Şekli çal', 'Play the shape'));
      },
    });
  }
  function basla() {
    duraklat();
    gemi.hidden = true;
    desen = desenler[sira];
    guncelle();
    if (!tamam() && !bulunan.size && (sira === 0 || tur === 'dokun')) ipucu(false);
  }
  function sonraki() {
    if (!tamam()) return;
    sira = (sira + 1) % desenler.length;
    yeniden();
  }
  function yeniden() {
    bulunan.clear();
    kaydet();
    efekt.sayfa();
    basla();
  }
  function dokun(x: number, y: number) {
    if (tamam() || document.hidden) return;
    const p: Nokta = [Math.abs(x-yarim),y];
    const varMi = hedef().some(n => kod(n) === kod(p));
    if (x < yarim) {
      if (varMi) { efekt.nota(perde(y, yukseklik)); esiniGoster(p); }
      return;
    }
    if (bulunan.has(kod(p))) { efekt.nota(perde(y,yukseklik)); return; }
    if (!varMi) { efekt.baloncuk(); ipucu(false); return; }
    bulunan.add(kod(p));
    kaydet();
    efekt.nota(perde(y, yukseklik));
    guncelle();
    if (!azHareket()) yildiz([x,y]).querySelector('.ikon')?.animate(
      [{ transform:'scale(.5)' }, { transform:'scale(1.18)' }, { transform:'scale(1)' }], 340);
    if (tamam()) {
      goster();
      sonraUcus = window.setTimeout(cal, 630);
    }
  }
  for (let y=0; y<=yukseklik; y++) for (let x=0; x<=w; x++) {
    const p: Nokta = [x,y];
    const taraf = x < yarim ? cevir('Örnek', 'Example') : cevir('Yıldız', 'Star');
    const ad = taraf + ' ' + Math.abs(x-yarim) + ', ' + (y+1);
    const d = h<'button'>('button.gy-nokta', { type: 'button', 'aria-label': ad, 'data-p': kod(p) }, svg(ISARET.yildiz));
    d.addEventListener('click', () => dokun(x,y));
    yerlestir(d,p);
    dugmeler.set(kod(p), d);
    gok.append(d);
  }
  const olcu = new ResizeObserver(boyutlandir);
  olcu.observe(tahta);
  basla();
  return {
    el, ipucu,
    gorunurluk() {
      if (document.hidden) { duraklat(); kaldir(); }
      else hatirlat();
    },
    kapat() { duraklat(); kaldir(); olcu.disconnect(); el.remove(); },
  };
}
