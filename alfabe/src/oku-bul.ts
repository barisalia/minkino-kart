// "Oku ve bul" (Ceren'le oku'nun ısınması, 21 Kasım): çocuk taştaki sözcüğü kendi okur (ses yok), resimlerden doğrusuna
// dokunur. Doğruysa Ceren sözcüğü okur ve heceleri sırayla yanar; yanlışta ceza yok, Ceren sözcüğü hece hece okur ve
// doğru resim hoplar; çocuk beklemeden yeniden seçer. Sözcüğe dokununca da hece hece okunur. Resimler ve kayıtlar Harf Atölyesi'nin sözcük havuzundan (pano-sozcukleri.ts; yeni çizim yok).
// Kurallar: oku-bul-kurallari.ts.
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import { oyunSesi } from './oyun-sesi';
import { hopla } from './bos-bekle';
import { resmiCanlandir } from './kesfet-canlanma';
import { kaynakAdi, sozcukKareleri } from './a1-kareler';
import { heceler, panoAdi, panoResmi, adSesi, parcaSesi } from './pano-sozcukleri';
import { gecmisiYaz, okuBulOturumu, type OkuBulGecmis, type OkuBulSozcuk, type OkuBulTuru } from './oku-bul-kurallari';
import type { CumleYasi } from './cumle-okuma-kurallari';

const KAYIT = 'minkino-oku-bul-v1';
export const YONERGE = 'cumle-okubul-yonerge';

/** Havuzun resimli, kayıtlı sözcükleri (oku-bul-kurallari'nın beklediği biçimde) */
export function okuBulListesi(): OkuBulSozcuk[] {
  return Object.keys(heceler).filter((id) => !!panoResmi(id)).map((id) => ({ id, ad: panoAdi(id), heceler: heceler[id] }));
}
function gecmisOku(): OkuBulGecmis {
  try { const k = JSON.parse(dersKaydiniOku(KAYIT) ?? '{}'); return { gorulme: k.gorulme ?? {}, son: Array.isArray(k.son) ? k.son : [] }; } catch { return { gorulme: {}, son: [] }; }
}
/** Bu çocuk için bir oturum (boşsa ısınma atlanır) */
export function okuBulTurlari(bitenHarfler: string[], yas: CumleYasi): OkuBulTuru[] {
  return okuBulOturumu(okuBulListesi(), bitenHarfler, yas, gecmisOku());
}

export interface OkuBulBaglami {
  sahne: HTMLElement;
  oku: (id: string, sonra?: () => void) => void;
  sustur: () => void;
  bekle: (ms: number, f: () => void) => void;
  ilerleme: HTMLElement;
  cerenYuzu: string;
  /** 5 sn sessizlikte hedefi gösterir, 12 sn'de yönergeyi yineler (cumle-okuma.ts). */
  bosKur: (goster: () => void, hatirlat?: () => void) => void;
  bosKapat: () => void;
}

/** Turları oynatır; bitince `bitti` çağrılır. */
export function okuBulOyna(b: OkuBulBaglami, turlar: OkuBulTuru[], bitti: () => void) {
  const { sahne } = b;
  let no = 0;
  const noktalar = () => {
    b.ilerleme.innerHTML = '<span class="at-adim co-adim">' + turlar.map((_, i) => '<i class="' + (i < no ? 'at-dolu' : i === no ? 'at-dolu at-simdi' : '') + '"></i>').join('') + '</span>';
  };
  function tur() {
    if (no >= turlar.length) { b.bosKapat(); dersKaydiniYaz(KAYIT, JSON.stringify(gecmisiYaz(gecmisOku(), turlar))); bitti(); return; }
    noktalar();
    const t = turlar[no];
    const hc = heceler[t.hedef];
    sahne.dataset.evre = 'okubul';
    sahne.dataset.hedef = t.hedef;
    sahne.dataset.soru = String(no);
    sahne.dataset.bekliyor = 'false';
    sahne.innerHTML = b.cerenYuzu + '<div class="co-okubul">' +
      '<button type="button" class="co-okubul-soz" aria-label="Sözcük: ' + panoAdi(t.hedef) + '">' + hc.map((h, i) => '<span class="co-okubul-hece" data-i="' + i + '">' + (i === 0 ? h.charAt(0).toLocaleUpperCase('tr') + h.slice(1) : h) + '</span>').join('') + '</button>' +
      '<div class="co-okubul-resimler" data-adet="' + t.secenekler.length + '">' + t.secenekler.map((id) => '<button type="button" class="co-okubul-resim" data-id="' + id + '" aria-label="Resim"><img src="' + panoResmi(id) + '" alt="" draggable="false"></button>').join('') + '</div></div>';
    const hecelerEl = [...sahne.querySelectorAll<HTMLElement>('.co-okubul-hece')];
    const yak = (i: number) => hecelerEl.forEach((e, j) => e.classList.toggle('co-yanik', j === i));
    let bulundu = false, okuma = 0;
    const acik = () => { if (!bulundu) sahne.dataset.bekliyor = 'true'; };
    const hedef = sahne.querySelector<HTMLElement>('.co-okubul-resim[data-id="' + t.hedef + '"]')!;
    const dinle = () => b.bosKur(() => hopla(hedef), () => b.oku(YONERGE));
    /** Ceren sözcüğü hece hece okur, heceler sırayla yanar. Yeni dokunuş eskisini keser. */
    const heceHece = (sonra: () => void) => {
      const bu = ++okuma;
      const adim = (i: number) => {
        if (bu !== okuma || bulundu) return;
        if (i >= hc.length) { yak(-1); sonra(); return; }
        yak(i);
        b.oku(parcaSesi(hc[i]), () => b.bekle(180, () => adim(i + 1)));
      };
      adim(0);
    };
    sahne.querySelector<HTMLButtonElement>('.co-okubul-soz')!.onclick = () => { if (bulundu) return; b.sustur(); dinle(); heceHece(acik); };
    sahne.querySelectorAll<HTMLButtonElement>('.co-okubul-resim').forEach((d) => {
      d.onclick = () => {
        if (bulundu) return;
        b.sustur();
        if (d !== hedef) {
          // ceza yok: komik bir 'boyoyoy' (cila.ts), resim sallanır; Ceren hece hece okur, doğru resim hoplar
          oyunSesi('geri');
          d.classList.remove('co-okubul-yanlis'); void d.offsetWidth; d.classList.add('co-okubul-yanlis');
          dinle();
          heceHece(() => { hopla(hedef); acik(); });
          return;
        }
        bulundu = true;
        sahne.dataset.bekliyor = 'false';
        b.bosKapat();
        oyunSesi('birles');
        d.classList.add('co-okubul-dogru');
        // Doğru resim canlanır (Keşfet'in hareket kareleri varsa onlarla).
        resmiCanlandir(d.querySelector('img'), panoAdi(t.hedef), true, sozcukKareleri(kaynakAdi(t.hedef)));
        sahne.querySelectorAll('.co-okubul-resim').forEach((x) => x.classList.toggle('co-okubul-soluk', x !== d));
        // doğru: Ceren sözcüğü okur, heceler sırayla yanar
        let i = 0;
        yak(0);
        const adim = () => { i++; if (i < hc.length) { yak(i); b.bekle(260, adim); } };
        b.bekle(260, adim);
        b.oku(adSesi(t.hedef), () => { hecelerEl.forEach((e) => e.classList.add('co-yanik')); b.bekle(800, () => { no++; tur(); }); });
      };
    });
    dinle();
    if (no === 0) b.oku(YONERGE, acik); else b.bekle(300, acik);
  }
  tur();
}
