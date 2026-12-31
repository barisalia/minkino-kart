import { efekt, konus } from '../audio/ses';
import { metin } from '../audio/metin';
import { albumKartlari, temaBul, TEMALAR } from '../engine/katalog';
import { durum } from '../engine/ilerleme';
import { temaDurumu } from '../engine/odul';
import { premiumMu } from '../engine/erisim';
import type { Tema } from '../engine/types';
import { h, svg, TEST_MODU } from '../ui/dom';
import { CIZIM, ISARET } from '../ui/ortak-dugme';
import { kartCanlandir, kartEl, kartResimleriniYukle } from '../ui/kart';
import { kartSesi } from '../audio/cumleler';
import { azHareket, sinifOynat } from '../ui/hareket';
import { baslikBalon, yuvarlakDugme } from '../ui/ortak';
import { defterOlc, type DefterOlcusu } from '../ui/album-yerlesim';
import { PAKET_RENGI } from './temalar';
import type { Ekran, Uygulama } from '../uygulama';

const CIZIMLER = import.meta.glob<string>('../../assets/kartlar/album/*.webp', { eager: true, query: '?url', import: 'default' });
const cizim = (ad: string) => CIZIMLER[`../../assets/kartlar/album/${ad}.webp`];
const TEST_YOK_ANIM = () => TEST_MODU || azHareket();

export interface AlbumSayfasi {
  el: HTMLElement;
  /** Yeni kart olan yapraklar ve üstündeki yeni kart sayısı, sırayla */
  yeniYapraklar(): { yaprak: number; adet: number }[];
  yapragaGit(i: number): void;
}

/** Eski yaprak sırttan (ileri: sol kenar, geri: sağ kenar) kalkıp döner; bitince silinir. */
function yaprakDonsun(eski: HTMLElement, ileri: boolean): Promise<unknown> {
  Object.assign(eski.style, { transformOrigin: ileri ? 'left center' : 'right center', pointerEvents: 'none' });
  const aci = ileri ? -92 : 92;
  return eski
    .animate([{ transform: 'perspective(1600px) rotateY(0deg)', opacity: 1 }, { transform: `perspective(1600px) rotateY(${aci * 0.7}deg)`, opacity: 1, offset: 0.7 }, { transform: `perspective(1600px) rotateY(${aci}deg)`, opacity: 0 }], {
      duration: 520,
      easing: 'cubic-bezier(.45,.05,.7,.6)',
      fill: 'forwards',
    })
    .finished.catch(() => undefined);
}

/** Bir temanın albüm defteri: kazanılan kartlar yuvasında, bulunmayanların yuvası boş. Sığmayan kartlar sonraki yaprakta. */
export function albumSayfasi(t: Tema, sec: { yeni?: string[] } = {}): AlbumSayfasi {
  const sahip = new Set(durum.i.album);
  const yeni = sec.yeni ?? [];
  const kartlar = albumKartlari(t.id);
  const alinan = kartlar.filter((k) => sahip.has(k.id)).length;
  const renk = PAKET_RENGI[t.id] ?? 'turuncu';

  const izgara = h('div.album-izgara');
  let parilti = 0;
  const yerler = kartlar.map((k) => {
    const var_ = sahip.has(k.id);
    const el = kartEl(k.id, { sinif: var_ ? 'var' : 'yok', ornek: true });
    // koleksiyon parıltısı: kazanılmış kartların üstünden sırayla ışık geçer
    if (var_) el.append(h('i.kart-parilti', { style: `--p:${parilti++ % 7}`, 'aria-hidden': 'true' }));
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', var_ ? k.ad : 'Bulunmamış kart');
    if (yeni.includes(k.id)) el.classList.add('yeni');
    el.addEventListener('click', () => {
      if (var_) {
        efekt.secim();
        kartCanlandir(el, 2);
        void sinifOynat(el, 'ziplat', 500);
        void konus(kartSesi(k.id));
      } else {
        efekt.kilitli();
        void sinifOynat(el, 'sallan', 500);
        void konus(metin('album_gri'));
      }
    });
    const yer = h('div.album-yer', {}, h('img.album-yuva', { src: cizim('yuva'), alt: '', draggable: 'false' }), el);
    izgara.append(yer);
    return yer;
  });

  const ad = h('span.album-ad', {}, t.ad);
  const defter = h(
    'div.album-defter',
    { style: `border-image-source:url("${cizim(`sayfa-${renk}`)}")` },
    h('div.album-baslik', {}, ad, h('span.album-sayac', {}, svg(ISARET.album), `${alinan} / ${kartlar.length}`)),
    izgara,
  );
  let olcu: DefterOlcusu | undefined;
  let yaprak = 0;
  const tane = () => (olcu ? olcu.sutun * olcu.sira : kartlar.length);
  const onceki = yuvarlakDugme(CIZIM.onceki, 'Önceki sayfa', () => yapragaGit(yaprak - 1), 'album-onceki');
  const sonraki = yuvarlakDugme(CIZIM.sonraki, 'Sonraki sayfa', () => yapragaGit(yaprak + 1), 'album-sonraki');
  const el = h('div.album-sayfa', { 'data-tema': t.id }, onceki, defter, sonraki);

  function goster() {
    const sayfa = olcu?.sayfa ?? 1;
    yaprak = Math.max(0, Math.min(sayfa - 1, yaprak));
    let sira = 0;
    yerler.forEach((yer, i) => {
      yer.hidden = Math.floor(i / tane()) !== yaprak;
      const kart = yer.querySelector<HTMLElement>('.kart.yeni');
      if (i % tane() === 0) sira = 0;
      if (kart) kart.style.setProperty('--i', String(sira++));
    });
    el.dataset.yaprak = `${yaprak + 1}/${sayfa}`;
    onceki.hidden = sonraki.hidden = sayfa < 2;
    onceki.disabled = yaprak === 0;
    sonraki.disabled = yaprak === sayfa - 1;
  }
  function yapragaGit(i: number) {
    const hedef = Math.max(0, Math.min((olcu?.sayfa ?? 1) - 1, i));
    if (hedef === yaprak) return;
    const ileri = hedef > yaprak;
    const eski = TEST_YOK_ANIM() ? null : (defter.cloneNode(true) as HTMLElement);
    yaprak = hedef;
    goster();
    if (!eski) return;
    efekt.sayfa();
    eski.classList.add('donen');
    eski.setAttribute('aria-hidden', 'true');
    eski.inert = true;
    Object.assign(eski.style, { left: `${defter.offsetLeft}px`, top: `${defter.offsetTop}px` });
    el.append(eski);
    void yaprakDonsun(eski, ileri).then(() => eski.remove());
  }
  function yerlestir() {
    const W = el.clientWidth;
    const H = el.clientHeight;
    if (!W || !H) return;
    const ilk = !olcu;
    const bas = yaprak * tane();
    const o = (olcu = defterOlc(W, H, kartlar.length));
    const px = (n: number) => `${n}px`;
    el.classList.toggle('dugme-altta', !o.yanda);
    Object.assign(defter.style, {
      width: px(o.en),
      height: px(o.boy),
      borderImageWidth: [o.kenar.ust, o.kenar.sag, o.kenar.alt, o.kenar.sol].map(px).join(' '),
      padding: [o.ic.ust, o.ic.sag, o.ic.alt, o.ic.sol].map(px).join(' '),
    });
    defter.style.setProperty('--o', String(o.olcek));
    // başlık kapağın üst şeridine sığar: uzun ad küçülür
    ad.style.fontSize = px(Math.min(96 * o.olcek, 40, (o.en - 210 * o.olcek - 96) / (ad.textContent!.length * 0.58)));
    Object.assign(izgara.style, { gridTemplateColumns: `repeat(${o.sutun}, ${o.yuva}px)`, gap: px(o.ara) });
    el.closest<HTMLElement>('.album')?.style.setProperty('--kapak-cizgi', px(14 * o.olcek));
    // ekran dönünce çocuğun baktığı kart görünür kalır; ilk açılışta yeni kartın yaprağı gelir
    yaprak = Math.floor((ilk ? Math.max(0, kartlar.findIndex((k) => yeni.includes(k.id))) : bas) / tane());
    goster();
  }
  new ResizeObserver(yerlestir).observe(el);

  return {
    el,
    yapragaGit,
    yeniYapraklar() {
      const say = new Map<number, number>();
      kartlar.forEach((k, i) => {
        const y = Math.floor(i / tane());
        if (yeni.includes(k.id)) say.set(y, (say.get(y) ?? 0) + 1);
      });
      return [...say].map(([yaprak, adet]) => ({ yaprak, adet }));
    },
  };
}

export function albumEkrani(app: Uygulama, param?: { tema?: string }): Ekran {
  kartResimleriniYukle();
  let secili = temaBul(param?.tema ?? '') ?? TEMALAR[0];
  const sekmeler = h('div.album-sekmeler', { role: 'tablist' });
  const sayfaKutu = h('div.sayfa-kutu');

  /**
   * Sayfa çevirme: eski sayfa sırttan kalkıp döner;
   * altından yeni sayfa görünür, kartları çıkartma gibi sırayla yerine oturur. İlk açılışta albüm kapağı açılır gibi.
   */
  function sayfaCevir(onceki: HTMLElement | null, yeni: HTMLElement, ileri: boolean) {
    if (TEST_MODU || azHareket()) {
      sayfaKutu.replaceChildren(yeni);
      return;
    }
    const kartlar = [...yeni.querySelectorAll<HTMLElement>('.album-yer:not([hidden]) .kart')];
    kartlar.forEach((k, i) =>
      k.animate([{ transform: 'scale(.6) rotate(-6deg)', opacity: 0 }, { transform: 'scale(1.06) rotate(1deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], {
        duration: 360,
        delay: (onceki ? 220 : 260) + Math.min(i, 18) * 28,
        easing: 'cubic-bezier(.3,.8,.4,1)',
        fill: 'backwards',
        composite: 'add',
      }),
    );
    if (!onceki) {
      sayfaKutu.replaceChildren(yeni);
      yeni.style.transformOrigin = 'left center';
      yeni.animate([{ transform: 'perspective(1600px) rotateY(-70deg)', opacity: 0 }, { transform: 'perspective(1600px) rotateY(6deg)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], {
        duration: 560,
        easing: 'cubic-bezier(.25,.8,.35,1)',
      });
      return;
    }
    onceki.classList.add('gidiyor');
    sayfaKutu.replaceChildren(yeni, onceki);
    void yaprakDonsun(onceki.querySelector<HTMLElement>('.album-defter')!, ileri).then(() => onceki.remove());
  }
  const kaydir = h('div.kaydir', {}, sayfaKutu);

  function goster(t: Tema, konusma = true) {
    const ileri = TEMALAR.indexOf(t) >= TEMALAR.indexOf(secili);
    secili = t;
    [...sekmeler.children].forEach((s) => {
      const bu = (s as HTMLElement).dataset.tema === t.id;
      s.classList.toggle('secili', bu);
      s.setAttribute('aria-selected', String(bu));
    });
    const onceki = sayfaKutu.firstElementChild as HTMLElement | null;
    sayfaCevir(onceki, albumSayfasi(t).el, ileri);
    if (konusma) {
      const bos = !albumKartlari(t.id).some((k) => durum.i.album.includes(k.id));
      void konus([`${t.ad}.`, bos ? metin('album_bos') : '']);
    }
  }

  TEMALAR.forEach((t) => {
    const acik = temaDurumu(t, durum.i.album.length, premiumMu()).acik;
    const s = h('button.sekme', { 'data-tema': t.id, 'aria-label': t.ad, role: 'tab', type: 'button' }, h('img.sekme-zemin', { src: cizim('sekme'), alt: '', draggable: 'false' }), h('img.sekme-zemin.renkli', { src: cizim(`sekme-${PAKET_RENGI[t.id] ?? 'turuncu'}`), alt: '', draggable: 'false' }), kartEl(t.kapak));
    // kilitli sekme: kapak resmi renkli kalır, üstünde kilit rozeti (gri silik ikon ucuz duruyordu)
    if (!acik) {
      s.classList.add('kilitli');
      s.append(h('i.sekme-kilit', { 'aria-hidden': 'true' }, svg(ISARET.kilit)));
    }
    s.addEventListener('click', () => {
      efekt.sayfa();
      goster(t);
    });
    sekmeler.append(s);
  });

  const el = h(
    'div.album',
    {},
    h('div.ust-cubuk', {}, yuvarlakDugme(CIZIM.geri, 'Geri', () => app.geri()), h('div.orta', {}, baslikBalon('Albümüm', metin('album')))),
    sekmeler,
    kaydir,
  );
  goster(secili, false);
  void konus(metin('album'));
  return { el };
}
