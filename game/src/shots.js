// Replay seeded practice positions and fixed-duration deliveries for the gallery.
import { T, dt } from './config.js'
import { launch, path, step } from './physics.js'
import { score, hang } from './rules.js'
import { streak } from './renderer.js'
// Solve for launch weight and direction using the same friction and sweep schedule.
// Each preset is replayed independently to keep its finishing position repeatable.
function settle(g, layout) {
  for (const [team, x, y, sweepAt = Infinity] of layout) {
    const p = {
      team,
      id: g.stones.length,
      turn: g.random() < 0.5 ? -1 : 1,
      depth: Math.hypot(x, y),
      angle: 0,
    }
    for (let pass = 0; pass < 5; pass++) {
      const test = replay(p, 720, sweepAt, false)
      p.depth += (Math.hypot(x, y) - Math.hypot(test.x, test.y)) * 0.9
      p.angle += Math.atan2(y, x) - Math.atan2(test.y, test.x)
    }
    g.stones.push(replay(p, 720, sweepAt))
  }
}
function replay(p, ticks, start, paint = true, ribbon) {
  const live = launch(p),
    a = [live]
  for (let i = 0; i < ticks && a.length; i++) {
    step(a, dt, i >= start ? live : null)
    if (!live.vx && !live.vy) break
    if (ribbon && i >= start) ribbon.push([live.x, live.y])
    if (paint && i >= start) streak(live, i * dt)
  }
  return live
}
function takeout(g) {
  hang(g, { team: 0, points: 2 })
  g.end = 2
  // Red’s second stone (throw three) went out of play.
  g.count = 3
  g.phase = 'run'
  settle(g, [
    [0, T - 53, -53],
    [1, T - 96, -125],
  ])
  g.shot = {
    id: 3,
    team: 1,
    depth: 3000,
    turn: -1,
    angle: -0.01515,
    call: 'CONTROL',
  }
  g.live = launch(g.shot)
  g.stones.push(g.live)
  g.preview = []
  g.impact = g.stones[0]
  g.cam = 1350
  g.zoom = 1.68
  for (let i = 0; i < 303; i++) {
    const sweep = i >= 125 && !g.live.hit
    step(g.stones, dt, sweep ? g.live : null)
    if (sweep) streak(g.live, i * dt)
  }
}
export function stage(g, name) {
  if (name === 'start') return
  if (name === 'takeout') return takeout(g)
  hang(g, { team: 0, points: 2 })
  hang(g, { team: 1, points: 2 })
  if (name === 'play') {
    g.cam = 1010
    g.zoom = 1.25
    g.end = 3
    g.count = 5
    g.phase = 'run'
    settle(g, [
      [1, 1280, -20],
      [0, T + 52, -65],
      [1, T - 36, 25],
      [0, T + 117, 47],
      [1, T - 162, -112],
    ])
    g.shot = {
      id: 5,
      team: 0,
      depth: 1555,
      turn: -1,
      angle: 0.066,
      call: 'TOP 12',
    }
    g.preview = path(g.shot)
    g.ribbon = []
    // Start sweeping early enough for the unswept draw to break before the rings.
    g.live = replay(g.shot, 406, 45, true, g.ribbon)
    g.stones.push(g.live)
    g.sweeping = true
  } else {
    hang(g, { team: 1, points: 2 })
    g.end = 4
    g.count = 8
    settle(g, [
      [0, T - 19, -25, 190],
      [1, T + 84, 63],
      [0, T + 39, -17],
      [1, T + 97, -58, 205],
      [0, T - 80, 60],
      [1, T - 178, 68, 155],
    ])
    const result = score(g.stones)
    g.measure = result.measure
    g.lastMeasure = 'RED BY ' + g.measure.gap + ' CM'
    hang(g, result)
  }
}
