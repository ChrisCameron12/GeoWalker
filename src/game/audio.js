// ============================================================================
//  Procedural audio engine — ambient music + interaction SFX via the Web Audio
//  API. Everything is synthesised at runtime, so there are no audio asset files
//  and it works fully offline. Browsers require a user gesture before audio can
//  start, so we resume the context on the first pointer/key event.
// ============================================================================

const STORAGE_KEY = 'geowalker-muted'

let ctx = null
let master = null
let musicGain = null
let muted = false
let desiredTrack = null
let currentTrack = null
let padNodes = []
let seqTimer = null

try {
  muted = localStorage.getItem(STORAGE_KEY) === '1'
} catch {
  muted = false
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 1
    master.connect(ctx.destination)
    musicGain = ctx.createGain()
    musicGain.gain.value = 0.9
    musicGain.connect(master)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

const semi = (root, s) => root * Math.pow(2, s / 12)

// Each world gets its own root + scale for a distinct mood.
const TRACKS = {
  menu: { root: 146.83, scale: [0, 3, 5, 7, 10], pace: 3.4, pad: 0.05 }, // D minor pentatonic
  giza: { root: 138.59, scale: [0, 1, 5, 8, 10], pace: 3.8, pad: 0.05 }, // phrygian / desert
  rome: { root: 196.0, scale: [0, 2, 4, 7, 9], pace: 3.0, pad: 0.05 }, // G major pentatonic / bright
  angkor: { root: 220.0, scale: [0, 3, 5, 7, 10], pace: 2.6, pad: 0.045 }, // A minor pentatonic / gamelan
}

function bell(freq, gain, dest) {
  const now = ctx.currentTime
  const o = ctx.createOscillator()
  o.type = 'sine'
  o.frequency.value = freq
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, now)
  g.gain.linearRampToValueAtTime(gain, now + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6)
  o.connect(g)
  g.connect(dest || master)
  o.start(now)
  o.stop(now + 1.7)
}

function stopMusic() {
  if (seqTimer) {
    clearTimeout(seqTimer)
    seqTimer = null
  }
  padNodes.forEach((n) => {
    try {
      n.stop()
    } catch {
      /* gains/filters have no stop */
    }
    try {
      n.disconnect()
    } catch {
      /* ignore */
    }
  })
  padNodes = []
  currentTrack = null
}

function startPad(cfg) {
  const now = ctx.currentTime
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 700
  filter.Q.value = 2
  filter.connect(musicGain)

  // slow filter sweep for movement
  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  lfo.frequency.value = 0.06
  lfoGain.gain.value = 320
  lfo.connect(lfoGain)
  lfoGain.connect(filter.frequency)
  lfo.start()
  padNodes.push(lfo, lfoGain, filter)

  // sustained chord: root, fifth, octave — fades in to avoid clicks
  ;[0, 7, 12].forEach((s, i) => {
    const o = ctx.createOscillator()
    o.type = i === 0 ? 'sawtooth' : 'triangle'
    o.frequency.value = semi(cfg.root, s)
    o.detune.value = (i - 1) * 4
    const g = ctx.createGain()
    const target = cfg.pad * (i === 0 ? 1 : 0.5)
    g.gain.setValueAtTime(0, now)
    g.gain.linearRampToValueAtTime(target, now + 1.6)
    o.connect(g)
    g.connect(filter)
    o.start()
    padNodes.push(o, g)
  })
}

function scheduleSeq(cfg) {
  const playNote = () => {
    if (!ctx || currentTrack == null) return
    const oct = Math.random() < 0.5 ? 1 : 2
    const s = cfg.scale[Math.floor(Math.random() * cfg.scale.length)] + 12 * oct
    bell(semi(cfg.root, s), 0.16, musicGain)
    seqTimer = setTimeout(playNote, cfg.pace * (0.6 + Math.random() * 0.9) * 1000)
  }
  seqTimer = setTimeout(playNote, 900)
}

function startMusicIfReady() {
  if (!ensure() || ctx.state !== 'running') return
  if (!desiredTrack || desiredTrack === currentTrack) return
  stopMusic()
  const cfg = TRACKS[desiredTrack] || TRACKS.menu
  currentTrack = desiredTrack
  startPad(cfg)
  scheduleSeq(cfg)
}

// ---- SFX -------------------------------------------------------------------
function tone({ freq = 440, type = 'sine', dur = 0.15, gain = 0.2, attack = 0.005, when = 0, slideTo = null }) {
  if (!ensure() || ctx.state !== 'running') return
  const now = ctx.currentTime + when
  const o = ctx.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(freq, now)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, now + dur)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, now)
  g.gain.linearRampToValueAtTime(gain, now + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  o.connect(g)
  g.connect(master)
  o.start(now)
  o.stop(now + dur + 0.02)
}

function arp(freqs, step = 0.09, opts = {}) {
  freqs.forEach((f, i) =>
    tone({
      freq: f,
      when: i * step,
      dur: opts.dur || 0.22,
      type: opts.type || 'triangle',
      gain: opts.gain ?? 0.18,
    }),
  )
}

const SFX = {
  click: () => tone({ freq: 330, type: 'square', dur: 0.05, gain: 0.07 }),
  open: () => {
    tone({ freq: 380, type: 'triangle', dur: 0.12, gain: 0.12 })
    tone({ freq: 560, type: 'triangle', dur: 0.16, gain: 0.1, when: 0.06 })
  },
  correct: () => arp([523, 659, 784], 0.08),
  wrong: () => tone({ freq: 220, type: 'sawtooth', dur: 0.32, gain: 0.13, slideTo: 110 }),
  travel: () => tone({ freq: 300, type: 'sine', dur: 0.35, gain: 0.1, slideTo: 640 }),
  seal: () => tone({ freq: 90, type: 'sine', dur: 0.45, gain: 0.26, slideTo: 55 }),
  fragment: () => arp([659, 880, 1047, 1319], 0.07, { type: 'sine', gain: 0.16, dur: 0.5 }),
  complete: () => {
    arp([392, 523, 659, 784, 1047], 0.1, { type: 'triangle', gain: 0.16, dur: 0.55 })
    setTimeout(() => ensure() && bell(1568, 0.14, master), 520)
  },
  win: () => arp([523, 659, 784, 1047, 1319], 0.12, { type: 'triangle', gain: 0.18, dur: 0.7 }),
}

export const audio = {
  unlock() {
    ensure()
    startMusicIfReady()
  },
  playMusic(track) {
    desiredTrack = track
    startMusicIfReady()
  },
  stopMusic() {
    desiredTrack = null
    stopMusic()
  },
  sfx(name) {
    if (SFX[name]) SFX[name]()
  },
  isMuted() {
    return muted
  },
  setMuted(v) {
    muted = v
    try {
      localStorage.setItem(STORAGE_KEY, v ? '1' : '0')
    } catch {
      /* ignore */
    }
    if (master && ctx) master.gain.setTargetAtTime(v ? 0 : 1, ctx.currentTime, 0.04)
  },
  toggleMuted() {
    this.setMuted(!muted)
    return muted
  },
}

// Resume audio on the first user gesture (browser autoplay policy).
if (typeof window !== 'undefined') {
  const kick = () => audio.unlock()
  window.addEventListener('pointerdown', kick)
  window.addEventListener('keydown', kick)
}
