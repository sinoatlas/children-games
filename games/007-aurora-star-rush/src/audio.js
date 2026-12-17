// A toy piano over a quiet, repeating pizzicato bass and bell accompaniment.
// Notes follow active game time, so no unsounded beats accumulate during pause.
const scale = [0, 0, 2, 4, 5, 7, 9, 11]
const hz = semis => 261.626 * 2 ** (semis / 12)
const chords = [[0,4,7], [5,9,12], [7,11,14], [9,12,16]]
const harmony = [
  [0,0,0,1,0], [1,1,0,2,0], [0,0,1,0,2],
  [0,0,1,0,2], [0,0,0,1,0], [1,1,0,2,0]
]

export class Music {
  last = -1
  open() {
    if (this.muted) return
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)()
        this.master = this.ctx.createGain()
        this.master.gain.value = .68
        this.master.connect(this.ctx.destination)
      }
      this.ctx.resume().catch(() => {})
    } catch { this.muted = true }
  }
  silence() {
    if (!this.ctx) return
    this.master.disconnect()
    this.master = this.ctx.createGain()
    this.master.gain.value = .68
    this.master.connect(this.ctx.destination)
  }
  tone(key, when, duration, volume, type = 'sine', end) {
    if (!this.ctx || this.muted) return
    const t = this.ctx.currentTime + when
    const source = this.ctx.createOscillator(), amp = this.ctx.createGain()
    source.type = type
    source.frequency.setValueAtTime(hz(key), t)
    if (end != null) source.frequency.exponentialRampToValueAtTime(hz(end), t + duration * .7)
    amp.gain.setValueAtTime(.0001,t)
    amp.gain.exponentialRampToValueAtTime(volume,t + .012)
    amp.gain.exponentialRampToValueAtTime(.0001,t + duration)
    source.connect(amp).connect(this.master)
    source.start(t)
    source.stop(t + duration + .01)
  }
  tick(time,rate) {
    const beat = Math.floor(time * 2)
    if (beat === this.last) return
    this.last = beat
    const chord = chords[harmony[Math.floor(beat / 20) % harmony.length][Math.floor(beat % 20 / 4)]]
    const k = beat % 4
    if (k % 2 === 0) this.tone(chord[k] - 12, 0, 1.2, .14, 'triangle')
    else {
      this.tone(chord[1], 0, .7, .066)
      this.tone(chord[2], .03, .65, .051)
    }
    if (time > 20) this.tone(24 + chord[k % 3], .25 / rate, .21, .024)
  }
  pickup(key, result) {
    const hit = result === 'star' || result === 'note'
    const n = scale[key] + 12
    this.tone(n, 0, 1.45, hit ? .34 : .068)
    this.tone(n + 12, 0, .41, hit ? .115 : .023)
    if (result === 'note') {
      this.tone(n + 19, .105, .62, .095)
      this.tone(n + 24, .204, .71, .08)
    } else if (result === 'trick') {
      this.tone(4, 0, .22, .2, 'triangle', -8)
      this.tone(0, .16, .27, .16, 'triangle', -12)
    }
  }
  flourish() {
    ;[0,4,7,12,16,19,24].forEach((n, i) => this.tone(n, .095 * i, 1.4, .21))
  }
}
