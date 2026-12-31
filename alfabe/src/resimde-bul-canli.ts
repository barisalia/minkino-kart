// Canlı Resimde Bul: çocuk harfle başlayan üç şeyi hareketli bir sahnede arar (canli-sahneler.ts). Doğru nesne işe karışır,
// yanlışı komik bir kaza çıkarır; üçü bulununca sahnedeki iş tamamlanır. Çizimi hazır olmayan harf eski sahneyle oynar.
import yildizBos from '../../assets/deney/parkur/yildiz-bos.webp';
import yildizDolu from '../../assets/deney/parkur/yildiz-dolu.webp';
import type { BulmaIzi } from './resimde-bul';
import { CANLI } from './canli-sahneler';
import { CanliSahne, cizimAdresi, sahneEfekti } from './canli-sahne';
import { cerenKonus } from './konusma-dersi';
import { bosBekleyici } from './bos-bekle';
import { nokta } from './ipucu-eli';
import { turBitti } from './ikinci-tur';
import { bitisKutla } from './cila';
import { IKON, ileriSimgesi } from './ikon';
import './canli-sahne.css';

export const CANLI_ADET = 3;
/** Sahne biriminde; telefonda (844 px) 50 px. */
const EN_AZ_DOKUNMA = 208;
/** Sahnenin tanımı ve çizimleri hazır mı? */
export const canliVar = (id: string) => !!CANLI[id] && !!cizimAdresi(id + '/fon');
type CanliIz = Extract<BulmaIzi, { tur: 3 }>;

export function canliBulKur(root: HTMLElement, lesson: { id: string; upper: string }, next: (b: { tur: 3; ilk: number; son: number }) => void,
  ileriYazi: string, devam?: { iz?: BulmaIzi; kaydet: (iz: BulmaIzi) => void }) {
  const tanim = CANLI[lesson.id], ses = 'bul3-' + lesson.id;
  root.innerHTML = '<section class="rb rb-canli" data-set="3" data-harf="' + lesson.id + '"><div class="cs-pencere"></div><div class="cs-cubuk">' +
    '<button type="button" class="rb-listen" aria-label="Soruyu dinle">' + IKON.hoparlor + '</button><b class="cs-harf">' + lesson.upper + '</b>' +
    '<span class="rb-stars" aria-label="Üç nesne aranıyor">' + ('<i><img src="' + yildizBos + '" alt=""><img class="cs-dolu" src="' + yildizDolu + '" alt=""></i>').repeat(CANLI_ADET) + '</span></div>' +
    '<strong class="cs-soz" aria-live="polite" hidden></strong>' +
    '<button type="button" class="rb-next" aria-label="' + ileriYazi + '" hidden>' + ileriSimgesi(ileriYazi) + '</button></section>';
  const kok = root.querySelector<HTMLElement>('.rb-canli')!, pencere = kok.querySelector<HTMLElement>('.cs-pencere')!;
  pencere.style.background = `linear-gradient(${tanim.gok} 50%, ${tanim.zemin} 50%)`;
  const s = new CanliSahne(pencere, lesson.id, tanim.ustPay), { nesneler, son } = tanim.kur(s);
  const soz = kok.querySelector<HTMLElement>('.cs-soz')!, yildizlar = [...kok.querySelectorAll<HTMLElement>('.rb-stars i')];
  const yildizKutusu = kok.querySelector<HTMLElement>('.rb-stars')!, ileri = kok.querySelector<HTMLButtonElement>('.rb-next')!;
  const bulunan: number[] = [];
  let acik = true, mesgul = false, bitti = false, ipucuSirasi = 0, konusma = 0;
  const dogru = (i: number) => i < tanim.dogru;
  const kaydet = () => devam?.kaydet({ tur: 3, ilk: bulunan[0], ...(bulunan.length > 1 ? { son: bulunan[1] } : {}), ...(bulunan.length > 2 ? { uc: bulunan[2] } : {}), tamam: bitti });

  const dugmeler = nesneler.map((n, i) => {
    const b = document.createElement('button'), [sol, ust, sag, alt] = n.alan ?? [0, 0, 0, 0], { w, h } = n.parca;
    b.type = 'button'; b.className = 'rb-hit cs-dokun'; b.dataset.item = String(i); b.setAttribute('aria-label', n.ad);
    // Küçük eşyada görünmez kenar: telefonda da parmağa yeter (çizim aynı kalır).
    const en = w * (100 - sol - sag) / 100, boy = h * (100 - ust - alt) / 100, ekEn = Math.max(0, EN_AZ_DOKUNMA - en) / 2, ekBoy = Math.max(0, EN_AZ_DOKUNMA - boy), ekAlt = Math.max(0, 162 - boy) / 2; // artan pay yukarı: alttaki nesne ekrandan taşmasın
    Object.assign(b.style, { left: -w / 2 + w * sol / 100 - ekEn + 'px', top: -h + h * ust / 100 - (ekBoy - ekAlt) + 'px', width: en + 2 * ekEn + 'px', height: boy + ekBoy + 'px' });
    n.parca.govde.append(b); b.onclick = () => sec(i); return b;
  });

  const bos = bosBekleyici(() => { if (!acik) return; if (bitti) bos.kur(); else soruyuSor(); }, undefined, () => {
    if (!acik) return;
    if (bitti) return ileri;
    // Önce dokunulabilen her şey sırayla parlar; çocuk yine beklerse el aranan bir nesneyi gösterir.
    if (ipucuSirasi++ % 2 === 0) { sirayla(); return; }
    const i = nesneler.findIndex((_, j) => dogru(j) && !bulunan.includes(j)), r = dugmeler[i].getBoundingClientRect();
    parla(i); return { nereden: nokta(r.left + r.width / 2, r.top + r.height / 2) };
  });
  function parla(i: number) {
    const g = nesneler[i].parca.govde; g.classList.remove('cs-parla'); void g.offsetWidth; g.classList.add('cs-parla');
  }
  const sirayla = () => nesneler.forEach((_, i) => s.sonra(i * 220, () => parla(i)));
  function soruyuSor() { bos.dur(); const bu = ++konusma; cerenKonus(ses, () => { if (acik && bu === konusma) bos.kur(); }); }

  function yaz(i: number) {
    const ad = nesneler[i].ad, r = dugmeler[i].getBoundingClientRect(), a = kok.getBoundingClientRect();
    soz.innerHTML = ''; const h = document.createElement('b'); h.textContent = ad[0]; soz.append(h, ad.slice(1));
    soz.classList.toggle('cs-dogru', dogru(i)); soz.hidden = false;
    const en = soz.offsetWidth / 2 + 8, x = Math.max(en, Math.min(a.width - en, r.left + r.width / 2 - a.left));
    const c = kok.querySelector('.cs-cubuk')!.getBoundingClientRect(), altinda = x + en > c.left - a.left && x - en < c.right - a.left; // çubuğun altına denk gelen yazı ondan aşağıda durur
    const y = Math.max((altinda ? c.height + 14 : 6) + soz.offsetHeight, r.top - a.top - 6 - (nesneler[i].yaziUst ?? 0) * s.oran);
    soz.style.left = x + 'px'; soz.style.top = y + 'px';
    soz.animate([{ scale: '.4', opacity: 0 }, { scale: '1.12', opacity: 1, offset: .7 }, { scale: '1', opacity: 1 }], { duration: s.sakin ? 1 : 260, easing: 'ease-out' });
  }
  function yildizUcur(i: number, sira: number) {
    const slot = yildizlar[sira], dolu = () => { slot.classList.add('rb-filled'); sahneEfekti('tik', .8); };
    if (s.sakin) { dolu(); return; }
    const a = dugmeler[i].getBoundingClientRect(), b = slot.getBoundingClientRect(), y = new Image();
    y.src = yildizDolu; y.alt = ''; y.className = 'rb-token cs-yildiz'; y.style.width = b.width + 'px'; root.append(y);
    const x0 = a.left + a.width / 2 - b.width / 2, y0 = a.top + a.height / 2 - b.height / 2;
    Object.assign(y.style, { left: x0 + 'px', top: y0 + 'px' });
    y.animate([{ transform: 'scale(.3)' }, { transform: 'translateY(-30px) scale(2)', offset: .3 }, { transform: `translate(${b.left - x0}px,${b.top - y0}px) scale(1)` }],
      { duration: 760, easing: 'cubic-bezier(.3,.7,.3,1)' }).onfinish = () => { y.remove(); if (acik) dolu(); };
  }
  function sec(i: number) {
    if (!acik) return;
    const n = nesneler[i], yeni = !bitti && dogru(i) && !bulunan.includes(i) && bulunan.length < CANLI_ADET;
    bos.dur(); yaz(i);
    if (yeni) {
      bulunan.push(i); ipucuSirasi = 0; bos.sifirla();
      yildizUcur(i, bulunan.length - 1);
      dugmeler[i].setAttribute('aria-label', n.ad + ', bulundu');
      yildizKutusu.setAttribute('aria-label', bulunan.length + ' / 3 bulundu');
      if (bulunan.length === CANLI_ADET) { bitti = true; turBitti('bul', lesson.id); }
      kaydet();
    }
    // Sahne bir kaza ile uğraşırken gelen dokunuş yine adını söyler; nesne yerinde kıpırdar, işi bozmaz.
    const oynasin = !mesgul && (yeni || !bitti), bu = ++konusma;
    const hareket = oynasin ? (mesgul = true, kok.dataset.mesgul = '1', n.tepki().then(() => { mesgul = false; delete kok.dataset.mesgul; })) : Promise.resolve();
    if (!oynasin) { parla(i); sahneEfekti('hop', .6); }
    const konustu = new Promise<void>(r => cerenKonus(ses + '-' + i, () => {
      if (!acik || bu !== konusma) return;
      if (oynasin && n.soz) cerenKonus(n.soz, r); else r();
    }));
    // Çocuk hemen başka yere basarsa söz kesilir; bitiş sözü en çok 2,6 sn bekler (yoksa sahne hiç bitmezdi).
    if (yeni && bitti) { void Promise.all([sahneBos(hareket), Promise.race([konustu, s.dur(2600)])]).then(bitir); return; }
    void konustu.then(() => { if (acik && bu === konusma) { soz.hidden = true; bos.kur(); } });
  }
  // Son nesneye bir başkasının hareketi sürerken basıldıysa bitiş onu bekler.
  const sahneBos = async (h: Promise<void>) => { await h; while (acik && mesgul) await s.dur(80); };
  async function bitir() {
    if (!acik) return;
    mesgul = true; soz.hidden = true; konusma++;
    await son(); if (!acik) return;
    bitisKutla(pencere); ileriAc();
    cerenKonus(ses + '-son', () => { if (acik) bos.kur(); });
  }
  function ileriAc() { ileri.hidden = false; kok.classList.add('cs-bitti'); }

  // Son dokunuş ile bitiş gösterisi arasında kapanan derste gösteri kaldığı yerden oynar.
  const iz = devam?.iz?.tur === 3 ? devam.iz as CanliIz : undefined;
  if (iz) {
    for (const i of [iz.ilk, iz.son, iz.uc]) if (i !== undefined && dogru(i) && !bulunan.includes(i)) bulunan.push(i);
    bulunan.forEach((i, sira) => { yildizlar[sira].classList.add('rb-filled'); dugmeler[i].setAttribute('aria-label', nesneler[i].ad + ', bulundu'); });
    if (bulunan.length) yildizKutusu.setAttribute('aria-label', bulunan.length + ' / 3 bulundu');
    bitti = bulunan.length === CANLI_ADET;
  }
  kok.querySelector<HTMLButtonElement>('.rb-listen')!.onclick = () => { if (!bitti) soruyuSor(); else cerenKonus(ses + '-son', () => { if (acik) bos.kur(); }); };
  ileri.onclick = () => { if (acik && bitti) next({ tur: 3, ilk: bulunan[0], son: bulunan[1] }); };
  // Parmak nesnenin kıl payı dışına değdiyse en yakın nesne seçilir.
  pencere.addEventListener('click', e => {
    if ((e.target as Element).closest('.cs-dokun')) return;
    for (let uzak = 10; uzak <= 40; uzak += 10) for (let k = 0; k < 12; k++) {
      const yan = document.elementFromPoint(e.clientX + Math.cos(k * Math.PI / 6) * uzak, e.clientY + Math.sin(k * Math.PI / 6) * uzak)?.closest<HTMLElement>('.cs-dokun');
      if (yan) { yan.click(); return; }
    }
  });
  // Çizimler tamamlanmadan sahne görünmez: parça parça belirmesin.
  void s.hazir().then(() => { if (!acik) return; kok.dataset.hazir = '1'; if (bitti) void bitir(); else s.sonra(900, sirayla); });
  if (!bitti) soruyuSor();
  return () => { acik = false; konusma++; bos.kapat(); s.kapat(); root.querySelectorAll('.rb-token').forEach(e => e.remove()); };
}
