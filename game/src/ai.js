// Rank tactical deliveries on copied boards before adding club-level error.
import { T, R } from './config.js'
import { score, house, dist, violation } from './rules.js'
import { simulateShot, path } from './physics.js'
export function aim(x, y, turn, depth = x) {
  const points = path({ depth, turn })
  const p = points.find((p) => p[0] >= x) || points.at(-1)
  return Math.atan2(y, x) - Math.atan2(p[1], p[0])
}
export function choose(g) {
  const reds = g.stones.filter((s) => !s.team).sort((a, b) => dist(a) - dist(b))
  const hammer = g.hammer === 1,
    early = g.count < 3,
    last = g.count === 7
  const plans = []
  function add(x, y, bonus = 0, depth = x, turn = y > 0 ? -1 : 1) {
    plans.push({
      x,
      y,
      bonus,
      depth,
      turn,
      angle: aim(x, y, turn, depth),
      team: 1,
      id: g.count,
    })
  }
  add(1320, 0, !hammer && early ? 16 : 0)
  for (const side of [-1, 1]) {
    add(1380, side * 150, hammer && early ? 12 : 0)
    add(T, 0, last ? 2 : 0, T, side)
    add(T - 68, side * 113, hammer && !last ? 3 : 0)
    const guard = g.stones.find((s) => !house(s))
    add(T - 35, guard?.y ?? side * 50, guard && !hammer ? 3 : 0, T - 35, side)
  }
  const target = reds.find(house)
  add(target ? target.x - 2 * R : T + 65, target?.y ?? 0, 2)
  for (const s of reds.slice(0, 2)) {
    add(s.x, s.y, 2, s.x + 540)
    add(
      s.x,
      s.y + Math.sign(s.y || 1) * 17,
      last && hammer && g.scores[1] >= g.scores[0] ? 4 : 0,
      3900,
    )
  }
  add(T + 75, -85)
  add(T + 75, 85)
  let best,
    value = -Infinity
  for (const p of plans) {
    const a = simulateShot(g.stones, p)
    if (violation(g.stones, a, 1, g.count)) continue
    const result = score(a)
    const rank =
      result.points * (result.team ? 6 : -6) +
      p.bonus * Number(a.some((s) => s.id === g.count) || p.depth > 3000) +
      a.reduce(
        (v, s) => v + (s.team ? 1 : -1) * Math.max(0, 1 - dist(s) / 260) * 2,
        0,
      ) -
      (hammer && early && a.some((s) => !house(s) && Math.abs(s.y) < 60)
        ? 3
        : 0)
    if (rank > value) {
      best = p
      value = rank
    }
  }
  return {
    ...best,
    depth: best.depth + (g.random() - 0.56) * 46,
    angle: best.angle + (g.random() - 0.5) * 0.017,
  }
}
