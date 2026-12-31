import { kilitliIcerik } from '../abonelik/ekran';
import { efekt, konus, konusuyorMu, sus } from '../audio/ses';
import { metin } from '../audio/metin';
import { albumKartlari, TEMALAR } from '../engine/katalog';
import { durum } from '../engine/ilerleme';
import { temaDurumu } from '../engine/odul';
import { premiumMu } from '../engine/erisim';
import type { Tema } from '../engine/types';
import { bekle, h, sure, svg, TEST_MODU } from '../ui/dom';
import { CIZIM, ISARET, ISARET_URL } from '../ui/ortak-dugme';
import hafizaResmi from '../../assets/kartlar/hafiza.webp?url';
import hafizaSeritResmi from '../../assets/kartlar/hafiza-serit.webp?url';
import { kartEl, kartResimleriniYukle } from '../ui/kart';
import { albumDugmesi, anneBabaDugmesi, baslikBalon, sesDugmesi, yuvarlakDugme } from '../ui/ortak';
import { sinifOynat } from '../ui/hareket';
import type { Ekran, Uygulama } from '../uygulama';

const PAKET_RESMI = import.meta.glob<string>('../../assets/kartlar/paket-*.webp', { eager: true, query: '?url', import: 'default' });
/** Paketin ve albümdeki defterinin kapak rengi (assets/kartlar/paket-*, album/sayfa-*) */
export const PAKET_RENGI: Record<string, string> = {
  hayvanlar: 'turuncu', meyveler: 'yesil', tasitlar: 'mavi', renkler: 'mor', sayilar: 'kirmizi', harfler: 'turkuaz',
};

export function paketEl(t: Tema, i = 0): HTMLElement {
  const sahip = new Set(durum.i.album);
  const kartlar = albumKartlari(t.id);
  const alinan = kartlar.filter((k) => sahip.has(k.id)).length;
  const d = temaDurumu(t, durum.i.album.length, premiumMu());

  const el = h(
    'button.paket',
    { style: `--i:${i}`, 'data-tema': t.id, 'aria-label': t.ad, type: 'button' },
    h('img.paket-zemin', { src: PAKET_RESMI[`../../assets/kartlar/paket-${PAKET_RENGI[t.id] ?? 'turuncu'}.webp`], alt: '', draggable: 'false' }),
    kartEl(t.kapak, { sinif: 'paket-kapak' }),
    h(
      'div.paket-alt',
      {},
      h(`div.paket-ad${t.ad.length > 11 ? '.uzun' : ''}`, {}, t.ad),
      h('div.paket-ilerleme', {}, h('i', { style: `width:${kartlar.length ? (alinan / kartlar.length) * 100 : 0}%` })),
    ),
  );
  if (!d.acik) {
    el.classList.add('kilitli');
    const rozet = h('div.kilit-rozet', {}, svg(d.sebep === 'abonelik' ? ISARET.tac : ISARET.kilit));
    if (d.sebep === 'abonelik') rozet.classList.add('tac');
    else rozet.append(h('small', {}, svg(ISARET.album), String(d.kalan)));
    el.append(rozet);
  }
  return el;
}

export function temalarEkrani(app: Uygulama, param?: { yeniAcilan?: string; mod?: 'hafiza' }): Ekran {
  kartResimleriniYukle();
  let kilit = false;
  /** Bekleyen oyuna geçiş ("X! Başlıyoruz!" sürerken): ekrandan çıkılınca ya da Anne Baba sayfasına gidilince iptal */
  let gidis = 0;
  let iptal: (() => void) | null = null;
  const gidisiIptalEt = () => {
    gidis++;
    iptal?.();
    iptal = null;
  };
  const hafizaModu = param?.mod === 'hafiza';
  const izgara = h('div.tema-izgara');
  TEMALAR.forEach((t, i) => {
    const el = paketEl(t, i);
    if (hafizaModu) el.append(h('div.paket-hafiza', { 'aria-hidden': 'true' }, svg(ISARET.hafiza)));
    if (param?.yeniAcilan === t.id) el.classList.add('yeni-acildi');
    el.addEventListener('click', async () => {
      if (kilit) return;
      const d = temaDurumu(t, durum.i.album.length, premiumMu());
      if (!d.acik) {
        await premiumGoster(el);
        return;
      }
      kilit = true;
      efekt.secim();
      const parlaktiMi = el.classList.contains('yeni-acildi');
      el.classList.add('yeni-acildi');
      const benim = ++gidis;
      iptal = () => {
        kilit = false;
        if (!parlaktiMi) el.classList.remove('yeni-acildi');
      };
      await Promise.all([konus(metin('tema_basla', { tema: t.ad })), bekle(sure(700))]);
      // bu arada Ana ekran / Albüm / Anne Baba düğmesine basıldıysa oyuna geçilmez
      if (benim !== gidis) return;
      iptal = null;
      app.git(hafizaModu ? 'hafiza' : 'oyun', { tema: t.id });
    });
    izgara.append(el);
  });

  // Yan dal: Hafıza Oyunu şeridi (paketlerin üstünde)
  let hafizaSerit: HTMLElement | null = null;
  // oyunda bu ekranda tek iş: paket seçmek (Hafıza'nın düğmesi zaten açılışta, 14 Aralık)
  if (!hafizaModu && TEST_MODU) {
    hafizaSerit = h(
      'button.hafiza-serit',
      { type: 'button', 'aria-label': 'Hafıza Oyunu' },
      h('img.hs-zemin', { src: hafizaSeritResmi, alt: '', width: 1500, height: 200, draggable: 'false' }),
      h('img.hs-resim', { src: hafizaResmi, alt: '', draggable: 'false' }),
      h('span.hs-ad', {}, 'Hafıza Oyunu'),
      h('img.hs-oynat', { src: ISARET_URL.oynat, alt: '', draggable: 'false' }),
    );
    hafizaSerit.addEventListener('click', () => {
      if (kilit) return;
      efekt.secim();
      app.git('temalar', { mod: 'hafiza' });
    });
  }

  const album = albumDugmesi(() => app.git('album'));
  const ebeveyn = anneBabaDugmesi(() => {
    // bekleyen oyuna geçiş iptal
    gidisiIptalEt();
    app.git('ebeveyn');
  });

  const el = h(
    `div.temalar${hafizaModu ? '.mod-hafiza' : ''}`,
    {},
    h(
      'div.ust-cubuk',
      {},
      h('div.ust-grup', {}, yuvarlakDugme(CIZIM.geri, 'Ana ekran', () => app.git('acilis')), ebeveyn),
      h('div.ust-grup', {}, sesDugmesi(), album.el),
    ),
    hafizaModu ? baslikBalon('Hafıza Oyunu', [metin('hafiza_oyunu'), metin('tema_sor')]) : baslikBalon('Kart Paketleri', metin('tema_sor')),
    h('div.kaydir', {}, hafizaSerit, izgara),
  );
  // Her iki kilit de aynı ekranı açar. Kapanınca albüm eşiğini atlayıp oyuna geçme.
  async function premiumGoster(paket: HTMLElement) {
    kilit = true;
    sus();
    el.inert = true;
    try {
      await kilitliIcerik(app.kok);
    } finally {
      el.inert = false;
      kilit = false;
      if (app.aktifAd === 'temalar') paket.focus({ preventScroll: true });
    }
  }
  void konus(hafizaModu ? [metin('hafiza_oyunu'), metin('tema_sor')] : metin('tema_sor'));
  // Bekleyen çocuğa sıradaki açık paket kendini gösterir (14 Aralık)
  let son = performance.now();
  const dokundu = () => (son = performance.now());
  el.addEventListener('pointerdown', dokundu);
  const saat = TEST_MODU ? 0 : window.setInterval(() => {
    if (kilit || konusuyorMu()) return void dokundu();
    if (performance.now() - son < 3000) return;
    dokundu();
    const acik = TEMALAR.filter((t) => temaDurumu(t, durum.i.album.length, premiumMu()).acik);
    const t = acik.find((x) => x.id === param?.yeniAcilan) ?? acik.find((x) => !durum.i.enIyi[`${durum.i.yas}-${x.id}`]) ?? acik[0];
    const k = t && izgara.querySelector<HTMLElement>(`[data-tema="${t.id}"]`);
    if (!k) return;
    k.setAttribute('data-sirada', '');
    void sinifOynat(k, 'paket-sirada', 1400);
  }, 250);
  return {
    el,
    kapat() {
      clearInterval(saat);
      // başka ekrana geçildi (Ana ekran, Albüm): bekleyen oyuna geçiş yapılmaz
      gidisiIptalEt();
    },
  };
}
