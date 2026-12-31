// Yeni Matematik kalıbı (15 Aralık 2026): Mısır Makinesi'nde onaylanan davranışlar. Her yeni oyun bunu kullanır.
// Ses, Ceren'in cümleleri, parlayan düğmeler, yardım eli, ekrana sığdırma ve "bir daha" burada; oyunun kendisi kendi dosyasında.
import { canliDugmeleriBagla, canliDugmeSus } from '../../src/ui/canli-dugme'
import {pinStage,playable,remind} from './kalip.ortak.js'
export const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
let saved={}, lang
try{
 saved=JSON.parse(localStorage.getItem('minkino-kartlar-v1'))||{}
 lang=localStorage.getItem('minkino-dil')
}catch{}
export const en=(params.get('lang')||lang)==='en'
/** İki seviye: 2-3-4 yaş küçük, 5-6 yaş büyük. Başka yaş ayrımı yok. */
export const big=(Number(params.get('yas')||saved.yas)||4)>=5
export const tr=(a,b)=>en?b:a
export const sleep=ms=>new Promise(r=>setTimeout(r,ms))
export const px=x=>x+'px'
export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const settings=saved.ayarlar||{}, volume=Math.max(0,Math.min(settings.seviye??1,1))

const effects=import.meta.glob(['../referans/ses/efekt/*.mp3','./efekt/*.mp3'],{eager:true,query:'?url',import:'default'})
const level={kol:.4,makine:.6,pat1:.45,pat2:.3,pat3:.4,tak:.3,araba:.25,hart:.2,kikir:.2,yasasin:.2,sicrama:.45,uc:.3,zil:.35,yay:.4,kay:.3,gicir:.35}
const sounds={}
let audio, tune, voice, lastLine, recordings, texts
function wake(){
 if(volume===0||(settings.efekt===false&&settings.muzik===false))return
 if(!audio){
  audio=new AudioContext()
  for(const [path,url] of Object.entries(effects)){
   const name=path.split('/').pop().slice(0,-4)
   if(name==='sinema'||(name==='fon'?settings.muzik===false:settings.efekt===false))continue
   fetch(url).then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(b=>name==='fon'?music(b):sounds[name]=b).catch(()=>{})
  }
 }
 if(audio.state!=='running')audio.resume().catch(()=>{})
}
/** Barış'ın parçası; çok kısık, Ceren konuşurken daha da iner. */
function music(buffer){
 tune=audio.createGain()
 tune.gain.value=0
 tune.connect(audio.destination)
 const source=audio.createBufferSource()
 source.buffer=buffer
 source.loop=true
 source.connect(tune)
 source.start()
 setInterval(()=>tune.gain.setTargetAtTime((talking()?.05:.16)*volume,audio.currentTime,.25),120)
}
const talking=()=>voice&&!voice.paused&&!voice.ended
canliDugmeSus(()=>!!talking())
canliDugmeleriBagla()
document.addEventListener('visibilitychange',()=>{if(document.hidden){audio?.suspend();voice?.pause()}else audio?.resume().catch(()=>{})})
addEventListener('pagehide',()=>{audio?.suspend();voice?.pause()})
addEventListener('pointerdown',wake,true)
addEventListener('keydown',wake,true)
export function play(name,rate=1,loud=1){
 if(!sounds[name]||audio.state!=='running'||document.hidden)return
 const source=audio.createBufferSource(), gain=audio.createGain()
 source.buffer=sounds[name]
 source.playbackRate.value=rate
 gain.gain.value=(level[name]??.3)*loud*volume*(talking()?.5:1)
 source.connect(gain).connect(audio.destination)
 source.start()
}
export function ask(key){
 lastLine=key
 $('anlat').textContent=texts[key][Number(en)]
 voice?.pause()
 const src=recordings['./ses/'+(en?'en':'tr')+'/'+key+'.mp3']
 $('dinle').hidden=!src||settings.konusma===false||volume===0
 if($('dinle').hidden)return
 voice=new Audio(src)
 voice.volume=volume
 voice.play().catch(()=>{})
}
/** Sürmekte olan söz bitince söylenir; o arada çocuk oynar, araya başka söz girerse susar. */
export async function askNext(key){
 const now=voice
 await spoken(6000)
 if(voice===now)ask(key)
}
/** Ceren cümlesini bitirsin; çalmıyorsa hemen geçer, en çok `ms` bekler. */
export const spoken=ms=>!talking()?Promise.resolve():Promise.race([new Promise(r=>{voice.addEventListener('ended',r,{once:true});voice.addEventListener('pause',r,{once:true})}),sleep(ms)])

/** Dokunulacak düğme: beyaz ve pembe hat; sırayla parlar, basınca büyür. */
export function rim(button,label){
 button.ariaLabel=label
 const light=button.querySelector('img').cloneNode()
 light.classList.add('vurgu')
 button.prepend(light)
 return button
}
export function picture(src,cls){
 const img=new Image()
 // Pozlar değişirken boş kare görünmesin.
 img.decoding='sync'
 img.src=src
 img.alt=''
 if(cls)img.className=cls
 return img
}
export function touch(src,label,action){
 const b=document.createElement('button')
 b.append(picture(src))
 if(action)b.onclick=action
 return rim(b,label)
}
let pulseIndex=0, previous
function pulse(){
 previous?.classList.remove('sira')
 const live=playable()
 previous=live[pulseIndex++%live.length]
 previous?.classList.add('sira')
}

export let scale=1
const fit=()=>{
 const kok=document.documentElement
 // Giriş, yandaki iki yer de bütün görünsün diye daha geniş bir alan ister (html data-en).
 scale=Math.min(kok.clientWidth/(kok.dataset.en||1600),kok.clientHeight/960)
 document.documentElement.style.setProperty('--s',scale)
}
addEventListener('resize',fit)
fit()

let timer
export function stopHint(){
 clearTimeout(timer)
 $('el').hidden=true
}
/**
 * `spot` öğenin kendisini ve isterse sürüklenecek yönü verir: {el, dx, dy}. El yalnız doğru hamleyi gösterir.
 * Dizilen şey yanlışsa ve çocuk yine de deneyebiliyorsa `wait` 2 verilir: önce kendi denesin.
 * `at`: elin öğenin neresinde durduğu (0 üst, 1 alt); arkadaşlarda yüz açıkta kalsın diye aşağıdadır.
 */
export function hint(spot,wait=1){
 stopHint()
 timer=setTimeout(()=>{
  const s=spot()
  if(!s)return
  const r=s.el.getBoundingClientRect(), o=$('sahne').getBoundingClientRect(), h=$('el')
  h.style.left=px((r.left+r.width/2-o.left)/scale-40)
  h.style.top=px((r.top+r.height*(s.at??.6)-o.top)/scale)
  h.style.setProperty('--hedef',px(s.dx||0)+' '+px(s.dy??-22))
  h.dataset.is=s.dx===undefined?'bas':'surukle'
  h.dataset.kim=s.el.ariaLabel
  h.hidden=false
 },(Number(params.get('el'))||(big?5200:2600))*wait)
}

/** `line`: çocuk hiç dokunmazsa yinelenecek cümlenin adı; verilmezse son söylenen. */
export function mould(title,lines,voices,restart,line=()=>lastLine){
 document.documentElement.lang=en?'en':'tr'
 document.title=title
 texts={...lines,son:['Bir daha oynayalım mı?','Shall we play again?']}
 recordings=voices
 $('geri').ariaLabel=tr('Matematiğe dön','Back to maths')
 $('dinle').ariaLabel=tr('Tekrar dinle','Listen again')
 $('dinle').onclick=()=>ask(line()||lastLine)
 rim($('tekrar'),tr('Baştan oyna','Play again')).onclick=()=>{
  $('son').hidden=true
  restart()
 }
 setInterval(pulse,980)
 pulse()
 pinStage()
 remind({talking,line,say:ask})
}
export function finish(){
 $('sahne').dataset.phase='ended'
 $('son').hidden=false
 play('yasasin')
 ask('son')
}
