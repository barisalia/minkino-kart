/**
 * Çizgi film oynatıcısı (izle/?video=<id>): film YouTube'dan (youtube-nocookie iframe, IFrame API) oynar, ama ekran
 * bizim: siyah zemin, sol üstte geri düğmesi, başlamadan önce kapak + büyük oynat düğmesi. Film bitince YouTube'un
 * öneri ekranı yerine kapak ve "yeniden" düğmesi gelir (rel=0 yine de yalnız kendi kanalımızı önerir).
 * İnternet yoksa kapağın üstünde bulut işareti; yazı yok. Uygulama arka plana geçince film durur.
 * Videolar: src/video/videolar.ts.
 */
import '../../src/styles/ana.css';
import './izle.css';
import { efekt } from '../../src/audio/ses';
import { arkaPlanDinle, geriDinle } from '../../src/kabuk/yon';
import { erisimVarMi } from '../../src/abonelik/kilit';
import { kilitli } from '../../src/engine/erisim';
import { durumuTazele } from '../../src/abonelik/satin';
import bulutResmi from '../../assets/ortak/baglanti-yok.webp?url';
import { h, svg } from '../../src/ui/dom';
import { sayfaAcildi } from '../../src/ui/gecis';
import { canliDugmeleriBagla } from '../../src/ui/canli-dugme';
import { CIZIM } from '../../src/ui/ortak-dugme';
import { yuvarlakDugme } from '../../src/ui/ortak';
import { anaMenuyeDon } from '../../src/uygulama';
import { SITE } from '../../src/kabuk/ayar';
import { videoBul, VIDEOLAR } from '../../src/video/videolar';

interface YTOynatici {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(sn: number, izin: boolean): void;
}
interface YTAlan {
  Player: new (el: HTMLElement, ayar: Record<string, unknown>) => YTOynatici;
  PlayerState: { ENDED: number; PLAYING: number };
}
declare global {
  interface Window {
    YT?: YTAlan;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** IFrame API betiğini bir kez yükler */
let ytIstek: Promise<YTAlan> | null = null;
function apiYukle(): Promise<YTAlan> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return (ytIstek ??= new Promise((coz, red) => {
    let acik = true;
    const b = document.createElement('script');
    const kes = (e?: Error) => { if (!acik) return; acik = false; clearTimeout(z); if (e) { ytIstek = null; b.remove(); if (!window.YT?.Player) delete window.YT; red(e); } else coz(window.YT!); };
    window.onYouTubeIframeAPIReady = () => kes(window.YT?.Player ? undefined : new Error('YT yok'));
    b.src = 'https://www.youtube.com/iframe_api';
    b.onerror = () => kes(new Error('YT betiği yüklenmedi'));
    const z = window.setTimeout(() => kes(new Error('YT zaman aşımı')), 15000);
    document.head.append(b);
  }));
}


const kok = document.getElementById('izle');
if (kok) {
  canliDugmeleriBagla();
  kok.className = 'mk-kok iz-kok';
  const v = videoBul(new URLSearchParams(location.search).get('video')) ?? VIDEOLAR[0];
  const icerik = 'izle/' + v.id;
  const ilkDurum = durumuTazele();
  const sahne = h('div.iz-sahne');
  const kapak = h('img.iz-kapak', { src: v.kapak, alt: '', draggable: 'false' });
  const oynat = h('button.iz-oynat', { type: 'button', 'aria-label': 'Oynat' }, svg(CIZIM.oynat));
  if (v.oynatX) oynat.style.setProperty('--oynat-x', String(v.oynatX));
  const bulut = h('img.iz-bulut', { src: bulutResmi, alt: '', draggable: 'false', decoding: 'sync', hidden: true });
  let oynatici: YTOynatici | null = null;
  let filmCercevesi: HTMLIFrameElement | null = null;
  let hazirlikSuresi: number | undefined;
  let deneme = 0;
  let arkada = false;
  let duraklatildi = false;
  const gizli = () => document.hidden || arkada;

  const kapakGoster = (goster: boolean) => {
    kapak.hidden = !goster;
    oynat.hidden = !goster;
  };
  const cevrimdisi = () => {
    deneme++; // Geç gelen hazır, hata ve bitiş sinyalleri yeni filme dokunmasın.
    window.clearTimeout(hazirlikSuresi);
    duraklatildi = false;
    filmCercevesi = null;
    oynatici = null;
    sahne.replaceChildren();
    bulut.hidden = false;
    kapakGoster(true);
    oynat.disabled = false;
  };

  // Oynatıcı kurulurken de uygulama arka plana geçebilir. Çocuğun
  // yeniden dokunmasını bekle, kaldığı saniyeyi yalnız film bitince sıfırla.
  const duraklat = () => {
    if (!oynatici && !oynat.disabled) return;
    if (oynat.hidden || oynat.disabled) duraklatildi = true;
    if (!oynat.disabled || filmCercevesi) oynatici?.pauseVideo();
    kapakGoster(true);
  };
  const hazir = () => {
    window.clearTimeout(hazirlikSuresi);
    oynat.disabled = false;
    if (gizli() || duraklatildi) duraklat();
    else kapakGoster(false);
  };
  const bitir = () => {
    duraklatildi = false;
    kapakGoster(true);
  };

  window.addEventListener('message', (e) => {
    if (!filmCercevesi || e.source !== filmCercevesi.contentWindow || e.origin !== SITE) return;
    switch (e.data?.minkino) {
      case 'hazir': hazir(); break;
      case 'bitti': bitir(); break;
      case 'hata': cevrimdisi(); break;
    }
  });

  const baslat = async () => {
    if (gizli() || oynat.disabled) return;
    if (kilitli(icerik)) {
      // İlk dokunuş abonelik yanıtından önce gelebilir. Ücretsiz filmleri
      // bekletme. Bağlantı kesilirse mevcut erişim kararını koru.
      oynat.disabled = true;
      let sinir: number | undefined;
      try {
        await Promise.race([ilkDurum, new Promise<void>(coz => { sinir = window.setTimeout(coz, 3000); })]);
      } finally {
        window.clearTimeout(sinir);
        oynat.disabled = false;
      }
      if (gizli() || (duraklatildi && !oynatici)) {
        if (!oynatici) duraklatildi = false;
        return;
      }
    }
    if (!erisimVarMi(icerik, kok)) return;
    efekt.dokunma();
    bulut.hidden = true;
    if (oynatici) {
      kapakGoster(false);
      if (!duraklatildi) oynatici.seekTo(0, true);
      duraklatildi = false;
      oynatici.playVideo();
      return;
    }
    if (!navigator.onLine) return cevrimdisi();
    const buDeneme = ++deneme;
    const hata = () => { if (buDeneme === deneme) cevrimdisi(); };
    // iOS uygulaması (capacitor://): YouTube, http(s) olmayan sayfada oynatıcıyı reddeder (hata 153). Oynatıcı sitedeki
    // https sayfada (public/yt.html) kurulur, burada çerçeve içinde açılır ve mesajla yönetilir.
    if (!/^https?:$/.test(location.protocol)) {
      const cerceve = h('iframe', { src: `${SITE}/yt?v=${encodeURIComponent(v.youtube)}`, allow: 'autoplay; encrypted-media', title: v.baslik });
      filmCercevesi = cerceve;
      oynat.disabled = true;
      const ilet = (ne: string) => cerceve.contentWindow?.postMessage({ minkino: ne }, SITE);
      oynatici = { playVideo: () => ilet('oynat'), pauseVideo: () => ilet('dur'), seekTo: () => ilet('bastan') };
      hazirlikSuresi = window.setTimeout(hata, 15000);
      cerceve.addEventListener('error', hata);
      sahne.append(cerceve);
      return;
    }
    oynat.disabled = true;
    try {
      const YT = await apiYukle();
      if (gizli() || duraklatildi) {
        duraklatildi = false;
        oynat.disabled = false;
        return;
      }
      // Betiğin yüklenmesi, filmi taşıyan çerçevenin de hazır olduğu anlamına gelmez.
      hazirlikSuresi = window.setTimeout(hata, 15000);
      const yer = h('div');
      sahne.append(yer);
      oynatici = new YT.Player(yer, {
        host: 'https://www.youtube-nocookie.com',
        videoId: v.youtube,
        width: '100%',
        height: '100%',
        playerVars: { autoplay: 0, playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3, fs: 0, disablekb: 1, cc_load_policy: 0, origin: location.origin },
        events: {
          onReady: () => {
            if (buDeneme !== deneme) return;
            hazir();
            if (!oynat.hidden) return;
            oynatici?.playVideo();
          },
          onStateChange: (e: { data: number }) => {
            if (buDeneme !== deneme) return;
            if (e.data === YT.PlayerState.ENDED) bitir();
            if (e.data === YT.PlayerState.PLAYING && (gizli() || duraklatildi)) duraklat();
          },
          onError: hata,
        },
      });
    } catch {
      hata();
    }
  };
  oynat.addEventListener('click', () => void baslat());

  arkaPlanDinle(deger => { arkada = deger; if (arkada) duraklat(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); });
  window.addEventListener('pagehide', duraklat);
  kok.append(sahne, kapak, bulut, oynat, h('div.iz-ust', {}, yuvarlakDugme(CIZIM.ev, 'Ana menü', anaMenuyeDon, 'iz-geri')));
  geriDinle(() => {
    anaMenuyeDon();
    return true;
  });
  sayfaAcildi(kok);
}
