import { sayfaAdresi } from '../../../src/kabuk/sayfa';
import { dugmeCizimi } from '../dugme';
import { ANAHTAR, maceraMi, oku, siradaki, tamamla, type Deney, type Makine } from './akis';
import './gecis.css';

export function adres(ekran='lab',deney?:string) {
  const p=new URLSearchParams(location.search);
  const q=new URLSearchParams({ekran:deney&&maceraMi(deney)?'acik':ekran});
  if(deney) q.set('deney',deney);
  for(const k of ['test','yas','lang','uygulama','hizli'])if(p.has(k))q.set(k,p.get(k)!);
  return sayfaAdresi('./?'+q);
}
export const odaya=()=>location.replace(adres());
export const odaYolu=(m:Makine)=>adres(...siradaki(oku(),m));
let bitti=false;
export function bitir(id:Deney) {
  if(bitti)return;
  bitti=true;
  const kayit=tamamla(oku(),id);
  try {localStorage.setItem(ANAHTAR,JSON.stringify(kayit))} catch { /* kapalı depo */ }
  ileri(adres(...siradaki(kayit)));
}
export function ileri(yol:string) {
  if(document.querySelector('.dn-ileri'))return;
  const b=document.createElement('button');
  b.className='dn-ileri';
  b.setAttribute('aria-label','Sonraki deney');
  b.innerHTML=dugmeCizimi('ileri');
  b.onclick=()=>{b.disabled=true; location.replace(yol)};
  document.body.dataset.son='evet';
  document.body.append(b); b.focus({preventScroll:true});
}
