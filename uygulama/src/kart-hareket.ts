import { arkaPlanDinle } from '../../src/kabuk/yon';
import { ingilizce, metinCevir } from '../../src/dil';
import { h } from '../../src/ui/dom';
import './kart-hareket.css';

// Sayfa açılırken yalnız yerel adresler gelir. Ekranda ve oynayan tek bir
// sessiz plan bulunur. Ses düğmesi asıl görevini sürdürür, oyun tek dokunuşla açılır.
const planlar = import.meta.glob<string>(['../../assets/uygulama/kart-hareket/*.mp4', '!**/{doktor,canlan,matematik,matematik-en,giysin,giysin-en,muzik-odasi}.mp4'],
  { eager: true, query: '?url', import: 'default' });
// Doktor, Çiz Canlansın ve Matematik videoları eski düğmeleri gösteriyordu (25 Aralık 2026): yeniden çekilene dek kapak durur.
// Müzik Odası kartında Dinle'ye dokunulduğunda da kapak görünür kalır.
const sira = ['resim','deney','ingilizce','sef','macera'];
const adres = (id: string) => planlar['../../assets/uygulama/kart-hareket/' + id + '.mp4'];

export function kartHareketleri(panel: HTMLElement) {
  const kartlar = sira.flatMap(id => {
    const kart = panel.querySelector<HTMLButtonElement>('.ym-icerik[data-oyun="' + id + '"]');
    if (!kart || !adres(id)) return [];
    const ad = kart.getAttribute('aria-label') ?? '';
    return [{ kart, url: adres(id), ad: id === 'ingilizce' ? 'İngilizce' : ingilizce() ? metinCevir(ad) : ad }];
  });
  type Kart = typeof kartlar[number];
  if (!kartlar.length) return () => {};
  const hareket = matchMedia('(prefers-reduced-motion: reduce)');
  const azVeri = matchMedia('(prefers-reduced-data: reduce)');
  const baglanti = (navigator as Navigator & { connection?: Partial<EventTarget> & { saveData?: boolean } }).connection;
  const bolum = panel.closest<HTMLElement>('.ym-govde')!;
  const gorunen = new Set<HTMLElement>();
  const oynadi = new Set<HTMLElement>();
  let etkin: { kart: HTMLElement; plan: HTMLElement; video: HTMLVideoElement } | undefined;
  let alarm = 0, bekleme = 0;
  let kapandi = false;
  let arkada = false;
  function uygun() {
    return !kapandi && !arkada && !document.hidden && !hareket.matches && !azVeri.matches && !baglanti?.saveData &&
      panel.isConnected && !panel.closest('[inert]') && !panel.closest('.ym-ekran')?.querySelector('[role="dialog"]');
  }
  function dur() {
    window.clearTimeout(alarm);
    window.clearTimeout(bekleme);
    if (!etkin) return;
    const { plan, video } = etkin;
    etkin = undefined;
    video.pause();
    plan.remove();
    video.removeAttribute('src');
    video.load();
  }
  function siradaki(gecikme: number) {
    window.clearTimeout(bekleme);
    if (etkin || !uygun()) return;
    // Her görünür kart en çok bir kez kendiliğinden oynar. İsim düğmesiyle tekrar izlenebilir.
    const aday = kartlar.find(k => gorunen.has(k.kart) && !oynadi.has(k.kart));
    if (!aday) return;
    bekleme = window.setTimeout(() => {
      if (uygun() && gorunen.has(aday.kart)) oynat(aday);
    }, gecikme);
  }
  function oynat({ kart, url, ad }: Kart) {
    if (!uygun() || etkin?.kart === kart) return;
    dur();
    oynadi.add(kart);
    const video = document.createElement('video');
    video.muted = video.defaultMuted = true;
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.setAttribute('aria-hidden','true');
    video.tabIndex = -1;
    const plan = h('span.ym-an', { 'aria-hidden':'true' }, video, h('span', {}, ad));
    etkin = { kart, plan, video };
    const bitir = () => {
      if (etkin?.video !== video) return;
      dur();
      siradaki(3600);
    };
    video.addEventListener('playing', () => {
      if (etkin?.video !== video) return;
      if (!uygun()) return bitir();
      plan.classList.add('ym-ani-goster');
      window.clearTimeout(alarm);
      alarm = window.setTimeout(bitir, 12000);
    }, {once:true});
    video.addEventListener('ended', bitir, {once:true});
    video.addEventListener('error', bitir, {once:true});
    alarm = window.setTimeout(bitir, 4200);
    kart.append(plan);
    video.src = url;
    void video.play().catch(bitir);
  }
  function dokun(e: Event) {
    const hedef = (e.target as Element).closest('.ym-ses');
    if (!hedef) { dur(); return; }
    const aday = kartlar.find(k => k.kart.parentElement === hedef.parentElement);
    if (aday) oynat(aday);
    else { dur(); siradaki(5200); }
  }
  function degis() {
    if (!uygun()) dur();
    else siradaki(1800);
  }
  const kesim = new IntersectionObserver(girdiler => {
    for (const g of girdiler) {
      const kart = g.target as HTMLElement;
      if (g.isIntersecting && g.intersectionRatio >= .8) gorunen.add(kart);
      else {
        gorunen.delete(kart);
        if (etkin?.kart === kart) dur();
      }
    }
    siradaki(1650);
  }, {threshold:[0,.8,1]});
  for (const k of kartlar) kesim.observe(k.kart);
  const durum = new MutationObserver(degis);
  durum.observe(bolum, { attributes:true, attributeFilter:['inert'] });
  if (bolum.parentElement) durum.observe(bolum.parentElement, { childList:true, attributes:true, attributeFilter:['inert'] });
  const birak = arkaPlanDinle(deger => { arkada = deger; degis(); });
  baglanti?.addEventListener?.('change', degis);
  hareket.addEventListener('change', degis);
  azVeri.addEventListener('change', degis);
  document.addEventListener('visibilitychange', degis);
  window.addEventListener('pagehide', dur);
  window.addEventListener('pageshow', degis);
  panel.addEventListener('click', dokun, true);
  return () => {
    kapandi = true;
    dur();
    kesim.disconnect();
    durum.disconnect();
    birak();
    baglanti?.removeEventListener?.('change', degis);
    hareket.removeEventListener('change', degis);
    azVeri.removeEventListener('change', degis);
    document.removeEventListener('visibilitychange', degis);
    window.removeEventListener('pagehide', dur);
    window.removeEventListener('pageshow', degis);
    panel.removeEventListener('click', dokun, true);
  };
}
