// Zıpzıp'ın Köprüsü: köprüdeki deliği doğru şekille kapat, kamyona dokun, geçsin.
// Küçük: şekli bul · döndür · iki yarımdan kare. Büyük: ev ve tekne deliğini üç parçayla, sonra başka parçalarla doldur.
import {ilerleme} from './ilerleme.js'
import {kopruPlani} from './plan.mjs'
import {$,en,big,tr,px,sleep,play,ask,askNext,touch,hint,stopHint,mould,finish,scale} from '../kalip.js'
import {nextTurn} from '../tur.js'
import {hareket,durdur} from '../tepki.js'
const art='/assets/matematik/kopru/'
const gul=hareket(art,'guler'), alkis=hareket(art,'alkis')
// Sipariş edilen çizimler (ekip/uygulama/siparis-2412/MT-kopru.md) bu klasöre konunca kendiliğinden kullanılır; yokken eldeki çizim kalır.
const drawn=import.meta.glob('/assets/matematik/kopru/ek/zipzip-*.webp',{eager:true,query:'?url',import:'default'})
const extra=name=>drawn[art+'ek/'+name+'.webp']
const lines={
 basla:['Köprü delinmiş! Hangi şekil deliğe tam oturur?','There is a hole in the bridge! Which shape fits it exactly?'],
 dondur:['Şekil doğru ama ters duruyor. Dokun, dönsün!','It is the right shape, but it is turned around. Tap it to turn it!'],
 yarim:['Tek parça yetmiyor. İki yarımı yan yana koy!','One piece is not enough. Put two halves together!'],
 ev:['Bu delik eve benziyor. Üç parçayla doldur! Dokununca parça döner.','This hole looks like a house. Fill it with three pieces! Tap a piece to turn it.'],
 tekne:['Bu delik tekneye benziyor! Hangi parçalar onu tam doldurur?','This hole looks like a boat! Which pieces fill it exactly?'],
 baska:['Yine ev! Ama bu kez uzun tahta yok. Başka parçalarla yapalım.','The house again! But the long piece is gone. Let’s use other pieces.'],
 sur:['Köprü hazır! Kamyona dokun, Zıpzıp geçsin.','The bridge is ready! Tap the truck and let Zıpzıp cross.'],
 rampa:['Bu parça uymadı, rampa oldu! Kamyon uçuyor!','That piece does not fit. It made a ramp! The truck is flying!'],
 bosluk:['Cup! Arada boşluk kalmış. Zıpzıp sırılsıklam!','Splash! There was still a gap. Zıpzıp is soaking wet!'],
 sirilsiklam:['Zıpzıp sırılsıklam oldu! Deliğe tam oturan parçayı bulalım.','Zıpzıp is soaking wet! Let’s find the piece that fits the hole.'],
 tam:['Tam oturdu! Kamyon karşıya geçti!','A perfect fit! The truck made it across!']
}
const T='b-ucgen', D='b-dikdortgen', K='b-kare', L='yarim-sol', R='yarim-sag'
const size={ucgen:[250,210],kare:[250,210],daire:[250,210],dikdortgen:[250,210],[L]:[125,210],[R]:[125,210],[K]:[150,150],[D]:[300,150],[T]:[150,150]}
if(!en)Object.assign(size,{[K]:[140,140],[D]:[280,140],[T]:[140,140]})
// Bu kadar derece dönünce aynı görünen şekiller; yazmayan tam tur ister.
const same={[K]:90,[D]:180,daire:90,kare:180,dikdortgen:180}
// Yuva: [şekil, delik ortasına göre x, y, doğru dönüş]. Üçgenin dik köşesi dönüşsüzken sol alttadır.
const house=[[D,0,75,0],[T,-75,-75,270],[T,75,-75,0]]
const houseSmall=[[K,-75,75,0],[K,75,75,0],[T,-75,-75,270],[T,75,-75,0]]
const boat=[[D,0,0,0],[T,-225,0,180],[T,225,0,90]]
const halves=[[L,-62.5,0,0],[R,62.5,0,0]]
const one=k=>[[k,0,0,0]]
// rack: şekil ya da [şekil, başlangıç dönüşü]; turn: parça baştan deliğin üstünde, yalnız döndürülür
const easy=[
 [{hole:'ucgen',slots:one('ucgen'),rack:['kare','ucgen','daire']},{hole:'ucgen',slots:one('ucgen'),rack:[['ucgen',180]],turn:1},{hole:'kare',slots:halves,rack:[R,'daire',L]}],
 [{hole:'daire',slots:one('daire'),rack:['ucgen','dikdortgen','daire']},{hole:'ucgen',slots:one('ucgen'),rack:[['ucgen',90]],turn:1},{hole:'kare',slots:halves,rack:['ucgen',L,R]}],
 [{hole:'dikdortgen',slots:one('dikdortgen'),rack:['dikdortgen','daire','kare']},{hole:'dikdortgen',slots:one('dikdortgen'),rack:[['dikdortgen',90]],turn:1},{hole:'kare',slots:halves,rack:[L,'dikdortgen',R]}]
]
const hard=[
 [{hole:'ev',slots:house,rack:[[T,90],D,K,[T,180]]},{hole:'tekne',slots:boat,rack:[K,[T,0],[T,270],[D,90]]},{hole:'ev',slots:houseSmall,rack:[[T,180],K,[T,90],K,[T,0]]}],
 [{hole:'tekne',slots:boat,rack:[[T,270],K,D,[T,0]]},{hole:'ev',slots:house,rack:[[D,90],[T,180],K,[T,90]]},{hole:'ev',slots:houseSmall,rack:[K,[T,90],[T,0],[T,180],K]}],
 [{hole:'ev',slots:house,rack:[K,[T,180],[T,180],D]},{hole:'tekne',slots:boat,rack:[[T,0],[D,90],[T,0],K]},{hole:'ev',slots:houseSmall,rack:[[T,90],K,K,[T,180],[T,90]]}]
]
const sets=big?hard:easy
const yol=kopruPlani(big)
const erkenYardim=()=>!en&&[6,8,9,11].includes(config.act)
function yonerge(){
 if(done())return 'sur'
 if(en)return big?round===2?'baska':config.hole:['basla','dondur','yarim'][round]
 if(!erkenYardim())return config.soz
 if(tersParca())return 'dondur'
 const kalan=config.slots.filter((_,i)=>!pieces.some(p=>p.slot===i&&fits(p)))
 if(kalan.length===1)return 'basla'
 // İki kare dikdörtgeni, iki üçgen çatıyı tamamlar.
 if(kalan.length===2)return kalan[0][0]===kalan[1][0]?'yarim':null
 return config.soz
}
const holeSize=en?{ev:[300,300],tekne:[600,150]}:{ev:[280,280],tekne:[560,140]}
const scene=$('sahne'), state=scene.dataset, truck=$('kamyon'), cx=800, cy=big?365:375
const nextGame=()=>nextTurn(big?'kopru-buyuk':'kopru',sets.length)
let game=en?nextGame():0, round, config, pieces, busy, drag, settling, dry

/** Zıpzıp'ın yüzü; sipariş edilen kare gelmediyse `spare` görünür. */
const zip=(n,spare=n)=>{$('zipzip').src=extra('zipzip-'+n)||art+'zipzip-'+spare+'.webp'}
const duck=n=>{$('ordek').src=art+'ordek-'+n+'.webp'}
/** Karşıda bekleyen Mino: bakar, güler, alkışlar. */
function friend(n){
 const mino=$('dost')
 if(n==='guler')return gul(mino)
 if(n==='alkis')return alkis(mino)
 durdur(mino)
 mino.src='/assets/etkinlik/tangram/mino-bakar.webp'
}
const half=p=>p.kind===L||p.kind===R
const right=p=>p.kind===config.slots[p.slot][0]
const fits=p=>{
 const step=same[p.kind]||360
 return right(p)&&((p.rot-config.slots[p.slot][3])%step+step)%step===0
}
const placed=()=>pieces.filter(p=>p.slot>=0)
const tersParca=()=>placed().find(p=>right(p)&&!fits(p))
const full=()=>placed().length===config.slots.length
function place(p){
 const [w,h]=size[p.kind], s=config.slots[p.slot]
 // Yanlış şekil yarımın yerine değil, deliğin ortasına biner.
 const [x,y]=!s?p.home:right(p)?[cx+s[1],cy+s[2]]:[cx,cy]
 p.x=x
 p.y=y
 p.el.style.left=px(x-w/2)
 p.el.style.top=px(y-h/2)
 p.el.classList.toggle('yerinde',!!s)
 turn(p)
}
const turn=p=>{p.el.querySelector('.ic').style.rotate=p.rot+'deg'}
const done=()=>full()&&placed().every(fits)
const ready=()=>!en?placed().some(p=>!p.sabit):big?full():placed().length>0
function enable(){
 busy=false
 pieces.forEach(p=>p.el.disabled=!!p.sabit)
 truck.disabled=!ready()
 state.filled=placed().length
 // Bir parça hâlâ parmağın altındaysa el karışmaz.
 if(drag)return
 const bekle=erkenYardim()?(big?.36:.72):!truck.disabled&&!done()?2:1
 hint(hamle,bekle)
}
function hamle(){
  if(done())return{el:truck}
  // Yerinde ama ters duran parça döndürülür; yoksa boş yuvaya uyan parça gösterilir.
  const crooked=tersParca()
  if(crooked)return{el:crooked.el}
  const i=config.slots.findIndex((_,n)=>!pieces.some(p=>p.slot===n&&right(p))), [kind,x,y]=config.slots[i]
  const uygun=pieces.filter(p=>p.kind===kind&&(p.slot<0||!right(p)))
  const p=(!en&&uygun.find(p=>(p.rot-config.slots[i][3])%(same[kind]||360)===0))||uygun[0]
  return p&&{el:p.el,dx:cx+x-p.x,dy:cy+y-p.y}
}
function lock(){
 busy=true
 stopHint()
 for(const b of scene.querySelectorAll('button'))b.disabled=true
}
/** Parça bırakılınca en yakın yuvaya oturur. Küçüklerde yanlış şekil de konur: sonucu kamyon gösterir. */
function target(p){
 let best=-1, near=big?140:190
 config.slots.forEach(([kind,x,y],i)=>{
  if(!en){
   if(pieces.some(q=>q!==p&&q.slot===i&&(q.sabit||fits(q))))return
   if(config.slots.some(s=>s[0]===p.kind)&&kind!==p.kind)return
  }
  if(en&&(big||half(p))&&config.slots.length>1&&kind!==p.kind)return
  if(en&&big&&pieces.some(q=>q!==p&&q.slot===i))return
  const d=Math.hypot(cx+x-p.x,cy+y-p.y)
  if(d<near){near=d;best=i}
 })
 return best
}
/** Parça yerine kayarken de kamyona ve öbür parçalara basılabilir; kamyon parçanın oturmasını bekler. */
async function settle(p,slot){
 const before=placed().length, from=[p.x,p.y]
 if(slot>=0&&!en)for(const q of pieces)if(q!==p&&q.slot===slot){q.slot=-1;place(q)}
 if(slot>=0&&en&&!big)for(const q of pieces)if(q!==p&&q.slot>=0&&(q.slot===slot||!half(q)||!half(p))){q.slot=-1;place(q)}
 p.slot=slot
 place(p)
 truck.disabled=!ready()
 play(slot>=0?'tak':'araba',slot>=0?1:1.3)
 const dx=from[0]-p.x, dy=from[1]-p.y
 const slide=settling=p.el.animate([{translate:px(dx)+' '+px(dy)},{translate:'0 0'}],{duration:Math.min(420,90+Math.hypot(dx,dy)*.6),easing:'ease-out'}).finished.catch(()=>{})
 await slide
 if(slide!==settling||busy)return
 state.phase='place'
 enable()
 if((en?full():done())&&placed().length>before)ask('sur')
}
async function rotate(p){
 p.rot+=90
 turn(p)
 play('tak',1.25)
 enable()
 if(config.turn&&fits(p)){await sleep(260);if(!busy&&fits(p))ask('sur')}
}
function tap(p){
 if(!en){
  if(config.turn||config.rotate&&[D,T].includes(p.kind))return rotate(p)
  if(p.slot>=0)return settle(p,-1)
  const libre=i=>!pieces.some(q=>q.slot===i&&(q.sabit||fits(q)))
  let i=config.slots.findIndex(([k],i)=>k===p.kind&&libre(i))
  if(i<0)i=config.slots.findIndex((_,i)=>libre(i))
  return settle(p,i)
 }
 if(big||config.turn)return rotate(p)
 if(p.slot>=0)return settle(p,-1)
 const i=config.slots.findIndex(([k])=>k===p.kind)
 settle(p,Math.max(i,0))
}
function hold(p){
 const b=p.el
 b.onpointerdown=e=>{
  if(busy||b.disabled||drag||!e.isPrimary)return
  stopHint()
  b.getAnimations().forEach(a=>a.cancel())
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,far:false,sx:p.x,sy:p.y}
  try{b.setPointerCapture(e.pointerId)}catch{drag=null}
 }
 b.onpointermove=e=>{
  if(drag?.id!==e.pointerId||config.turn)return
  const dx=(e.clientX-drag.x)/scale, dy=(e.clientY-drag.y)/scale
  if(!drag.far&&Math.hypot(dx,dy)<18)return
  drag.far=true
  b.style.zIndex=7
  p.x=drag.sx+dx
  p.y=drag.sy+dy
  const [w,h]=size[p.kind]
  b.style.left=px(p.x-w/2)
  b.style.top=px(p.y-h/2)
 }
 b.onpointerup=b.onpointercancel=e=>{
  if(drag?.id!==e.pointerId)return
  const far=drag.far
  drag=null
  b.style.zIndex=''
  if(far)settle(p,target(p))
  else if(e.type==='pointerup')tap(p)
  else enable()
 }
 b.onclick=e=>{if(e.detail===0&&!busy&&!b.disabled)tap(p)}
}
const wheels=(ms,turns)=>scene.querySelectorAll('.teker').forEach(t=>t.animate([{rotate:'0deg'},{rotate:turns*360+'deg'}],{duration:ms,easing:'linear'}))
const run=(frames,ms,easing='ease-in')=>truck.animate(frames,{duration:ms,easing,fill:'forwards'}).finished
function home(){
 truck.getAnimations().forEach(a=>a.cancel())
 truck.style.translate=''
}
/** Kamyonun `line` çizgisinin altında kalan yeri görünmez: delikten ya da suya batmış gibi durur. */
const sink=line=>{$('yol').style.clipPath=line?'inset(-1500px -1500px '+px(960-line)+')':''}
async function splash(x,line,big=1){
 const s=$('sicrama')
 s.style.left=px(x-160)
 s.style.top=px(line-214)
 s.style.scale=big
 s.src=art+'sicrama-0.webp'
 s.hidden=false
 play('sicrama')
 duck(2)
 for(const n of [0,1,2]){s.src=art+'sicrama-'+n+'.webp';await sleep(150)}
 s.hidden=true
}
/** Kamyon köprünün önündeki suyun içinden sırılsıklam çıkar, ördek Zıpzıp'ın kafasındadır; sonra zıplayıp başa döner. */
async function wet(next){
 const x=860, y=235, at=x+'px '
 sink(662)
 zip(5,3)
 $('ordek').hidden=true
 friend('guler')
 play('kikir')
 await run([{translate:at+px(y+300),scale:'1',rotate:'0deg'},{translate:at+px(y-30),scale:'1',rotate:'0deg',offset:.7},{translate:at+px(y),scale:'1',rotate:'0deg'}],380,'ease-out')
 const bob=$('govde').animate([{translate:'0 0',rotate:'-2deg'},{translate:'0 10px',rotate:'2deg'},{translate:'0 0',rotate:'-2deg'}],{duration:500,iterations:Infinity})
 await sleep(500)
 bob.cancel()
 sink(0)
 placed().forEach(p=>p.el.getAnimations().forEach(a=>a.id==='dusen'&&a.reverse()))
 // Raf dönüş zıplayışında yerine çıkar; kamyon konunca çocuk yeniden dener, söz arkadan sürer.
 state.raf=''
 play('yay')
 wheels(620,1.4)
 await run([{translate:at+px(y),rotate:'0deg'},{translate:x*.5+'px -90px',rotate:'-10deg',offset:.5},{translate:'0 0',rotate:'0deg'}],620,'linear')
 home()
 play('araba')
 $('govde').animate([{rotate:'0deg'},{rotate:'-2deg'},{rotate:'2deg'},{rotate:'0deg'}],{duration:260,iterations:4})
 dry=setTimeout(()=>{zip(0);friend('bakar')},1500)
 if(next)askNext(next)
 $('ordek').hidden=false
 duck(0)
}
// Kamyonun getirdiği gerçek oyun parçaları karşı kıyıda birikir.
const iskele=document.createElement('div')
iskele.id='iskele'
scene.insertBefore(iskele,$('ordek'))
const malzeme=[
 [D,0,83,117,16,0],[D,117,83,117,16,0],
 [K,32,37,46,46,0],[K,78,37,46,46,0],[K,124,37,46,46,0],[K,170,37,46,46,0],
 [T,32,-9,46,46,270],[T,170,-9,46,46,0],
 [K,78,-9,46,46,0],[K,124,-9,46,46,0],[T,78,-55,46,46,270],[T,124,-55,46,46,0]
]
function tas(i){
 const [kind,x,y,w,h,r]=malzeme[i]
 const m=new Image()
 m.src=art+kind+'.webp'
 m.alt=''
 m.style.cssText='left:'+px(x)+';top:'+px(y)+';width:'+px(w)+';height:'+px(h)+';rotate:'+r+'deg;object-fit:fill'
 return m
}
function yukle(){
 iskele.replaceChildren(...malzeme.slice(0,round).map((_,i)=>tas(i)))
 $('yuk')?.remove()
 const m=tas(round)
 m.id='yuk'
 // Yükün tabanı, kasanın üst kenarına oturur.
 m.style.left=px(90-malzeme[round][3]/2)
 m.style.top=px(158-malzeme[round][4])
 $('govde').append(m)
}
async function teslimEt(){
 const m=$('yuk'),r=m.getBoundingClientRect()
 m.remove()
 const hedef=tas(round)
 iskele.append(hedef)
 const t=hedef.getBoundingClientRect()
 await hedef.animate([{translate:px((r.left-t.left)/scale)+' '+px((r.top-t.top)/scale)},{translate:'0 0'}],500).finished
 play('tak')
 if((round+1)%3===0){
  await iskele.animate([{translate:'0 0'},{translate:'-45px -12px'},{translate:'0 0'}],870).finished
  duck(1)
  if(round===11){
   // Pencere açılınca ördek suyun altından eve geçer ve başını uzatır.
   const o=$('ordek')
   const devinim={duration:1260,fill:'forwards',id:'ev',easing:'ease-in-out'}
   await Promise.all([
    iskele.animate([{translate:'0 0'},{translate:'-48px 22px'},{translate:'-90px 4px'}],devinim).finished,
    o.animate([
     {translate:'0 0',clipPath:'inset(0)'},
     {translate:'0 74px',clipPath:'inset(0 0 100%)',offset:.32},
     {translate:'158px 83px',clipPath:'inset(0 0 100%)',offset:.6},
     {translate:'127px -35px',clipPath:'inset(0 0 6%)',offset:.9},
     {translate:'127px -20px',clipPath:'inset(0 0 12%)'}
    ],devinim).finished
   ])
  }else await $('ordek').animate([{translate:'0 0'},{translate:'50px -92px'},{translate:'0 0'}],850).finished
 }
 ilerle.bitir()
}
async function success(){
 state.outcome='tam'
 wheels(1150,4)
 placed().forEach(p=>p.el.animate([{translate:'0 0'},{translate:'0 6px'},{translate:'0 0'}],{duration:240,delay:480}))
 duck(1)
 ask('tam')
 await run([{translate:'0 0'},{translate:'840px 0'}],1150,'ease-in-out')
 zip(2)
 friend('alkis')
 play('yasasin',1,.7)
 await $('govde').animate([{translate:'0 0'},{translate:'0 -46px',rotate:'-4deg'},{translate:'0 0'}],{duration:320,iterations:2}).finished
 if(!en)return teslimEt()
 if(round+1===3)return finish()
 wheels(550,2)
 await run([{translate:'840px 0'},{translate:'2300px 0'}],600)
 begin(round+1,true)
}
async function ramp(bad){
 state.outcome='rampa'
 // Konan parçanın kendisi kapak gibi kalkar; üçgenin çizilmiş kapağı var.
 const lid=extra('rampa-'+bad.kind)||(bad.kind==='ucgen'&&art+'rampa.webp')
 play('yay',.8)
 if(lid){
  $('rampa').src=lid
  bad.el.style.visibility='hidden'
  $('rampa').hidden=false
  await $('rampa').animate([{scale:'1 .4'},{scale:'1 1.1'},{scale:'1 1'}],220).finished
 }else{
  bad.el.classList.add('kapak')
  await sleep(220)
 }
 ask('rampa')
 wheels(1500,5)
 await run([{translate:'0 0'},{translate:'330px 0'}],420)
 zip(2)
 duck(1)
 await run([{translate:'330px 0',rotate:'0deg'},{translate:'560px -80px',rotate:'-18deg',offset:.32},{translate:'760px -96px',rotate:'-4deg',offset:.62},{translate:'880px 150px',rotate:'16deg'}],1000,'linear')
 // Rafın çekildiği yerde açılan suya düşer.
 sink(662)
 run([{translate:'880px 150px',rotate:'16deg'},{translate:'900px 620px',rotate:'22deg'}],200)
 splash(1130,680,1.5)
 await sleep(220)
 $('rampa').hidden=true
 bad.el.style.visibility='hidden'
 bad.el.classList.remove('kapak')
 bad.slot=-1
 place(bad)
 setTimeout(()=>{bad.el.style.visibility=''},420)
 await wet('sirilsiklam')
}
async function gap(){
 state.outcome='bosluk'
 wheels(900,3)
 // Deliğin üstünde bir an havada kalır, küçülerek içine düşer, köprünün önünden çıkar.
 const line=cy+(holeSize[config.hole]||[0,210])[1]/2, size=big?.62:.5, up=Math.min(0,line-492)
 await run([{translate:'0 0'},{translate:'525px '+px(up)}],620)
 zip(4,2)
 await $('govde').animate([{rotate:'0deg'},{rotate:'-3deg'},{rotate:'3deg'},{rotate:'0deg'}],{duration:140,iterations:2}).finished
 sink(line)
 // Tutmayan parçalar da kamyonla düşer; kamyon çıkınca geri gelir.
 placed().filter(p=>en||!fits(p)).forEach(p=>p.el.animate([{translate:'0 0',scale:1},{translate:px((cx-p.x)*.6)+' '+px((line-p.y)*.6),scale:0}],{duration:330,easing:'ease-in',fill:'forwards',id:'dusen'}))
 await run([{translate:'525px '+px(up),scale:'1'},{translate:'525px '+px(line-315+240*size),scale:size+''}],280)
 ask('bosluk')
 splash(cx,line)
 await sleep(220)
 await wet()
}
async function go(){
 if(busy||drag||!ready())return
 lock()
 await settling
 clearTimeout(dry)
 friend('bakar')
 state.phase='fly'
 state.outcome=''
 state.raf='asagi'
 zip(1)
 play('makine',1.2)
 await $('govde').animate([{translate:'0 0'},{translate:'-16px 0',rotate:'-2deg'},{translate:'0 0'}],200).finished
 const bad=placed().find(p=>!right(p))
 if(full()&&placed().every(fits))return success()
 await (bad?ramp(bad):gap())
 state.phase='retry'
 enable()
}
async function begin(index,drive){
 round=index
 config={...(en?sets[game%3][index]:yol[index]),act:index+1}
 state.phase='load'
 if(!en){
  for(const node of [$('ordek'),iskele])for(const a of node.getAnimations())if(a.id==='ev')a.cancel()
  yukle()
 }
 state.round=index
 state.act=config.act
 state.hole=config.hole
 state.level=big?'buyuk':'kucuk'
 state.outcome=''
 const hole=$('bosluk'), [w,h]=config.cift?[294,216]:holeSize[config.hole]||[260,220]
 if(!en)hole.style.objectFit=config.cift?'fill':'contain'
 hole.src=art+'delik-'+config.hole+'.webp'
 hole.style.width=px(w)
 hole.style.height=px(h)
 const n=config.rack.length, space=n===3?430:n===4?320:262
 const vaste=config.sabit||[]
 pieces=[...config.rack,...vaste.map(i=>[config.slots[i][0],config.slots[i][3]])].map((r,i)=>{
  const [kind,rot]=Array.isArray(r)?r:[r,0]
  const el=touch(art+kind+'.webp',tr('Parça','Piece')), inner=document.createElement('span')
  el.className='parca'
  el.dataset.kind=kind
  inner.className='ic'
  inner.append(...el.childNodes)
  el.append(inner)
  el.style.width=px(size[kind][0])
  el.style.height=px(size[kind][1])
  const p={kind,rot,el,slot:config.turn?0:-1,home:[800+(i-(n-1)/2)*space,798]}
  if(i>=n){p.sabit=true;p.slot=vaste[i-n]}else hold(p)
  place(p)
  return p
 })
 $('parcalar').replaceChildren(...pieces.map(p=>p.el))
 $('raf').hidden=!!config.turn
 state.raf=''
 home()
 clearTimeout(dry)
 duck(0)
 friend('bakar')
 lock()
 if(!en&&round===0)$('ordek').animate([{translate:'-338px -193px'},{translate:'-338px -193px',offset:.4},{translate:'0 0'}],1050)
 if(drive){
  zip(1)
  wheels(560,1.3)
  await run([{translate:'-620px 0'},{translate:'0 0'}],560,'ease-out')
  home()
 }
 zip(0)
 state.phase='choose'
 const soz=yonerge()
 if(soz)ask(soz);else $('dinle').hidden=true
 enable()
}
const glow=$('kasa').cloneNode()
glow.removeAttribute('id')
glow.className='vurgu'
$('govde').prepend(glow)
truck.ariaLabel=tr('Kamyonu sür','Drive the truck')
truck.onclick=go
mould(tr('Zıpzıp’ın Köprüsü','Zıpzıp’s Bridge'),lines,import.meta.glob('./ses/*/*.mp3',{eager:true,query:'?url',import:'default'}),()=>{game=nextGame();begin(0,true)},yonerge)
const dinle=$('dinle'),sonSoz=dinle.onclick
dinle.onclick=()=>{
 if(!erkenYardim())return sonSoz()
 if(busy||drag||state.phase==='ended')return
 const soz=yonerge()
 if(soz)ask(soz)
 hint(hamle,0)
}
for(const url of Object.values(drawn))new Image().src=url
for(const n of ['zipzip-1','zipzip-2','zipzip-3','sicrama-0','sicrama-1','sicrama-2','ordek-1','ordek-2','rampa'])new Image().src=art+n+'.webp'
const ilerle=ilerleme('kopru',n=>begin(n-1,false),yol.length)
if(en)begin(0);else ilerle.basla()
