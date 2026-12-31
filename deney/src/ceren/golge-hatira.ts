import { duzen, golgeBoyu, type Duzen } from './izdusum';
import type { YasKumesi } from '../deney-mantik';

// Yalnız dört oyun koordinatı. Gerçek fotoğraf, kamera veya mikrofon yok.
const anahtar = (yas:YasKumesi) => 'minkino.deney.golge.1.'+yas;
export function sakla(yas:YasKumesi,d:Duzen){
  const nokta=[d.t,d.oyuncak.x,d.oyuncak.y,d.isikY];
  try{localStorage.setItem(anahtar(yas),JSON.stringify(nokta));}catch{/* o anki resim ile oyna */}
}
export function hatirla(yas:YasKumesi):Duzen|undefined {
  try{
    const kayit:unknown=JSON.parse(localStorage.getItem(anahtar(yas))||'null');
    if(!Array.isArray(kayit)||kayit.length!==4||!kayit.every(Number.isFinite))return;
    const [t,x,y,a]=kayit;
    if(t<0||t>1||x< -64||x>48||y< -105||y>35||a< -116||a>32)return;
    return duzen(t,x,y,a);
  }catch{return;}
}

// Başlangıçta boy farkı en az 54 piksel. Yalnız feneri kaydırmak
// miniklere yeter. Dört yaşta oyuncağın yeri, beş yaşta ışığın yüksekliği de değişir.
export function karistir(resim:Duzen,yas:YasKumesi){
  const t=golgeBoyu(resim.t)<(golgeBoyu(0)+golgeBoyu(1))/2?1:0;
  const {x,y}=resim.oyuncak;
  return yas==='minik'?duzen(t,x,y,resim.isikY):
    duzen(t,x<0?38:-38,y, yas==='dort'?resim.isikY:resim.isikY< -42?18:-102);
}
export function ara(a:Duzen,b:Duzen,t:number){
  const oran=t*t*(3-2*t);
  const git=(ilk:number,son:number)=>ilk+(son-ilk)*oran;
  return duzen(git(a.t,b.t),git(a.oyuncak.x,b.oyuncak.x),
    git(a.oyuncak.y,b.oyuncak.y),git(a.isikY,b.isikY));
}
