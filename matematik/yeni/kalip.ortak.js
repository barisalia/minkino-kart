// Beş yeni Matematik oyununun (Mısır dahil) paylaştığı iki davranış: sahne yerinde durur, bekleyen çocuğa yönerge yinelenir.
const scene=()=>document.getElementById('sahne')
/** O an dokunulabilen oyun parçaları; oyun bittiyse yalnız "bir daha". Geri ve dinle hiç parlamaz. */
export const playable=()=>[...document.querySelectorAll(scene().dataset.phase==='ended'?'#son button':'#sahne button:enabled')].filter(b=>b.offsetWidth>0)

/** Sayfa hiç kaydırılamaz (kose.css, overflow:clip). `clip` bilmeyen eski WebView'da kayan her şey hemen yerine döner. */
export function pinStage(){
 const back=()=>{
  for(const e of [document.scrollingElement,document.documentElement,document.body])if(e&&(e.scrollLeft||e.scrollTop))e.scrollLeft=e.scrollTop=0
 }
 addEventListener('scroll',back,true)
 back()
}

/** İlk hatırlatma 8,5 saniye sessizlikten sonra, ötekiler gitgide seyrek. */
const waits=[8500,18000,30000]
/**
 * Çocuk dokunmazsa yönerge sesle yinelenir. `line` o anki işin cümlesini verir.
 * Söz ya da hareket sürerken, parmak ekrandayken ve oyun bitince beklenir; dokununca sayaç baştan başlar.
 */
export function remind({talking,line,say}){
 let since=performance.now(), told=0, fingers=new Set()
 const rest=()=>{since=performance.now()}
 addEventListener('pointerdown',e=>{fingers.add(e.pointerId);told=0;rest()},true)
 for(const t of ['pointerup','pointercancel'])addEventListener(t,e=>{fingers.delete(e.pointerId);rest()},true)
 addEventListener('keydown',()=>{told=0;rest()},true)
 setInterval(()=>{
  if(document.hidden||talking()||fingers.size||scene().dataset.phase==='ended'||!playable().length)return rest()
  if(performance.now()-since<waits[Math.min(told,waits.length-1)])return
  told++
  rest()
  const key=line()
  if(key)say(key)
 },250)
}
