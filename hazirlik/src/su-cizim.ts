// Suyun iki sahnedeki yüksekliği aynı matarada ölçülür. Çizimler assets/hazirlik/sabah içinde katman katman durur
// (arkası, suyu, önü); burada yalnız yerleştirilir, su kesilerek yükselir.
import {sabahUrl} from './cizim';

function svg(view: string, art: string) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" width="100%" height="100%" aria-hidden="true">'+art+'</svg>';
}
const resim=(ad:string,x:number,y:number,w:number,h:number,ek='')=>'<image href="'+sabahUrl(ad)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+ek+'/>';
const lid = resim('matara-kapak',34,0,56,43);

// Şişenin içi. Eğilince su yüzeyi yere paralel kalır; miktarı değişmez.
const sise: [number,number][] = [[45,40],[77,40],[78.5,50],[84,60],[95.4,70],[98.5,80],[98.5,160],[94,173],[28,173],[23.4,160],[23.4,80],[26.6,70],[38,60],[43.4,50]];
const alan = (p: [number,number][]) => Math.abs(p.reduce((t,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return t+x*v-u*y},0))/2;
function siseSuyu(level: number, tilt: number) {
  const ust = 160-94*level;
  if(!tilt) return wave(18,104,ust,177);
  const a = -99*tilt*Math.PI/180;
  const kes = (nx: number, ny: number, d: number) => sise.flatMap(([x,y],i)=>{
    const [u,v]=sise[(i+1)%sise.length], p=x*nx+y*ny-d, q=u*nx+v*ny-d, r:[number,number][]=p>=0?[[x,y]]:[];
    if(p>=0!==q>=0){const t=p/(p-q);r.push([x+(u-x)*t,y+(v-y)*t])}
    return r;
  });
  const hedef = alan(kes(0,1,ust));
  let az=-120, cok=200;
  for(let i=0;i<22;i++){const orta=(az+cok)/2;if(alan(kes(Math.sin(a),Math.cos(a),orta))>hedef)az=orta;else cok=orta}
  const su = kes(Math.sin(a),Math.cos(a),az);
  return su.length?'M'+su.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L')+'Z':'';
}

function bottle(id: string, level: number, capped: boolean, akis='') {
  const kat = (ad: string) => resim('matara-'+ad,18,0,86,177);
  return '<defs><clipPath id="'+id+'"><path data-water="bottle" d="'+siseSuyu(level,0)+'"/></clipPath></defs>'+
    kat('arka')+'<g clip-path="url(#'+id+')">'+kat('su')+'</g>'+akis+kat('on')+(capped?lid:'');
}
function wave(x1:number,x2:number,y:number,bottom:number) {
  return 'M'+x1+' '+y+'q18 -3 38 0t'+(x2-x1-38)+' 0V'+bottom+'H'+x1+'Z';
}
export const mataraResmi=(id:string,level=1,capped=true)=>svg('18 0 86 177',bottle(id,level,capped));
export const kapakResmi=svg('34 0 56 43',lid);

// Bardağın içi: su bu biçimin içinde iner, üst çizgisi de suyla birlikte gider.
let bardakNo=0;
function cup(level:number) {
  const kat = (ad: string, ek='') => resim('bardak-'+ad,47,158,98,71,ek), id='bardak-ici-'+(++bardakNo);
  return '<defs><clipPath id="'+id+'"><path d="M52 172H120.5L112.4 213.5Q85 218.6 59.6 213.5Z"/></clipPath></defs>'+
    kat('arka')+'<g clip-path="url(#'+id+')">'+kat('su',' data-water="cup" transform="'+cupWater(level)+'"')+'</g>'+kat('on');
}
const cupWater=(level:number)=>'translate(0 '+26*(1-level)+')';
// Akan su, matara suyunun içinden kesilmiş ince bir şerit.
let akisNo=0;
const waterStream=(bicim='M-4 0h8l1 52q-4 10-10 0Z')=>{const id='akis-'+(++akisNo);
  return '<g data-stream="" opacity="0"><clipPath id="'+id+'"><path d="'+bicim+'"/></clipPath><g clip-path="url(#'+id+')">'+resim('matara-su',-43,-60,86,177)+'</g></g>'};

// Musluk ve şişe tek koordinat sistemindedir. Dar ekranda da su ağızdan içeri düşer.
export function dolumTezgahi(level:number) {
  return svg('0 0 520 332',
    resim('sebil',50,12,260,298)+
    '<g class="musluk-kolu">'+resim('sebil-kol',232,54,62,39)+'</g>'+
    '<g transform="translate(291 124)">'+waterStream()+'</g>'+
    '<g transform="translate(229 134)">'+bottle('tezgah-sisesi',level,false)+'</g>'+
    '<g transform="translate(316 268)">'+lid+'</g>');
}

// Tam eğilmiş şişenin alt dudağından taşıp bardağın ağzına düşer; başı şişenin boynunun arkasında kalır.
const dokulen=()=>'<g transform="translate(62 37) scale('+1/.78+') rotate(99) translate(-85 -118) translate(85 118)">'+
  waterStream('M14 -1C3 -1-6 5-6 16V51Q-2 55 2.5 51V19C2.5 15 6 13 14 13Z')+'</g>';
export function servisTakimi(level:number) {
  return svg('35 50 215 184',
    cup(level)+
    '<g data-pitcher="" transform="translate(172 86) scale(.78) translate(-62 -37)">'+bottle('sofra-sisesi',1-level*.45,false,dokulen())+'</g>');
}
export function suBardagi(level: number) {
  return svg('47 158 98 71',cup(level));
}

export function suyuCiz(root:HTMLElement, home:boolean, amount:number, tilt:number, flowing:boolean) {
  root.querySelector('[data-water=bottle]')?.setAttribute('d',siseSuyu(home ? amount : 1-amount*.45,home ? 0 : tilt));
  root.querySelector('[data-water=cup]')?.setAttribute('transform',cupWater(amount));
  root.querySelector('[data-stream]')?.setAttribute('opacity',flowing?'1':'0');
  const pitcher=root.querySelector('[data-pitcher]');
  if(pitcher) pitcher.setAttribute('transform','translate('+(172-87*tilt)+' '+(86+32*tilt)+') rotate('+(-99*tilt)+') scale(.78) translate(-62 -37)');
}
