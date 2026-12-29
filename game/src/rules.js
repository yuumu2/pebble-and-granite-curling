// Track throw order, protected guards, scoring and hammer changes.
import { H, T, R, rings } from './config.js'
export const dist = (s) => Math.hypot(s.x - T, s.y)
export const house = (s) => dist(s) <= rings[0] + R
export const player = (g) => g.hammer ^ (g.count % 2 ? 0 : 1)
export function match(random) {
  return {
    random,
    end: 1,
    count: 0,
    hammer: +(random() < 0.5),
    scores: [0, 0],
    history: [],
    stones: [],
    phase: 'start',
    turn: -1,
  }
}
export function violation(before, after, team, count) {
  return (
    count < 2 &&
    before.some(
      (s) =>
        s.team !== team &&
        s.x > H &&
        s.x < T &&
        !house(s) &&
        !after.some((p) => p.id === s.id),
    )
  )
}
export function score(a) {
  const sorted = a.filter(house).sort((a, b) => dist(a) - dist(b))
  const first = sorted[0],
    other = sorted.find((s) => s.team !== first.team)
  const counters = sorted.filter((s) => !other || dist(s) < dist(other))
  const last = counters.at(-1) || first
  const gap = other
    ? Math.round(((dist(other) - dist(last)) * 183) / 225)
    : Infinity
  return {
    team: first?.team,
    points: counters.length,
    measure: gap <= 15 ? { last, other, gap } : null,
  }
}
export function hang(g, { team, points }) {
  if (points) {
    g.scores[team] += points
    g.hammer = 1 - team
  }
  g.history.push({ team, points, total: g.scores[team] })
  g.phase =
    g.end >= 4 && (g.end === 5 || g.scores[0] !== g.scores[1]) ? 'end' : 'break'
}
