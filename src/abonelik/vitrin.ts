/**
 * Premium'un açtıkları, kısa vitrin: gerçek oyun kapakları. Premium sayfası (ekran.ts) ve "Artık Premium'sun!"
 * kutlaması (kutlama.ts) aynı listeyi kullanır. Türkçe kapakların adı resmin üstündedir; İngilizcede yazısız resimler
 * ve altında ad.
 */
import { ingilizce } from '../dil';
import { h } from '../ui/dom';

const KAPAK = import.meta.glob<string>('../../assets/uygulama/oyun-kapaklari/{alfabe,matematik,ingilizce,doktor,etkinlik,sef,deney,pati,macera}.webp', { eager: true, query: '?url', import: 'default' });
const RESIM = import.meta.glob<string>(['../../assets/uygulama/etkinlik-resimleri/{matematik,canlan,hazirlik,kartlar,macera}.webp', '../../assets/uygulama/kategoriler/kitap-ikon.webp'], { eager: true, query: '?url', import: 'default' });

const TR = ['alfabe', 'matematik', 'ingilizce', 'doktor', 'etkinlik', 'sef', 'deney', 'pati', 'macera'].map((id) => ({ ad: '', resim: KAPAK[`../../assets/uygulama/oyun-kapaklari/${id}.webp`] }));
const EN = (
  [
    ['Matematik', 'etkinlik-resimleri/matematik'],
    ['Çiz Canlansın', 'etkinlik-resimleri/canlan'],
    ['Okula Hazırlanalım', 'etkinlik-resimleri/hazirlik'],
    ['Bil Bakalım', 'etkinlik-resimleri/kartlar'],
    ['Sesli Maceralar', 'etkinlik-resimleri/macera'],
    ['Hikâyeler', 'kategoriler/kitap-ikon'],
  ] as const
).map(([ad, yol]) => ({ ad, resim: RESIM[`../../assets/uygulama/${yol}.webp`] }));

/** Kapak ızgarası (süs: ekran okuyucuya kapalı, dokunulmaz) */
export function vitrin(sinif: string): HTMLElement {
  const en = ingilizce();
  return h(
    `div.${sinif}${en ? '.adli' : ''}`,
    { 'aria-hidden': 'true' },
    ...(en ? EN : TR)
      .filter((k) => k.resim)
      .map((k) => h('span', {}, h('img', { src: k.resim, alt: '', draggable: 'false', decoding: 'async' }), k.ad ? h('b', {}, k.ad) : null)),
  );
}

/** Kapakları menü açıldıktan sonra sessizce hazırlar: Premium sayfası boş çerçevelerle açılmasın */
export function vitriniHazirla() {
  for (const k of ingilizce() ? EN : TR) if (k.resim) new Image().src = k.resim;
}
