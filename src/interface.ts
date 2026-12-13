import {
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleHelp,
  CloudRain,
  Footprints,
  Fullscreen,
  Maximize,
  MapPin,
  MapPinOff,
  Minus,
  MoonStar,
  Mouse,
  Move,
  Pause,
  Play,
  Plus,
  Ship,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  X,
  createElement,
  type IconNode,
} from 'lucide'
import * as T from 'three'
import { modeNames, stories, type Tour } from './tour'
import { Soundscape } from './sound'
import { V } from './craft'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import '@fontsource-variable/dm-sans'
import './tour.css'

const icon = (node: IconNode) =>
  createElement(node, { 'stroke-width': 1.72, 'aria-hidden': 'true' }).outerHTML
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const moods = [
  'Golden Afternoon',
  'Crimson Melaka Senja',
  'Neon Jonker Night Market',
  'Tropical Monsoon Drizzle',
]
const moodIcons = [Sun, Sunset, MoonStar, CloudRain]
const modeIcons = [Box, Footprints, Ship]
const circle = (id: string, node: IconNode, label: string) =>
  '<button id="' +
  id +
  '" class="circle glass" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  icon(node) +
  '</button>'

export function tourUI(state: Tour, camera: T.PerspectiveCamera, sound: Soundscape) {
  el('ui').innerHTML = `
    <div class="shading"></div>
    <header>
      <div class="identity">
        <div class="eyebrow">Jonker &amp; Stadthuys</div>
        <h1>Melaka <em>Senja</em></h1>
      </div>
      <div class="utilities">
        <button id="sound" class="glass" title="Toggle sound" aria-pressed="false">${icon(VolumeX)}<span>Sound off</span></button>
        ${circle('places', MapPin, 'Hide heritage pins')}
        ${circle('help', CircleHelp, 'Tour guide')}
        ${circle('expand', Maximize, 'Full screen')}
      </div>
    </header>
    <div id="markers">${stories.map((s, i) => `<button id="pin${i}" class="pin" aria-label="${s.title}" hidden><span>${icon(Plus)}</span><b>${s.title}</b></button>`).join('')}</div>
    <div class="weather-box">
      <div hidden id="weather-menu" class="glass">
        <div class="caps">Atmosphere</div>
        ${moods.map((m, i) => `<button id="mood${i}">${icon(moodIcons[i])}<span>${m}</span>${icon(Check)}</button>`).join('')}
      </div>
      <button class="glass" id="weather" aria-controls="weather-menu" aria-expanded="false">
        <span class="weather-icon"></span>
        <span class="weather-text"><span class="caps">Atmosphere</span><strong></strong></span>
        ${icon(ChevronUp)}
      </button>
    </div>
    <section class="views">
      <div id="hint"></div>
      <nav class="glass" aria-label="Camera mode">
        ${modeNames.map((m, i) => `<button id="mode${i}">${icon(modeIcons[i])}<span>${m}</span></button>`).join('')}
      </nav>
    </section>
    <div id="nav-tools">
      <div id="lens" class="glass">
        <button id="plus" title="Zoom in" aria-label="Zoom in">${icon(Plus)}</button>
        <button id="minus" title="Zoom out" aria-label="Zoom out">${icon(Minus)}</button>
      </div>
      <button class="circle glass" id="reset" title="Reset view (R)" aria-label="Reset view">
        <svg viewBox="0 0 60 60" aria-hidden="true">
          <g fill="none" stroke="currentColor">${Array.from({ length: 24 }, (_, i) => (i ? `<path d="M30 5v${i % 6 === 0 ? 5 : 2.3}" transform="rotate(${i * 15} 30 30)" opacity="${i % 6 === 0 ? 1 : 0.6}"/>` : '')).join('')}</g>
          <text text-anchor="middle" x="30" y="12" fill="currentColor" stroke="none">N</text>
          <g id="needle"><path d="M30 14L36 32L30 30L24 32Z" fill="#ff895f"/><path d="M24 32L30 30L36 32L30 48Z" fill="#fff2d2"/></g>
        </svg>
      </button>
    </div>
    <button id="stick" class="glass" aria-label="Walk by dragging"><span>${icon(Move)}</span></button>
    <aside id="story" class="glass" aria-live="polite" hidden></aside>
    <dialog id="guide" class="glass">
      <button class="close" title="Close guide" aria-label="Close guide">${icon(X)}</button>
      <div class="caps">Jonker &amp; Stadthuys</div>
      <h2>Explore Melaka</h2>
      <p>Follow the river from Dutch Square to Jonker Street in this miniature interpretation of the old town.</p>
      <ul>
        <li>${icon(Box)}<span><strong>Diorama</strong>Drag to orbit. Scroll or pinch to zoom. Select Diorama again for a bird’s-eye view, or tap the compass to reset.</span></li>
        <li>${icon(Footprints)}<span><strong>Street Stroll</strong>Move with WASD or the touch joystick. Drag to look around. Cross the bridge to reach Jonker Street.</span></li>
        <li>${icon(Ship)}<span><strong>River Cruise</strong>Ride along with the boat. Drag to look around and tap pause to take in the view.</span></li>
        <li>${icon(MapPin)}<span><strong>Heritage pins</strong>Select a + to read a story or walk to that spot.</span></li>
      </ul>
      <button id="all-stories" class="primary">${icon(MapPin)} Browse heritage stories</button>
    </dialog>`
  let menu = false
  function showMenu(value: boolean) {
    menu = value
    el('weather-menu').hidden = !menu
    el('weather').setAttribute('aria-expanded', String(menu))
  }
  el('weather').onclick = () => {
    state.story = -1
    showMenu(!menu)
    sync()
  }
  moods.forEach((_, i) => {
    el('mood' + i).onclick = () => {
      state.mood = i
      showMenu(false)
      sync()
    }
  })
  document.addEventListener('pointerdown', (e) => {
    if (menu && !(e.target as Element).closest('.weather-box')) showMenu(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (menu) showMenu(false)
      else if (state.story >= 0) {
        state.story = -1
        sync()
      }
    }
  })
  function toggle(
    id: string,
    on: boolean,
    active: IconNode,
    inactive: IconNode,
    desc: string,
    text?: string,
  ) {
    const btn = el(id)
    btn.innerHTML = icon(on ? active : inactive) + (text ? '<span>' + text + '</span>' : '')
    btn.setAttribute('aria-pressed', String(on))
    btn.setAttribute('aria-label', desc)
    btn.title = desc
  }
  el('sound').onclick = () => {
    const active = sound.toggle()
    toggle(
      'sound',
      active,
      Volume2,
      VolumeX,
      active ? 'Mute sound' : 'Enable sound',
      active ? 'Sound on' : 'Sound off',
    )
  }
  el('places').onclick = () => {
    state.pins = !state.pins
    state.story = -1
    toggle(
      'places',
      state.pins,
      MapPin,
      MapPinOff,
      state.pins ? 'Hide heritage pins' : 'Show heritage pins',
    )
    sync()
  }
  const guide = el<HTMLDialogElement>('guide')
  el('help').onclick = () => {
    state.modal = true
    guide.showModal()
  }
  guide.querySelector('button')!.onclick = () => guide.close()
  guide.onclose = () => (state.modal = false)
  guide.onclick = (e) => {
    if (
      e.target === guide &&
      (e.clientX < guide.offsetLeft ||
        e.clientX > guide.offsetLeft + guide.offsetWidth ||
        e.clientY < guide.offsetTop ||
        e.clientY > guide.offsetTop + guide.offsetHeight)
    )
      guide.close()
  }
  el('all-stories').onclick = () => {
    guide.close()
    state.story = 0
    sync()
  }
  if (!document.fullscreenEnabled) el('expand').hidden = true
  el('expand').onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }
  document.addEventListener('fullscreenchange', () => {
    const full = !!document.fullscreenElement
    toggle('expand', full, Fullscreen, Maximize, full ? 'Exit full screen' : 'Full screen')
  })
  el('reset').onclick = state.reset
  el('minus').onclick = () => state.zoom(1.22)
  el('plus').onclick = () => state.zoom(0.82)
  el('mode0').title = 'Diorama · Select again for overhead view'
  modeNames.forEach(
    (_, i) =>
      (el('mode' + i).onclick = () =>
        i === 0 && state.mode === 0 ? state.overhead() : state.setMode(i)),
  )
  const pins = stories.map((s, i) => {
    const pin = el('pin' + i)
    pin.onclick = () => {
      state.story = state.story === i ? -1 : i
      sync()
    }
    return { pos: V(...s.anchor), pin }
  })
  const stick = el('stick')
  function steer(e: PointerEvent) {
    const r = stick.getBoundingClientRect()
    const v = state.joystick
      .set(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2)
      .divideScalar(28)
      .clampLength(0, 1)
    stick.children[0].setAttribute(
      'style',
      'transform:translate(' + v.x * 26 + 'px,' + v.y * 26 + 'px)',
    )
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    steer(e)
  }
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) steer(e)
  }
  stick.onlostpointercapture = () => {
    state.joystick.set(0, 0)
    stick.children[0].removeAttribute('style')
  }
  function sync() {
    const index = state.story,
      s = stories[index]
    const card = el('story')
    card.hidden = !s
    if (s) {
      showMenu(false)
      card.innerHTML = `
        <button class="close" id="dismiss" aria-label="Close story">${icon(X)}</button>
        <div class="caps">${s.location}</div>
        <h2>${s.title}</h2><p>${s.text}</p>
        <div class="actions">
          <button class="primary" id="visit">${icon(Footprints)} Walk here</button>
          <div><button id="prev" aria-label="Previous story">${icon(ChevronLeft)}</button> ${index + 1} / ${stories.length} <button id="next" aria-label="Next story">${icon(ChevronRight)}</button></div>
        </div>`
      el('dismiss').onclick = () => {
        state.story = -1
        sync()
      }
      el('visit').onclick = () => state.setMode(1, index)
      el('prev').onclick = () => {
        state.story = (index + stories.length - 1) % stories.length
        sync()
      }
      el('next').onclick = () => {
        state.story = (index + 1) % stories.length
        sync()
      }
    }
    document.body.dataset.mode = String(state.mode)
    el('markers').hidden = !state.pins
    el('weather').querySelector('strong')!.textContent = moods[state.mood]
    el('weather').children[0].innerHTML = icon(moodIcons[state.mood])
    for (const [list, current, prefix] of [
      [moods, state.mood, 'mood'],
      [modeNames, state.mode, 'mode'],
    ] as const)
      list.forEach((_, i) => el(prefix + i).setAttribute('aria-pressed', String(current === i)))
    pins.forEach(({ pin }, i) => pin.classList.toggle('selected', i === index))
    el('hint').innerHTML =
      state.mode === 2
        ? `<button id="pause">${icon(state.paused ? Play : Pause)}${state.paused ? 'Resume' : 'Pause'} cruise</button>`
        : state.mode === 0
          ? `${icon(Mouse)} Drag to orbit <i></i> <span class="desktop">Scroll</span><span class="touch">Pinch</span> to zoom`
          : `${icon(Move)} <span class="desktop">WASD</span><span class="touch">Joystick</span> to move <i></i> Drag to look`
    if (state.mode === 2)
      el('pause').onclick = () => {
        state.paused = !state.paused
        sync()
      }
  }
  state.notify = sync
  sync()
  const projected = V()
  return (bearing: number) => {
    el('needle').style.transform = 'rotate(' + (bearing + 0.41) + 'rad)'
    if (!state.pins) return
    const used: [number, number][] = []
    for (const { pin, pos } of pins) {
      projected.copy(pos).project(camera)
      const x = (1 + projected.x) * innerWidth * 0.5,
        y = (1 - projected.y) * innerHeight * 0.5 - 26
      pin.hidden =
        projected.z > 1 ||
        projected.z < 0 ||
        x < 38 ||
        x > innerWidth - 38 ||
        y < 76 ||
        y > innerHeight - 134 ||
        used.some(([a, b]) => Math.hypot(a - x, b - y) < 52)
      if (!pin.hidden) {
        used.push([x, y])
        pin.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)'
      }
    }
  }
}
