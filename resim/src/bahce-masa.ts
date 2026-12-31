/** #sahne içine masaKur(sahne, sec). Dokununca await oynat(eylem), ardından masaOyna ve goster(m).
 * goster(m, ipucu): yalnız Aynısını Yap'ta, üst üste yanılınca tek aleti çağırır. davet(true): dört kavanoz sırayla, eşit yanar. */
import type { Masa } from './iki-oyun';
import { ANA_BOYALAR, karisimBul, type AnaBoya } from './boya-karistir/renkler';
import paket from '../../assets/resim/boya-karistir/paketler.json';
import './bahce-masa.css';

const dosyalar = import.meta.glob<string>([
  '../../assets/resim/boya-karistir/{kavanoz-*,canak,canak-boya,kasik,firca-s,firca-b,bardak,bulut-damla,hat-kavanoz}.webp',
  '../../assets/resim/boya-karistir/bahce/dolu-*.webp',
], { eager: true, query: '?url', import: 'default' });
const adres = (ad: string) => dosyalar['../../assets/resim/boya-karistir/' + ad + '.webp'];
const boya = (b: readonly AnaBoya[]) => b.length ? karisimBul(b) : null;
const kil = '#d6985a';

function kat(ust: HTMLElement, sinif: string, ad?: string) {
  const el = document.createElement('span');
  el.className = 'bm-' + sinif;
  if (ad) el.style.backgroundImage = 'url("' + adres(ad) + '")';
  ust.append(el);
  return el;
}
function maske(ust: HTMLElement, sinif: string, ad: string) {
  const el = kat(ust, sinif);
  el.style.maskImage = 'url("' + adres(ad) + '")';
  return el;
}
function damla(ust: HTMLElement) {
  const el = maske(ust, 'damla', 'bulut-damla');
  el.style.backgroundImage = el.style.maskImage;
  return el;
}
function kap(ust: HTMLElement) {
  const el = kat(ust, 'kap', 'canak');
  return maske(el, 'sivi', 'canak-boya');
}

export function masaKur(kok: HTMLElement, sec: (eylem: string) => void) {
  const alan = document.createElement('div');
  alan.className = 'bahce-masa';
  alan.hidden = true;
  const tuslar = new Map<string, HTMLButtonElement>();
  let kapali = false;
  let oynuyor = false;
  function tus(ad: string, etiket: string, sinif: string) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'bm-' + sinif;
    el.dataset.eylem = ad;
    el.setAttribute('aria-label', etiket);
    el.onclick = () => { if (!kapali && !oynuyor) sec(ad); };
    alan.append(el);
    tuslar.set(ad, el);
    return el;
  }

  const kavanozlar = ANA_BOYALAR.map((ad, i) => {
    const el = tus(ad, boya([ad])!.ad, 'kavanoz');
    el.style.left = i * 176 + 'px';
    kat(el, 'hat', 'hat-kavanoz');
    const cam = kat(el, 'cam');
    return { ad, el, cam };
  });
  const kase = tus('karistir', 'Karıştır', 'kase');
  const kaseCam = kat(kase, 'kap', 'canak');
  const katlar = Array.from({ length: 3 }, () => maske(kaseCam, 'sivi', 'canak-boya'));
  const kasik = kat(kase, 'kasik', 'kasik');
  const say = kat(kase, 'say');
  const damlalar = [damla(say), damla(say), damla(say)];
  const canaklar = Array.from({ length: 4 }, (_, i) => {
    const el = tus('canak' + i, 'Çanak', 'canak');
    el.style.left = 1080 + i % 2 * 203 + 'px';
    el.style.top = Math.floor(i / 2) * 160 + 'px';
    return { el, renk: kap(el) };
  });
  const firca = kat(alan, 'firca');
  const uc = maske(firca, 'uc', 'firca-b');
  kat(firca, 'sap', 'firca-s');
  const bardak = tus('yika', 'Fırçayı ve kâseyi yıka', 'bardak');
  kat(bardak, 'su', 'bardak');
  const damlat = damla(alan);
  damlat.hidden = true;
  kok.append(alan);

  function goster(m: Masa, ipucu = '') {
    if (kapali) return;
    alan.hidden = false;
    const renk = boya(m.firca);
    uc.style.backgroundColor = renk?.hex ?? kil;
    for (const { ad, el, cam } of kavanozlar) {
      cam.style.backgroundImage = 'url("' + (adres('bahce/dolu-' + ad) || adres('kavanoz-' + ad)) + '")';
      el.classList.toggle('bm-secili', renk?.id === ad);
    }
    const damla = m.kase.map(a => boya([a])!);
    kase.setAttribute('aria-label', 'Karıştır, ' + damla.length + ' damla ' + damla.map(b => b.ad).join(', '));
    // Karışmadan önce her damla, çizilmiş boya yüzeyinden kendi payını alır.
    const yuzey = m.karisti ? [boya(m.kase)] : damla;
    katlar.forEach((katman, i) => {
      const b = yuzey[i];
      katman.hidden = !b;
      if (!b) return;
      katman.style.backgroundColor = b.hex;
      const pay = 100 / yuzey.length;
      katman.style.clipPath = `inset(0 ${Math.max(0, 100 - pay * (i + 1))}% 0 ${pay * i}%)`;
    });
    damlalar.forEach((el, i) => {
      el.hidden = !damla[i];
      if (damla[i]) el.style.backgroundColor = damla[i].hex;
    });
    canaklar.forEach(({ el, renk: ic }, i) => {
      const b = boya(m.canaklar[i] ?? []);
      ic.style.backgroundColor = b?.hex ?? 'transparent';
      el.setAttribute('aria-label', (i + 1) + '. çanak, ' + (b?.ad ?? 'boş'));
      el.classList.toggle('bm-secili', !!b && renk?.id === b.id);
    });
    for (const [ad, el] of tuslar) el.classList.toggle('bm-ipucu', ipucu === ad);
  }
  /** Uzun süre dokunulmayınca: kavanozlar sırayla ve eşit yanar, hiçbiri öne çıkmaz. */
  function davet(v: boolean) {
    kavanozlar.forEach(({ el }, i) => { el.classList.toggle('bm-sira', v); el.style.animationDelay = v ? i * .55 + 's' : ''; });
  }

  async function oynat(eylem: string) {
    const el = tuslar.get(eylem);
    if (kapali || oynuyor || !el || el.hidden) return;
    oynuyor = true;
    const hareketler: Animation[] = [];
    const hareket = (hedef: HTMLElement, kare: Keyframe[]) => {
      hareketler.push(hedef.animate(kare, { duration: 320, easing: 'ease-in-out' }));
    };
    try {
      const kav = kavanozlar.find(k => k.ad === eylem);
      if (eylem === 'karistir') {
        // Mevcut kaşık klibinin bir tam dönüşünü masanın ölçeğine uyarla.
        hareket(kasik, paket.kasik.yol.slice(29, 49).map(([x, y, a]) => ({
          transform: `translate(${(x - 1040) * .47}px,${(y - 610) * .47}px) rotate(${a}deg)`,
        })));
      } else if (kav) {
        hareket(kav.cam, [{ rotate: '0deg' }, { rotate: '15deg' }, { rotate: '0deg' }]);
        damlat.style.backgroundColor = boya([kav.ad])!.hex;
        damlat.hidden = false;
        const x = el.offsetLeft + el.offsetWidth / 2 - damlat.offsetLeft - damlat.offsetWidth / 2;
        hareket(damlat, [
          { transform: `translate(${x}px, -48px) scale(.5)`, opacity: 0 },
          { transform: `translate(${x * .55}px, -106px)`, opacity: 1 },
          { transform: 'translateY(0) scale(.65)', opacity: 1 },
        ]);
      } else {
        hareket(el, [{ translate: '0' }, { translate: '0 -12px' }, { translate: '0' }]);
        hareket(firca, [{ translate: '0' }, { translate: '0 -22px' }, { translate: '0' }]);
      }
      await Promise.allSettled(hareketler.map(a => a.finished));
    } finally {
      damlat.hidden = true;
      oynuyor = false;
    }
  }
  function kapat() {
    kapali = true;
    alan.getAnimations({ subtree: true }).forEach(a => a.cancel());
    alan.remove();
  }
  return { goster, davet, oynat, kapat };
}

