/**
 * Kelimelerim: çıkartma albümü ve resimli sözlük. Her ünite bir sayfa, her öğrenilen kelime bir çıkartma.
 * Çıkartmaya dokununca kelime kartı açılır: kelime, yavaş söyleyişi ve cümlesi dinlenir.
 */
import { h } from '../../../src/ui/dom';
import { HAYVAN_BOLUMLERI, UNITELER, cumle, kelimeBul, type Kelime } from '../icerik';
import { oku } from '../ilerleme';
import { cikartmaResmi, cizim, dugme, harfleriYak, isaret, kelimeBandi, kisi, simgeDugme, ziplat, DUGME } from '../kit';
import { konus, sesAcikMi, sesHazirla, sus, tik } from '../ses';
import { acikKelimeler, uniteHazir } from '../varlik';
import type { Gezinme } from './ders';
import { miniAnimasyon } from '../mini-animasyon';
import { kelimeninAnimasyonu } from '../mini-animasyon-veri';

export function albumEkrani(kok: HTMLElement, git: Gezinme, acilis?: 'gezi', odak?: string): () => void {
  const kayit = oku();
  const sayfalar = UNITELER.filter(uniteHazir).map(u => ({
    id:u.id, en:u.en, tr:u.tr, renk:u.renk, kelimeler:acikKelimeler(u), simge:u.kelimeler[0],
  }));
  const gezi = (kayit.sonGezi ?? []).map(kelimeBul).filter((w): w is Kelime => !!w);
  if (gezi.length === 2) sayfalar.push({
    id:'gezi', en:'My zoo visit', tr:'Son gezim', renk:'#bfe5da', kelimeler:gezi, simge:gezi[0],
  });
  const kazanilan = new Set(kayit.cikartmalar);
  // albüm, en son çıkartma kazanılan ünitenin sayfasında açılır
  const son = kayit.cikartmalar[kayit.cikartmalar.length - 1];
  let sayfa = Math.max(0, sayfalar.findIndex(u => acilis === 'gezi' ? u.id === 'gezi' : u.id !== 'gezi' && u.kelimeler.some(w => w.id === son)));

  const sayac = h('div.ing-sayac', {}, cizim('ui/yildiz'), h('strong', {}, `${kayit.cikartmalar.length}`));
  const ust = h('header.ing-ust', {},
    simgeDugme('geri', 'Ana ekrana dön', () => git.ana(), 'ing-geri'),
    h('div.ing-ust-orta', {}, h('h1.ing-baslik', {}, 'Kelimelerim')),
    h('div.ing-ust-sag', {}, sayac),
  );
  const baslik = h('h2.ing-album-baslik');
  const yapraklar = h('div.ing-album-yaprak');
  // ünite sekmeleri: her ünitenin küçük resmi; dokununca o sayfa açılır (çıkartması olmayan ünite soluk durur)
  const sekmeler = h('div.ing-album-sekmeler', { role: 'tablist', 'aria-label': 'Üniteler' });
  const sekmeDugmeleri = sayfalar.map((u, i) => {
    const adet = u.id === 'gezi' ? gezi.length : u.kelimeler.filter(w => kazanilan.has(w.id)).length;
    const d = dugme('ing-album-sekme', u.id === 'gezi' ? 'Son gezim, bulduğum iki hayvan' : `${u.tr}, ${adet} / ${u.kelimeler.length} çıkartma`, () => { tik.dokun(); sayfa = i; ciz(); }, cikartmaResmi(u.simge));
    d.setAttribute('role', 'tab');
    d.style.setProperty('--renk', u.renk);
    if (!adet) d.classList.add('ing-bos');
    else if (adet === u.kelimeler.length) d.classList.add('ing-tam');
    return d;
  });
  sekmeler.append(...sekmeDugmeleri);
  const onceki = simgeDugme('onceki', 'Önceki sayfa', () => { sayfa--; ciz(); }, 'ing-sayfa-ok ing-sayfa-geri');
  const sonraki = simgeDugme('sonraki', 'Sonraki sayfa', () => { sayfa++; ciz(); }, 'ing-sayfa-ok ing-sayfa-ileri');
  const kartYeri = h('div.ing-panel-yeri');
  const defter = h('section.ing-album', {}, h('div.ing-album-defter', {}, sekmeler, baslik, yapraklar), onceki, sonraki, kartYeri);
  kok.append(ust, defter);

  function ciz() {
    sayfa = Math.max(0, Math.min(sayfalar.length - 1, sayfa));
    const u = sayfalar[sayfa];
    onceki.hidden = sayfa === 0;
    sonraki.hidden = sayfa >= sayfalar.length - 1;
    sekmeDugmeleri.forEach((d, i) => { d.setAttribute('aria-selected', String(i === sayfa)); });
    sekmeler.hidden = sayfalar.length < 2;
    const secili = sekmeDugmeleri[sayfa];
    if (secili && !sekmeler.hidden) {
      const r = secili.getBoundingClientRect(), s = sekmeler.getBoundingClientRect();
      if (r.left < s.left || r.right > s.right) sekmeler.scrollLeft += (r.left + r.right - s.left - s.right) / 2;
    }
    if (!u) { baslik.textContent = 'Henüz çıkartma yok'; yapraklar.replaceChildren(); return; }
    defter.style.setProperty('--renk', u.renk);
    baslik.replaceChildren(h('span', { lang: 'en-US' }, u.en), h('small', {}, u.tr));
    yapraklar.dataset.adet = String(u.kelimeler.length);
    yapraklar.classList.toggle('ing-album-gezi', u.id === 'gezi');
    yapraklar.replaceChildren(...u.kelimeler.map((w, i) => {
      const var_ = u.id === 'gezi' || kazanilan.has(w.id);
      const d = dugme('ing-yuva', var_ ? `${w.en}, ${w.tr}` : 'Henüz kazanılmadı', () => { if (var_) { tik.sec(); kartAc(w); } else { d.classList.remove('ing-salla'); void d.offsetWidth; d.classList.add('ing-salla'); tik.dokun(); } },
        cikartmaResmi(w, var_ ? 'ing-cikartma' : 'ing-cikartma ing-golge'),
        h('small', { lang: 'en-US' }, var_ ? w.en : '?'));
      d.style.setProperty('--n', String(i));
      if (!var_) d.classList.add('ing-bos');
      return d;
    }));
  }

  function kartOdaklari(acik: boolean) {
    ust.inert = acik;
    for (const e of defter.children) if (e instanceof HTMLElement && e !== kartYeri) e.inert = acik;
  }
  let giris: number | undefined;
  let kartiBirak: (() => void) | undefined;
  function kartAc(w: Kelime, dugmeOdak?: HTMLElement) {
    clearTimeout(giris);
    kartiBirak?.();
    sesHazirla([`en/w-${w.id}-yavas`, `en/c-${w.id}`, `tr/k-${w.id}`]);
    const geriOdak = dugmeOdak ?? document.activeElement;
    const kapat = () => {
      kartiBirak?.();
      kartOdaklari(false);
      kartYeri.replaceChildren(); kartYeri.classList.remove('ing-acik');
      if (geriOdak instanceof HTMLElement && geriOdak.isConnected) geriOdak.focus({ preventScroll: true });
    };
    // hareketi olan kelimede resmin yerine mini animasyon: kart açılınca oynar, dokununca bir tur daha (22 Kasım 2026)
    const ma = kelimeninAnimasyonu(w.id);
    const mini = ma ? miniAnimasyon(ma) : null;
    const resimEl = cikartmaResmi(w, 'ing-kart-buyuk-resim');
    if (mini) resimEl.replaceChildren(mini.el);
    const bant = kelimeBandi(w);
    let dinlemeNo = 0;
    const dinlet = async (dugme: HTMLButtonElement, kayit: string) => {
      const no = ++dinlemeNo;
      for (const d of sesDugmeleri.children) d.removeAttribute('data-caliyor');
      dugme.dataset.caliyor = 'true';
      await konus(kayit);
      if (no === dinlemeNo) delete dugme.dataset.caliyor;
    };
    const soyle = () => {
      harfleriYak(bant, 600);
      if (mini) mini.oynat(1); else void ziplat(resimEl, w);
      void dinlet(normal, `en/w-${w.id}`);
    };
    const normal = simgeDugme('hoparlor', 'Kelimeyi dinle', soyle);
    const yavas = dugme('ing-yavas', 'Yavaş söyle', () => { tik.dokun(); void dinlet(yavas, `en/w-${w.id}-yavas`); }, h('span', { html: DUGME.yavas }));
    const cumleDugmesi = dugme('ing-cumle-dugme od-genis', 'Cümleyi dinle', () => { tik.dokun(); void dinlet(cumleDugmesi, `en/c-${w.id}`); }, isaret('dinle'), 'Cümle');
    const sesDugmeleri = h('div.ing-kart-dugmeler', {}, normal, yavas, cumleDugmesi);
    kartiBirak = () => { mini?.durdur(); sus(); kartiBirak = undefined; };
    const kart = h('div.ing-kelime-karti', { role: 'dialog', 'aria-modal': 'true', 'aria-label': w.en },
      simgeDugme('kapat', 'Kapat', kapat, 'ing-panel-kapat'),
      dugme('ing-kart-resim-dugme', `${w.en} kelimesini dinle`, soyle, resimEl),
      kisi('polly', 'ing-kart-polly'),
      h('div.ing-kart-alt', {}, bant, h('p.ing-cumle', { lang: 'en-US' }, cumle(w)),
        sesDugmeleri),
    );
    const u = sayfalar[sayfa];
    if (u.id === 'gezi') {
      const bolum = HAYVAN_BOLUMLERI.find(b => b.hayvanlar.includes(w.id));
      if (bolum) {
        const gitDugmesi = dugme('ing-album-gez od-genis', bolum.tr + ' bölümünde bul', () => {
          tik.sec(); git.ders({tur:'bahce', albumHayvani:w.id});
        }, h('span.ing-album-bolum-resmi', {'aria-hidden':'true'}, cizim('sahne/bahce-' + bolum.grup)),
        bolum.tr, isaret('oynat'));
        kart.querySelector('.ing-kart-alt')!.append(gitDugmesi);
      }
    }
    const bilinen = u.kelimeler.filter(k => u.id === 'gezi' || kazanilan.has(k.id));
    const sira = bilinen.findIndex(k => k.id === w.id);
    if (bilinen.length > 1) {
      const kartDegistir = (yon: number) => {
        const hedef = bilinen[sira + yon];
        if (hedef) kartAc(hedef, geriOdak instanceof HTMLElement ? geriOdak : undefined);
      };
      const geri = simgeDugme('onceki', 'Önceki kelime', () => kartDegistir(-1), 'ing-sozluk-ok');
      const ileri = simgeDugme('sonraki', 'Sonraki kelime', () => kartDegistir(1), 'ing-sozluk-ok ing-sozluk-sonraki');
      geri.disabled = sira === 0;
      ileri.disabled = sira === bilinen.length - 1;
      kart.append(h('nav.ing-sozluk-gezin', { 'aria-label': 'Kazanılan kelimeler' }, geri, ileri));
      kart.addEventListener('keydown', e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault(); kartDegistir(e.key === 'ArrowLeft' ? -1 : 1);
      });
    }
    kartYeri.replaceChildren(kart);
    kartYeri.classList.add('ing-acik');
    kartOdaklari(true);
    kart.querySelector<HTMLElement>('.ing-kart-resim-dugme')?.focus({ preventScroll: true });
    kartYeri.onclick = (e) => { if (e.target === kartYeri) kapat(); };
    harfleriYak(bant, 600);
    void konus(`en/w-${w.id}`, `tr/k-${w.id}`);
  }

  ciz();
  if (acilis === 'gezi' && odak) {
    const sira = gezi.findIndex(w => w.id === odak);
    const kart = yapraklar.children.item(sira);
    if (kart instanceof HTMLButtonElement) kart.focus({ preventScroll: true });
  }
  if (!odak && sesAcikMi() && kayit.cikartmalar.length) giris = window.setTimeout(() => void konus('tr/c-album'), 300);
  return () => { clearTimeout(giris); kartiBirak?.(); };
}
