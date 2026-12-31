// Uçtu Uçtu, Lokum Uçtu!: tahterevallide üç iş. Önce iki yanı eşitle, sonra küçük arkadaşı tam istediği yere uçur, en sonda herkesi iki eşit yana ayır.
// Tek kural: iki yanın ağırlık farkı. 0 düz durur, 1 · 2 · 3 tahtayı basamak basamak eğer; uçuşta da kum · kaydırak · yuva · bulut demektir.
// Küçükte tahta serbesttir, her oturuşta oynar. Büyükte destek tutar: önce diz, sonra pembe halkayı çek.
import {ilerleme} from '../kopru/ilerleme.js'
import {oyunlar,agirlik,ingilizce,varis as reach} from './plan.mjs'
import {$,en,big as yasBuyuk,tr,px,sleep,clamp,scale,play,ask,spoken,picture,touch,hint,stopHint,mould,finish} from '../kalip.js'
import {nextTurn} from '../tur.js'
import sizes from './olcu.json'
let big=yasBuyuk
const art='/assets/matematik/uctu/'
// Ceren dışındaki sesler ses/kim.json içinde.
const lines={
 lokumCagirDede:['Dede, sen de bin!','Grandpa, hop on too!'],
 milaCagirDede:['Dede, sen de bin!','Grandpa, hop on too!'],
 milaCagirBabaanne:['Babaanne, sen de bin!','Grandma, hop on too!'],
 lokumHavada:['Uçtum! Ama inemiyorum!','I flew! But I cannot get down!'],
 milaHavada:['Uçtum! Ama inemiyorum!','I flew! But I cannot get down!'],
 dedeAgir:['Dede çok ağır! Karşısı havada kaldı.','Grandpa is so heavy! The other side went up.'],
 babaanneAgir:['Babaanne çok ağır! Karşısı havada kaldı.','Grandma is so heavy! The other side went up.'],
 denge:['Yanına arkadaş oturt. Tahta düz dursun!','Add friends to this side. Make the seesaw level!'],
 dengeBuyuk:['Karşısı kadar ağır olsun. Sonra halkayı çek!','Make it as heavy as the other side. Then pull the ring!'],
 hafif:['Hâlâ hafif! Biri daha otursun.','Still too light! Add one more.'],
 azKaldi:['Az kaldı! Biraz daha ağır olsun.','Almost! A little heavier.'],
 kucukEksik:['Az kaldı! Küçük bir arkadaş kadar eksik.','Almost! One little friend short.'],
 kipirdamadi:['Tahta kıpırdamadı. Çok hafif!','It did not move. Far too light!'],
 cokDede:['Çok oldu! Dede havalandı.','Too heavy! Grandpa went up.'],
 cokBabaanne:['Çok oldu! Babaanne havalandı.','Too heavy! Grandma went up.'],
 indir:['İnen yan ağır. Oradan birini indir!','The low side is heavier. Take one off there!'],
 kadarDede:['Birlikte, Dede kadar ağırlar!','Together they are as heavy as Grandpa!'],
 kadarBabaanne:['Birlikte, Babaanne kadar ağırlar!','Together they are as heavy as Grandma!'],
 kadarIkisi:['Birlikte, Dede ile Kino kadar ağırlar!','Together they are as heavy as Grandpa and Kino!'],
 dedeKalkti:['Dede kalktı. Dolu yan küt diye indi!','Grandpa got off. The full side dropped!'],
 babaanneKalkti:['Babaanne kalktı. Dolu yan küt diye indi!','Grandma got off. The full side dropped!'],
 lokumKaydirak:['Sıra bende! Kaydırağın tepesine uçur beni!','My turn! Fly me to the top of the slide!'],
 milaYuva:['Ben de, ben de! Kuşun yuvasına uçayım!','Me too, me too! Let me fly into the bird nest!'],
 lokumYuva:['Sıra bende! Kuşun yuvasına uçur beni!','My turn! Fly me into the bird nest!'],
 milaBulut:['Ben de, ben de! Taa bulutun üstüne uçayım!','Me too, me too! Let me fly all the way up to a cloud!'],
 sec:['Karşısına kim otursun? Tut, oturt!','Who should sit on the other side? Pick a friend!'],
 secBuyuk:['Karşısına iki arkadaş oturabilir. Kimler otursun?','Two friends can sit on the other side. Who will it be?'],
 cek:['Şimdi pembe halkayı çek!','Now pull the pink ring!'],
 birlikte:['İkisi birlikte daha ağır!','Two together are heavier!'],
 az:['Az uçtu! Daha ağır biri otursun.','Not far enough! Try someone heavier.'],
 cok:['Çok uçtu! Daha hafif biri otursun.','Too far! Try someone lighter.'],
 azBuyuk:['Az uçtu! Karşısı daha ağır olsun.','Not far enough! Make the other side heavier.'],
 cokBuyuk:['Çok uçtu! Karşısı daha hafif olsun.','Too far! Make the other side lighter.'],
 lokumEsit:['Eşitiz! Hiç uçamadım.','We are equal! I did not fly at all.'],
 milaEsit:['Eşitiz! Hiç uçamadım.','We are equal! I did not fly at all.'],
 esitKino:['İkisi eşit. Daha ağır biri otursun.','They are equal. Try someone heavier.'],
 lokumDustuKum:['Kova kafama geçti! Çıkar beni!','There is a bucket on my head! Pull me out!'],
 lokumDustuKaydirak:['Aa, kaydırağa kondum! Kaydır beni!','Oh, I landed on the slide! Slide me down!'],
 lokumDustuYuva:['Kuş beni yumurta sandı! İndir beni!','The bird thinks I am an egg! Get me down!'],
 lokumDustuBulut:['Bulut çok yumuşakmış! İndir beni!','This cloud is so soft! Get me down!'],
 milaDustuKum:['Kafama kumdan kale kondu! Çıkar beni!','There is a sandcastle on my head! Pull me out!'],
 milaDustuKaydirak:['Aa, kaydırağa kondum! Kaydır beni!','Oh, I landed on the slide! Slide me down!'],
 milaDustuYuva:['Kuş kafama kondu! İndir beni!','A bird is sitting on my head! Get me down!'],
 milaDustuBulut:['Bulutun üstündeyim! İndir beni!','I am up on a cloud! Get me down!'],
 tamYetti:['Tam yetti! Ne ağır, ne hafif.','Just right! Not too heavy, not too light.'],
 birlikteTam:['İkisi birlikte tam yetti!','The two together are just right!'],
 tekYetti:['Bulut tek başına yetti!','Bulut alone was enough!'],
 hepBeraber:['Hep beraber binelim! İki yan eşit olsun.','We can all ride! Make both sides equal.'],
 kinoBiner:['Ben de biniyorum! İki yan eşit olsun.','I am riding too! Make both sides equal.'],
 kinoYanina:['Ben de biniyorum!','I am riding too!'],
 buYanAgir:['İnen yan ağır! Oradan birini karşıya geçir.','The low side is heavier! Move one friend across.'],
 zatenAgir:['Tahta kıpırdamadı. Aşağıdaki yan zaten ağır!','It did not move. The low side is already heavier!'],
 esitSallan:['Eşit oldu! İki uca bas, sallan!','Equal! Tap both ends and swing!'],
 dedeOtur:['Dede oturdu! Sıkı tutun!','Grandpa sat down! Hold on tight!'],
 babaanneOtur:['Babaanne oturdu! Sıkı tutun!','Grandma sat down! Hold on tight!']
}
const weight=agirlik
const names={lokum:'Lokum',mila:'Mila',zipzip:'Zıpzıp',mino:'Mino',kino:'Kino',bulut:'Bulut',dede:tr('Dede','Grandpa'),babaanne:tr('Babaanne','Grandma')}
const sets=ingilizce[big?'buyuk':'kucuk']
const scene=$('sahne'), state=scene.dataset, board=$('tahta')
// cx: mesnetin yeri. Kum havuzu yalnız gerektiğinde gelir, sağ kenarına kadar yer kaplar.
const cx=770, low=13, seatY=-12, floor=936, places=[515,305,95], sides=['sol','sag']
const seatX=(side,n)=>side==='sol'?-places[n]:places[n]
let set, cast={}, flyer, guest, rest=[], rows={sol:[],sag:[]}, job, misses=0, line=0, held

// ---- parçalar: her çizimin eni, boyu ve yere değdiği nokta olcu.json'da
const src=n=>art+n+'.webp'
const title=w=>w[0].toUpperCase()+w.slice(1)
function box(el,n){
 const [w,h,ax,ay]=sizes[n], s=el.style
 s.width=px(w)
 s.height=px(h)
 s.setProperty('--ax',px(ax))
 s.setProperty('--ay',px(ay))
 el.drawn=n
 if(el.at)put(el,...el.at)
 return el
}
function put(el,x,y){
 const [,,ax,ay]=sizes[el.drawn]
 el.at=[x,y]
 el.style.left=px(x-ax)
 el.style.top=px(y-ay)
 return el
}
/** Dokunulmayan parça; `light` verilirse çevresinde yanıp sönen hattı da olur. */
function part(n,x,y,where,light){
 const d=document.createElement('div')
 d.className='parca'
 if(light)d.append(picture(src(n),'isik'))
 d.append(picture(src(n)))
 where.append(put(box(d,n),x,y))
 return d
}
function pose(el,p){
 const n=el.friend+'-'+p
 if(el.drawn===n)return
 for(const i of el.querySelectorAll('img'))i.src=src(n)
 box(el,n)
}
/** Pozların dayanağı farklı (ayak, oturak, gövde); gövdesi yerinde kalsın. */
function shift(el,p){
 const [,h,,ay]=sizes[el.drawn], [x,y]=el.at
 pose(el,p)
 const [,h2,,ay2]=sizes[el.drawn]
 put(el,x,y+(h/2-ay+ay2-h2/2)*(el.depth??1))
}
const squash=(el,k=1)=>el.animate([{scale:'1 1'},{scale:1+.1*k+' '+(1-.16*k)},{scale:1-.04*k+' '+(1+.07*k)},{scale:'1 1'}],300)
const hop=(el,h,ms,times=1,delay=0)=>el.animate([{translate:'0 0',easing:'ease-out'},{translate:'0 '+-h+'px',easing:'ease-in'},{translate:'0 0'}],{duration:ms,iterations:times,delay})

/** Oturan yerinden kopmadan uzanır; oturağı resminde olduğu için zıplatılmaz. */
const stretch=(el,k=1,ms=380,delay=0)=>el.animate([{scale:'1 1',easing:'ease-out'},{scale:1-.05*k+' '+(1+.13*k),easing:'ease-in'},{scale:1+.07*k+' '+(1-.1*k)},{scale:'1 1'}],{duration:ms,delay})

/** Arkadaki parça geride durduğu için küçülür; yere değdiği nokta sabit kalır. */
const back=(el,k)=>{el.style.scale=k;return el}
// Sağ dal. Dede'nin kasketi ile yuva arasını açarken kuş, iniş ve
// içinde yolcu olan yuva aynı dal noktasını ve aynı ölçeği kullanır.
const treeAt=[1398,640], nestAt=[1496,360], nestK=.68, slideAt=[742,592], slideK=.84
/** Kaydırağın eski çizim yerindeki bir noktanın yeni yeri. */
const onSlide=([x,y])=>[slideAt[0]+(x-682)*slideK,slideAt[1]+(y-625)*slideK]
const tree=back(part('agac',...treeAt,$('arka')),.9)
const nest=back(part('yuva',...nestAt,$('arka')),nestK)
const bird=back(part('kus-bak',nestAt[0],nestAt[1]-66*nestK,$('arka')),nestK)
bird.id='kus'
const slide=back(part('kaydirak',...slideAt,$('arka')),slideK)
const cloudAt=[1040,en?132:178]
const cloud=part('bulut-hedef',...cloudAt,$('arka'))
part('mesnet',cx,818,$('alt'))
const post=touch(src('destek'),tr('Pembe halkayı çek','Pull the pink ring'),pull)
put(box(post,'destek'),cx+562,773)
$('alt').append(post)
part('kalas',0,0,board)
const chairs=sides.flatMap(side=>places.map((_,n)=>{
 const c=part('oturak',seatX(side,n),seatY,board,true)
 if(side==='sag')c.style.transform='scaleX(-1)'
 return Object.assign(c,{side,place:n})
}))
part('mesnet',cx,818,$('orta')).id='mesnet-on'
const pitK=.74, pit=back(part('havuz',165,940,$('orta')),pitK)
/** Havuzun sağı; solda oturanın önü de boş kalır. */
const pitEdge=()=>Math.max(350,pit.at[0]+sizes.havuz[0]*pitK/2)
/** Havuz soldan kayarak gelir ve gider; durduğu yer kimsenin ayağının altı değildir. */
function sand(show){
 if(pit.hidden!==show)return
 for(const a of pit.getAnimations())a.cancel()
 if(show){
  pit.hidden=false
  play('kay',1.2,.5)
  return pit.animate([{translate:'-720px 0'},{translate:'12px 0',offset:.8},{translate:'0 0'}],{duration:420,easing:'ease-out'})
 }
 const out=pit.animate([{translate:'0 0'},{translate:'-720px 0'}],{duration:360,easing:'ease-in'})
 out.finished.then(()=>{pit.hidden=true},()=>{})
}
pit.hidden=true
const spots={kum:[pit],kaydirak:[slide],yuva:[nest,bird],bulut:[cloud]}

// ---- tahta
let angle=-low
/** Tahtayı `to` derecesine indirir, çarpınca seker. */
function tilt(to,ms,bounce=1){
 const from=angle, back=Math.sign(from-to)*3.2*bounce, all=ms+420
 angle=to
 board.style.rotate=to+'deg'
 return board.animate([{rotate:from+'deg',easing:'ease-in'},{rotate:to+'deg',offset:ms/all,easing:'ease-out'},{rotate:to+back+'deg',offset:(ms+130)/all,easing:'ease-in'},{rotate:to+'deg',offset:(ms+260)/all,easing:'ease-out'},{rotate:to+back*.3+'deg',offset:(ms+340)/all,easing:'ease-in'},{rotate:to+'deg'}],{duration:all}).finished
}
/** Küçük eğim farkı da okunsun: hedefin ötesine gidip geri yaylanır. */
function dip(to){
 const from=angle, past=to+Math.sign(to-from)*4
 angle=to
 board.style.rotate=to+'deg'
 return board.animate([{rotate:from+'deg',easing:'ease-in-out'},{rotate:past+'deg',offset:.46,easing:'ease-in-out'},{rotate:to+'deg',offset:.84,easing:'ease-out'},{rotate:to-(past-to)*.2+'deg',offset:.92},{rotate:to+'deg'}],650).finished
}
/** Tahtanın üstündeki noktanın sahnedeki yeri. */
function onStage(x,y){
 const a=angle*Math.PI/180
 return [cx+x*Math.cos(a)-y*Math.sin(a),610+x*Math.sin(a)+y*Math.cos(a)]
}
/** Ağır yan yere çarpar: toz, sarsıntı. */
function crash(k){
 shake(k)
 play('pat3',1.2-k*.2,1.3)
 puff('toz-b',cx+(angle>0?530:-530),800,560,.5+k*.4)
}
function shake(k){
 for(const l of [$('fon'),$('arka'),$('alt'),$('orta')])l.animate([{translate:'0 0'},{translate:'0 '+7*k+'px'},{translate:'0 '+-4*k+'px'},{translate:'0 0'}],260)
}
function puff(n,x,y,ms=520,k=1){
 const d=part(n,x,y,$('ucan'))
 d.animate([{opacity:1,scale:.35*k},{opacity:1,scale:k,offset:.5},{opacity:0,scale:1.15*k}],{duration:ms,easing:'ease-out'}).finished.then(()=>d.remove())
}
const frames=(ms,draw)=>new Promise(done=>{
 let start
 const step=now=>{
  start??=now
  const t=Math.min(1,(now-start)/ms)
  draw(t)
  if(t<1)requestAnimationFrame(step)
  else done()
 }
 requestAnimationFrame(step)
})
/** Yay çizerek gider; `peak` iki ucun yükseğinden ne kadar yukarı çıktığı. `pics`: yol boyunca değişen pozlar [oran, poz]. */
async function arc(el,[x1,y1],ms,peak,{turn=0,pics=[],ease=t=>t,depth=1}={}){
 const fromDepth=el.depth??1
 const [x0,y0]=el.at, top=Math.min(y0,y1)-peak, a=Math.sqrt(y0-top), mid=a/(a+Math.sqrt(y1-top))
 await frames(ms,t=>{
  const k=ease(t), u=k<mid?1-k/mid:(k-mid)/(1-mid), p=pics.filter(([o])=>t>=o).pop()
  if(p)pose(el,p[1])
  // İnişteki esneme ayrı bir scale animasyonu. Dal ölçeğini onunla çarp.
  if(fromDepth!==depth){
   el.depth=fromDepth+(depth-fromDepth)*k
   el.style.transform=t===1&&depth===1?'':'scale('+el.depth+')'
  }
  put(el,x0+(x1-x0)*k,top+((k<mid?y0:y1)-top)*u*u)
  el.style.rotate=turn*t+'deg'
 })
 el.style.rotate=''
}

// ---- arkadaşlar
const heldPose={lokum:'uc-dus',babaanne:'atla'}
function friend(n){
 const el=touch(src(n+'-dur'),names[n])
 el.className='dost bekler'
 el.friend=n
 el.disabled=true
 box(el,n+'-dur')
 drag(el)
 return el
}
const kino=friend('kino')
kino.home=[1512,floor]
$('on').append(put(kino,...kino.home))
/** Kino yalnız kaldırımdayken anlatır; binince o da yolcudur. */
const tell=p=>{if(!kino.side&&!kino.busy)pose(kino,p)}
/** O poz çizilmemişse: şaşkının yerine "oh" ya da sakin, öbürlerinin yerine gülen. */
const look=(f,p)=>pose(f,f.side+'-'+[p,...p==='sasir'?['oh','sakin']:[],'gul'].find(q=>sizes[f.friend+'-'+f.side+'-'+q]))
const mood=(side,p)=>rows[side].forEach(f=>look(f,p))
const total=list=>list.reduce((n,f)=>n+weight[f.friend],0)
const gap=()=>total(rows.sag)-total(rows.sol)
const tilted=d=>Math.sign(d)*[0,4,8.5,low][Math.min(3,Math.abs(d))]
const movable=f=>job.movers().includes(f)
const waiting=()=>job.movers().filter(f=>!f.side)
const moving=()=>[...rows.sol,...rows.sag].some(f=>f.up)
// Çocuk hiç dokunmazsa yinelenecek yönerge; `chat` yalnız tepki olan cümlelerdir, onlar yinelenmez.
const chat=/^(dede|babaanne)(Agir|Kalkti|Otur)$|Havada$|Esit$|^kadar|^birlikte|Yetti$|^(kipirdamadi|kinoYanina)$/
let cue
/** Sürmekte olan söz bitince konuşur; çocuk bu arada oynar ve yeni bir söz başlarsa susar. */
async function talkNext(...keys){
 const mine=++line
 cue=keys.filter(k=>!chat.test(k)).pop()??cue
 await spoken(4000)
 if(mine===line)talk(...keys)
}
/** Birkaç cümle arka arkaya; yeni bir söz başlarsa kalanı susar. */
async function talk(...keys){
 const mine=++line
 cue=keys.filter(k=>!chat.test(k)).pop()??cue
 for(const k of keys){
  if(mine!==line)return
  ask(k)
  await spoken(4000)
 }
}

// Üç iş ve açılış. `goal` sol ve sağ toplamın ne zaman tamam olduğunu söyler.
const jobs={
 gel:{sides:['sag'],cap:{sol:1,sag:1},movers:()=>[guest],goal:(l,r)=>r>0},
 denge:{locked:big,post:'sol',sides:['sol'],cap:{sol:3,sag:3},movers:()=>rest,goal:(l,r)=>l===r},
 uc:{locked:true,post:'sag',sides:['sag'],get cap(){return{sol:1,sag:en?(big?2:1):set.cap}},movers:()=>[...rest,guest],goal:(l,r)=>reach(r-l)===set.target},
 beraber:{locked:big,post:'sag',all:true,sides,get cap(){return{sol:3,sag:set.guestRides?2:3}},movers:()=>[flyer,...rest],goal:(l,r)=>l===r}
}
function go(name){
 job=jobs[name]
 state.is=name
 misses=state.hata=0
 cue=orders[name]
}
const orders={denge:big?'dengeBuyuk':'denge',uc:big?'secBuyuk':'sec',beraber:'hepBeraber'}
/** Halka çekilebiliyorsa halka, değilse işin kendi yönergesi. */
const remindLine=()=>state.phase==='sec'&&job.locked&&!post.disabled?'cek':cue==='cek'?orders[state.is]:cue

// ---- kaldırımdaki yerler
const wide=f=>sizes[f.friend+'-dur'][0]
/** 1600×960 sahnenin dışında kalan görünür pay: geniş telefonda yanlarda, tablette altta. */
const spare=()=>[Math.max(0,(innerWidth/scale-1600)/2),Math.max(0,(innerHeight/scale-960)/2)]
const light=(a,b)=>weight[a.friend]-weight[b.friend]
const standAt=(f,x)=>{f.home=[x,floor]}
/** Sol kenar: telefonda dışarıdaki boşluğa, tablette biraz öne; yanındaki oturana değmez. */
const toEdge=f=>{
 const [x,y]=spare()
 f.home=[wide(f)/2-Math.min(90,x),floor+Math.min(60,y)]
}
/** Soldan sağa, gövdeler değmeden yan yana. */
function pack(list,from,gap=6){
 for(const f of list){
  standAt(f,from+wide(f)/2)
  from+=wide(f)+gap
 }
}
/**
 * Her işin kendi yerleşimi: inen uçta oturanın, pembe halkanın ve mesnetin önü boş kalır.
 * gel ve denge: solda bir küçük, ortada bir, sağda bir; misafir sağda bekler. uc: misafir ortada, öbürleri sağda.
 */
function homes(kind){
 const r=[...rest].sort(light)
 if(!en&&kind==='uc'){
  const takim=[...rest,guest].sort(light)
  const ilk=set.target==='kum'?pitEdge()+6:12
  if(takim.length===4){
   // Küçük yolcunun oturduğu yerin önünde boşluk bırak.
   toEdge(takim[0])
   standAt(takim[1],478)
  }else if(set.target==='kum')pack(takim.slice(0,2),ilk)
  else standAt(takim[0],460)
  // Sağdaki son arkadaşın dokunma alanı destek halkasının solunda biter.
  const sag=takim.slice(takim.length===4||set.target==='kum'?2:1)
  pack(sag,Math.min(875,1268-sag.reduce((w,f)=>w+wide(f),6)),6)
  return
 }
 // Bulut ortada, küçük olan sağda durur: ikisi birlikte oturunca kalan kimsenin önünde kalmaz.
 const mix=l=>l.length===3&&weight[l[1].friend]===1&&weight[l[2].friend]===3?[l[0],l[2],l[1]]:l
 const three=l=>{
  const [a,b,c]=l.length===3?mix(l):[null,...l]
  if(a)toEdge(a)
  standAt(b,515)
  standAt(c,998)
 }
 if(kind==='gel'){
  three(r)
  standAt(guest,1235)
 }else if(kind==='uc'){
  if(set.target==='kum'){
   pack(r.slice(0,2),pitEdge()+4)
   pack([...r.slice(2),guest],874)
  }else{
   standAt(guest,478)
   if(r.length>2)toEdge(r[0])
   pack(r.slice(-2),888)
  }
 }else{
  const all=[flyer,...rest].sort(light)
  if(big){
   toEdge(all[0])
   standAt(all[1],505)
   pack(all.slice(2),888)
  }else if(set.guestRides){
   three(all)
   standAt(guest,1235)
  }else{
   pack(all.slice(0,2),354)
   pack(all.slice(2),888)
   aside(guest)
  }
 }
}
/** Binmeyen büyük sol kenarda, biraz önde alkışlar. */
function aside(f){
 const [x,y]=spare()
 f.home=[wide(f)/2-Math.min(x,110)-(x?0:34),floor+Math.min(y,70)]
}
/** Tahta sağa inmeden önce bekleyenler sola toplanır: inenin altında ve kum havuzunun üstünde kimse kalmaz. */
function scoot(from){
 const list=waiting().sort((a,b)=>a.at[0]-b.at[0])
 pack(list,from,4)
 return list.map(f=>move(f))
}
/** Kaldırımda bir yerden ötekine küçük bir zıplayışla geçer. */
async function move(f,p='ben'){
 if(Math.abs(f.at[0]-f.home[0])<2&&f.at[1]===f.home[1])return
 f.busy=f.disabled=true
 shift(f,'atla')
 await arc(f,f.home,380,46)
 f.busy=false
 if(!f.side)pose(f,p)
 squash(f,.5)
}
function stand(f){
 f.classList.remove('oturan','tutulu')
 f.classList.add('bekler')
 pose(f,'dur')
 put(f,...f.home)
}
/** Oturaktan ya da elden alır; sahnedeki yeri değişmez. */
function off(f){
 for(const s of sides)rows[s]=rows[s].filter(o=>o!==f)
 f.side=null
 if(f.parentNode===board)f.at=onStage(...f.at)
 for(const a of f.getAnimations())a.cancel()
 f.classList.remove('oturan','bekler')
}
/** Nerede olursa olsun kaldırımdaki yerine zıplar. */
async function goHome(f){
 off(f)
 f.busy=f.disabled=true
 $('on').append(f)
 shift(f,'atla')
 await arc(f,f.home,400,90)
 f.busy=false
 stand(f)
 squash(f,.6)
 play('pat2',1.5-weight[f.friend]*.18,.8)
 if(weight[f.friend]>2)shake(.35)
}
const freed=f=>goHome(f).then(()=>state.phase==='sec'&&ready())
function sitsAt(f){
 board.append(f)
 f.classList.remove('bekler','tutulu')
 f.classList.add('oturan')
 put(f,seatX(f.side,f.place),seatY)
 showChairs()
}
function showChairs(){
 // Oturanın resminde oturağı da var; boş oturak yalnız o yokken görünür. Elde biri varken sıradaki boş yer parlar.
 const open=state.phase==='sec'?job.sides.filter(s=>rows[s].length<job.cap[s]):[]
 for(const c of chairs){
  const f=rows[c.side].find(o=>o.place===c.place)
  // Bu işte oturulmayacak boş oturak hiç görünmez.
  const spare=job.sides.includes(c.side)?c.place<job.cap[c.side]:job===jobs.uc&&!c.place, was=c.hidden
  c.hidden=f?!f.up&&f.parentNode===board:!spare
  if(was&&!c.hidden&&!f)c.animate([{scale:.2},{scale:1.08,offset:.7},{scale:1}],220)
  c.classList.toggle('hedef',open.includes(c.side)&&c.place===free(c.side))
 }
}
const free=side=>[0,1,2].find(n=>!rows[side].some(f=>f.place===n))
/** Arkadaş o yandaki en dış boş oturağa zıplar, tahta onu tartar. */
async function ride(f,side,ms=290){
 const w=weight[f.friend]
 off(f)
 f.side=side
 f.place=free(side)
 f.up=f.busy=f.disabled=true
 rows[side].push(f)
 $('on').append(f)
 shift(f,'atla')
 showChairs()
 await arc(f,onStage(seatX(side,f.place),seatY),ms,60)
 f.up=f.busy=false
 look(f,'gul')
 sitsAt(f)
 squash(f,.5+w*.2)
 play('pat3',1.5-w*.2,.7+w*.12)
 weigh(w)
 setTimeout(()=>f.side&&!f.up&&f.drawn.endsWith('-gul')&&/sec/.test(state.phase)&&look(f,'sakin'),1000)
}
/** Serbest tahta yeni duruşuna gider; destekteki tahta yalnız titrer. */
function weigh(w=1){
 if(job.locked){
  board.animate([0,-w*.32,w*.24,-w*.12,0].map(d=>({rotate:angle+d+'deg'})),320)
  post.animate([0,w*1.6,-w*1.2,0].map(d=>({translate:d+'px 0'})),260)
  return w>2&&play('gicir',.85)
 }
 const to=tilted(total(rows.sag.filter(f=>!f.up))-total(rows.sol.filter(f=>!f.up)))
 if(to===angle)return
 play('gicir',1.15-w*.08)
 const hard=Math.abs(to)===low
 tilt(to,hard?150:300,.5+w*.1)
 if(hard)setTimeout(()=>crash(.4+w*.2),140)
}
async function sit(f,side){
 stopHint()
 if(rows[side].length>=job.cap[side]){
  const last=rows[side].filter(movable).pop()
  if(!last||last.up)return freed(f)
  freed(last)
 }
 const ahead=ride(f,side)
 ready()
 await ahead
 stepAside()
 ready()
 if(state.phase==='sec'&&!moving())judge(f)
}
/** Son işte inen uca iki kişi oturunca önlerinde bekleyen, oturanın boşalttığı öbür yana geçer. */
function stepAside(){
 if(!job.all||state.phase!=='sec')return
 const down=angle>1?'sag':angle<-1?'sol':null
 if(!down||rows[down].length<2)return
 const under=x=>down==='sag'?x>880&&x<1200:x>380&&x<cx
 for(const f of waiting()){
  const s=!f.busy&&under(f.home[0])&&job.movers().find(o=>o.side&&!under(o.home[0])&&(o.home[0]>cx)!==(down==='sag'))
  if(!s)continue
  ;[f.home,s.home]=[s.home,f.home]
  if(f.home[0]<230)toEdge(f)
  move(f,'dur').then(ready)
 }
}
function leave(f){
 const go=freed(f)
 weigh()
 ready()
 go.then(()=>state.phase==='sec'&&!moving()&&judge())
}
function tap(f){
 if(state.phase==='salla')return swing(f)
 if(!f.side)return sit(f,job.sides.length>1&&job.cap.sag-rows.sag.length>job.cap.sol-rows.sol.length?'sag':job.sides[0])
 const over=f.side==='sol'?'sag':'sol'
 if(job.all&&rows[over].length<job.cap[over])sit(f,over)
 else leave(f)
}
function drag(el){
 let start, from, moved
 el.onpointerdown=e=>{
  if(el.disabled||!e.isPrimary||held||!/sec|salla/.test(state.phase))return
  stopHint()
  el.setPointerCapture(e.pointerId)
  start=[e.clientX,e.clientY]
  moved=0
 }
 el.onpointermove=e=>{
  if(!start||state.phase!=='sec')return
  const dx=(e.clientX-start[0])/scale, dy=(e.clientY-start[1])/scale
  moved=Math.max(moved,Math.hypot(dx,dy))
  if(moved<14)return
  if(held!==el){
   held=el
   const sat=el.side
   off(el)
   if(sat)weigh()
   $('on').append(el)
   el.classList.add('tutulu')
   play('yay',1.7-weight[el.friend]*.2,.5)
   pose(el,heldPose[el.friend]||'sark-a')
   // Parmak gövdenin ortasında kalsın.
   const o=scene.getBoundingClientRect(), [w,h,ax,ay]=sizes[el.drawn]
   from=[(start[0]-o.left)/scale-w/2+ax,(start[1]-o.top)/scale-h*.42+ay]
   ready()
  }
  put(el,from[0]+dx,from[1]+dy)
  el.style.rotate=clamp(e.movementX*1.2,-14,14)+'deg'
  if(!heldPose[el.friend])pose(el,Math.floor(performance.now()/210)%2?'sark-a':'sark-b')
 }
 el.onpointerup=el.onpointercancel=()=>{
  if(!start)return
  start=null
  if(held!==el)return tap(el)
  held=null
  el.style.rotate=''
  el.classList.remove('tutulu')
  const [,h,,ay]=sizes[el.drawn], x=el.at[0], y=el.at[1]-ay+h/2
  const side=job.sides.length>1?x<800?'sol':'sag':job.sides[0]
  // Kaldırımdan yukarı, doğru yana bırakıldıysa oturur.
  if(y<floor-h/2-70&&(side==='sol'?x<900:x>700))return sit(el,side)
  leave(el)
 }
}
/** Bugünkü duruştan en az hamleyle tamam olan diziliş: [arkadaş, yan ya da null]. */
function plan(){
 const all=job.movers(), still=s=>rows[s].filter(f=>!movable(f)), options=job.all?job.sides:[...job.sides,null]
 let best
 const walk=pick=>{
  if(pick.length<all.length){
   for(const o of options)walk([...pick,o])
   return
  }
  const [l,r]=sides.map(s=>[...still(s),...all.filter((_,n)=>pick[n]===s)])
  if(l.length>job.cap.sol||r.length>job.cap.sag||!job.goal(total(l),total(r)))return
  const moves=all.flatMap((f,n)=>(f.side||null)===pick[n]?[]:[[f,pick[n]]])
  if(!best||moves.length<best.length)best=moves
 }
 walk([])
 // Önce inenler, sonra yeri olan yana geçenler; dolu yan gösterilmez.
 const order=([,to])=>!to?0:rows[to].length<job.cap[to]?1:2
 return[...(best||[])].sort((a,b)=>order(a)-order(b))
}
/** İkinci yanlıştan sonra kim zıplasın: küçükte denenenin bir ağırı ya da bir hafifi, sonra doğru olan. */
function tip(){
 if(misses<2)return
 if(!big&&job===jobs.uc&&misses===2&&last){
  const up=state.outcome!=='cok', near=waiting().filter(f=>up?weight[f.friend]>last:weight[f.friend]<last)
  return near.sort((a,b)=>Math.abs(weight[a.friend]-last)-Math.abs(weight[b.friend]-last))[0]
 }
 return plan()[0]?.[0]
}
let turns=0, last
setInterval(()=>{
 if(state.phase!=='sec'||held||document.hidden)return
 const idle=waiting().filter(f=>!f.disabled), t=tip()
 turns++
 const f=t&&!t.disabled&&turns%3?t:idle[turns%idle.length]
 if(!f||f.up)return
 if(f.side)return stretch(f)
 if(!job.all&&!t&&rows[job.sides[0]].length>=job.cap[job.sides[0]])return
 pose(f,'ben')
 f.animate([{translate:'0 0'},{translate:'0 -24px'},{translate:'0 0'},{translate:'0 -14px'},{translate:'0 0'}],520)
 setTimeout(()=>f.drawn.endsWith('-ben')&&!f.side&&pose(f,'dur'),950)
},1350)
// Uçulacak yer arada küçük bir hop yapar; dokunulmadığı için hattı yoktur.
setInterval(()=>{
 if(state.phase==='sec'&&job===jobs.uc)for(const s of spots[set.target])hop(s,10,320)
},2500)

// ---- sıra
function lock(){
 stopHint()
 for(const f of [kino,post,...Object.values(cast)])f.disabled=true
}
const pullable=()=>job.locked&&!moving()&&!held&&(job.all?!waiting().length:rows[job.sides[0]].some(movable))
function ready(){
 if(state.phase!=='sec')return
 for(const f of job.movers())f.disabled=!!f.busy
 post.disabled=!pullable()
 showChairs()
 if(misses>2&&tip())tell('goster')
 // El yalnız doğru hamleyi gösterir: diziliş tamsa halka, değilse tamama en kısa yoldan götüren arkadaş.
 hint(()=>{
  const [f,to]=plan().find(([f])=>!f.disabled)||[]
  if(!f)return post.disabled?null:{el:post,dy:60}
  // Kaldırıma kadar indirilir; daha yukarıda bırakılan yerine geri oturur.
  if(!to)return{el:f,dx:60,dy:floor-20-onStage(...f.at)[1]}
  const [x,y]=onStage(seatX(to,free(to)??0),seatY), [a,b]=f.side?onStage(...f.at):f.at
  return{el:f,at:.74,dx:x-a,dy:y-b}
 },!post.disabled&&plan().length?2:1)
}
/** Bir oturuş ya da inişten sonra o işin sonucu. */
function judge(f){
 if(job===jobs.gel)return opened()
 if(job===jobs.denge&&!big)return balanced(f)
 const here=rows[job.sides[0]].filter(movable)
 if(job.all){
  if(waiting().length)return
  if(big)return f&&talk('cek')
  return gap()?uneven():even()
 }
 if(!f)return
 if(big&&here.length>1&&!job.said){
  job.said=true
  return talk('birlikte')
 }
 if(!big&&!misses)talk(...(lines[f.friend+'Otur']?[f.friend+'Otur','cek']:['cek']))
}
/** Destek devrilir. */
function fall(){
 const s=job.post==='sag'?1:-1
 post.style.transformOrigin=s>0?'0 100%':'100% 100%'
 play('araba',1.4,.6)
 return post.animate([{rotate:'0deg',translate:'0 0',opacity:1},{rotate:-84*s+'deg',translate:-30*s+'px 0',opacity:1,offset:.65},{rotate:-84*s+'deg',translate:-80*s+'px 0',opacity:0}],{duration:420,easing:'ease-in',fill:'forwards'})
}
/** Destek havadaki ucun altına yerden çıkar. */
function raise(){
 for(const a of post.getAnimations())a.cancel()
 post.style.opacity=1
 put(post,cx+(job.post==='sag'?562:-490),773)
 post.animate([{translate:'0 70px',opacity:0},{translate:'0 -8px',opacity:1,offset:.7},{translate:'0 0',opacity:1}],280)
 play('tak')
}

// ---- açılış: büyük misafir oturur, küçük havada kalır
async function opened(){
 lock()
 state.phase='ac'
 last=0
 // Küçük havaya sıçrar; oturağı tahtada kalır.
 flyer.up=true
 flyer.classList.remove('oturan')
 pose(flyer,'atla')
 showChairs()
 play('uc',1.1,.8)
 play('kikir',1.25)
 hop(flyer,125,480)
 tell('sasir')
 const said=talk(flyer.friend+'Havada',guest.friend+'Agir',...set.kino?['kinoYanina']:[])
 await sleep(480)
 flyer.up=false
 flyer.classList.add('oturan')
 look(flyer,'sasir')
 showChairs()
 squash(flyer,.9)
 play('pat2',1.4)
 if(set.kino){
  await Promise.race([said,sleep(1700)])
  // Kino binince köşesi boşalır; önünde duran arkadaş oraya geçer.
  const near=rest.find(f=>f.home[0]>900)
  const on=[ride(kino,'sag')]
  if(near){
   near.home=[...kino.home]
   on.push(move(near,'dur'))
  }
  await Promise.all(on)
 }
 await sleep(450)
 look(flyer,'sakin')
 mood('sag','sakin')
 go('denge')
 if(big)raise()
 state.phase='sec'
 ready()
 // Sözü beklemeden oynanır; oynayan olursa yönerge araya girmez.
 const mine=line
 await Promise.race([said,sleep(5200)])
 if(mine===line&&state.phase==='sec'&&rows.sol.length<2)talk(big?'dengeBuyuk':'denge')
}

// ---- 1. iş: iki yanı eşitle
function balanced(f){
 const d=gap(), full=!waiting().length||rows.sol.length>2
 if(!d)return equal()
 if(d<0){
  misses++
  heavy()
 }else if(f){
  if(full)misses++
  look(guest,'sakin')
  look(flyer,'bak')
  tell('dusun')
  talk(d>1?'hafif':'azKaldi')
 }
 state.hata=misses
 ready()
}
/** Sol yan ağır geldi: büyük misafir havalanır. */
function heavy(){
 tell('dusun')
 for(const s of sides)mood(s,'sasir')
 talk('cok'+title(guest.friend),'indir')
}
async function equal(){
 lock()
 state.phase='esit'
 state.outcome='tam'
 showChairs()
 for(const s of sides)mood(s,'gul')
 tell('sevin')
 play('yasasin')
 for(const f of waiting()){
  pose(f,'alkis')
  hop(f,26,330,3)
 }
 const said=talk(set.kino?'kadarIkisi':'kadar'+title(guest.friend))
 await Promise.all([sleep(1000),Promise.race([said,sleep(1400)])])
 // Misafir kalkınca sol yan ağır kalır, küt iner; herkes yerine döner, uçacak olan kalır.
 if(!en)return tamamla()
 state.phase='gec'
 homes('uc')
 const off1=[guest,...set.kino?[kino]:[]].map(f=>goHome(f))
 await sleep(230)
 mood('sol','sasir')
 tilt(-low,120,.9)
 setTimeout(()=>crash(.9),115)
 talk(guest.friend+'Kalkti')
 tell('gul')
 await sleep(420)
 await Promise.all([...off1,...rest.map(f=>f.side?goHome(f):move(f,'dur'))])
 if(set.target==='kum')await sand(true)?.finished
 showChairs()
 go('uc')
 raise()
 choose()
}
async function pullBalance(){
 const d=gap()
 fall()
 await sleep(220)
 if(d>2){
  for(const f of rows.sol)stretch(f,1,320)
  play('gicir',.8)
 }else{
  play('gicir',.9)
  if(d>0)dip(tilted(d))
  else tilt(tilted(d),300,.9)
  if(d<-2)setTimeout(()=>crash(.7),300)
 }
 await sleep(420)
 if(!d)return equal()
 state.outcome=d>0?'az':'cok'
 if(d<0)heavy()
 else{
  tell('dusun')
  mood('sol','sakin')
  look(guest,'sakin')
  look(flyer,'bak')
  talk(d>2?'kipirdamadi':d>1?'hafif':'kucukEksik')
 }
 await sleep(1200)
 retry(low)
}
/** Tahta ve destek yerine döner, oturanlar kalır. */
async function retry(to){
 misses++
 state.hata=misses
 if(angle!==to){
  play('gicir')
  await tilt(to,300,.4)
 }
 raise()
 for(const s of sides)mood(s,'sakin')
 state.phase='sec'
 ready()
}

// ---- 2. iş: uçur
function choose(what){
 state.phase='sec'
 cloud.hidden=set.target!=='bulut'
 for(const f of waiting())stand(f)
 tell('dur')
 look(flyer,what?'sakin':'cosku')
 ready()
 if(what==='esit')return
 // Tahta yerine oturur oturmaz oynanır; sıradaki istek önceki söz bitince duyulur.
 const cift=job.cap.sag===2, istek=flyer.friend+title(set.target)
 // Bu isteğin kaydı yoksa (Mila ile kum havuzu) söz atlanır, gideceği yer zıplayarak kendini gösterir.
 if(!what&&!lines[istek])for(const s of spots[set.target])hop(s,24,420,4,350)
 talkNext(...what?[what+(cift?'Buyuk':'')]:[...lines[istek]?[istek]:[],cift?'secBuyuk':'sec'])
 setTimeout(()=>flyer.drawn.endsWith('cosku')&&state.phase==='sec'&&look(flyer,'bak'),2600)
}
function pull(){
 if(state.phase!=='sec'||post.disabled)return
 lock()
 line++
 state.phase='uc'
 showChairs()
 play('kol',1.1)
 post.animate([{translate:'0 0'},{translate:'0 9px'},{translate:'0 0'}],180)
 tell('dusun')
 if(job===jobs.uc)launch()
 else if(job===jobs.denge)pullBalance()
 else pullTogether()
}
async function launch(){
 const team=[...rows.sag], w=total(team), kind=reach(gap()), order=['esit','kum','kaydirak','yuva','bulut']
 state.outcome=kind===set.target?'tam':order.indexOf(kind)<order.indexOf(set.target)?'az':'cok'
 last=w
 look(flyer,'sasir')
 // Oturan önce yukarı zıplar; destek o sırada devrilir.
 for(const f of team){
  f.up=true
  f.classList.remove('oturan')
  pose(f,'hazir')
 }
 showChairs()
 // Kum havuzu hedef değilse ancak oraya düşülecekse gelir.
 const sandy=kind==='kum'||set.target==='kum'
 if(kind!=='esit'){
  sand(sandy)
  scoot(sandy?pitEdge()+4:kind==='kaydirak'&&state.outcome==='tam'?-Math.min(60,spare()[0]):8)
 }
 await sleep(170)
 fall()
 await Promise.all(team.map((f,n)=>{
  pose(f,'atla')
  return hop(f,125,430+n*50).finished
 }))
 for(const f of team){
  f.up=false
  look(f,'gul')
  f.classList.add('oturan')
  squash(f)
 }
 showChairs()
 if(kind==='esit')return level()
 tilt(low,110,.6+w*.12)
 play('yay',1.5-Math.min(w,5)*.12)
 await sleep(95)
 crash(.35+Math.min(w,5)*.22)
 $('ucan').append(flyer)
 flyer.classList.remove('oturan')
 pose(flyer,'uc-yukari')
 const [x,y]=onStage(seatX('sol',0),seatY)
 put(flyer,x-8,y-95)
 showChairs()
 play('uc',1,1.1)
 play('kikir',1.25)
 for(const f of waiting())if(!f.busy)pose(f,'ben')
 for(const f of team)surprise[f.friend]?.(f)
 tell('sasir')
 const t=performance.now()
 if(kind==='bulut')cloud.hidden=true
 await land[kind]()
 state.ucus=Math.round(performance.now()-t)
 if(state.outcome==='tam')return success(kind,team)
 miss(kind)
}
/** İki yan eşitse kimse uçmaz: tahta düz kalır. */
async function level(){
 play('gicir',.9)
 tilt(0,260,1)
 state.ucus=0
 await sleep(350)
 for(const s of sides)mood(s,'sasir')
 tell('dusun')
 talk(flyer.friend+'Esit','esitKino')
 await sleep(1200)
 misses++
 state.hata=misses
 await Promise.all([tilt(-low,300,.5),...big?[]:rows.sag.map(f=>goHome(f))])
 raise()
 for(const f of rows.sag)look(f,'sakin')
 choose('esit')
}
// ---- uçuşlar ve inişler
const land={
 async kum(){
  await arc(flyer,[pit.at[0],770],850,190,{turn:340,pics:[[0,'uc-yukari'],[.3,'uc-takla'],[.8,'uc-dus']]})
  put(flyer,pit.at[0],922)
  pose(flyer,'kum-a')
  puff('kum-sac',pit.at[0],900,620,1.05)
  play('pat1',.8,1.5)
  play('hart',1.2,.8)
  squash(flyer,1.2)
  hop(pit,-8,200)
  for(let i=0;i<3;i++){
   await sleep(150)
   pose(flyer,i%2?'kum-a':'kum-b')
   flyer.animate([{rotate:'0deg'},{rotate:(i%2?-4:4)+'deg'},{rotate:'0deg'}],170)
  }
  pose(flyer,'kum-a')
  squash(flyer,.7)
 },
 async kaydirak(){
  await arc(flyer,[onSlide(chute[0])[0],onSlide(chute[0])[1]-120],880,78,{pics:[[0,'uc-yukari'],[.36,'uc-ileri'],[.82,'uc-dus']]})
  pose(flyer,'tepe')
  put(flyer,...onSlide(chute[0]))
  play('pat2',1.1,1.2)
  squash(flyer)
  hop(slide,-6,180)
  await sleep(260)
 },
 async yuva(){
  await arc(flyer,[nestAt[0],nestAt[1]-132*nestK],1080,96,{turn:360,depth:nestK,pics:[[0,'uc-yukari'],[.22,'uc-ileri'],[.4,'uc-takla'],[.84,'uc-dus']]})
  bird.hidden=nest.hidden=true
  pose(flyer,'yuva-sasir')
  put(flyer,...nestAt)
  play('pat1',1.2,1.3)
  squash(flyer)
  tree.animate([0,1.6,-1.2,.5,0].map(d=>({rotate:d+'deg'})),620)
  for(const n of [-1,0,1]){
   const f=part('tuy',nestAt[0]+n*60*nestK,nestAt[1]-72*nestK,$('ucan'))
   f.animate([{translate:'0 0',rotate:'0deg',opacity:1},{translate:n*80+'px 260px',rotate:n*70+40+'deg',opacity:0}],{duration:1500+n*200,easing:'ease-out'}).finished.then(()=>f.remove())
  }
  await sleep(420)
 },
 async bulut(){
  // Ekranın üstünden çıkar, bulutun üstünde geri iner.
  await arc(flyer,[cloudAt[0],-260],560,10,{pics:[[0,'uc-yukari']],ease:t=>1-(1-t)*(1-t)})
  await sleep(150)
  pose(flyer,'bulut-a')
  put(flyer,cloudAt[0],-240)
  play('uc',.7)
  await frames(620,t=>put(flyer,cloudAt[0],cloudAt[1]-18-(222+cloudAt[1])*(1-t)**3))
  flyer.animate([{translate:'0 0'},{translate:'0 16px'},{translate:'0 0'}],{duration:1500,iterations:Infinity,easing:'ease-in-out'})
  await sleep(200)
 }
}
/** Büyükler yere çarpınca: Dede'nin kasketi uçup gözüne iner, Babaanne'nin yumağı kaçar. */
const surprise={
 async dede(f){
  pose(f,'sag-kel-sasir')
  const [x,y]=onStage(f.at[0],f.at[1]), cap=part('kasket',x+6,y-335,$('ucan'))
  play('yay',1.8,.6)
  await cap.animate([{translate:'0 0',rotate:'0deg',easing:'ease-out'},{translate:'-18px -150px',rotate:'200deg',easing:'ease-in'},{translate:'0 34px',rotate:'360deg'}],860).finished
  cap.remove()
  if(f.side!=='sag')return
  pose(f,'sag-kasket')
  squash(f,.5)
  play('tak',.9)
 },
 async babaanne(){
  const ball=part('yumak',1330,900,$('ucan'))
  await ball.animate([{translate:'0 -130px',rotate:'0deg',easing:'ease-in'},{translate:'-90px 0',rotate:'-160deg',offset:.2},{translate:'-190px -46px',rotate:'-330deg',offset:.32},{translate:'-300px 0',rotate:'-520deg',offset:.44},{translate:'-1500px 0',rotate:'-2000deg'}],2300).finished
  ball.remove()
 }
}
/** Kaydıraktan kayış: oluğun orta çizgisi. */
const chute=[[785,262],[757,260],[692,303],[648,368],[580,411],[522,473],[470,536],[396,588]]
const steps=chute.slice(1).map((p,n)=>Math.hypot(p[0]-chute[n][0],p[1]-chute[n][1]))
async function down(){
 play('kay')
 play('kikir',1.35)
 const all=steps.reduce((a,b)=>a+b)
 await frames(760,t=>{
  let d=all*t**1.5, n=0
  while(n<steps.length-1&&d>steps[n])d-=steps[n++]
  const k=Math.min(1,d/steps[n]), [a,b]=[chute[n],chute[n+1]]
  pose(flyer,'kay-a')
  put(flyer,...onSlide([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]))
 })
}
async function success(kind,team){
 if(!en){
  state.phase='indir'
  flyer.disabled=false
  hint(()=>({el:flyer,at:.5}))
  await new Promise(resolve=>flyer.onclick=resolve)
  flyer.onclick=null
  lock()
  state.phase='indi'
 }
 play('yasasin')
 tell('sevin')
 const cheer=[kino,...waiting()]
 for(const f of waiting())pose(f,'alkis')
 cheer.forEach((f,n)=>hop(f,30,330,4,n*60))
 const pair=team.length>1, like=pair&&total(team)===weight[guest.friend]&&!team.includes(guest)
 talk(!en?pair?'birlikteTam':'tamYetti':like?'kadar'+title(guest.friend):pair?'birlikteTam':big&&team[0].friend==='bulut'?'tekYetti':'tamYetti')
 if(kind==='kaydirak'){
  await down()
  // Kaydırağın önünde, bekleyenlerin sağındaki boş yere iner.
  const right=Math.max(300,...waiting().map(f=>f.home[0]+wide(f)/2))
  await arc(flyer,[right+wide(flyer)/2+8,floor],340,110,{pics:[[0,'atla'],[.6,'atla']]})
  squash(flyer)
  play('pat2',1.3)
  hop(flyer,44,360,2)
 }else{
  pose(flyer,kind==='kum'?'kum-b':kind==='yuva'?'yuva-gul':'bulut-b')
  flyer.animate([{scale:'1 1'},{scale:'1.05 .94'},{scale:'.98 1.05'},{scale:'1 1'}],{duration:380,iterations:3})
  await sleep(750)
 }
 if(!en){
  if(kind!=='kaydirak'){
   nest.hidden=bird.hidden=false
   for(const a of flyer.getAnimations())a.cancel()
   shift(flyer,'uc-yukari')
   // Yuvadan ve buluttan gelen arkadaş, bekleyenin üstüne inmez.
   const sag=Math.max(205,...waiting().map(f=>f.home[0]+wide(f)/2))
   await arc(flyer,[sag+wide(flyer)/2+10,floor],560,65,{pics:[[0,'uc-yukari'],[.7,'uc-dus']]})
   pose(flyer,'dur')
  }
  return tamamla()
 }
 gather()
}
async function miss(kind){
 misses++
 state.hata=misses
 tell('gul')
 for(const f of waiting())pose(f,'dur')
 talk(flyer.friend+'Dustu'+title(kind))
 // Çocuk uçanı kendi eliyle kurtarır.
 flyer.disabled=false
 state.phase='kurtar'
 hint(()=>({el:flyer}))
 await new Promise(r=>{flyer.onclick=r})
 flyer.onclick=null
 lock()
 state.phase='don'
 play('tak',1.3)
 if(kind==='kaydirak')await down()
 else if(kind==='kum'){
  puff('kum-sac',pit.at[0],900,520)
  play('pat1',1.1)
 }
 nest.hidden=bird.hidden=false
 // Tahta geri döner, uçan oturağına iner. Büyükte oturanlar kalır, çocuk yalnız düzeltir.
 for(const a of flyer.getAnimations())a.cancel()
 shift(flyer,'uc-yukari')
 homes('uc')
 if(set.target!=='kum')sand(false)
 const home=[...waiting().map(f=>move(f,'dur')),...big?[]:rows.sag.map(f=>goHome(f))], end=tilt(-low,300,.7)
 setTimeout(()=>play('pat2',.8),300)
 const [x,y]=onStage(seatX('sol',0),seatY)
 await arc(flyer,[x-8,y-95],560,70,{pics:[[0,'uc-yukari'],[.6,'uc-dus']]})
 sitsAt(flyer)
 look(flyer,'gul')
 squash(flyer,.8)
 play('pat2',1.3)
 raise()
 for(const f of rows.sag)look(f,'sakin')
 await Promise.all([end,...home])
 choose(state.outcome)
}

// ---- 3. iş: hep beraber, iki eşit yan
async function gather(){
 state.phase='gec'
 nest.hidden=bird.hidden=false
 cloud.hidden=true
 const riders=[flyer,...rest]
 go('beraber')
 homes('beraber')
 sand(false)
 for(const a of flyer.getAnimations())a.cancel()
 const trips=riders.map(f=>f.side||f===flyer?goHome(f):move(f,'dur'))
 // Binmeyen büyük kenardan alkışlar: büyükte binen Kino'nun köşesinde, küçükte sol kenarda.
 if(big)guest.home=[...kino.home]
 trips.push(goHome(guest).then(()=>set.guestRides||pose(guest,'alkis')))
 play('gicir')
 tilt(big?-low:0,320,.6)
 if(big){
  // Kino yerini büyüğe bırakır, sonra herkesin gözü önünde tek başına biner.
  kino.busy=true
  shift(kino,'atla')
  trips.push(arc(kino,[cx,floor],440,90).then(()=>pose(kino,'ben')))
 }
 showChairs()
 await Promise.all(trips)
 tell('dur')
 if(big){
  raise()
  await sleep(120)
 }
 if(big||set.guestRides)await ride(big?kino:guest,'sag',400)
 state.phase='sec'
 ready()
 talkNext(...set.guestRides?['dedeOtur','hepBeraber']:[big?'kinoBiner':'hepBeraber'])
}
/** Herkes oturdu ama bir yan ağır. */
function uneven(){
 misses++
 state.hata=misses
 for(const s of sides)mood(s,'sasir')
 setTimeout(()=>state.phase==='sec'&&sides.forEach(s=>rows[s].forEach(f=>!f.up&&look(f,'sakin'))),1500)
 tell('dusun')
 talk('buYanAgir')
 ready()
}
async function pullTogether(){
 const d=gap()
 fall()
 await sleep(220)
 if(d<0){
  for(const f of rows.sol)stretch(f,1,320)
  play('gicir',.8)
 }else{
  play('gicir',.9)
  tilt(tilted(d),d>2?150:300,.9)
  if(d>2)setTimeout(()=>crash(.9),150)
 }
 await sleep(420)
 if(!d)return even()
 state.outcome=d>0?'cok':'az'
 for(const s of sides)mood(s,'sasir')
 tell('dusun')
 talk(d>0?'buYanAgir':'zatenAgir')
 await sleep(1400)
 retry(-low)
}
/** Eşit oldu: çocuk iki uca basarak herkesi sallar. */
let swings
function even(){
 lock()
 state.phase='salla'
 state.outcome='tam'
 swings=0
 showChairs()
 for(const s of sides)mood(s,'gul')
 tell('sevin')
 play('yasasin')
 if(guest.isConnected&&!guest.side)hop(guest,24,340,3)
 talk('esitSallan')
 for(const s of sides)for(const f of rows[s])f.disabled=false
 hint(()=>({el:rows.sol[0],dy:30}))
}
async function swing(f){
 if(swings>3)return
 swings++
 const side=f.side, over=side==='sol'?'sag':'sol', to=side==='sol'?-8.5:8.5
 stopHint()
 play('yay',1.2+swings*.1)
 play('kikir',1.1+swings*.07)
 play('gicir',1.1,.6)
 tilt(to,180,.5)
 mood(side,'gul')
 mood(over,'cosku')
 for(const o of rows[side])squash(o,.8)
 rows[over].forEach((o,n)=>stretch(o,1.2,420,120+n*30))
 if(guest.isConnected&&!guest.side)hop(guest,20,320)
 if(swings<4)return hint(()=>({el:rows[over][0],dy:30}))
 lock()
 state.phase='bitti'
 await sleep(800)
 await tilt(0,320,.8)
 for(const s of sides)mood(s,'gul')
 // Sağ alt köşe "bir daha" düğmesine kalır: orada duran, ortadaki boşluğa ya da sol kenara geçer.
 if(big&&guest.isConnected){
  if(en)aside(guest)
  else guest.home=[124,floor]
  await move(guest,'alkis')
 }else if(!big){
  const was=kino.home
  kino.home=[968,was[1]]
  await move(kino,'sevin')
  kino.home=was
 }
 if(!en)return tamamla()
 finish()
}

/** Bu oyunda görünecek bütün çizimler baştan yüklenir; hareket ortasında boş kare çıkmaz. */
const kept=new Map()
const load=list=>Promise.all(list.map(n=>{
 if(kept.has(n))return
 const i=new Image()
 i.src=src(n)
 kept.set(n,i)
 return i.decode().catch(()=>{})
}))
function needed(n){
 const who=n.split('-')[0], p=n.slice(who.length+1)
 if(!(who in weight)||p==='hedef'||who===set.small)return true
 if(who==='kino')return big||!/^(sol|sag|sark)-/.test(p)
 return(who===set.guest||set.rest.includes(who))&&(!/^(uc|kum|yuva|bulut|kay|yuru)-|^(tepe|kos|tirman|sersem|sevin)$/.test(p)||heldPose[who]===p)
}
// Dokuzuncu bölümde Dede arka planda oturur. Koltuk ya da aday değildir.
let dinlenme
function bank(goster){
 if(goster&&!dinlenme){
  const bank=picture('/assets/macera/salincak/bank.webp')
  const dede=picture('/assets/sef/salon/oyuncular/dede-otur-5.webp')
  bank.style.cssText='left:6px;top:435px;width:194px;height:98px'
  dede.style.cssText='left:0;top:354px;width:190px;height:190px;transform:scaleX(-1)'
  dinlenme=[bank,dede]
  $('arka').append(...dinlenme)
 }
 for(const el of dinlenme||[])el.hidden=!goster
}
async function start(no,alt=0){
 line++
 state.phase='load'
 state.outcome=''
 state.adim=alt
 if(!en){
  big=no>=4
  orders.denge=big?'dengeBuyuk':'denge'
  orders.uc=oyunlar[no-1].cap===1?'sec':'secBuyuk'
  jobs.denge.locked=big
  jobs.beraber.locked=big
 }
 held=null
 const bolum=en?sets[nextTurn(big?'uctu-buyuk':'uctu',sets.length)]:oyunlar[no-1]
 set=Array.isArray(bolum)?bolum[alt]:bolum
 lock()
 for(const j of Object.values(jobs))delete j.said
 await Promise.all([load(Object.keys(sizes).filter(needed)),$('fon').decode().catch(()=>{})])
 for(const f of Object.values(cast))f.remove()
 rows={sol:[],sag:[]}
 cast=Object.fromEntries([set.small,...set.rest,set.guest].map(n=>[n,friend(n)]))
 flyer=cast[set.small]
 guest=cast[set.guest]
 rest=set.rest.map(n=>cast[n])
 bank(!en&&no===9)
 go(en?'gel':set.is)
 angle=-low
 board.style.rotate=-low+'deg'
 for(const a of [...board.getAnimations(),...post.getAnimations()])a.cancel()
 post.style.opacity=0
 nest.hidden=bird.hidden=false
 cloud.hidden=true
 pit.hidden=true
 const [x,y]=spare()
 kino.home=[1500+Math.min(x,52),floor+10+Math.min(y*.8,56)]
 put(pit,165-Math.min(x,90),940)
 for(const a of kino.getAnimations())a.cancel()
 kino.up=false
 kino.side=null
 kino.busy=false
 kino.disabled=true
 $('on').append(kino)
 stand(kino)
 homes(en?'gel':set.is)
 if(!en&&job===jobs.beraber){
  for(const f of [flyer,...rest])$('on').append(put(f,...f.home))
  guest.home=[Math.min(kino.home[0],1482+x),kino.home[1]]
  raise()
  await ride(kino,'sag',400)
  if(no===12){
   $('on').append(put(guest,...guest.home))
   pose(guest,'alkis')
  }
  state.phase='sec'
  ready()
  talk('kinoBiner','hepBeraber')
  return
 }
 for(const f of [...rest,guest]){
  put(f,...f.home)
  $('on').append(f)
 }
 flyer.side='sol'
 flyer.place=0
 rows.sol.push(flyer)
 sitsAt(flyer)
 look(flyer,'cosku')
 if(!en&&job===jobs.uc){
  if(set.target==='kum')await sand(true)?.finished
  raise()
  choose()
  return
 }
 state.phase='sec'
 ready()
 talk(set.small+'Cagir'+title(set.guest))
}
// Denetim betiği (output/muzik14/uctu-oyna.cjs) buradan okur.
scene.oyun={
 plan:()=>plan().map(([f,s])=>[f.ariaLabel,f.side||null,s]),
 who:()=>job.movers().map(f=>[f.ariaLabel,weight[f.friend],f.side||null]),
 info:()=>({gap:gap(),angle,sides:job.sides,locked:!!job.locked,left:rows.sol.map(f=>f.ariaLabel),right:rows.sag.map(f=>f.ariaLabel)})
}
mould(tr('Uçtu Uçtu, Lokum Uçtu!','Up, Up and Away, Lokum!'),lines,import.meta.glob('./ses/*/*.mp3',{eager:true,query:'?url',import:'default'}),start,remindLine)
const ilerle=ilerleme('uctu',start,oyunlar.length)
async function tamamla(){
 lock()
 state.phase='bitti'
 // Tekrar ve bölüm düğmeleri sağ alt köşede. Seyirciler sol kaldırıma geçer.
 const grup=waiting().sort((a,b)=>a.at[0]-b.at[0])
 if(job===jobs.uc){
  sand(false)
  off(flyer)
  pose(flyer,'dur')
  grup.push(flyer)
 }
 if(!kino.side)grup.push(kino)
 const genislik=grup.reduce((w,f)=>w+wide(f)+9,0)
 pack(grup,Math.max(-Math.min(80,spare()[0]),Math.min(190,925-genislik)),9)
 await Promise.all([spoken(4000),...grup.map(f=>move(f,f===kino?'sevin':f===flyer?'dur':'alkis'))])
 if(Array.isArray(oyunlar[state.bolum-1])&&+state.adim<oyunlar[state.bolum-1].length-1){
  return start(+state.bolum,+state.adim+1)
 }
 ilerle.bitir()
}
if(en)start();else ilerle.basla()
