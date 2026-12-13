import { night, wet } from './craft'

export class Soundscape {
  private ctx?: AudioContext
  private master?: GainNode
  private rain?: GainNode
  private voices?: GainNode
  private river?: GainNode
  private timer = 0
  active = false

  private prepare() {
    const ac = (this.ctx = new AudioContext())
    const out = (this.master = ac.createGain())
    out.gain.value = 0
    out.connect(ac.destination)
    const data = ac.createBuffer(1, ac.sampleRate * 6, ac.sampleRate)
    const samples = data.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    const noise = (hz: number, q: number, speed: number, amount: number) => {
      const source = ac.createBufferSource(),
        filter = ac.createBiquadFilter(),
        gain = ac.createGain()
      source.buffer = data
      source.loop = true
      filter.type = 'bandpass'
      filter.Q.value = q
      filter.frequency.value = hz
      const mod = ac.createOscillator(),
        depth = ac.createGain()
      mod.frequency.value = speed
      depth.gain.value = amount
      mod.connect(depth).connect(filter.frequency)
      mod.start()
      source.connect(filter).connect(gain).connect(out)
      gain.gain.value = 0
      source.start(0, Math.random() * 4)
      return gain
    }
    this.rain = noise(4100, 0.73, 0.13, 480)
    this.river = noise(370, 1.6, 0.33, 242)
    noise(890, 3.6, 0.42, 460).gain.value = 0.053
    this.voices = ac.createGain()
    this.voices.gain.value = 0
    this.voices.connect(out)
    for (let j = 0; j < 11; j++) {
      const band = noise(270 + j * 39, 18, 1.2 + Math.random() * 3, 50)
      band.disconnect()
      band.connect(this.voices)
      band.gain.value = 0.17
    }
    const chime = () => {
      if (!this.active) return
      const at = ac.currentTime + 0.05
      for (const [delay, pitch] of [
        [0, 1046],
        [0.16, 1397],
        [0.49, 1568],
        [0.9, 1397],
      ]) {
        for (const partial of [1, 2.014, 3.56]) {
          const osc = ac.createOscillator(),
            g = ac.createGain(),
            start = at + delay
          osc.frequency.value = pitch * partial
          g.gain.setValueAtTime(0.0001, start)
          g.gain.exponentialRampToValueAtTime(0.041 / partial, start + 0.007)
          g.gain.exponentialRampToValueAtTime(0.0001, start + 1.43 / partial)
          osc.connect(g).connect(out)
          osc.start(start)
          osc.stop(start + 1.5)
        }
      }
      this.timer = window.setTimeout(chime, (8 + Math.random() * 9) * (1 - 0.29 * night.value) * 1000)
    }
    this.chime = chime
  }
  private chime = () => {}
  toggle() {
    if (!this.ctx) this.prepare()
    const ac = this.ctx!
    this.active = !this.active
    if (this.active) void ac.resume()
    this.master!.gain.setTargetAtTime(this.active ? 0.63 : 0, ac.currentTime, 0.08)
    clearTimeout(this.timer)
    if (this.active) this.timer = window.setTimeout(this.chime, 680)
    else
      window.setTimeout(() => {
        if (!this.active) void ac.suspend()
      }, 500)
    return this.active
  }
  update(x: number) {
    if (!this.active) return
    const t = this.ctx!.currentTime
    this.rain!.gain.setTargetAtTime(0.144 * wet.value, t, 0.12)
    this.river!.gain.setTargetAtTime(0.18 + 0.38 * Math.exp(-Math.abs(x + 6) * 0.125), t, 0.27)
    this.voices!.gain.setTargetAtTime(0.32 + night.value * 1.1 + (x < -17 ? 0.56 : 0), t, 0.3)
  }
}
