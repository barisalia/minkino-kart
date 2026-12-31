/**
 * Çizilmiş dört pozun (duran, çömelik, havada, iniş) kesintisiz akışı (14 Aralık 2026, Barış: "hâlâ uçan kareler var").
 * Pozların boyu birbirinden çok farklı (kaplumbağada %84). Eskiden kareler art arda değişiyor, baş ve gövde yerinden
 * atlıyordu. Şimdi her yeni poz öncekinin ekrandaki kutusundan (eni, boyu, pati çizgisi) başlar ve kendi boyuna açılır.
 * Kutular çizimlerden ölçüldü: kare-olculer.json (sol, üst, sağ, alt; tuvalin binde biri).
 */
import OLCULER from './kare-olculer.json';

type Olcu = readonly [number, number, number, number];
interface Kutu { en: number; boy: number; pati: number }
const olculer = OLCULER as unknown as Record<string, readonly Olcu[]>;
const kutu = (o: Olcu): Kutu => ({ en: (o[2] - o[0]) / 1000, boy: (o[3] - o[1]) / 1000, pati: o[3] / 1000 });
const ara = (a: Kutu, b: Kutu): Kutu => ({ en: Math.sqrt(a.en * b.en), boy: Math.sqrt(a.boy * b.boy), pati: (a.pati + b.pati) / 2 });
const arasi = (a: Kutu, b: Kutu, t: number): Kutu => ({ en: a.en + (b.en - a.en) * t, boy: a.boy + (b.boy - a.boy) * t, pati: a.pati + (b.pati - a.pati) * t });
const yumusak = (t: number) => t * t * (3 - 2 * t);

export const kareAkisiVar = (id: string) => olculer[id]?.length === 4;

/** `pozlar`: dört çizimin adresi. `surdur` false dönerse akış o anda biter ve öğe temiz kalır. Bitince true. */
export async function kareAkisi(img: HTMLImageElement, id: string, pozlar: readonly string[], sureler: readonly number[], surdur: () => boolean, resimKoy: (adres: string) => void): Promise<boolean> {
  const k = olculer[id].map(kutu), yer = k[0].pati;
  const stil = getComputedStyle(img);
  const W = img.clientWidth, H = img.clientHeight, oran = img.naturalWidth / img.naturalHeight;
  if (!W || !H || !oran) return false;
  const boyPx = stil.objectFit === 'contain' ? Math.min(H, W / oran) : H;
  const konum = /([\d.]+)%\s*$/.exec(stil.objectPosition);
  const ustPx = (H - boyPx) * (konum ? Number(konum[1]) / 100 : .5);
  const eskiMerkez = img.style.transformOrigin;
  img.style.transformOrigin = `50% ${ustPx + yer * boyPx}px`;
  let anim: Animation | undefined;

  /** `poz` çizimini, gövdesi `hedef` kutusunu dolduracak biçimde yerleştirir */
  const yerlestir = (poz: number, hedef: Kutu) => {
    const o = k[poz], sy = hedef.boy / o.boy, sx = Math.min(1.35, Math.max(.75, hedef.en / o.en));
    return { scale: `${sx} ${sy}`, translate: `0 ${(hedef.pati - yer - (o.pati - yer) * sy) * boyPx}px` };
  };
  const oyna = async (poz: number, yol: readonly Kutu[], ms: number, easing: string) => {
    if (!surdur()) return false;
    const onceki = anim;
    anim = img.animate(yol.map((x) => yerlestir(poz, x)), { duration: ms, easing, fill: 'forwards' });
    onceki?.cancel();
    await anim.finished.catch(() => {});
    return surdur();
  };

  // havadaki poz yerdeyken: patileri zemine değer
  const havaYerde: Kutu = { ...k[2], pati: yer };
  const cikis = ara(k[1], havaYerde), donus = ara(havaYerde, k[3]);
  const [comel, hava, in_] = sureler;
  const pay = Math.max(yer - k[2].pati, 0) + k[0].boy * .1;
  const ucus = Array.from({ length: 15 }, (_, i): Kutu => {
    const t = i / 14;
    const g = t < .35 ? arasi(cikis, k[2], yumusak(t / .35)) : t > .75 ? arasi(k[2], donus, yumusak((t - .75) / .25)) : k[2];
    return { ...g, pati: yer - 4 * pay * t * (1 - t) };
  });
  try {
    const ilk = ara(k[0], k[1]);
    if (!(await oyna(0, [k[0], ilk], 80, 'ease-in'))) return false;
    resimKoy(pozlar[1]);
    if (!(await oyna(1, [ilk, k[1], k[1]], comel + 20, 'ease-out'))) return false;
    if (!(await oyna(1, [k[1], cikis], 55, 'ease-in'))) return false;
    resimKoy(pozlar[2]);
    if (!(await oyna(2, ucus, hava + 190, 'linear'))) return false;
    resimKoy(pozlar[3]);
    const kalkis = ara(k[3], k[0]);
    if (!(await oyna(3, [donus, { ...k[3], en: k[3].en * 1.04, boy: k[3].boy * .93 }, k[3]], in_ + 30, 'ease-out'))) return false;
    if (!(await oyna(3, [k[3], kalkis], 60, 'ease-in'))) return false;
    resimKoy(pozlar[0]);
    return await oyna(0, [kalkis, k[0]], 120, 'cubic-bezier(.2,.8,.4,1)');
  } finally {
    anim?.cancel();
    img.style.transformOrigin = eskiMerkez;
  }
}
