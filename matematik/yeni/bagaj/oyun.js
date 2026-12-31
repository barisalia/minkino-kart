// Bagaja Sığar mı?: çocuk eşyaları bagaja dizer, koca karpuza yer açar, plajda istenen eşyayı bulur.
// 1 ev (yerleştir) · 2 köy (hediyeleri ver, karpuza yer aç) · 3 deniz (bul ve ver). Kapağı çekmek hep "tamam" demektir.
import {$,big,tr,px,sleep,clamp,scale,play,ask,spoken,picture,touch,hint,stopHint,mould,finish} from '../kalip.js'
import {hareket,durdur} from '../tepki.js'
const art='/assets/matematik/bagaj/', cast='/assets/matematik/dolmus/'
const denge=hareket(art,'denge'), karpuz=hareket(art,'karpuz')
// Ceren dışındaki sesler ses/kim.json içinde.
const lines={
 yerles:['Denize gidiyoruz! Eşyaları tut, bagaja yerleştir. Hepsi sığınca kapağı çek!','We are off to the sea! Put the things in the trunk. When they all fit, pull the lid!'],
 yerlesBuyuk:['Denize gidiyoruz! Hepsini bagaja sığdır. Eşyaya dokunursan döner. Sonra kapağı çek!','We are off to the sea! Fit everything in the trunk. Tap a thing to turn it. Then pull the lid!'],
 sigdi:['Hepsi sığdı! Hadi yola!','It all fits! Off we go!'],
 kaldi:['Dur! Bizi unuttun!','Stop! You forgot us!'],
 hediye:['Hop, tümsek! Bagaj karıştı. Babaanneye hediyelerini ver!','Whoops, a bump! The trunk is a mess. Give Grandma her presents!'],
 karpuz:['Babaanne koca bir karpuz verdi! Karpuza yer aç, hepsini sığdır!','Grandma gave us a huge watermelon! Make room for it and fit everything in!'],
 kapanmiyor:['Kapak kapanmıyor! Bana dokun, üstünde zıplayayım!','The lid will not close! Tap me and I will jump on it!'],
 kapandi:['Oldu, kapandı! Denize gidiyoruz!','Done, it is shut! To the sea!'],
 ust:['Geldik! Karpuzun üstünde ne var? Onu ver!','We are here! What is on top of the watermelon? Give it to me!'],
 alt:['Karpuzun altında ne var? Onu ver!','What is under the watermelon? Give it to me!'],
 yan:['Karpuzun hemen yanında ne var? Onu ver!','What is right next to the watermelon? Give it to me!'],
 uzun:['En uzun eşya hangisi? Onu ver!','Which thing is the longest? Give it to me!'],
 buyuk:['En büyük eşya hangisi? Onu ver!','Which thing is the biggest? Give it to me!'],
 rTop:['Zıpzıp, zıp zıp zıplayan bir şey istiyor. Ne o?','Zıpzıp wants something that bounces. What is it?'],
 rKova:['Kumdan kale yapacağız. Ne lazım?','We are going to build a sandcastle. What do we need?'],
 rBavul:['Giysilerimiz neyin içinde? Onu aç!','Where are all our clothes? Open it!'],
 rSemsiye:['Güneş çok sıcak! Bize gölge yapacak şeyi ver!','The sun is so hot! Give us something for shade!'],
 rGitar:['Lokum şarkı çalacak. Ne lazım?','Lokum wants to play a song. What does he need?'],
 rSimit:['Yüzerken belimize ne takarız? Onu ver!','What do we wear around our waist when we swim? Give it to me!'],
 rKarpuz:['Karnımız acıktı! Yeşil ve yuvarlak olanı ver!','We are hungry! Give us the round green one!'],
 degil:['O değil! Kafama kondu! Bana dokun, geri koyayım.','Not that one! It landed on my head! Tap me and I will put it back.'],
 uyandim:['Ben bavulda uyuyordum! Geldik mi?','I was asleep in the suitcase! Are we there yet?'],
 kurduk:['Plajımız hazır! Hepsini sen buldun!','Our beach is ready! You found everything!']
}
const cols=big?6:4, rows=big?3:2, cell=900/cols, left=80, top=230
// ---- eşyalar: en × boy (göz). Küçükte uzun eşyalar iki göze küçülür.
const shape={bavul:[2,1],top:[1,1],kova:[1,1],karpuz:[2,2],simit:[2,2],semsiye:[big?3:2,1],gitar:[big?3:2,1],'hediye-1':[2,1],'hediye-2':[2,1],'hediye-3':[3,1]}
const names={bavul:tr('Bavul','Suitcase'),top:tr('Top','Ball'),kova:tr('Kova','Bucket'),karpuz:tr('Karpuz','Watermelon'),simit:tr('Deniz simidi','Swim ring'),semsiye:tr('Şemsiye','Parasol'),gitar:tr('Gitar','Guitar'),'hediye-1':tr('Pembe hediye','Pink present'),'hediye-2':tr('Mavi hediye','Blue present'),'hediye-3':tr('Mor hediye','Purple present')}
// Tümsekten sonraki karışık bagaj: [eşya, sütun, satır, dik mi]. Hediyeler çıkınca karpuza toplu yer kalmaz (bagaj-dene.mjs denetler).
const sets=big?[
 [['bavul',2,2],['gitar',0,0],['hediye-1',0,2],['hediye-3',3,0],['semsiye',0,1],['simit',4,1]],
 [['gitar',3,2],['simit',0,0],['hediye-3',2,0,1],['semsiye',3,1],['bavul',3,0],['hediye-1',0,2]],
 [['semsiye',3,2],['hediye-1',1,0],['simit',1,1],['gitar',3,1],['hediye-3',0,0,1],['bavul',3,0]]
]:[
 [['top',0,1],['hediye-1',1,1],['kova',3,1],['hediye-2',0,0],['bavul',2,0]],
 [['gitar',0,1],['hediye-2',2,1],['hediye-1',0,0],['semsiye',2,0]],
 [['kova',0,1],['hediye-2',1,1],['top',3,1],['hediye-1',0,0],['gitar',2,0]]
]
const scene=$('sahne'), state=scene.dataset, car=$('araba')
let game=0, round, items=[], lidWork, clue, asked, misses

const at=(el,[x,y])=>{el.style.left=px(x);el.style.top=px(y);return el}
const squash=el=>el.animate([{scale:'1 1'},{scale:'1.05 .92'},{scale:'1 1'}],200)
/** Öğenin sahnedeki orta noktası. */
function middle(el){
 const r=el.getBoundingClientRect(), o=scene.getBoundingClientRect()
 return [(r.left+r.width/2-o.left)/scale,(r.top+r.height/2-o.top)/scale]
}

// ---- bagajın kuralı
const wide=i=>i.turned?i.h:i.w, high=i=>i.turned?i.w:i.h
const inside=()=>items.filter(i=>i.spot), outside=()=>items.filter(i=>!i.spot)
const meets=(a,[x,y],b)=>x<b.spot[0]+wide(b)&&b.spot[0]<x+wide(a)&&y<b.spot[1]+high(b)&&b.spot[1]<y+high(a)
const fits=(i,[x,y])=>x>=0&&y>=0&&x+wide(i)<=cols&&y+high(i)<=rows
const blockers=(i,spot)=>inside().filter(o=>o!==i&&meets(i,spot,o))
const free=(i,spot)=>fits(i,spot)&&!blockers(i,spot).length
/** Parmağın gösterdiği yere en yakın boş yer; bir göz uzağına kadar bakar. */
function nearest(i,x,y,reach=.8){
 let best, close=reach
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const d=Math.hypot(c-x,r-y)
  if(d<close&&free(i,[c,r])){best=[c,r];close=d}
 }
 return best
}
/** Bırakınca nereye oturacağı. */
function landing(i,[x,y]){
 while(free(i,[x,y+1]))y++
 return [x,y]
}
/** Altı boş olan düşer. */
function settle(){
 let moved, fell=false
 do{
  moved=false
  for(const i of inside()){
   const low=landing(i,i.spot)
   if(low[1]!==i.spot[1]){i.spot=low;moved=fell=true}
  }
 }while(moved)
 return fell
}

// ---- eşyaların görünüşü
const cells=Array.from({length:cols*rows},(_,n)=>{
 const c=at(picture(art+'hucre.webp'),[left+n%cols*cell,top+Math.floor(n/cols)*cell])
 c.style.width=c.style.height=px(cell)
 $('gozler').append(c)
 return c
})
function light(i,spot){
 cells.forEach((c,n)=>{
  const x=n%cols, y=Math.floor(n/cols)
  const on=spot&&x>=spot[0]&&x<spot[0]+wide(i)&&y>=spot[1]&&y<spot[1]+high(i)
  const src=art+(on?'hucre-isik':'hucre')+'.webp'
  if(!c.src.endsWith(src))c.src=src
 })
}
function show(i){
 const w=wide(i)*cell, h=high(i)*cell, s=i.el.style
 s.width=px(w)
 s.height=px(h)
 s.setProperty('--r',i.turned?'90deg':'0deg')
 if(i.spot){
  at(i.el,[left+i.spot[0]*cell,top+i.spot[1]*cell])
  s.scale=1
  s.zIndex=1
 }else{
  at(i.el,[i.home[0]-w/2,i.home[1]-h/2])
  s.scale=i.small
  s.zIndex=3
 }
}
/** Dışarıdakiler öndeki yerde yan yana bekler. */
function refresh(){
 const out=outside()
 for(const i of out)i.small=Math.min(.62,(i.turned?196:152)/(high(i)*cell))
 const total=out.reduce((n,i)=>n+wide(i)*cell*i.small,0)
 const gap=Math.min(70,(1540-total)/Math.max(1,out.length))
 let x=530-(total+gap*(out.length-1))/2
 for(const i of out){
  const w=wide(i)*cell*i.small
  i.home=[x+w/2,950-high(i)*cell*i.small/2]
  x+=w+gap
 }
 for(const i of items)if(!i.held)show(i)
 state.disarida=out.length
}
function thing(name){
 const [w,h]=shape[name], el=touch(art+name+'.webp',names[name]), i={name,w,h,el}
 el.className='esya '+name
 el.style.setProperty('--w',px(w*cell))
 el.style.setProperty('--h',px(h*cell))
 $('esyalar').append(el)
 drag(i)
 return i
}
function drop(i,x,y){
 const spot=nearest(i,x,y)||[clamp(Math.round(x),0,cols-wide(i)),clamp(Math.round(y),0,rows-high(i))]
 // Dolu yere bırakılırsa oradakiler zıplayıp yere iner.
 const out=blockers(i,spot)
 for(const o of out){
  o.spot=null
  o.el.animate([{translate:'0 0'},{translate:'0 -120px',rotate:'-14deg'},{translate:'0 0'}],{duration:420,easing:'ease-out'})
 }
 i.spot=spot
 settle()
 refresh()
 play(out.length?'yay':'tak',out.length?1.2:1.1)
 const heavy=i.name==='karpuz'
 setTimeout(()=>{
  play(heavy?'pat3':'pat2',heavy?.7:1.1)
  bounce(heavy?1.8:.6)
  i.el.animate([{scale:'1 1'},{scale:'1.06 .9'},{scale:'.98 1.04'},{scale:'1 1'}],220)
 },190)
}
function turn(i){
 play('kol',1.5)
 const spot=i.spot&&[i.spot[0]+(wide(i)-high(i))/2,i.spot[1]+(high(i)-wide(i))/2]
 i.spot=null
 i.turned=!i.turned
 if(spot){
  i.spot=nearest(i,...spot,1.6)
  if(!i.spot)play('yay',1.2)
  settle()
 }
 refresh()
}
function drag(i){
 const el=i.el
 let start, from, moved
 const float=()=>{
  const x=parseFloat(el.style.left), y=parseFloat(el.style.top), cx=x+wide(i)*cell/2, cy=y+high(i)*cell/2
  return {x:(x-left)/cell,y:(y-top)/cell,over:cx>20&&cx<1040&&cy>90&&cy<740,right:cx>1000&&cy>250}
 }
 el.onpointerdown=e=>{
  if(el.disabled||state.phase==='ask')return
  stopHint()
  el.setPointerCapture(e.pointerId)
  start=[e.clientX,e.clientY]
  moved=0
 }
 el.onpointermove=e=>{
  if(!start)return
  const dx=(e.clientX-start[0])/scale, dy=(e.clientY-start[1])/scale
  moved=Math.max(moved,Math.hypot(dx,dy))
  if(moved<14)return
  if(!i.held){
   i.held=true
   i.was=i.spot
   from=[parseFloat(el.style.left),parseFloat(el.style.top)]
   i.spot=null
   el.classList.add('tutulu')
   el.style.scale=1
   el.style.zIndex=9
   play('tak',1.4)
   // Alttan çekilince üsttekiler düşer.
   if(settle())play('pat2',.9)
   refresh()
  }
  at(el,[from[0]+dx,from[1]+dy])
  el.style.rotate=clamp(dx/50,-7,7)+'deg'
  const f=float(), spot=state.phase==='pack'&&f.over&&nearest(i,f.x,f.y)
  light(i,spot&&landing(i,spot))
 }
 const up=()=>{
  if(!start)return
  start=null
  light()
  if(!i.held){
   if(state.phase==='gift')return give(i)
   if(big&&i.w!==i.h)turn(i)
   else{
    play('yay',1.4,.5)
    el.animate([{translate:'0 0'},{translate:'0 -26px'},{translate:'0 0'}],260)
   }
   return ready()
  }
  i.held=false
  el.classList.remove('tutulu')
  el.style.rotate=''
  const f=float()
  if(state.phase==='gift'){
   if(f.right)return give(i)
   i.spot=nearest(i,...i.was,9)
   settle()
   refresh()
  }else if(f.over)drop(i,f.x,f.y)
  else{
   play('yay',1.3,.5)
   refresh()
  }
  ready()
 }
 el.onpointerup=up
 el.onpointercancel=up
 el.onclick=()=>state.phase==='ask'&&answer(i)
}

// ---- araba
function bounce(force=1){
 const move=[{translate:'0 0'},{translate:'0 '+11*force+'px'},{translate:'0 '+-6*force+'px'},{translate:'0 0'}]
 for(const el of [$('kasa'),$('kapak'),...inside().map(i=>i.el)])el.animate(move,{duration:380+force*60,easing:'ease-out'})
}
const heads=[['zipzip',115],['mila',395],['lokum',675]].map(([n,x])=>{
 const h=picture(cast+n+'-cam.webp')
 h.style.left=px(x)
 $('baslar').append(h)
 return h
})
const cheer=()=>heads.forEach((h,n)=>h.animate([{translate:'0 0'},{translate:'0 -16px'},{translate:'0 0'}],{duration:280,delay:n*70,iterations:3}))
const lid=touch(art+'kapak-acik.webp',tr('Kapağı çek','Pull the lid'),()=>{
 if(lidWork)return lidWork()
 if(state.phase==='pack')close()
})
// Yardım elinin göstereceği tutamak yeri.
const grip=document.createElement('div')
grip.style.cssText='left:520px;top:50px;width:20px;height:20px'
$('kapak').append(lid,grip)
async function cover(frames){
 for(const f of frames){
  look(lid,art+'kapak-'+f)
  car.className=f
  $('kapak').className=f==='acik'?'acik':''
  await sleep(95)
 }
 state.kapak=frames.at(-1)
}
async function close(){
 lock()
 state.phase='fly'
 play('kol',1.1)
 const left=outside()
 state.outcome=left.length?'disarida':'tam'
 state.ilk??=state.outcome
 if(left.length)return behind(left)
 if(round===1)return stuck()
 await cover(['yari','kapali'])
 play('pat3',.8)
 bounce(1.2)
 ask('sigdi')
 play('yasasin',1,.6)
 cheer()
 await spoken(1500)
 begin(round+1)
}
/** Unutulan eşya arabanın peşinden zıplar, Kino da koşar. */
async function behind(left){
 await cover(['yari','kapali'])
 play('pat3',.8)
 await sleep(150)
 play('zil',.8,.7)
 play('makine',.8,.7)
 for(const i of left){
  i.el.style.left=px(parseFloat(i.el.style.left)+270)
  $('yol').append(i.el)
 }
 const go={duration:2500,easing:'ease-in-out',fill:'both'}
 const away=car.animate([{scale:1,translate:'0 0'},{scale:.5,translate:'0 -130px',offset:.4},{scale:.5,translate:'0 -130px',offset:.6},{scale:1,translate:'0 0'}],go)
 look(kino,art+'kino-sasir')
 setTimeout(()=>ask('kaldi'),350)
 const hops=(el,x,n)=>el.animate([0,.12,.24,.36,.48,.6,.8,1].map((o,k)=>{
  const t=o>.6?(1-o)/.4:o/.6
  return {offset:o,translate:px(x*t)+' '+px(-150*t-(k%2?90:0)),rotate:(k%2?n%2?16:-16:0)+'deg'}
 }),{...go,easing:'linear'})
 const run=[hops(kino,230,1),...left.map((i,n)=>hops(i.el,(530-i.home[0])*.45,n))]
 const thump=setInterval(()=>play('yay',1.2+Math.random()*.4,.4),300)
 await sleep(1500)
 clearInterval(thump)
 play('araba',.8,.7)
 await away.finished
 for(const a of [away,...run])a.cancel()
 for(const i of left)$('esyalar').append(i.el)
 refresh()
 look(kino,art+'kino-dur')
 await cover(['yari','acik'])
 play('tak')
 state.phase='pack'
 ready()
}
/** Karpuzla kapak kapanmaz: Lokum üstünde zıplar. */
async function stuck(){
 await cover(['yari'])
 play('yay',.7)
 bounce(1)
 await car.animate([{scale:1},{scale:.76}],{duration:300,easing:'ease-out',fill:'forwards'}).finished
 heads[2].hidden=true
 let n=0
 const s=touch(art+'lokum-otur-1.webp',tr('Lokum’u zıplat','Make Lokum jump'),async()=>{
  lock()
  n++
  look(s,art+'lokum-otur-1')
  play('sicrama',1.1+n*.1,.5)
  await s.animate([{translate:'0 '+(n-1)*14+'px'},{translate:'0 -130px',easing:'ease-in'},{translate:'0 '+n*14+'px'}],{duration:430,easing:'ease-out',fill:'forwards'}).finished
  look(s,art+'lokum-otur-0')
  play('pat3',.8+n*.1)
  bounce(1.4)
  if(n<3){
   await sleep(140)
   return ready(s)
  }
  await cover(['kapali'])
  play('yasasin',1,.6)
  ask('kapandi')
  cheer()
  await spoken(1500)
  s.remove()
  heads[2].hidden=false
  begin(2)
 })
 s.style.cssText='left:365px;top:-215px;width:330px;height:300px'
 $('ust').append(s)
 s.animate([{translate:'0 -160px'},{translate:'0 0'}],{duration:260,easing:'ease-in'})
 ask('kapanmiyor')
 ready(s)
}
/** Araba ileri gider: arkadan görünür, küçülür; sıradaki yer yaklaşır. */
async function drive(to){
 const me=kino, size=to===2?.72:1, was=getComputedStyle(car).scale, ms=2400
 me.animate([{translate:'0 0',scale:1},{translate:'200px -120px',scale:.4}],{duration:260,easing:'ease-in'}).finished.then(()=>{me.hidden=true})
 if(granny)granny.hidden=true
 await sleep(240)
 play('zil',.8,.7)
 play('makine',.8,.8)
 // Yolda da eli boş kalmaz: arabaya dokununca korna çalar.
 lidWork=()=>{
  play('zil',.8+Math.random()*.5)
  cheer()
  $('kasa').animate([{rotate:'0deg'},{rotate:'-1.2deg'},{rotate:'1deg'},{rotate:'0deg'}],260)
 }
 lid.disabled=false
 const old=$('fon-'+(to-1)), next=$('fon-'+to)
 old.animate([{scale:1,opacity:1},{scale:1.7,opacity:1,offset:.5},{scale:2.1,opacity:0,offset:.7},{scale:2.1,opacity:0}],{duration:ms,easing:'ease-in'})
 next.classList.add('acik')
 next.animate([{scale:.8},{scale:.86,offset:.45},{scale:1}],{duration:ms,easing:'ease-out'})
 for(const a of car.getAnimations())a.cancel()
 const trip=car.animate([{scale:was,translate:'0 0'},{scale:.55,translate:'0 -70px',offset:.25},{scale:.55,translate:'0 -70px',offset:.75},{scale:size,translate:size<1?'-398px 60px':'0 0'}],{duration:ms,easing:'ease-in-out',fill:'forwards'})
 const shake=[$('kasa'),$('kapak'),$('esyalar')].map(el=>el.animate([{translate:'0 0'},{translate:'0 -8px'},{translate:'0 3px'}],{duration:230,iterations:99}))
 await sleep(ms*.45)
 if(to===1){
  // Tümsek: bagaj bu yüzden karışır.
  play('sicrama',.8,.7)
  car.animate([{rotate:'0deg',transform:'translateY(0)'},{rotate:'-7deg',transform:'translateY(-190px)',offset:.45,easing:'ease-in'},{rotate:'0deg',transform:'translateY(0)'}],{duration:620,easing:'ease-out'})
  cheer()
  setTimeout(()=>play('pat3',.6,1.4),600)
 }
 await trip.finished
 for(const a of shake)a.cancel()
 car.style.scale=size
 car.style.translate=size<1?'-398px 60px':''
 trip.cancel()
 old.classList.remove('acik')
 lidWork=null
 lock()
}

// ---- Kino ve Babaanne
let kino, granny
/** Düğmenin iki resmi (kendisi ve parlayan hattı) birlikte değişir. */
const look=(b,src)=>{for(const i of b.querySelectorAll('img'))if(!i.src.endsWith(src+'.webp'))i.src=src+'.webp'}
function stand(name,spot,label){
 const b=touch(art+name+'-dur.webp',label)
 b.className='kisi'
 $('kisiler').append(at(b,spot))
 return b
}
/** Bir eşyayı sahnede yay çizerek uçurur. */
async function fly(name,from,to,size,ms=420){
 const img=picture(art+name+'.webp'), [w,h]=shape[name], s=size/Math.max(w,h), W=w*s, H=h*s
 const where=([x,y])=>px(x-W/2)+' '+px(y-H/2)
 img.style.width=px(W)
 img.style.height=px(H)
 $('ucan').append(img)
 await img.animate([{translate:where(from),rotate:'0deg'},{translate:where([(from[0]+to[0])/2,Math.min(from[1],to[1])-150]),rotate:'-12deg'},{translate:where(to),rotate:'0deg'}],{duration:ms,easing:'ease-in-out',fill:'both'}).finished
 return img
}

// ---- 2. durak: hediyeler ve karpuz
async function give(i){
 lock()
 const from=middle(i.el)
 i.el.remove()
 items=items.filter(o=>o!==i)
 if(settle())play('pat2',.9)
 refresh()
 play('sicrama',1.2,.4)
 ;(await fly(i.name,from,middle(granny),200,380)).remove()
 look(granny,art+'babaanne-hediye')
 play('kikir',1.1)
 squash(granny)
 if(items.some(o=>o.name.startsWith('hediye'))){
  await sleep(250)
  return ready()
 }
 await sleep(700)
 look(granny,art+'babaanne-karpuz')
 play('pat3',.8)
 squash(granny)
 ask('karpuz')
 await sleep(900)
 // Karpuz kucağından yuvarlanıp öne gelir.
 const k=thing('karpuz'), start=middle(granny)
 items.push(k)
 refresh()
 look(granny,art+'babaanne-dur')
 const dx=start[0]-k.home[0]-270, dy=start[1]-k.home[1]
 await k.el.animate([{translate:px(dx)+' '+px(dy)},{translate:px(dx*.45)+' -40px',rotate:'-200deg'},{translate:'0 0',rotate:'-360deg'}],{duration:620,easing:'ease-in'}).finished
 play('pat3',.7)
 bounce(.8)
 state.phase='pack'
 ready()
}

// ---- 3. durak: bul ve ver
const scenes={top:'zipzip-top',kova:'bulut-kova',bavul:'pamuk-bavul',karpuz:'kino-karpuz',semsiye:'mino-semsiye',gitar:'lokum-gitar',simit:'mila-simit'}
// Plajdaki yerler: x, y, boy. Kendi resminde küçük duranlar büyütülür.
const beach=[[1035,265,.74],[1290,265,.74],[1165,485,.82],[1325,485,.82],[1010,485,.82]]
const grow={'zipzip-top':1.25,'mino-semsiye':1.3,'bulut-kova':1.15}
const riddle={top:'rTop',kova:'rKova',bavul:'rBavul',semsiye:'rSemsiye',gitar:'rGitar',simit:'rSimit',karpuz:'rKarpuz'}
const only=list=>list.length===1?list[0]:null
/** Bir ölçüde tek başına birinci olan eşya. */
const most=size=>only(items.filter(i=>size(i)===Math.max(...items.map(size))))
const beside=test=>{
 const k=items.find(i=>i.name==='karpuz')
 return k&&only(items.filter(i=>i!==k&&test(i,k)))
}
const across=(i,k)=>i.spot[0]<k.spot[0]+wide(k)&&k.spot[0]<i.spot[0]+wide(i)
const level=(i,k)=>i.spot[1]<k.spot[1]+high(k)&&k.spot[1]<i.spot[1]+high(i)
const finders={
 ust:()=>beside((i,k)=>across(i,k)&&i.spot[1]+high(i)===k.spot[1]),
 alt:()=>beside((i,k)=>across(i,k)&&k.spot[1]+high(k)===i.spot[1]),
 yan:()=>beside((i,k)=>level(i,k)&&(i.spot[0]+wide(i)===k.spot[0]||k.spot[0]+wide(k)===i.spot[0])),
 uzun:()=>most(i=>i.w===i.h?0:i.w),
 buyuk:()=>most(i=>i.w*i.h)
}
const wishes=big?[['ust','alt','yan'],['alt','yan'],[],['buyuk']]:[['yan','uzun'],['buyuk'],[]]
/** Sıradaki ipucu: yerleşime göre cevabı tek olanı seçer, yoksa bilmece sorar. */
function next(){
 if(!items.length)return done()
 let key=wishes[asked.length]?.find(k=>!asked.includes(k)&&finders[k]())
 clue=key&&finders[key]()
 if(!key){
  // Karpuz yer ipuçlarının dayanağıdır, sona yakın istenir.
  clue=items.find(i=>i.name!=='karpuz')||items[0]
  key=riddle[clue.name]
 }
 asked.push(key)
 misses=0
 state.ipucu=key
 state.istenen=names[clue.name]
 state.phase='ask'
 ask(key)
 ready()
}
async function answer(i){
 lock()
 state.phase='fly'
 const from=middle(i.el)
 play('tak',1.3)
 i.el.style.visibility='hidden'
 if(i!==clue)return wrong(i,from)
 state.outcome='tam'
 items=items.filter(o=>o!==i)
 i.el.remove()
 const own=i.name==='karpuz', spot=own?null:beach[$('plaj').childElementCount]
 setTimeout(()=>{
  if(settle()){
   play('pat2',.9)
   bounce(.7)
  }
  refresh()
 },170)
 ;(await fly(i.name,from,own?middle(kino):[spot[0]+165,spot[1]+300],200)).remove()
 play('pat1',1.2)
 play('kikir',1.1,.8)
 const base=art+scenes[i.name]+'-', size=own?1:spot[2]*(grow[scenes[i.name]]||1)
 if(own){
  kino.eats=true
  karpuz(kino)
 }else{
  const p=at(picture(base+'0.webp'),spot)
  p.style.scale=size
  p.style.zIndex=Math.round(spot[1])
  $('plaj').append(p)
  p.animate([{scale:size*.5+' '+size*.3},{scale:size*.95+' '+size*1.12},{scale:size}],{duration:330,easing:'ease-out'})
  dance(p,[p],base)
 }
 if(i.name==='bavul'){
  ask('uyandim')
  await spoken(2600)
 }else await sleep(750)
 next()
}
/** Plajdaki diğer konuklar. */
function dance(who,pictures,base){
 let f=0
 const t=setInterval(()=>{
  if(!who.isConnected)return clearInterval(t)
  if(who.load)return
  f^=1
  for(const i of pictures)i.src=base+f+'.webp'
 },430)
}
/** Yanlış eşya Kino'nun kafasına konar; çocuk Kino'ya dokunup geri koyar. */
async function wrong(i,from){
 const k=kino, size=i.w===i.h?190:260, head=[middle(k)[0]-10,parseFloat(k.style.top)+22-size*i.h/i.w/2]
 state.outcome='yanlis'
 state.ilk??='yanlis'
 misses++
 k.load=true
 const img=await fly(i.name,from,head,size)
 play('pat3',1.1)
 play('kikir')
 for(const a of img.getAnimations()){a.commitStyles();a.cancel()}
 // Denge çizimlerindeki tepe noktaları (330 × 460) ve eşyanın yatış açısı.
 const temas=[[155,23,0],[159,52,2],[155,30,-6],[147,37,-8],[141,33,-5],
              [155,23,3],[145,33,-4],[151,54,-3],[168,23,5],[162,22,0]]
 img.style.transformOrigin='50% 100%'
 denge(k,n=>{
  const [x,y,aci]=temas[n]
  img.style.left=px(x-155)
  img.style.top=px(y-22)
  img.style.rotate=aci+'deg'
 })
 ask('degil')
 state.phase='retry'
 k.onclick=async()=>{
  k.onclick=null
  lock()
  state.phase='fly'
  durdur(k)
  img.remove()
  k.load=false
  look(k,art+(k.eats?'tepki/karpuz-9':'kino-gul'))
  play('sicrama',1.2,.4)
  ;(await fly(i.name,head,from,size*.7,360)).remove()
  i.el.style.visibility=''
  play('tak')
  bounce(.5)
  state.phase='ask'
  ask(state.ipucu)
  ready()
 }
 await sleep(300)
 ready(k)
}
async function done(){
 lock()
 ask('kurduk')
 if(!kino.eats)look(kino,art+'kino-gul')
 spread()
 await spoken(2400)
 finish()
}

/** Bagaj boşalınca araba geri çekilir, arkadaşlar bütün kumsala yayılır. */
function spread(){
 const all=[kino,...$('plaj').children], places=all.length>4?[[290,485],[1240,485],[560,285],[970,485],[835,285]]:[[390,485],[700,290],[1010,485],[1270,485]]
 car.animate([{scale:.72,translate:'-398px 60px'},{scale:.5,translate:'-545px -120px'}],{duration:750,easing:'ease-in-out',fill:'forwards'})
 play('sicrama',1.1,.4)
 all.forEach((p,n)=>{
  const [x,y]=places[n], was=[parseFloat(p.style.left),parseFloat(p.style.top)]
  at(p,[x,y])
  p.style.zIndex=y
  p.animate([{translate:px(was[0]-x)+' '+px(was[1]-y)},{translate:px((was[0]-x)/2)+' '+px((was[1]-y)/2-70)},{translate:'0 0'}],{duration:650,delay:n*60,easing:'ease-in-out',fill:'backwards'})
 })
}

// ---- akış
function lock(){
 stopHint()
 for(const b of scene.querySelectorAll('button'))b.disabled=true
}
/** Yalnız o an işe yarayan şeyler açılır ve parlar. */
function ready(one){
 lock()
 const phase=state.phase, out=outside()
 const live=one?[one]:phase==='gift'?items.filter(i=>i.name.startsWith('hediye')).map(i=>i.el):[...items.map(i=>i.el),...phase==='pack'&&inside().length?[lid]:[]]
 for(const b of live)b.disabled=false
 hint(()=>{
  if(one)return {el:one}
  if(phase==='gift')return {el:live[0],dx:700,dy:-40}
  // İki yanlıştan sonra doğru eşyayı gösterir.
  if(phase==='ask')return misses>1?{el:clue.el}:null
  if(!out.length)return {el:grip,dy:150}
  const i=out[0], spot=nearest(i,0,rows-1,9)
  if(!spot)return {el:i.el}
  const [x,y]=middle(i.el), land=landing(i,spot)
  return {el:i.el,dx:(270+left+(land[0]+wide(i)/2)*cell-x)*.8,dy:(top+(land[1]+high(i)/2)*cell-y)*.8}
 })
}
async function begin(index){
 lock()
 state.round=index
 state.phase='load'
 state.outcome=''
 state.level=big?'buyuk':'kucuk'
 delete state.ilk
 const list=sets[game%3]
 if(index)await drive(index)
 round=index
 kino?.remove()
 kino=stand('kino',index===2?[770,485]:[2,330],'Kino')
 if(index===0){
  for(const i of items)i.el.remove()
  $('plaj').replaceChildren()
  granny?.remove()
  car.style.scale=car.style.translate=''
  for(const a of car.getAnimations())a.cancel()
  for(const n of [0,1,2])$('fon-'+n).classList.toggle('acik',!n)
  items=list.map(([n])=>thing(n))
  refresh()
  await cover(['acik'])
  state.phase='pack'
  ask(big?'yerlesBuyuk':'yerles')
  items.forEach((i,n)=>i.el.animate([{translate:(n%2?900:-900)+'px 0'},{translate:'0 0'}],{duration:420+n*70,easing:'ease-out'}))
  await sleep(700)
  return ready()
 }
 if(index===1){
  for(const i of items){
   const [,x,y,turned]=list.find(([n])=>n===i.name)
   i.spot=[x,y]
   i.turned=!!turned
  }
  refresh()
  granny=stand('babaanne',[1300,330],tr('Babaanne','Grandma'))
 }
 play('kol')
 await cover(['yari','acik'])
 inside().forEach((i,n)=>i.el.animate([{rotate:'0deg'},{rotate:(n%2?6:-6)+'deg'},{rotate:'0deg'}],{duration:260,iterations:2}))
 if(index===1){
  state.phase='gift'
  ask('hediye')
  return ready()
 }
 // Arkadaşlar koltuktan iner.
 await Promise.all(heads.map(h=>h.animate([{translate:'0 0'},{translate:'0 -18px',offset:.3},{translate:'0 150px'}],{duration:320,easing:'ease-in'}).finished))
 for(const h of heads)h.hidden=true
 asked=[]
 next()
}

mould(tr('Bagaja Sığar mı?','Will It Fit?'),lines,import.meta.glob('./ses/*/*.mp3',{eager:true,query:'?url',import:'default'}),()=>{game++;for(const h of heads)h.hidden=false;begin(0)})
lock()
// Bütün pozlar çözülünce başlar: ilk gösterimde takılma ve boş kare olmaz.
const kept=[...Object.keys(shape),...Object.values(scenes).filter(n=>n!=='kino-karpuz').flatMap(n=>[n+'-0',n+'-1']),'hucre-isik','kapak-yari','kapak-kapali','kino-dur','kino-sasir','kino-gul','babaanne-dur','babaanne-karpuz','babaanne-hediye','lokum-otur-0','lokum-otur-1'].map(n=>picture(art+n+'.webp'))
// Elde tutulmazsa tarayıcı çözülmüş resimleri atar.
car.kept=kept
Promise.race([Promise.allSettled([...scene.querySelectorAll('img[src]'),...kept].map(i=>i.decode())),sleep(6000)]).then(()=>begin(0))
