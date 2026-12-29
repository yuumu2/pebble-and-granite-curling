// Boot the offline rink and advance a fixed-step match with timed score reveals.
import { dt, T, calls } from './config.js'
import { rng } from './rng.js'
import { launch, step, path, moving, speed, friction } from './physics.js'
import { match, player, violation, score, hang } from './rules.js'
import { choose } from './ai.js'
import { bind, gauge } from './input.js'
import { pan } from './camera.js'
import { sheet, streak, clear, c } from './renderer.js'
import { hud } from './scoreboard.js'
import { init, sound, clack } from './audio.js'
import { stage } from './shots.js'
const query = new URLSearchParams(location.search),
  scene = query.get('shot')
const random = rng(Number(query.get('seed') ?? Date.now()))
const g = { ...match(random), cam: 848, time: 0 }
function turn() {
  g.phase = player(g) ? 'think' : 'aim'
  g.timer = 1.3
  g.x = T
  g.y = 0
  g.mouse = false
}
function start() {
  if (g.phase === 'end')
    Object.assign(g, match(random), { measure: null, lastMeasure: null })
  clear()
  turn()
}
function deliver(p) {
  g.before = g.stones.map((s) => ({ ...s }))
  g.live = launch(p)
  g.stones.push(g.live)
  g.shot = p
  g.preview = path(p)
  g.phase = 'run'
}
function stop() {
  g.sweeping = false
  sound(0, false)
  const foul = violation(g.before, g.stones, g.shot.team, g.count)
  if (foul) g.stones = g.before
  g.count++
  g.phase = 'rest'
  g.timer = 1.65
  g.notice = foul
    ? 'FGZ   •   GUARD RESTORED'
    : g.stones.includes(g.live)
      ? 'STONE AT REST'
      : 'OUT OF PLAY'
  if (g.count === 8) {
    g.result = score(g.stones)
    g.measure = g.result.measure
    g.notice = g.result.points
      ? (g.result.team ? 'YELLOW' : 'RED') + ' SCORES ' + g.result.points
      : 'BLANK END'
    if (g.measure) {
      g.timer = 3
      g.lastMeasure = g.measure.gap
        ? (g.result.team ? 'YEL' : 'RED') + ' BY ' + g.measure.gap + ' CM'
        : 'TIED'
    }
  }
}
function tick() {
  g.time += dt
  g.timer -= dt
  pan(g, dt)
  if (g.phase === 'weight') g.power = Math.min(6, g.power + dt * 1.75)
  if (g.phase === 'think' && g.timer <= 0) {
    const p = choose(g)
    p.call = calls[Math.round(gauge(p.depth))]
    deliver(p)
  } else if (g.phase === 'run') {
    const s = g.live,
      v = speed(s)
    const short = s.x + (v * v) / (2 * friction(v * 0.58)) < g.shot.x - 5
    g.sweeping = !!(
      g.stones.includes(s) &&
      v &&
      s.energy > 0.01 &&
      (s.team ? short && !s.hit : g.space || g.mouse)
    )
    if (g.sweeping) streak(s, g.time)
    sound(g.stones.includes(s) ? v : 0, g.sweeping)
    step(g.stones, dt, g.sweeping ? s : null, clack)
    if (!moving(g.stones)) stop()
  } else if (g.phase === 'rest' && g.timer <= 0) {
    if (g.count < 8) turn()
    else {
      hang(g, g.result)
      g.timer = 1.6
    }
  } else if (g.phase === 'break' && g.timer <= 0) {
    g.end++
    g.count = 0
    g.stones = []
    g.measure = null
    clear()
    turn()
  }
}
function draw() {
  sheet(g)
  hud(g)
}
let last = performance.now(),
  acc = 0
function frame(now) {
  acc += Math.min(0.1, (now - last) / 1000)
  last = now
  while (acc >= dt) {
    tick()
    acc -= dt
  }
  draw()
  requestAnimationFrame(frame)
}
if (['start', 'play', 'end', 'takeout'].includes(scene)) {
  stage(g, scene)
  draw()
} else {
  bind(c.canvas, g, start, deliver, init)
  draw()
  requestAnimationFrame(frame)
}
