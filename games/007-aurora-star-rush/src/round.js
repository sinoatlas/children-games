import rules from '../editable/rules.json' with { type: 'json' }

export { rules }
const clamp = x => Math.min(1, Math.max(-1, x))
export const baseSpeed = rules.speeds[0]
export const travel = 3.25
export const phraseLength = 10
export const lap = rules.phrases.length * phraseLength

// The score has no target or ceiling. Keep writing the next bars in front
// of the player, varying the lanes on every repeat of the melody.
function* course(random) {
  let lane = 0, trickCount = 0
  for (let bar = 0; ; bar++) {
    const phrase = bar % rules.phrases.length
    const keys = rules.phrases[phrase]
    for (let slot = 0; slot < keys.length; slot++) {
      const prev = lane
      if ((bar || slot) && (slot !== 0 || random() < .65)) {
        lane = prev ? 0 : random() < .5 ? -1 : 1
      }
      const kind = rules.noteSlots.includes(slot) ? 'note' : 'star'
      const at = bar * phraseLength + rules.beats[slot] / 2
      const row = {at, key: Number(keys[slot]), lane, kind}
      if (rules.trickSlots.includes(phrase * keys.length + slot)) {
        row.foe = prev !== lane && random() < .65 ? prev : lane ? -lane : random() < .5 ? -1 : 1
        row.character = trickCount++ % 2
      }
      yield row
    }
  }
}

export class Round {
  constructor(onBeat = () => {}, random = Math.random) {
    this.source = course(random)
    this.rows = []
    this.onBeat = onBeat
    this.time = this.progress = this.x = this.lane = 0
    this.score = this.stars = this.notes = this.bumps = 0
    this.gear = 1
    this.refill()
  }
  get done() { return this.time >= rules.seconds }
  get speed() { return rules.speeds[this.gear - 1] }
  get distance() { return this.progress * baseSpeed }
  refill() {
    while (!this.rows.length || this.rows[this.rows.length - 1].at < this.progress + travel) {
      this.rows.push(this.source.next().value)
    }
  }
  steer(lane) {
    if (!this.done) this.lane = clamp(Math.round(lane))
  }
  shift(step) {
    if (!this.done) this.gear = Math.max(1, Math.min(rules.speeds.length, this.gear + Math.sign(step)))
  }
  collect(row) {
    let result = 'miss'
    if (row.lane === this.lane || Math.abs(this.x - row.lane) < .48) {
      result = row.kind
      if (result === 'note') this.notes++
      else this.stars++
    } else if (row.foe === this.lane && Math.abs(this.x - row.foe) < .48) {
      result = 'trick'
      this.bumps++
    }
    const delta = Math.max(-this.score, rules.points[result] || 0)
    this.score += delta
    this.onBeat(row, result, delta)
  }
  // Advance up to each input before changing gear. Elapsed seconds drive the
  // clock and steering. Distance drives scenery, collisions and music together.
  advance(to) {
    if (this.done || to <= this.time) return
    to = Math.min(to, rules.seconds)
    const rate = this.speed / baseSpeed
    const destination = this.progress + (to - this.time) * rate
    const move = position => {
      const step = 5 * (position - this.progress) / rate
      this.x += Math.sign(this.lane - this.x) * Math.min(Math.abs(this.lane - this.x), step)
      this.progress = position
    }
    while (this.rows[0].at <= destination) {
      const row = this.rows.shift()
      move(row.at)
      this.collect(row)
      this.refill()
    }
    move(destination)
    this.refill()
    this.time = to
  }
}
