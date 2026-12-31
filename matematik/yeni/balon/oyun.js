// Lokum'un Balonları: uçurtma ağaçta kaldı, her balon Lokum'u dal dal yükseltir.
// Küçük: kaç balon · kaç tane daha · patlat in. Büyük: üstünde 1, 2, 3 yazan balonlarla toplama ve çıkarma.
import {$,big,tr,px,sleep,play,ask,spoken,rim,picture,touch,hint,stopHint,mould,finish} from '../kalip.js'
import {hareket,durdur} from '../tepki.js'
const art='/assets/matematik/balon/', digits='/assets/matematik/asansor2/rakam-'
const sapka=hareket(art,'bulut'), yakala=hareket(art,'ucurtma')
const lines={
 basla:['Uçurtma ağaçta kaldı! Her balon bir dal çıkarır. Lokum’a kaç balon takalım?','The kite is stuck in the tree! Each balloon lifts Lokum one branch. How many balloons?'],
 daha:['Lokum’un balonları yetmiyor. Kaç tane daha takalım?','Lokum needs more balloons. How many more?'],
 patlat:['Lokum çok yükseldi! Balonları patlat, uçurtmanın yanına insin.','Lokum is too high! Pop balloons to bring him down to the kite.'],
 uctane:['Sayı, kaç dal çıkacağını söyler. Tam uçurtmaya çıkan üç balonu bul!','The number tells how many branches it lifts. Find three balloons that reach the kite exactly!'],
 ikitane:['Lokum’un iki balonu var. İki tane daha seç, tam uçurtmaya çıksın!','Lokum has two balloons. Pick two more to reach the kite exactly!'],
 ikipat:['Yalnız iki balon patlat. Lokum tam uçurtmaya insin!','Pop only two balloons. Bring Lokum right down to the kite!'],
 kol:['Kolu çek, Lokum uçsun!','Pull the lever and let Lokum fly!'],
 az:['Uçurtma daha yukarıda! Lokum yalnız yaprak yakaladı.','The kite is higher up! Lokum only caught a leaf.'],
 cok:['Çok yükseldi! Lokum’un kafasına bulut takıldı!','Too high! Lokum has a cloud on his head!'],
 tam:['Yakaladı! Uçurtma kurtuldu!','Got it! The kite is free!'],
 dustu:['Hop! Lokum uçurtmayı geçti, popo üstü oturdu!','Whoops! Lokum went past the kite and landed on his bottom!'],
 azpat:['Lokum hâlâ yukarıda. Başka iki balon deneyelim!','Lokum is still too high. Let’s try two different balloons!']
}
// Her oynayışta sıradaki takım gelir. have: hazır takılı, stock: sepette, slots: takılacak sayı (büyükte kesin), pops: patlatma hakkı
const easy=[
 [{goal:3},{goal:4,have:[1,1]},{goal:2,have:[1,1,1,1,1]}],
 [{goal:2},{goal:4,have:[1]},{goal:3,have:[1,1,1,1,1]}],
 [{goal:4},{goal:5,have:[1,1,1]},{goal:1,have:[1,1,1,1]}]
]
const hard=[
 [{goal:7,stock:[1,3,2,3,1],slots:3},{goal:9,have:[3,1],stock:[2,1,3,1,2],slots:2},{goal:3,have:[3,2,1,1,1],pops:2}],
 [{goal:6,stock:[1,2,3,1,3],slots:3},{goal:7,have:[2,1],stock:[1,3,2,1,3],slots:2},{goal:4,have:[3,1,3,1],pops:2}],
 [{goal:8,stock:[2,3,1,3,1],slots:3},{goal:8,have:[2,2],stock:[3,1,2,1,3],slots:2},{goal:3,have:[2,1,3,2],pops:2}]
]
const sets=big?hard:easy, branches=big?10:5, step=big?52:112
const branchY=n=>575-(n-1)*step, lift=n=>n>0?115+(n-1)*step:0
const prompts=big?['uctane','ikitane','ikipat']:['basla','daha','patlat']
const scene=$('sahne'), state=scene.dataset, hero=$('lokum'), body=$('beden'), lever=$('kol'), kite=$('ucurtma'), cloud=$('bulut')
// Balonların Lokum'un üstündeki yerleri ve sepetteki yerleri (orta noktalar)
const fan=[[-72,-130],[72,-130],[0,-222],[-140,-232],[140,-232],[-72,-325],[72,-325],[0,-415]]
const wide=[[-95,-140],[95,-140],[0,-300],[-180,-310],[180,-310]]
const basket=[[1065,235],[1265,215],[1465,235],[1160,440],[1370,440]]
let game=0, round, config, tied, level, busy, settle, popped

const total=()=>tied.reduce((n,b)=>n+b.weight,0)
// Her tepki karesinde kemerin sol ve sağ halkası, Lokum'un 230×250 kutusunda.
const kancalar={
 4:[[59,165,169,166],[58,139,161,148],[51,154,170,158],[54,158,168,168],
    [42,128,138,167],[63,138,164,161],[59,142,163,146],[63,138,164,139],
    [48,149,162,165],[49,162,171,165]],
 5:[[84,171,181,169],[53,148,129,179],[79,142,151,173],[49,167,154,172],
    [59,174,159,172],[59,160,154,169],[63,167,163,167],[97,166,155,155],
    [57,168,152,176],[54,170,152,177]]
}
const pose=n=>{
 if(n===4||n===5){
  const oyna=n===4?sapka:yakala
  oyna(body,i=>strings(kancalar[n][i]))
 }
 else {
  durdur(body)
  body.src=art+'lokum-'+n+'.webp'
  strings()
 }
 // Bulut şapkalı çizim 50 piksel daha uzun: ayakları aynı yerde kalsın.
 body.style.top=px(n===4?-50:0)
 body.style.height=px(n===4?300:250)
}
const kino=n=>{$('kino').src='/assets/matematik/misir/kino-'+n+'.webp'}
const squash=()=>body.animate([{scale:'1 1'},{scale:'1.12 .84'},{scale:'.95 1.06'},{scale:'1 1'}],{duration:420,easing:'ease-out'})
function balloon(weight,colour,label,action){
 const b=touch(art+'balon-'+colour+'.webp',label,action)
 b.classList.add('balon')
 b.dataset.weight=weight
 if(big)b.append(picture(digits+weight+'.webp','rakam'))
 return b
}
/** Kamera: balonların tepesi ekrana sığacak kadar uzaklaşır. */
function camera(high){
 const z=Math.min(1,835/(850-(600-lift(high)-(tied.length>5?480:tied.length>2?400:240))))
 $('dunya').style.transform='scale('+z+')'
 // Kino uzaklaşan görüntünün sağından gelir; yer yoksa hiç görünmez (yarısı kesik durmasın).
 $('kino').style.left=px(660+940/z-345)
 $('kino').classList.toggle('geldi',z<.84)
}
/** Çizilmiş ipi iki nokta arasına yerleştirir: üst uç balonun düğümü, alt uç kanca ya da sepet. */
function rope(x,y,toX,toY){
 const dx=toX-x, dy=toY-y, img=picture(art+'ip-'+(Math.abs(dx)<25?0:dx>0?1:2)+'.webp','ip')
 img.style.left=px(x-30)
 img.style.top=px(y)
 img.style.height=px(Math.hypot(dx,dy))
 img.style.rotate=Math.atan2(-dx,dy)+'rad'
 return img
}
/** Balonlar Lokum'un kemerindeki en yakın kancaya bağlanır. */
function strings([sx,sy,dx,dy]=[63,186,174,186]){
 $('ipler').replaceChildren(...tied.map(b=>{
  const x=b.el.offsetLeft+b.el.offsetWidth/2-115
  return rope(115+x,b.el.offsetTop+b.el.offsetHeight-4,x<0?sx:x>0?dx:(sx+dx)/2,x<0?sy:x>0?dy:(sy+dy)/2-8)
 }))
}
const spots=()=>config.act===3?wide:fan
/** Takılı balonları yeniden dizer. */
function arrange(){
 $('takili').replaceChildren(...tied.map((b,i)=>{
  const [x,y]=spots()[i], w=config.act===3?150:120, h=config.act===3?188:150
  b.el.style.left=px(115+x-w/2)
  b.el.style.top=px(y-h/2)
  return b.el
 }))
 strings()
}
function rack(){
 $('raf').replaceChildren()
 if(!config.stock)return
 config.stock.forEach((w,i)=>{
  const [x,y]=basket[i], img=rope(x,y+90,[1225,1335,1455,1285,1390][i],730)
  img.dataset.i=i
  $('raf').append(img)
 })
 config.stock.forEach((w,i)=>{
  const b=balloon(w,i,tr('Balonu tak','Add the balloon'),()=>attach(i))
  b.style.left=px(basket[i][0]-75)
  b.style.top=px(basket[i][1]-94)
  b.dataset.i=i
  $('raf').append(b)
 })
}
const shelf=i=>$('raf').querySelector('button[data-i="'+i+'"]')
const full=()=>tied.filter(b=>b.from>=0).length>=config.slots
const ready=()=>big?full():tied.some(b=>b.from>=0)
function enable(){
 busy=false
 const last=config.act===3
 $('raf').querySelectorAll('button').forEach(b=>b.disabled=full())
 tied.forEach(b=>b.el.disabled=!last&&b.from<0)
 lever.disabled=last||!ready()
 hint(()=>{
  if(last)return{el:tied[0]?.el}
  if(!lever.disabled&&(big||tied.length>1))return{el:lever,dx:40,dy:30}
  return{el:[...$('raf').querySelectorAll('button:enabled')].find(b=>!b.hidden)||lever}
 })
}
function lock(){
 busy=true
 stopHint()
 for(const b of scene.querySelectorAll('button'))b.disabled=true
}
async function attach(i){
 if(busy||full())return
 const source=shelf(i), r=source.getBoundingClientRect()
 busy=true
 stopHint()
 const b={weight:config.stock[i],from:i}
 b.el=balloon(b.weight,i,tr('Balonu geri koy','Put the balloon back'),()=>detach(b))
 tied.push(b)
 source.hidden=true
 $('raf').querySelector('img[data-i="'+i+'"]').style.display='none'
 arrange()
 const d=b.el.getBoundingClientRect(), s=b.el.offsetWidth/d.width
 play('tak',1+tied.length*.07)
 state.tied=total()
 await b.el.animate([{translate:px((r.left-d.left)*s)+' '+px((r.top-d.top)*s),scale:1.25},{translate:'0 -14px',scale:1,offset:.85},{translate:'0 0',scale:1}],{duration:430,easing:'ease-in-out'}).finished
 body.animate([{translate:'0 0'},{translate:'0 -14px'},{translate:'0 0'}],300)
 const first=ready()&&lever.disabled
 enable()
 if(first)ask('kol')
}
function detach(b){
 if(busy)return
 tied.splice(tied.indexOf(b),1)
 shelf(b.from).hidden=false
 $('raf').querySelector('img[data-i="'+b.from+'"]').style.display=''
 play('tak',.85)
 state.tied=total()
 arrange()
 enable()
}
/** Lokum n'inci dalın hizasına gider; her dalda bir tık sesi ve dal kıpırtısı olur. */
async function move(to,x=0,ms=big?190:360){
 const dir=Math.sign(to-level)
 while(level!==to){
  const from=level
  level+=dir
  state.height=level
  play('tak',.8+level*(big?.06:.12),.8)
  const dal=$('dallar').children[(dir>0?level:from)-1]
  dal?.animate([{rotate:'0deg'},{rotate:dir*-5+'deg'},{rotate:'0deg'}],320)
  await hero.animate([{translate:px(0)+' '+px(-lift(from))},{translate:px(0)+' '+px(-lift(level))}],{duration:ms,easing:'linear',fill:'forwards'}).finished
  put()
 }
 if(x){await hero.animate([{translate:'0 '+px(-lift(level))},{translate:px(x)+' '+px(-lift(level))}],{duration:260,easing:'ease-out',fill:'forwards'}).finished;put(x)}
}
function put(x=0){
 hero.getAnimations().forEach(a=>a.cancel())
 hero.style.translate=px(x)+' '+px(-lift(level))
}
async function land(drop){
 const from=hero.style.translate
 await hero.animate([{translate:from},{translate:'0 0'}],{duration:drop?480:950,easing:drop?'ease-in':'ease-in-out',fill:'forwards'}).finished
 level=0
 put()
 if(config.act<3){$('dunya').style.transform='';$('kino').classList.remove('geldi')}
 squash()
}
function hang(){
 const n=config.goal, w=big?105:150
 kite.hidden=false
 kite.style.left=px(big?378:400)
 // Uçurtmanın ortası dalın tam hizasında: hangi dalda olduğu tek bakışta görünsün.
 kite.style.top=px(branchY(n)-w*.5)
}
/** Eksik dallar tek tek kıpırdar: kaç dal kaldığı görülür. */
async function count(a,b){
 for(let n=a;n<=b;n++){
  play('tak',1+n*.06)
  $('dallar').children[n-1]?.animate([{scale:'1 1'},{scale:'1.12 1.45'},{scale:'1 1'}],420)
  await sleep(300)
 }
}
async function success(){
 state.outcome='tam'
 pose(1)
 hero.animate([{translate:hero.style.translate},{translate:'-70px '+px(-lift(level))}],{duration:280,easing:'ease-out',fill:'forwards'})
 await sleep(300)
 put(-70)
 pose(5)
 kite.hidden=true
 kino(5)
 ask('tam')
 play('yasasin',1,.7)
 await sleep(1100)
 await land()
 await spoken(2500)
 await sleep(250)
 if(round+1<3)begin(round+1)
 else finish()
}
async function fly(){
 if(busy||!ready())return
 lock()
 state.phase='fly'
 state.outcome=''
 const n=total(), goal=config.goal
 lever.style.transform='rotate(30deg)'
 play('kol')
 body.animate([{scale:'1 1'},{scale:'1.08 .86'},{scale:'1 1'}],260)
 await sleep(260)
 camera(n)
 pose(1)
 kino(1)
 await move(n)
 lever.style.transform=''
 if(n===goal)return success()
 if(n<goal){
  state.outcome='az'
  pose(2)
  kino(3)
  await sleep(250)
  ask('az')
  await count(n+1,goal)
  await spoken(3200)
  await land(true)
  play('yay')
  pose(3)
 }else{
  state.outcome='cok'
  cloud.hidden=false
  cloud.style.left=px(585)
  cloud.style.top=px(600-lift(n)-95)
  await cloud.animate([{translate:'900px 0'},{translate:'0 0'}],{duration:620,easing:'ease-out'}).finished
  cloud.hidden=true
  pose(4)
  play('yay',1.2)
  play('kikir')
  kino(5)
  ask('cok')
  await spoken(3600)
  await land()
 }
 await sleep(700)
 pose(0)
 kino(1)
 state.phase='retry'
 enable()
}
async function burst(b){
 if(busy||state.phase==='fly')return
 clearTimeout(settle)
 stopHint()
 busy=true
 tied.forEach(t=>t.el.disabled=true)
 const i=tied.indexOf(b)
 tied.splice(i,1)
 popped++
 state.tied=total()
 // Kalanların yeri değişmesin diye patlayanın yeri boş kalır.
 const where=b.el.offsetLeft+','+b.el.offsetTop
 b.el.remove()
 play('pat'+(1+popped%3))
 const p=picture(art+'pat-0.webp','pat'), [l,t]=where.split(',').map(Number)
 p.style.left=px(l)
 p.style.top=px(t)
 hero.append(p)
 setTimeout(()=>{p.src=art+'pat-1.webp'},90)
 setTimeout(()=>p.remove(),240)
 strings()
 body.animate([{scale:'1 1'},{scale:'.94 1.08'},{scale:'1 1'}],240)
 await move(total())
 if(level<config.goal)return fall()
 const spent=config.pops&&popped>=config.pops
 if(level===config.goal&&(!config.pops||spent)){
  // Küçükler durmayı seçsin: kısa bir süre yeni patlatma beklenir.
  if(big){lock();return success()}
  settle=setTimeout(()=>{lock();success()},1150)
 }else if(spent){
  lock()
  state.outcome='azpat'
  pose(2)
  ask('azpat')
  await spoken(3200)
  return restart()
 }
 enable()
}
async function fall(){
 lock()
 state.outcome='dustu'
 for(const b of tied){b.el.hidden=true;play('pat2')}
 $('ipler').replaceChildren()
 await land(true)
 pose(3)
 play('yay')
 play('kikir')
 kino(5)
 ask('dustu')
 await spoken(3800)
 await sleep(300)
 restart()
}
function restart(){
 const last=state.outcome
 setup()
 state.outcome=last
 state.phase='retry'
 enable()
}
function setup(){
 popped=0
 tied=(config.have||[]).map((weight,i)=>{
  const b={weight,from:-1}
  b.el=balloon(weight,config.act===3?i:4-i,tr('Balonu patlat','Pop the balloon'),()=>burst(b))
  return b
 })
 arrange()
 state.tied=total()
 state.outcome=''
 kino(1)
 hang()
 level=config.act===3?total():0
 put()
 state.height=level
 if(level){pose(1);camera(level)}
 else{pose(0);$('dunya').style.transform='';$('kino').classList.remove('geldi')}
}
function begin(index){
 round=index
 const c=sets[game%3][index]
 config={...c,act:index+1,stock:index===2?null:c.stock||[1,1,1,1,1].slice(0,index?5-c.have.length+1:5),slots:c.slots||9}
 state.round=index
 state.act=config.act
 state.goal=config.goal
 state.phase='choose'
 state.level=big?'buyuk':'kucuk'
 busy=false
 rack()
 setup()
 ask(prompts[index])
 enable()
}
for(let n=1;n<=branches;n++){
 const d=picture(art+'dal.webp','dal')
 d.style.top=px(branchY(n)-(big?36:40))
 $('dallar').append(d)
}
rim(lever,tr('Kolu çek','Pull the lever')).onclick=fly
mould(tr('Lokum’un Balonları','Lokum’s Balloons'),lines,import.meta.glob('./ses/*/*.mp3',{eager:true,query:'?url',import:'default'}),()=>{game++;begin(0)})
for(let i=0;i<4;i++)new Image().src=art+'lokum-'+i+'.webp'
for(const n of ['pat-0','pat-1'])new Image().src=art+n+'.webp'
begin(0)
