import {yon,basla,bitti,adim} from './yol.mjs'
const oda=(en,bas,son,esya={})=>({en,bas,son,esya})
export const ters={sol:'sag',sag:'sol',yukari:'asagi',asagi:'yukari'}
const kodlar=Object.keys(yon)
const s='sag',u='yukari',a='asagi'
export function gorev(no,b){
 const ortak={no,ara:[],serit:b||no===9,ayna:no===11||b&&no===12}
 const g=b?{
  7:{odalar:[oda(5,[0,2],[4,0],{'2,2':'minder','3,1':'legen'})],ara:[[1,2],[2,1]],tur:0},
  8:{odalar:[oda(5,[4,0],[0,2],{'2,0':'kutu','3,2':'legen'})],gidis:[s,u,s,s,u,s],tur:1},
  9:{odalar:[oda(5,[0,2],[4,0],{'2,2':'minder','3,1':'kutu'})],bozuk:[s,u,s,a,s,s],tur:0},
  10:{odalar:[oda(5,[0,2],[4,0],{'0,1':'kutu','2,2':'minder','3,1':'legen'})],tekrar:[0,1,0,1,2,3],tur:0},
  11:{odalar:[oda(3,[0,2],[2,0],{'0,0':'kutu'}),oda(3,[2,2],[0,0],{'0,2':'minder'})],tur:2},
  12:{odalar:[oda(3,[0,2],[2,0],{'2,2':'minder'}),oda(3,[2,2],[0,0],{'0,1':'kutu'})],ara:[[1,2],[0,0]],tur:2}
 }:{
  7:{odalar:[oda(3,[0,2],[2,0],{'1,1':'minder'})],ara:[[1,2]],tur:0},
  8:{odalar:[oda(3,[1,0],[0,1])],gidis:[u,s],tur:1},
  9:{odalar:[oda(3,[0,2],[2,1],{'1,1':'minder'})],bozuk:[s,u,u],tur:0},
  10:{odalar:[oda(3,[0,2],[2,2],{'1,0':'kutu'})],tekrar:[0,0],tur:0},
  11:{odalar:[oda(3,[0,2],[2,1]),oda(3,[2,2],[0,1])],tur:2},
  12:{odalar:[oda(3,[2,2],[0,0],{'1,1':'minder'})],ara:[[1,2]],tur:1,al:true}
 }
 return {...ortak,...g[no],donus:g[no].gidis?.slice().reverse().map(k=>ters[k])}
}
export function hamle(g,poz,k){
 const parca=g.odalar.map((o,i)=>adim([o],[poz[i]],i&&g.ayna&&(k==='sol'||k==='sag')?ters[k]:k))
 const engel=parca.map(t=>t.engel[0])
 return {engel,konum:engel.includes('duvar')?poz:parca.map(t=>t.konum[0])}
}
export function ilerleme(g,poz,ara){
 return poz[0].join()===g.ara[ara]?.join()?ara+1:ara
}
export function ac(g,tarif){
 return g.tekrar?g.tekrar.map(i=>tarif[i]):tarif.slice()
}
export function tamam(g,poz,ara){
 return ara===g.ara.length&&bitti(g.odalar,poz)
}
export function yollar(g,poz=basla(g.odalar),ara=0,donen=0){
 if(g.donus)return [g.donus.slice(donen)]
 if(!g.serit&&!g.tekrar){
  const q=[{p:poz,n:ara,yol:[]}],gor=new Set()
  for(const {p,n,yol} of q){
   if(tamam(g,p,n))return [yol]
   const id=p.join()+':'+n
   if(gor.has(id))continue
   gor.add(id)
   for(const k of kodlar){
    const t=hamle(g,p,k)
    if(!t.engel.some(Boolean))q.push({p:t.konum,n:ilerleme(g,t.konum,n),yol:[...yol,k]})
   }
  }
  return []
 }
 const liste=[],limit=g.bozuk?.length||g.tekrar?.length||6
 function araYol(p,n,path){
  if(tamam(g,p,n)){
   if(g.bozuk&&(path.length!==limit||path.filter((k,i)=>k!==g.bozuk[i]).length!==1))return
   if(g.tekrar&&path.length!==limit)return
   liste.push(g.tekrar?path.filter((_,i)=>g.tekrar.indexOf(g.tekrar[i])===i):path)
   return
  }
  if(path.length===limit)return
  const tekrar=g.tekrar?.indexOf(g.tekrar[path.length])
  for(const k of tekrar<path.length?[path[tekrar]]:kodlar){
   const t=hamle(g,p,k)
   if(!t.engel.some(Boolean))araYol(t.konum,ilerleme(g,t.konum,n),[...path,k])
  }
 }
 araYol(poz,ara,[])
 return liste.sort((x,y)=>x.length-y.length)
}
