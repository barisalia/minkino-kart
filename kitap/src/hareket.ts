import { cevir } from '../../src/dil/tercih';

// Yüzdeler çizimin tamamına göredir. Kareler yalnız açık sayfada çözülür.
type An = {
  ad: string;
  etiket: [string, string];
  alan: [number, number, number, number];
  en: number;
  yol: [number, number][];
  ms?: number;
  sira?: number[];
  maske?: string;
};
const sahneler: Record<string, An> = {
  'dizim/12': {"ad":"ari","etiket":["Çiçeklerdeki arı","Bee in the flowers"],"alan":[84,47,15,24],"en":12,"yol":[[86,55],[86,51],[87,46],[89,43],[91,42],[93,45],[94,49],[94,54]]},
  'doktor/4': {"ad":"kalp","etiket":["Karttaki kalp","Heart on the card"],"alan":[43,53,12,21],"en":11,"yol":[[48.5,62],[48.5,61],[48.5,59],[48.5,57],[48.5,57],[48.5,59],[48.5,60],[48.5,62]]},
  'doktor/11': {"ad":"kurabiye","etiket":["Kuzu’nun yıldızı","Lamb’s star"],"alan":[49,63,14,24],"en":9,"yol":[[29,71],[32,65],[36,61],[40,60],[45,61],[50,65],[54,70],[56,74]],"sira":[0,1,2,4,3,5,6,7]},
  'ucurtma/6': {"ad":"kuyruk","etiket":["Uçurtmanın kuyruğu","Kite tail"],"alan":[74,2,23,35],"en":29.425837320574164,"yol":[[85.28708133971291,22.316684378320936],[85.28708133971291,22.316684378320936],[85.28708133971291,22.316684378320936],[85.28708133971291,22.316684378320936],[85.28708133971291,22.316684378320936],[85.28708133971291,22.316684378320936],[85.28708133971291,22.316684378320936],[85.28708133971291,22.316684378320936]],"sira":[0,1,2,3,4,5,7,6]},
  'ucurtma/13': {"ad":"kus","etiket":["Ağacın dalları","Tree branches"],"alan":[2,5,23,35],"en":9,"yol":[[17,20],[20,16],[23,13],[26,11],[29,10],[32,10],[35,11],[38,12],[41,13]],"ms":80},
  'dizim/10': {"ad":"su","etiket":["Su damlaları","Water drops"],"alan":[49,60,16,37],"en":16,"yol":[[57,92],[57,92],[57,92],[57,92],[57,92],[57,92],[57,92],[57,92]],"sira":[0,4,1,5,2,6,3,7]},
  'cadir/7': {"ad":"tavsan","etiket":["Çadırın ışığı","Tent light"],"alan":[44,13,18,36],"en":9,"yol":[[50,24],[50,23],[50,22],[51,20],[53,19],[55,21],[56,23],[56,23]]},
  'cadir/8': {"ad":"fare","etiket":["Mandal sepeti","Clothespin basket"],"alan":[36,75,23,20],"en":14,"yol":[[42,87],[42,82],[43,77],[45,75],[47,74],[49,74],[51,77],[52,84]],"sira":[7,1,2,3,5,4,6,0],"maske":"inset(0 0 15% 0)"},
  'kumkale/12': {"ad":"dalga","etiket":["Kanala dolan su","Water in the channel"],"alan":[29,77,21,21],"en":17,"yol":[[32,88],[34,87],[35,85],[37,83],[39,82],[41,81],[42,80],[43,80]],"sira":[3,0,4,1,5,2,6,7]},
  'kumkale/13': {"ad":"yengec","etiket":["Kalenin kapısı","Castle gate"],"alan":[42,59,16,23],"en":13,"yol":[[50,77],[50,78],[49,79],[47,80],[45,80],[43,80],[41,80],[39,80]]},
  'alisveris/3': {"ad":"kabuk","etiket":["Portakalın kabuğu","Orange peel"],"alan":[46,44,18,17],"en":13,"yol":[[53,49],[54,43],[55,39],[56,33],[56,31],[57,34],[58,38],[58,43],[58,49]]},
  'alisveris/9': {"ad":"ugur","etiket":["Penceredeki çiçekler","Flowers by the window"],"alan":[8,17,17,19],"en":8,"yol":[[12,26],[13,23],[14,19],[16,16],[18,16],[20,19],[21,23],[20,27]]},
  'ustkat/3': {"ad":"buhar","etiket":["Sıcak kek","Warm cake"],"alan":[40,59,27,24],"en":20,"yol":[[54,62],[54,60],[54,58],[54,56],[54,54],[54,52],[54,50],[54,48]]},
  'ustkat/11': {"ad":"fare","etiket":["Oyuncak kutusu","Toy box"],"alan":[47,57,29,30],"en":13,"yol":[[55,63],[55,58],[55,54],[55,51],[55,51],[55,51],[55,55],[55,62]],"maske":"inset(0 0 41% 0)"},
  'kurabiye/3': {"ad":"un","etiket":["Kâsedeki un","Flour in the bowl"],"alan":[31,47,28,38],"en":21,"yol":[[46,61],[46,59],[46,57],[46,56],[46,55],[46,53],[46,51],[46,48]]},
  'kurabiye/6': {"ad":"kurabiye","etiket":["Yıldız kurabiye","Star cookie"],"alan":[28,57,22,28],"en":12,"yol":[[36,68],[36,67],[36,59],[36,53],[37,52],[37,56],[36,68],[36,67]]},
  'okul/1': {
    ad: 'kus', etiket: ['Penceredeki kuş', 'Bird at the window'], alan: [37, 7, 18, 34], en: 6,
    yol: [[38,16],[40,15],[42,14],[44,14],[46,15],[48,16],[50,16],[52,15],[54,14]],
    maske: 'polygon(40% 10%,45.3% 10%,45.3% 21%,47.3% 21%,47.3% 10%,51.5% 10%,53% 21%,37.6% 21%)',
  },
  'okul/5': {
    ad: 'kelebek', etiket: ['Çiçeklerdeki kelebek', 'Butterfly in the flowers'], alan: [2,44,15,23], en: 11,
    sira: [0,1,3,2,4,5,6,7], yol: [[5,52],[6,46],[7,40],[9,36],[11,35],[13,37],[14,42],[15,49]],
  },
};

const urls = import.meta.glob('./hareket/*/*.webp', { eager: true, query: '?url&no-inline', import: 'default' }) as Record<string,string>;
const pct = (n: number) => n + '%';

export function hareketKur(tuval: HTMLElement, kitap: string, no: number) {
  const an = sahneler[kitap + '/' + no];
  if (!an) return;
  const [x,y,w,h] = an.alan;
  const hedef = document.createElement('button');
  hedef.type = 'button';
  hedef.className = 'kt-bolge kt-hareket';
  hedef.setAttribute('aria-label', cevir(...an.etiket));
  hedef.dataset.hareket = an.ad;
  Object.assign(hedef.style, { left:pct(x), top:pct(y), width:pct(w), height:pct(h), padding:'0', border:'0', background:'transparent', zIndex:'4', cursor:'pointer' });
  const kat = document.createElement('div');
  kat.setAttribute('aria-hidden','true');
  Object.assign(kat.style, { position:'absolute', inset:'0', pointerEvents:'none', zIndex:'5', clipPath:an.maske ?? 'none' });
  const kareler = an.yol.map(([cx,cy], i) => {
    const im = new Image();
    im.src = urls['./hareket/' + an.ad + '/' + (an.sira?.[i] ?? i) + '.webp'];
    im.alt = '';
    im.hidden = true;
    Object.assign(im.style, {position:'absolute',width:pct(an.en),left:pct(cx),top:pct(cy),transform:'translate(-50%,-50%)'});
    return im;
  });
  const hazir = Promise.all(kareler.map(im=>im.decode())).then(()=>true,()=>false);
  let iptal = false;
  let zaman = 0;
  hedef.onclick = async e => {
    e.stopPropagation();
    if (iptal || hedef.dataset.oynuyor) return;
    hedef.dataset.oynuyor = '1';
    if (!await hazir || iptal) { delete hedef.dataset.oynuyor; return; }
    function goster(i: number) {
      if (iptal) return;
      if (i === kareler.length) {
        kat.replaceChildren();
        delete hedef.dataset.oynuyor;
        return;
      }
      const im = kareler[i];
      im.hidden = false;
      im.dataset.poz = String(i);
      kat.replaceChildren(im);
      zaman = window.setTimeout(()=>goster(i+1), i === kareler.length-1 ? 190 : an.ms ?? 100);
    }
    goster(0);
  };
  tuval.append(hedef,kat);
  return () => {
    iptal = true;
    clearTimeout(zaman);
    hedef.remove();
    kat.remove();
  };
}






