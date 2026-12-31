import {merkez,zaman,type Nokta} from './hareket';

type Malzeme='sut'|'un'|'yumurta';
type Ciz=(ad:string,sinif?:string)=>HTMLImageElement;
type Zamanla=(ms:number,is:()=>void)=>void;

/** Ham madde seçildiği veya bırakıldığı noktadan gelir. Kasedeki malzeme
 * çizimi ancak akışın alt ucu kaseye değdiği anda görünmeye başlar. */
export function kaseyeEkle(kase:HTMLElement,id:Malzeme,dugme:HTMLButtonElement,
  p:Nokta|undefined,ciz:Ciz,sonra:Zamanla,ses:()=>void,bitti:()=>void){
  const son=ciz(id+'-kasede','kr-ham-icerik kr-icerik-'+id);
  kase.append(son);
  if(zaman(900)<100){ses();sonra(20,bitti);return;}
  const kaynak=p??merkez(dugme);
  const un=id==='un',sut=id==='sut';
  const sure=sut?1080:un?1000:920;
  const kabuk=()=>ciz('kabuk','kr-ak kr-kabuk');
  const ilk=dugme.querySelector('img')!.cloneNode(false) as HTMLImageElement;
  ilk.className='kr-ak kr-once';
  const bolge=kase.getBoundingClientRect(),r=dugme.querySelector('img')!.getBoundingClientRect();
  const dolu=sut||un?ciz(sut?'sut-dok':'un-olcusu','kr-ak kr-akan kr-akan-'+id):kabuk();
  const ek=dolu.cloneNode(false) as HTMLImageElement;
  const x=(kaynak.x-bolge.left)*100/bolge.width,y=(kaynak.y-bolge.top)*100/bolge.height;
  const boy=(r.height*100/bolge.height);
  const durak=un?{x:49,y:-2,a:-48,boy:47}:sut?{x:81,y:9,a:-117,boy:54}:{x:62,y:6,a:-82,boy:43};
  Object.assign(ilk.style,{left:durak.x+'%',top:durak.y+'%',height:durak.boy+'%',rotate:durak.a+'deg'});
  kase.append(ilk,dolu,ek);
  dugme.classList.add('kr-eklendi');
  const oynat=(el:Element,k:Keyframe[])=>el.animate(k,{duration:sure,fill:'both',easing:'linear'});
  oynat(ilk,[
    {left:x+'%',top:y+'%',height:boy+'%',rotate:'0deg',opacity:1},
    {left:x+(durak.x-x)*.54+'%',top:Math.min(y,durak.y)+8+'%',height:(boy+durak.boy)/2+'%',rotate:durak.a*.28+'deg',offset:.135},
    {left:durak.x+'%',top:durak.y+'%',height:durak.boy+'%',rotate:durak.a+'deg',opacity:1,offset:.26},
    {opacity:0,offset:.261},{opacity:0}
  ]);
  if(sut||un){
    // Profil ve alt akış iki bitişik bölge. Son damla inerken kaptaki
    // çizim geri kalkabilir. Eksen en alt satırdaki akışın gerçek merkezi.
    const kesim=sut?54:73;
    const ust='inset(0 0 '+(100-kesim)+'% 0)';
    oynat(dolu,[
      {opacity:0,clipPath:ust},{opacity:0,offset:.26},
      {opacity:1,offset:.261,rotate:'0deg'},{opacity:1,offset:.76,rotate:'0deg',translate:'0 0'},
      {opacity:1,offset:.85,rotate:'14deg',translate:'4% -3%'},
      {opacity:0,rotate:'32deg',translate:'27% -15%',clipPath:ust}
    ]);
    const alt=(a:number,b:number)=>'inset('+a+'% 0 '+b+'% 0)';
    oynat(ek,[
      {clipPath:alt(kesim,100-kesim)},{clipPath:alt(kesim,100-kesim),offset:.26},
      {clipPath:alt(kesim-.5,0),offset:.43},{clipPath:alt(kesim-.5,0),offset:.76},
      {clipPath:alt(100,0),offset:.86},{clipPath:alt(100,0)}
    ]);
    oynat(son,[
      {scale:'0'},{scale:'0',offset:.416},{scale:'.36',offset:.46},
      {scale:'.83',offset:.71},{scale:'1.03',offset:.88},{scale:'1'}
    ]);
  }else{
    for(const [i,el] of [dolu,ek].entries()){
      const yon=i===0?-1:1;
      el.style.scale=i===0?'1 1':'-1 1';
      oynat(el,[
        {left:'62%',opacity:0},{left:62+yon*10+'%',rotate:yon*25+'deg',opacity:0,offset:.26},
        {left:62+yon*10+'%',rotate:yon*25+'deg',opacity:1,offset:.261},
        {left:62+yon*15+'%',rotate:yon*6+'deg',opacity:1,offset:.42},
        {left:62+yon*24+'%',rotate:-yon*12+'deg',opacity:1,offset:.6,translate:'-50% -50%'},
        {left:62+yon*27+'%',rotate:-yon*21+'deg',opacity:0,translate:'-50% -95%',offset:.84},
        {opacity:0}
      ]);
    }
    oynat(son,[
      {scale:'0',translate:'0 -68%'},{scale:'0',translate:'0 -68%',offset:.34},
      {scale:'.55',translate:'0 -45%',offset:.5},
      {scale:'.83',translate:'0 -19%',offset:.58},
      {scale:'1.04',translate:'0 0',offset:.65},
      {scale:'1',translate:'0 0',offset:.83},{scale:'1',translate:'0 0'}
    ]);
  }
  sonra(sut||un?sure*.42:sure*.26,ses);
  sonra(sure,bitti);
}
