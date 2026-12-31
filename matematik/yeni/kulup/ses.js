// Kalıbın ortak sahne ve hatırlatması kullanılır. kalip.js ilk dokunuşta
// fon.mp3 başlattığı için bu sahnede sadece konuşma ve kısa efektleri aç.
import { pinStage, playable, remind } from '../kalip.ortak.js'
import sozTr from './ses/metinler.json'
import sozEn from './ses/metinler-en.json'
export const $ = id => document.getElementById(id)
export const bekle = ms => new Promise(resolve => setTimeout(resolve, ms))
const params = new URLSearchParams(location.search)
let dil = params.get('lang')
if (!dil) try { dil = localStorage.getItem('minkino-dil') } catch {}
/** Matematik girişindeki dil: İngilizcede sözler ses/en/ altından çalar. */
export const en = dil === 'en'
const soz = en ? sozEn : sozTr
const klasor = en ? './ses/en/' : './ses/tr/'
document.documentElement.lang = en ? 'en' : 'tr'
const geri = /** @type {HTMLAnchorElement} */ ($('geri'))
const menu = new URL(geri.href)
for(const key of ['yas','lang'])if(params.has(key))menu.searchParams.set(key,params.get(key))
geri.href=menu.href
let profil = {}
try { profil = JSON.parse(localStorage.getItem('minkino-kartlar-v1')) || {} } catch {}
export const buyuk = Number(params.get('yas') || profil.yas || 4) >= 5
const ayar = profil.ayarlar || {}
const seviye = Math.max(0, Math.min(ayar.seviye ?? 1,1))
const sesli = ayar.konusma !== false && seviye > 0
/** @type {Record<string,string>} */
const kayitlar = import.meta.glob(['./ses/tr/*.mp3','./ses/en/*.mp3'],{eager:true,query:'?url',import:'default'})
const ses = new Audio()
ses.volume = seviye
let son, sira = Promise.resolve(), bekleyen = 0
const dinle = /** @type {HTMLButtonElement} */ ($('dinle'))
// Yalnız seçim beklerken ya da bölüm bitince tekrar dinlenebilir.
export function dinlemeAcik(acik) {
  dinle.disabled = !acik || bekleyen > 0
}
export function sozSonu() { return sira }
export function soyle(kod) {
  bekleyen++
  dinle.disabled = true
  const is = async () => {
    const url = kayitlar[klasor+kod+'.mp3']
    $('anlat').textContent = soz[kod]
    son = kod
    dinle.hidden = !sesli || !url
    if (!sesli || !url) return bekle(200)
    efektleriBitir()
    ses.src = url
    const bitti = new Promise(resolve => {
      ses.onended = ses.onerror = resolve
    })
    try {
      await ses.play()
    } catch (err) {
      if (err.name !== 'NotAllowedError') return
      // Doğrudan açılan sekmede ilk ses için tarayıcı dokunuş isteyebilir.
      $('sahne').dataset.dokun = 'evet'
      await new Promise(resolve => {
        function ac() {
          removeEventListener('click',ac,true)
          removeEventListener('keydown',ac,true)
          delete $('sahne').dataset.dokun
          ses.play().catch(()=>ses.dispatchEvent(new Event('error')))
          resolve()
        }
        addEventListener('click',ac,true)
        addEventListener('keydown',ac,true)
      })
    }
    await bitti
    ses.onended = ses.onerror = null
  }
  sira = sira.then(is).finally(() => {
    bekleyen--
    const durum = $('sahne').dataset
    dinlemeAcik(durum.hazir === '1' || durum.phase === 'ended')
  })
  return sira
}
// d06 kaydında "Geç" 1,16 sn'de, İngilizcesinde "In you go" 1,23 sn'de başlıyor. Kapı kolundan açılışa 140 ms geçiyor.
export async function gecDeyince(ac) {
  const soz = soyle('d06')
  if (sesli) {
    let bitti = false
    soz.then(() => { bitti = true })
    while (!bitti && (son !== 'd06' || ses.currentTime < (en ? 1.09 : 1.02))) await bekle(25)
  }
  await Promise.all([soz, ac()])
}
// Efektin uzun kuyruğu sonraki repliğe taşmasın. Konuşmayı asla kesme.
const efektler = new Set()
function efektleriBitir() {
  for (const a of efektler) a.pause()
  efektler.clear()
}
export function efekt(ad) {
  if (bekleyen || ayar.efekt === false || !seviye || document.hidden) return
  const a = new Audio(new URL(`../efekt/${ad}.mp3`, import.meta.url).href)
  a.volume = .24 * seviye
  efektler.add(a)
  const bitti = () => efektler.delete(a)
  a.onended = a.onerror = bitti
  a.play().catch(bitti)
}
let durdu = false
function gizle() {
  efektleriBitir()
  if (!ses.paused) { durdu = true; ses.pause() }
}
function devam() {
  if (durdu && !document.hidden) { durdu=false; ses.play().catch(()=>ses.dispatchEvent(new Event('error'))) }
}
addEventListener('pagehide',gizle)
addEventListener('pageshow',devam)
document.addEventListener('visibilitychange',()=>document.hidden?gizle():devam())
export function kalip(ipucu) {
  pinStage()
  dinle.onclick = () => { if (son && !bekleyen) soyle(son) }
  remind({talking:()=>bekleyen>0,line:ipucu,say:soyle})
  let i=0, onceki
  setInterval(()=>{
    onceki?.classList.remove('sira')
    const liste = playable()
    onceki = liste[i++ % liste.length]
    onceki?.classList.add('sira')
  },980)
}
