// Translate pointer and keyboard gestures into broom, weight and brush controls.
import { T, mid, depths, calls } from './config.js'
import { aim } from './ai.js'
export const gauge = (d) =>
  depths
    .slice(1)
    .reduce(
      (v, b, i) =>
        v + Math.max(0, Math.min(1, (d - depths[i]) / (b - depths[i]))),
      0,
    )
export function bind(canvas, g, start, deliver, audio) {
  function move(e) {
    const b = canvas.getBoundingClientRect()
    const x = ((e.clientX - b.left) * 1280) / b.width,
      y = ((e.clientY - b.top) * 720) / b.height
    if (g.phase === 'aim') {
      g.x = 1270 + Math.max(0, Math.min(1, (x - 80) / 1080)) * 680
      g.y = Math.max(-220, Math.min(220, y - mid))
    }
    return { x, y }
  }
  function toggle() {
    if (g.phase === 'aim') g.turn *= -1
  }
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onpointermove = move
  canvas.onpointerdown = (e) => {
    audio()
    const { x, y } = move(e)
    if (e.button === 2) return toggle()
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    if (
      ['start', 'end'].includes(g.phase) &&
      x > 70 &&
      x < 465 &&
      y > 566 &&
      y < 646
    )
      return start()
    if (g.phase === 'aim') {
      g.phase = 'weight'
      g.power = 0
    } else if (g.phase === 'run') g.mouse = true
  }
  canvas.onpointerup = () => {
    g.mouse = false
    if (g.phase !== 'weight') return
    const i = Math.min(5, Math.floor(g.power)),
      depth = depths[i] + (g.power - i) * (depths[i + 1] - depths[i])
    deliver({
      team: 0,
      depth,
      turn: g.turn,
      angle: aim(g.x, g.y, g.turn),
      id: g.count,
      call: calls[Math.round(g.power)],
    })
  }
  window.onkeydown = (e) => {
    if (e.code === 'Space') {
      e.preventDefault()
      g.space = true
    }
    if (!e.repeat && ['KeyQ', 'KeyE'].includes(e.code)) toggle()
    if (e.key === 'Escape' && g.phase === 'weight') g.phase = 'aim'
  }
  window.onkeyup = (e) => {
    if (e.code === 'Space') g.space = false
  }
  window.onblur = () => {
    g.space = g.mouse = false
    if (g.phase === 'weight') g.phase = 'aim'
  }
}
