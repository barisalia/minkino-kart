import {zaman} from './hareket';
import type {RestoranKarakteri} from './restoran-karakterleri';

type Yuz='kapali'|'acik'|'konus'|'mutlu'|'eksi';
type Tepki='sevinc'|'eksi';
type Poz=[Yuz,number];
type Oyun=Record<Tepki,Poz[]>;

// Sayılar saniyenin on ikide biri. Her poz aynı oturuştaki tam çizimi gösterir.
const bekle=(n:number):Poz=>['kapali',n];
const bak=(n:number):Poz=>['acik',n];
const tat=(n:number):Poz=>['konus',n];
const gul=(n:number):Poz=>['mutlu',n];
const burus=(n:number):Poz=>['eksi',n];
const oyun:Record<RestoranKarakteri,Oyun>={
  // Kötü lokmada kimse gülümsemez. Eller yüze bir kez kalkar, bir kez iner; konukları hazırlanışları ve süreleri ayırır.
  mino:{sevinc:[tat(2),bekle(2),gul(6)],
    eksi:[tat(3),burus(8),bekle(3)]},
  lokum:{sevinc:[gul(2),bak(2),gul(6)],
    eksi:[bak(2),burus(9),bak(2),bekle(2)]},
  dede:{sevinc:[bekle(3),tat(2),gul(4)],
    eksi:[bekle(3),tat(2),burus(7),bekle(3)]},
  baba:{sevinc:[bak(2),gul(2),tat(2),gul(3)],
    eksi:[bak(2),burus(9),bekle(3)]},
  babaanne:{sevinc:[tat(2),bekle(3),gul(4)],
    eksi:[tat(3),bekle(2),burus(7),bekle(3)]},
  kino:{sevinc:[bak(2),tat(2),gul(5)],
    eksi:[tat(2),bak(2),burus(9),tat(2),bekle(2)]},
  anne:{sevinc:[bekle(2),gul(3),bekle(2),gul(3)],
    eksi:[tat(3),burus(7),tat(2),bekle(3)]},
  // Küçük arkadaşların tat pozunda yanaklar kabarır.
  tavsan:{sevinc:[tat(2),gul(2),tat(2),gul(4)],
    eksi:[tat(2),burus(8),tat(2),bekle(2)]},
  seftali:{sevinc:[bekle(2),tat(3),gul(5)],
    eksi:[tat(3),burus(8),bekle(3)]},
  zipzip:{sevinc:[bak(2),gul(2),bak(2),gul(4)],
    eksi:[bak(2),burus(8),bak(2),bekle(2)]},
  bulut:{sevinc:[tat(3),bak(2),gul(4)],
    eksi:[tat(3),bekle(2),burus(7),bekle(3)]},
};

type Oynatici={baslat:(ad:Tepki)=>Promise<void>;dur:()=>void};
const oyuncular=new WeakMap<HTMLElement,Oynatici>();

export function mimikleriBagla(el:HTMLElement,kim:RestoranKarakteri,goster:(yuz:Yuz)=>void){
  let kare=0,bitir:(()=>void)|undefined;
  function dur(){
    cancelAnimationFrame(kare);
    bitir?.();
    bitir=undefined;
  }
  function baslat(ad:Tepki){
    dur();
    const pozlar=oyun[kim][ad];
    if(zaman(1000)<1000){
      goster(ad==='eksi'?'eksi':pozlar[pozlar.length-1][0]);
      return Promise.resolve();
    }
    const ilk=performance.now();
    return new Promise<void>(son=>{
      bitir=son;
      let i=-1,sinir=0;
      function izle(an:number){
        if(!el.isConnected||el.dataset.poz!=='otur'){dur();return;}
        const sira=Math.floor((an-ilk)*12/1000);
        if(sira>=sinir){
          // Geciken ekran birikmiş pozları peş peşe basmaz.
          do {
            if(++i===pozlar.length){dur();return;}
            sinir+=pozlar[i][1];
          }while(sira>=sinir);
          goster(pozlar[i][0]);
        }
        kare=requestAnimationFrame(izle);
      }
      izle(ilk);
    });
  }
  const oynatici={baslat,dur};
  oyuncular.set(el,oynatici);
  return oynatici;
}
