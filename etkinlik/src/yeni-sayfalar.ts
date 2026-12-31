import { pasta } from './pasta';
import { tangram } from './tangram';
import { gidik } from './gidik';
import { harfa } from './harfa';
import { yilan } from './yilan';
import { hece } from './hece';
import { hayvan } from './hayvan';
import { mama } from './mama';
import { kumiz } from './kumiz';
import { matruska } from './matruska';
import { devecuce } from './devecuce';
import { bulut } from './bulut';
import { kafiye } from './kafiye';
import { pazar } from './pazar';
import { saat } from './saat';
import { otur } from './otur';
import { sakla } from './sakla';
import { kilim } from './kilim';
import { kayak } from './kayak';
import { kizak } from './kizak';
import { teker } from './teker';
import { yumurta } from './yumurta';
import { nereye } from './nereye';
import { ufle } from './ufle';
import { hava } from './hava';
import { acik } from './acik';
import { seskutu } from './seskutu';
import { iyigece } from './iyigece';
import { sessiz } from './sessiz';
import { ceE } from './cee';
import { pazarFilesi } from './file';
import { kimeVersem } from './kime';
import { eritDondur } from './erit';
import { uyku } from './uyku';
import { tahter } from './tahter';
import { corapKukla } from './kukla';
import { suGotur } from './su';
import { dizYik } from './yik';
import { ayakkabi } from './ayak';
import { kimKayar } from './kay';
import { acKucagini } from './kucak';
import { birikinti } from './birikinti';
import { cekCek } from './cek';
import { limonYuzu } from './limon';
import { onceSonra } from './once';
import { kimTers } from './ters';
import { buguluCam } from './cam';
import { uzunHamur } from './hamur';
import { katlaAc } from './katla';
import type { Tanim } from './sahne';

/** 41–56. sayfalar: kitabın sayfa listesinin sonuna eklenir. */
export const YENI: { t: Tanim; ilk: string[]; icerde?: boolean }[] = [
  { t: pasta, ilk: ['pa-basla'], icerde: true },
  { t: tangram, ilk: ['ta-basla'] },
  { t: harfa, ilk: ['ha-basla'] },
  { t: yilan, ilk: ['yi-basla'] },
  { t: hece, ilk: ['he-basla'] },
  { t: mama, ilk: ['mm-basla'] },
  { t: kumiz, ilk: ['kz-basla'] },
  { t: matruska, ilk: ['mt-basla'], icerde: true },
  { t: devecuce, ilk: ['dv-basla'], icerde: true },
  { t: bulut, ilk: ['bl-basla'] },
  { t: kafiye, ilk: ['kf-basla'], icerde: true },
  { t: pazar, ilk: ['pz-basla'] },
  { t: saat, ilk: ['st-basla'], icerde: true },
  { t: kilim, ilk: ['kl-basla'], icerde: true },
  { t: kayak, ilk: ['ky-basla'] },
  { t: kizak, ilk: ['kz2-basla'] },
  // 3 yaş (kitabı dolunca rafa çıkar)
  { t: hayvan, ilk: ['hy-basla'] },
  { t: sakla, ilk: ['sa-basla'], icerde: true },
  { t: gidik, ilk: ['gd-basla'] },
  { t: otur, ilk: ['ot-basla'] },
  { t: teker, ilk: ['tk-basla'] },
  { t: yumurta, ilk: ['ym-basla'] },
  { t: nereye, ilk: ['nr-basla'] },
  { t: ufle, ilk: ['uf-basla'] },
  { t: hava, ilk: ['hv-basla'] },
  { t: acik, ilk: ['ac-basla'] },
  { t: seskutu, ilk: ['sz-basla'] },
  { t: iyigece, ilk: ['ig-basla'] },
  { t: sessiz, ilk: ['ss-basla'], icerde: true },
  { t: suGotur, ilk: ['su-basla'] },
  { t: corapKukla, ilk: ['ck-basla'], icerde: true },
  { t: ceE, ilk: ['ce-basla'] },
  { t: pazarFilesi, ilk: ['pf-basla'] },
  { t: eritDondur, ilk: ['er-basla'] },
  { t: uyku, ilk: ['dh-basla'], icerde: true },
  { t: tahter, ilk: ['tt-basla'] },
  { t: kimeVersem, ilk: ['kn-basla'] },
  // 2 yaş (kitabı dolunca rafa çıkar)
  { t: dizYik, ilk: ['yk-basla'] },
  { t: ayakkabi, ilk: ['km-basla'] },
  { t: kimKayar, ilk: ['kyd-basla'] },
  { t: acKucagini, ilk: ['kuc-basla'] },
  { t: birikinti, ilk: ['hop-basla', 'hop-kuru'] },
  { t: cekCek, ilk: ['cek-basla', 'cek-tut'] },
  { t: limonYuzu, ilk: ['lim-basla'] },
  // 3 yaş, Minik Ustalar (kitabı dolunca rafa çıkar)
  { t: onceSonra, ilk: ['on-basla'] },
  { t: kimTers, ilk: ['te-basla'] },
  { t: buguluCam, ilk: ['bg-basla'] },
  { t: uzunHamur, ilk: ['hm-basla'] },
  { t: katlaAc, ilk: ['ka-nerede', 'ka-ac'] },
];

import { gosteri } from './gosteri';
for (const t of gosteri) YENI.push({ t, ilk: [] });

// 3 yaş, Minik Ustalar'ın altıncısı: sayfa numaraları kaymasın diye en sonda. Sesleri 18 Ocak'ta kaydedilince ilk: ['zk-basla'] olur; o zamana dek yalnız adresle açılır.
import { kazakSokuldu } from './kazak';
YENI.push({ t: kazakSokuldu, ilk: [] });

// 2 yaş, Tatlı Adımlar: sözleri var olan kayıtlardan.
import { kisaBattaniye } from './battaniye';
import { pompala } from './pompa';
import { kabukSoy } from './soy';
import { baloncuk } from './baloncuk';
import { boyaliPati } from './pati';
import { tuneldenKim } from './tunel';
import { sallaSalla } from './salla';
YENI.push({ t: kisaBattaniye, ilk: ['bt-minik'], icerde: true }, { t: pompala, ilk: ['po-balon'], icerde: true }, { t: kabukSoy, ilk: ['so-muz'] }, { t: baloncuk, ilk: ['ba-sise'] }, { t: boyaliPati, ilk: ['pt-hop'], icerde: true }, { t: tuneldenKim, ilk: ['tu-kim'] }, { t: sallaSalla, ilk: ['sl-salla'] });

// 3 yaş Minik Ustalar'ın devamı ve 4 yaş Tatlı Adımlar'ın sonu: sözleri var olan kayıtlardan.
import { basamakBasamak } from './basamak';
YENI.push({ t: basamakBasamak, ilk: ['ha-yetismez', 'lim-yetismedi', 'kyd-yukari', 'bt-nerede', 'hm-uzun', 'tu-bak', 'hm-kisa'] });
import { buyutec } from './buyutec';
YENI.push({ t: buyutec, ilk: ['pt-bak', 'bt-minik', 'bt-kocaman'] });
import { elmaYolu } from './elma';
YENI.push({ t: elmaYolu, ilk: ['ey-ac', 'kf-elma', 'bt-kocaman'] });
import { karTopu } from './kartopu';
YENI.push({ t: karTopu, ilk: ['bt-minik', 'hop-kucuk', 'ba-dustu', 'hop-kocaman', 'tu-bak', 'hop-orta'] });
import { civcivler } from './civciv';
YENI.push({ t: civcivler, ilk: ['pt-bak', 'ka-tuttum', 'yk-birdaha', 'bt-oldu', 'kyd-geldi', 'cek-aa', 'ce-bitti'] });
import { kafamNerede } from './giyin';
YENI.push({ t: kafamNerede, ilk: ['tu-bak', 'bt-cee', 'he-h-el', 'bt-oldu', 'pt-hop', 'ba-hop', 'tu-karanlik'] });
