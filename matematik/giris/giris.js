// Yeni Matematik girişi: Dönen Tepe. Ortadaki oyun parlar, basınca açılır.
import { $, clamp, en, tr, play, scale } from '../yeni/kalip.js'
import { pinStage } from '../yeni/kalip.ortak.js'
import { erisimVarMi, kilitleriKur } from '../../src/abonelik/kilit'
import { durum } from '../../src/engine/ilerleme'

import { sesKokuAyarla } from '../../src/audio/kayit'

sesKokuAyarla('../../ses/')
const ART = '/assets/matematik/giris/'
const STORAGE_KEY = 'minkino-yeni-matematik-son'
const STEP = 23
const RADIUS = 1695
const SIDE_SCALE = 0.8
/** Tablette sahne yanlardaki yerler sığsın diye uzaklaşır; ortadaki oyun o kadar büyür, iri kalır. */
const CENTER_SCALE = () => clamp(innerHeight / 960 / scale, 1, 1.16)
const PX_PER_DEG = (RADIUS * Math.PI) / 180
const TAP_SLOP = 18
const SNAP_MS = 320

const PLACES = [
 { id: 'dolmus', img: 'dolmus.webp', href: '../yeni/dolmus/', label: ['Dolmuş', 'Bus'] },
 { id: 'misir', img: 'misir.webp', href: '../referans/', label: ['Mısır Makinesi', 'Popcorn Machine'] },
 { id: 'uctu', img: 'uctu.webp', href: '../yeni/uctu/', label: ['Uçtu Uçtu', 'Seesaw'] },
 { id: 'asansor', img: 'asansor.webp', href: '../yeni/asansor/', label: ['Kino’nun Asansörü', 'Kino’s Lift'] },
 { id: 'kopru', img: 'kopru.webp', href: '../yeni/kopru/', label: ['Zıpzıp’ın Köprüsü', 'Zıpzıp’s Bridge'] },
]

// Robot Kino 12 bölüme çıktı (30 Aralık 2026); sesleri yalnız Türkçe olduğu için İngilizcede görünmez.
if (!en) PLACES.splice(4, 0, { id: 'robot', img: 'robot.webp', href: '../yeni/robot/', label: ['Robot Kino'] })
if (!en) PLACES.push({ id: 'kulup', img: '../kulup/kapak.webp', href: '../yeni/kulup/', label: ['Gizli Kulüp'] })
const COUNT = PLACES.length
const SPAN = COUNT * STEP
const wrap = (deg) => ((((deg + SPAN / 2) % SPAN) + SPAN) % SPAN) - SPAN / 2
const mod = (n, m) => ((n % m) + m) % m
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** URL'deki yas ve lang parametrelerini korur. */
function buildHref(base) {
 const src = new URLSearchParams(location.search)
 const out = new URLSearchParams()
 for (const key of ['yas', 'lang']) {
  const v = src.get(key)
  if (v) out.set(key, v)
 }
 const q = out.toString()
 return q ? `${base}?${q}` : base
}

/** Son oynanan oyundan bir sonraki yer açılışta ortada durur; bozuk kayda dayanıklı. */
function startIndex() {
 try {
  const last = localStorage.getItem(STORAGE_KEY)
  if (typeof last !== 'string' || !last) return 0
  const idx = PLACES.findIndex((p) => p.id === last)
  return idx >= 0 ? (idx + 1) % COUNT : 0
 } catch {
  return 0
 }
}

function saveLast(id) {
 try {
  localStorage.setItem(STORAGE_KEY, id)
 } catch {}
}

/** Resim yüklendiğinde görünür kılar; dosya henüz konmadıysa kırık simge bırakmaz. */
function watchImage(img) {
 const ready = () => { if (img.naturalWidth > 0) img.classList.add('hazir') }
 img.addEventListener('load', ready)
 img.addEventListener('error', () => img.classList.remove('hazir'))
 if (img.complete) ready()
}

const scene = $('sahne')
const holder = $('yerler')
const leftArrow = $('sol-ok')
const rightArrow = $('sag-ok')
const backLink = $('geri')
const announce = $('anlat')

document.documentElement.lang = en ? 'en' : 'tr'
document.title = tr('Matematik', 'Maths')
backLink.ariaLabel = tr('Ana menüye dön', 'Back to main menu')
leftArrow.ariaLabel = tr('Önceki oyun', 'Previous game')
rightArrow.ariaLabel = tr('Sonraki oyun', 'Next game')
watchImage($('tepe'))

let offset = startIndex() * STEP
let animFrame = 0
let animTarget = null
let launching = false

const items = PLACES.map((place, index) => {
 const btn = document.createElement('button')
 btn.type = 'button'
 btn.className = 'yer'
 btn.dataset.oyun = place.id
 btn.ariaLabel = place.label[Number(en)]

 const body = document.createElement('span')
 body.className = 'govde'

 const glow = new Image()
 glow.className = 'vurgu'
 glow.decoding = 'sync'
 glow.alt = ''
 glow.src = ART + place.img
 watchImage(glow)

 const pic = new Image()
 pic.decoding = 'sync'
 pic.alt = ''
 pic.src = ART + place.img
 watchImage(pic)

 body.append(glow, pic)
 btn.append(body)
 // Klavye (Enter/Space) erişimi; işaretçi dokunuşları aşağıdaki 18 px eşikli dinleyicide yönetilir.
 btn.addEventListener('click', (e) => {
  if (e.detail === 0) activate(index)
 })
 holder.append(btn)
 return { place, index, btn, body }
})

function centerIndex() {
 return mod(Math.round(offset / STEP), COUNT)
}

function render() {
 const center = centerIndex(), near = CENTER_SCALE()
 for (const item of items) {
  const angle = wrap(item.index * STEP - offset)
  const ratio = Math.min(1, Math.abs(angle) / STEP)
  const itemScale = near - (near - SIDE_SCALE) * ratio
  const isCenter = item.index === center && Math.abs(angle) < STEP * 0.55
  const isFar = Math.abs(angle) > 52
  item.btn.style.transform = `rotate(${angle.toFixed(3)}deg)`
  item.body.style.setProperty('--yak', itemScale.toFixed(4))
  item.btn.classList.toggle('orta', isCenter)
  item.btn.classList.toggle('uzak', isFar)
  item.btn.tabIndex = isFar ? -1 : 0
  if (isCenter) item.btn.setAttribute('aria-current', 'true')
  else item.btn.removeAttribute('aria-current')
 }
 scene.dataset.yer = PLACES[center].id
 scene.dataset.aci = offset.toFixed(1)
}

function stopAnim() {
 if (animFrame) {
  cancelAnimationFrame(animFrame)
  animFrame = 0
 }
 animTarget = null
 scene.classList.remove('donuyor')
}

function snapTo(target, duration = SNAP_MS) {
 stopAnim()
 const from = offset
 const delta = target - from
 if (Math.abs(delta) < 0.05 || reducedMotion() || duration <= 0) {
  offset = target
  render()
  return
 }
 animTarget = target
 scene.classList.add('donuyor')
 const ms = Math.min(350, duration)
 const t0 = performance.now()
 const tick = (now) => {
  const p = Math.min(1, (now - t0) / ms)
  const eased = 1 - (1 - p) ** 3
  offset = from + delta * eased
  render()
  if (p < 1) animFrame = requestAnimationFrame(tick)
  else { animFrame = 0; animTarget = null; scene.classList.remove('donuyor') }
 }
 animFrame = requestAnimationFrame(tick)
}

function step(dir) {
 if (launching) return
 const base = Math.round((animTarget ?? offset) / STEP) * STEP
 play('tak', dir > 0 ? 1.08 : 0.96)
 snapTo(base + dir * STEP)
 const next = PLACES[mod(Math.round((base + dir * STEP) / STEP), COUNT)]
 announce.textContent = next.label[Number(en)]
}

function activate(index) {
 if (launching) return
 const item = items[index]
 const angle = wrap(index * STEP - offset)
 if (Math.abs(angle) > 1.5) {
  play('tak', angle > 0 ? 1.08 : 0.96)
  snapTo(offset + angle)
  announce.textContent = item.place.label[Number(en)]
  return
 }
 // Dolmuş ücretsiz; öbürleri aboneliksiz telefonda Premium sayfasını açar.
 if (!erisimVarMi('matematik/' + item.place.id, document.body)) return
 launching = true
 stopAnim()
 offset = offset + angle
 render()
 saveLast(item.place.id)
 item.btn.classList.add('aciliyor')
 play('kol', 1.25)
 setTimeout(() => location.assign(buildHref(item.place.href)), reducedMotion() ? 40 : 170)
}

let drag = null

scene.addEventListener('pointerdown', (e) => {
 if (launching || !e.isPrimary || e.button > 0) return
 stopAnim()
 const hit = e.target.closest?.('.yer')
 drag = {
  id: e.pointerId,
  x: e.clientX,
  y: e.clientY,
  lastX: e.clientX,
  lastT: performance.now(),
  vel: 0,
  startOffset: offset,
  moved: false,
  hitIndex: hit ? items.findIndex((it) => it.btn === hit) : -1,
 }
})

scene.addEventListener('pointermove', (e) => {
 if (!drag || drag.id !== e.pointerId) return
 const dx = e.clientX - drag.x
 const dy = e.clientY - drag.y
 if (!drag.moved) {
  if (Math.hypot(dx, dy) < TAP_SLOP) return
  drag.moved = true
  scene.classList.add('surukle')
  try { scene.setPointerCapture(e.pointerId) } catch {}
 }
 const now = performance.now()
 const dt = Math.max(8, now - drag.lastT)
 const stepDeg = -(e.clientX - drag.lastX) / (scale || 0.5) / PX_PER_DEG
 drag.vel = stepDeg / dt
 drag.lastX = e.clientX
 drag.lastT = now
 offset = drag.startOffset - dx / (scale || 0.5) / PX_PER_DEG
 render()
})

function endDrag(e, cancelled) {
 if (!drag || drag.id !== e.pointerId) return
 const cur = drag
 drag = null
 scene.classList.remove('surukle')
 try { if (scene.hasPointerCapture(e.pointerId)) scene.releasePointerCapture(e.pointerId) } catch {}
 if (cur.moved) {
  let targetSlot = Math.round(offset / STEP)
  const startSlot = Math.round(cur.startOffset / STEP)
  // Hızlı savurmada bir adım ileri/geri kaydır.
  if (targetSlot === startSlot && Math.abs(cur.vel) > 0.03) {
   targetSlot += Math.sign(cur.vel)
  }
  play('tak', 1.04)
  snapTo(targetSlot * STEP)
  return
 }
 if (!cancelled && cur.hitIndex >= 0) activate(cur.hitIndex)
}

scene.addEventListener('pointerup', (e) => endDrag(e, false))
scene.addEventListener('pointercancel', (e) => endDrag(e, true))

leftArrow.addEventListener('click', () => step(-1))
rightArrow.addEventListener('click', () => step(1))

addEventListener('keydown', (e) => {
 if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
 else if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
})

addEventListener('resize', render)
kilitleriKur(items.map(({ btn, place }) => [btn, 'matematik/' + place.id, btn.querySelector('.govde')]))
pinStage()
render()

// Kayıt pakette yoksa tepe sessiz açılır.
const girisSesleri = import.meta.glob(['../../assets/matematik/giris/merhaba*.mp3','../../etkinlik/ses/son/ic-basla.mp3'], { eager:true, query:'?url', import:'default' })
const soz = girisSesleri['../../assets/matematik/giris/merhaba.mp3'] ?? girisSesleri['../../etkinlik/ses/son/ic-basla.mp3']
const ayar = durum.i.ayarlar
if (soz && !en && ayar.konusma && ayar.seviye > 0 && !document.hidden) {
 const ses = new Audio(soz)
 ses.volume = Math.min(1, ayar.seviye)
 const dinleyici = new AbortController()
 const bitir = () => { dinleyici.abort(); ses.pause() }
 for (const olay of ['pointerdown','keydown','click','pagehide','visibilitychange'])
  window.addEventListener(olay, bitir, { capture:true, signal:dinleyici.signal })
 ses.onended = bitir
 void ses.play().catch(bitir)
}
