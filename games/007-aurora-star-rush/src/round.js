import rules from '../editable/rules.json' with { type: 'json' }

export { rules }
export const clamp = x => Math.min(1, Math.max(-1, x))
export const travel = 3.25

// One pickup per note in the tune. Never require two lane changes in one beat.
// A bat or pompom can guard the previous lane, never the pickup itself.
export function chart(random = Math.random) {
  let lane = 0, trickCount = 0
  const pitch = rules.phrases.join('')
  return Array.from(pitch, (key, i) => {
    const slot = i % 7
    const prev = lane
    if (i && (slot !== 0 || random() < .65)) {
      lane = prev ? 0 : random() < .5 ? -1 : 1
    }
    const kind = rules.noteSlots.includes(slot) ? 'note' : 'star'
    const at = Math.floor(i / 7) * 10 + rules.beats[slot] / 2
    const row = { at, key: Number(key), lane, kind }
    if (rules.trickSlots.includes(i)) {
      row.foe = prev !== lane && random() < .65 ? prev : lane ? -lane : random() < .5 ? -1 : 1
      row.character = trickCount++ % 2
    }
    return row
  })
}

export class Round {
  constructor(onBeat = () => {}, random) {
    this.rows = chart(random)
    this.onBeat = onBeat
    this.time = this.x = this.lane = this.next = 0
    this.score = this.stars = this.notes = this.bumps = this.lost = 0
  }

  get done() { return this.time >= rules.seconds }
  steer(lane) {
    if (!this.done) this.lane = clamp(Math.round(lane))
  }

  // Use elapsed active seconds, including dropped frames. Advance to the input
  // timestamp before applying that input so a late key can't rewrite a hit.
  advance(to) {
    if (this.done || to <= this.time) return
    const move = t => {
      const delta = Math.min(Math.abs(this.lane - this.x), 5 * (t - this.time))
      this.x += Math.sign(this.lane - this.x) * delta
      this.time = t
    }
    let row
    while ((row = this.rows[this.next]) && row.at <= to) {
      move(row.at)
      this.next++
      // Reward steering on the beat. Only bump if actually staying in a bad lane.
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
      if (delta < 0) this.lost -= delta
      this.score += delta
      this.onBeat(row, result, delta)
    }
    move(Math.min(to, rules.seconds))
  }
}
