// Paint the textured sheet, rotating granite, running paths and persistent sweep marks.
import { T, H, B, R, W, mid, rings, ice, granite } from './config.js'
import { rng } from './rng.js'
import { path, launch } from './physics.js'
import { aim } from './ai.js'
export const c = document.querySelector('canvas').getContext('2d')
export function box(x, y, w, h, color, r = 0, k = c) {
  k.fillStyle = color
  k.beginPath()
  k.roundRect(x, y, w, h, r)
  k.fill()
}
export function circle(x, y, r, color, k = c) {
  k.fillStyle = color
  k.beginPath()
  k.arc(x, y, r, 0, 7)
  k.fill()
}
export function line(x, y, u, v, color, w = 1, k = c) {
  k.strokeStyle = color
  k.lineWidth = w
  k.beginPath()
  k.moveTo(x, y)
  k.lineTo(u, v)
  k.stroke()
}
export function label(
  s,
  x,
  y,
  size,
  color = 'white',
  font = 'Arial',
  align = 'center',
  weight = 800,
) {
  c.font = weight + ' ' + size + 'px ' + font
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(s, x, y)
}
function layer() {
  const b = document.createElement('canvas')
  b.width = 2500
  b.height = 720
  return b.getContext('2d')
}
const base = layer(),
  marks = layer(),
  random = rng(44)
export function clear() {
  marks.clearRect(0, 0, 2500, 720)
}
export function streak(s, t) {
  const x = s.x + 200 + 33,
    y = mid + s.y
  for (let i = -2; i <= 2; i++) {
    const offset = i * 7 + 2.5 * Math.sin(t * 32)
    line(x - 7, y + offset, x + 5, y + offset + 1, '#f8fdff88', 1.5, marks)
  }
}
function surface(k) {
  box(0, 0, 2500, 720, '#874629', 0, k)
  for (let i = 0; i < 8500; i++) {
    const x = random() * 2500,
      y = random() * 720
    line(
      x,
      y,
      x + random() * 220,
      y + random() * 3,
      random() < 0.5 ? '#ffcb7940' : '#37180f45',
      random() * 3,
      k,
    )
  }
  for (let x = 0; x < 2500; x += 310) line(x, 0, x, 720, '#482315', 3, k)
  k.translate(200, mid)
  box(-200, -W, 2500, W * 2, ice, 0, k)
  rings.forEach((r, i) =>
    circle(T, 0, r, ['#386ca4', '#f9fcff', '#cf4050', '#fff'][i], k),
  )
  for (const x of [T, B, 0]) line(x, -W, x, W, '#273d51aa', 2, k)
  line(-200, 0, 2300, 0, '#27445d99', 2, k)
  line(H, -W, H, W, '#b52e42', 4, k)
  line(255, -W, 255, W, '#b52e42', 4, k)
  circle(T, 0, 5, '#11283e', k)
  for (let i = 0; i < 95000; i++) {
    const x = random() * 2500 - 200,
      y = random() * 520 - W
    k.fillStyle = random() < 0.52 ? '#ffffff48' : '#21466718'
    k.fillRect(x, y, random() * 2, 1.5)
  }
  for (let i = 0; i < 1400; i++) {
    const x = random() * 2400 - 200,
      y = random() * 520 - W
    line(x, y, x + random() * 155, y + random() * 35 - 18, '#ffffff24', 0.8, k)
  }
  for (const side of [-1, 1]) {
    const y = W * side,
      shade = k.createLinearGradient(0, y, 0, y - side * 32)
    shade.addColorStop(0, '#19374c55')
    shade.addColorStop(1, '#24455d00')
    box(-200, side > 0 ? y - 32 : y, 2500, 32, shade, 0, k)
    line(-200, y, 2300, y, '#432412', 6, k)
    line(-200, y + side * 6, 2300, y + side * 6, '#f2b878', 4, k)
  }
  for (const y of [-26, 26]) box(-12, y - 16, 18, 32, '#293947', 5, k)
}
surface(base)
const handleColors = ['#ff2446', '#ffce17']
export function stone(s, scale = 1) {
  c.save()
  c.translate(s.x, s.y)
  c.scale(scale, scale)
  c.shadowColor = '#10273999'
  c.shadowBlur = 7
  c.shadowOffsetY = 5
  circle(0, 0, R, '#080f19')
  c.shadowColor = 'transparent'
  const grad = c.createLinearGradient(-10, -20, 10, 20)
  ;['#fff', '#dae7ed', '#738492', '#414f59', '#c4d0d8'].forEach((v, i) =>
    grad.addColorStop(i / 4, v),
  )
  circle(0, 0, 18, grad)
  circle(0, 0, 15.5, granite)
  c.rotate(s.rot || 0)
  circle(0, -1, 13, handleColors[s.team])
  circle(0, -1, 9, s.team ? '#bf7800' : '#a1102d')
  box(-15, -4, 30, 12, '#150d17aa', 6)
  box(-15, -7, 30, 12, handleColors[s.team], 6)
  box(-12, -6, 24, 3, s.team ? '#fff8ad' : '#ff93a1', 2)
  c.restore()
}
function brushes(s, t, scale = 0.75) {
  for (const side of [-1, 1]) {
    c.save()
    c.translate(s.x + 36 + side * 7, s.y + side * 15 + 10 * Math.sin(t * 32))
    c.scale(scale, scale)
    c.rotate(-side * 0.34)
    line(0, 0, 0, side * 95, '#132435', 7)
    line(-1, 0, -1, side * 95, '#a9c2d1', 2)
    box(-5, side * 80 - 10, 10, 22, '#c52238', 3)
    box(-9, -17, 18, 34, '#172838', 5)
    box(-7, -14, 14, 28, '#f7faf7', 3)
    box(-5, -12, 10, 24, '#df2940', 2)
    c.restore()
  }
}
function arrow(s, offset) {
  c.save()
  c.translate(s.x, s.y)
  c.rotate(Math.atan2(s.vy, s.vx))
  c.beginPath()
  c.moveTo(offset, 0)
  c.lineTo(offset - 17, -10)
  c.lineTo(offset - 13, 0)
  c.lineTo(offset - 17, 10)
  c.closePath()
  c.lineWidth = 3
  c.strokeStyle = '#fff'
  c.stroke()
  c.fillStyle = '#12283b'
  c.fill()
  c.restore()
}
export function sheet(g) {
  const zoom = g.zoom ?? 1
  // Keep rail lettering at broadcast size while the camera crops the ice.
  c.drawImage(base.canvas, -200 - Math.min(g.cam, 1000), 0)
  label('FGZ', (H + 150 - g.cam) * zoom, mid + 284, 20, '#ffedc7', 'Georgia')
  label('4', (T - g.cam) * zoom, mid - 278, 30, '#fff3cc', 'Georgia')
  label('N O R T H W I N D   •   S H E E T   4', (T - g.cam) * zoom, mid + 284, 15, '#ffe5bf')
  c.save()
  if (zoom !== 1) {
    c.beginPath()
    c.rect(0, mid - W, 1280, 2 * W)
    c.clip()
    c.translate(0, mid)
    c.scale(zoom, zoom)
    c.translate(0, -mid)
    c.drawImage(base.canvas, -200 - g.cam, 0)
  }
  c.globalAlpha = g.phase === 'end' ? 0.19 : g.ribbon ? 1 : g.impact ? 0.88 : 0.5
  c.drawImage(marks.canvas, -200 - g.cam, 0)
  c.globalAlpha = 1
  c.translate(-g.cam, mid)
  if (g.phase === 'start') {
    for (let i = 0; i < 8; i++)
      stone({
        x: T + 244 + (i % 2) * 45,
        y: -69 + Math.floor(i / 2) * 46,
        team: i % 2,
        rot: 0.4,
      })
  }
  if (g.ribbon) {
    // Trace the actual delivery with a cool wet edge and a specular centre.
    c.save()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    for (const [x, y] of g.ribbon) c.lineTo(x, y)
    for (const [width, color] of [[22, '#1e688955'], [17, '#9ee1f5'], [10, '#f8fdff']]) {
      c.lineWidth = width
      c.strokeStyle = color
      c.stroke()
    }
    c.restore()
  }
  const aiming = ['aim', 'weight'].includes(g.phase)
  let preview = g.preview
  if (aiming) {
    const angle = aim(g.x, g.y, g.turn)
    preview = path({ depth: g.x, turn: g.turn, angle })
    stone(launch({ turn: g.turn }))
    const x = g.cam + 80 + ((g.x - 1270) / 680) * 1080
    line(x, g.y, x + 48, g.y - 85, '#203b51', 6)
    box(x - 18, g.y - 6, 36, 12, '#c5253a', 4)
  }
  if (aiming || g.phase === 'run') {
    let prevX = -Infinity, prevY = 0
    for (const [x, y] of preview) {
      // Space dots along the bend so the end of the curl stays visible.
      if (g.ribbon ? Math.hypot(x - prevX, y - prevY) < 14 : x - prevX < 13) continue
      prevX = x
      prevY = y
      c.globalAlpha = aiming ? Math.max(0.16, 0.75 - x / 1900) : 0.82
      if (g.ribbon) circle(x, y, 4.7, '#f8fdff')
      circle(x, y, g.ribbon ? 3.4 : 3, '#163953')
    }
    c.globalAlpha = 1
  }
  if (g.phase === 'run' && g.stones.includes(g.live)) {
    if (g.impact) {
      const s = g.impact
      c.save()
      c.translate(s.x, s.y)
      c.rotate(Math.atan2(s.vy, s.vx))
      const length = 140
      c.shadowColor = '#25466585'
      c.shadowBlur = 5
      c.shadowOffsetY = 2
      const sheen = c.createLinearGradient(-length, 0, -15, 0)
      sheen.addColorStop(0, '#f8fdff00')
      sheen.addColorStop(1, '#f8fdffdf')
      line(-length, 0, -12, 0, sheen, 13)
      line(-length + 7, -10, -12, -10, sheen, 3)
      line(-length + 12, 10, -12, 10, sheen, 3)
      c.restore()
    } else {
      const s = g.live
      line(s.x, s.y, s.x - s.vx * 0.15, s.y - s.vy * 0.15, '#ffffff44', 12)
      if (g.sweeping) arrow(s, 69)
    }
  }
  for (const s of g.stones) stone(s)
  if (g.phase === 'run' && g.stones.includes(g.live)) {
    if (g.sweeping) brushes(g.live, g.time, g.ribbon ? 0.87 : 0.75)
  }
  if (g.measure) {
    const { last, other, gap } = g.measure
    c.save()
    c.shadowColor = '#201600b0'
    c.shadowBlur = 3
    c.shadowOffsetY = 1
    for (const s of [last, other]) {
      c.beginPath()
      c.arc(s.x, s.y, R + 3, 0, Math.PI * 2)
      c.strokeStyle = '#fff6d7'
      c.lineWidth = 2.5
      c.stroke()
      // Touch the rim tangentially so close stones still leave visible divider legs.
      const dx = s.x - T
      const d = Math.hypot(dx, s.y)
      const tangent = d > R ? Math.asin(R / d) : 0
      const angle = Math.atan2(s.y, dx) - (dx < 0 ? -1 : 1) * tangent
      const length = d > R ? Math.sqrt(d * d - R * R) : d + R
      const x = T + Math.cos(angle) * length,
        y = Math.sin(angle) * length
      c.beginPath()
      c.moveTo(T, 0)
      c.quadraticCurveTo((T + x) / 2, y / 2 + 14, x, y)
      c.lineWidth = 8
      c.strokeStyle = '#573807cc'
      c.stroke()
      c.lineWidth = 5
      c.strokeStyle = '#ffca5c'
      c.stroke()
    }
    circle(T, 0, 2.5, '#ffe19a')
    c.restore()
    box(T - 89, -109, 178, 36, '#162e43', 8)
    label(
      gap ? (last.team ? 'YEL' : 'RED') + ' BY ' + gap + ' CM' : 'TIED',
      T,
      -90,
      19,
      '#ffda83',
    )
  }
  c.restore()
}
