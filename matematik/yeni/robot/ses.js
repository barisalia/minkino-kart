// @ts-check
import { pinStage, remind } from '../kalip.ortak.js'
import soz from './ses/metinler.json'
export const $ = id => document.getElementById(id)
const params = new URLSearchParams(location.search)
const geri=/** @type {HTMLAnchorElement} */ ($('geri'))
const dinle=/** @type {HTMLButtonElement} */ ($('dinle'))
const menu = new URL(geri.href)
for (const k of ['yas','lang']) if(params.has(k)) menu.searchParams.set(k,params.get(k))
geri.href=menu.href
let profil
try { profil=JSON.parse(localStorage.getItem('minkino-kartlar-v1')) } catch {}
const ayar=profil?.ayarlar || {}
export const ileri=Number(params.get('yas') || profil?.yas || 4)>=5
/** @type {Record<string,string>} */
const sesler=import.meta.glob('./ses/tr/*.mp3',{eager:true,query:'?url',import:'default'})
const eksik=Object.keys(soz).filter(k=>!sesler['./ses/tr/'+k+'.mp3'])
$('sahne').dataset.eksik=eksik.join(',')
const ses=new Audio()
ses.volume=Math.max(0,Math.min(ayar.seviye??1,1))
let sira=Promise.resolve(), bekleyen=0, durdu=false,son
function cal(kod){
  const url=sesler['./ses/tr/'+kod+'.mp3']
  $('anlat').textContent=soz[kod]
  son=kod
  if (!url || ayar.konusma===false || !ses.volume) return
  dinle.hidden=false
  return new Promise(resolve=>{
    // Ağ yanıt vermediğinde ne ended ne de error gelir. İlerleyen sözü
    // ve arka planda duraklatılmış kaydı kesmeden sırayı serbest bırak.
    let bitti=false, izinBekliyor=false, konum=0, sonIlerleme=performance.now()
    const izle=setInterval(()=>{
      if(document.hidden||durdu||izinBekliyor||ses.currentTime!==konum){
        konum=ses.currentTime
        sonIlerleme=performance.now()
      }else if(performance.now()-sonIlerleme>5000){
        ses.pause()
        bitir()
      }
    },500)
    function bitir(){
      if(bitti)return
      bitti=true
      clearInterval(izle)
      ses.onended=ses.onerror=null
      removeEventListener('pointerdown',ac)
      removeEventListener('keydown',ac)
      resolve()
    }
    function ac(){
      izinBekliyor=false
      sonIlerleme=performance.now()
      removeEventListener('pointerdown',ac)
      removeEventListener('keydown',ac)
      if(document.hidden){durdu=true;return}
      ses.play().catch(bitir)
    }
    ses.src=url
    ses.onended=ses.onerror=bitir
    if(document.hidden){durdu=true;return}
    ses.play().catch(err=>{
      if(bitti)return
      if(durdu && err.name==='AbortError')return
      if(err.name!=='NotAllowedError')return bitir()
      izinBekliyor=true
      addEventListener('pointerdown',ac,{once:true})
      addEventListener('keydown',ac,{once:true})
    })
  })
}
export function soyle(kod){
  bekleyen++
  dinle.disabled=true
  sira=sira.then(()=>cal(kod)).finally(()=>{ dinle.disabled=--bekleyen>0 })
  return sira
}
export function sesKur(ipucu){
  pinStage()
  dinle.onclick=()=>{ if(son&&!bekleyen) soyle(ipucu()||son) }
  remind({talking:()=>bekleyen>0,line:ipucu,say:soyle})
}
function dur(){ if(!ses.paused){durdu=true;ses.pause()} }
function devam(){ if(durdu&&!document.hidden){durdu=false;ses.play().catch(()=>ses.dispatchEvent(new Event('error')))} }
addEventListener('pagehide',dur)
addEventListener('pageshow',devam)
document.addEventListener('visibilitychange',()=>document.hidden?dur():devam())
