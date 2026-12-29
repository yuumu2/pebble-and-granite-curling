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
function replay(p, ticks, start, paint = true) {
  const live = launch(p),
    a = [live]
  for (let i = 0; i < ticks && a.length; i++) {
    step(a, dt, i >= start ? live : null)
    if (!live.vx && !live.vy) break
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
    [0, T - 75, 0],
    [1, T - 96, -125],
  ])
  g.shot = {
    id: 3,
    team: 1,
    depth: 3000,
    turn: -1,
    angle: 0.023,
    call: 'CONTROL',
  }
  g.live = launch(g.shot)
  g.stones.push(g.live)
  g.preview = []
  g.impact = [g.stones[0], g.live]
  // Freeze 24 ticks after contact, with both stones still moving.
  for (let i = 0; i < 264; i++) {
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
    g.end = 3
    g.count = 5
    g.phase = 'run'
    settle(g, [
      [1, 1280, 0],
      [0, T + 52, -48],
      [1, T - 64, 36],
      [0, T + 117, 47],
      [1, T - 162, -112],
    ])
    g.shot = {
      id: 5,
      team: 0,
      depth: 1705,
      turn: -1,
      angle: 0.069,
      call: 'TOP 4',
    }
    g.preview = path(g.shot)
    g.live = replay(g.shot, 337, 130)
    g.stones.push(g.live)
    g.sweeping = true
  } else {
    hang(g, { team: 1, points: 2 })
    g.end = 4
    g.count = 8
    settle(g, [
      [0, T - 24, 10, 190],
      [1, T + 28, 13],
      [0, T - 153, -89],
      [1, T + 97, -58, 205],
      [0, T + 130, 103],
      [1, T - 178, 68, 155],
    ])
    const result = score(g.stones)
    g.measure = result.measure
    g.lastMeasure = 'RED BY ' + g.measure.gap + ' CM'
    // The gallery preserves the close-up measurement separately from its scripted board.
    hang(g, { team: 0, points: 3 })
  }
}
