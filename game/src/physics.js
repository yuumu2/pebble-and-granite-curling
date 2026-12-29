// Integrate disc motion, resolve contacts and replay independent deliveries.
import { R, W, H, B, T, drag, curl, bounce } from './config.js'
export const speed = (s) => Math.hypot(s.vx, s.vy)
export const moving = (a) => a.some(speed)
export const friction = (v) => drag * (1 + 30 / (v + 90))
export function weight(depth) {
  let v = Math.sqrt(2 * drag * depth)
  for (let i = 0; i < 4; i++) v = Math.sqrt(2 * depth * friction(v * 0.58))
  return v
}
export function launch({
  team = 0,
  depth = T,
  angle = 0,
  turn = 1,
  id = 0,
} = {}) {
  const v = weight(depth)
  return {
    team,
    id,
    x: 0,
    y: 0,
    vx: v * Math.cos(angle),
    vy: v * Math.sin(angle),
    spin: turn,
    rot: 0,
    energy: 1,
  }
}
export function step(a, dt, sweep = null, clack = () => {}) {
  for (const s of a) {
    const v = speed(s)
    if (!v) continue
    const f = s === sweep ? Math.min(1, s.energy * 4) : 0
    s.energy = Math.max(0, s.energy - f * dt * 0.25)
    const u = Math.max(0, v - friction(v) * (1 - 0.18 * f) * dt)
    const angle =
      Math.atan2(s.vy, s.vx) +
      (curl * s.spin * (1 - 0.35 * f) * dt) / ((v + 40) * v)
    s.vx = u * Math.cos(angle)
    s.vy = u * Math.sin(angle)
    s.x += s.vx * dt
    s.y += s.vy * dt
    s.rot += s.spin * v * dt * 0.008
    s.spin *= Math.exp((-v * dt) / 3500)
  }
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < i; j++) {
      const p = a[i],
        q = a[j],
        dx = p.x - q.x,
        dy = p.y - q.y,
        d = Math.hypot(dx, dy)
      if (d >= 2 * R) continue
      const x = d ? dx / d : 1,
        y = d ? dy / d : 0,
        h = R - d / 2
      p.x += h * x
      p.y += h * y
      q.x -= h * x
      q.y -= h * y
      const impulse =
        (((q.vx - p.vx) * x + (q.vy - p.vy) * y) * (1 + bounce)) / 2
      if (impulse > 0) {
        p.vx += impulse * x
        p.vy += impulse * y
        q.vx -= impulse * x
        q.vy -= impulse * y
        p.hit = q.hit = true
        if (impulse > 15) clack()
      }
    }
  for (let i = a.length - 1; i >= 0; i--) {
    const s = a[i]
    if (Math.abs(s.y) + R >= W || s.x - R > B || (!speed(s) && s.x - R <= H))
      a.splice(i, 1)
  }
}
export function simulateShot(stones, shotParams) {
  const a = [
    ...stones.map((s) => ({ vx: 0, vy: 0, spin: 0, rot: 0, energy: 1, ...s })),
    launch(shotParams),
  ]
  while (moving(a)) step(a, 1 / 30)
  return a
}
export function path(params) {
  const s = launch(params),
    a = [s],
    points = []
  while (a.length && speed(s)) {
    points.push([s.x, s.y])
    step(a, 1 / 120)
  }
  return points
}
