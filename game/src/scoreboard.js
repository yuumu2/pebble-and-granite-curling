// Draw club score cards, stone racks, delivery controls and docked match panels.
import { box, circle, line, label, stone, c } from './renderer.js'
import { teams, calls } from './config.js'
import { gauge } from './input.js'
const navy = '#12283b',
  cream = '#fff4d9',
  gold = '#f2bf68'
function board(g) {
  box(0, 0, 1280, 117, '#26160965')
  box(328, 9, 462, 99, navy, 8)
  for (let i = 1; i <= 16; i++) label(i, 379 + i * 24, 23, 14, cream)
  for (let j = 0; j < 2; j++) {
    const y = 49 + j * 35
    box(336, y - 15, 47, 30, teams[j], 4)
    label(j ? 'YEL' : 'RED', 359, y, 15, j ? navy : 'white')
    for (let i = 1; i <= 16; i++) {
      const x = 379 + i * 24
      box(x - 11, y - 15, 22, 30, '#ffffff10', 2)
      const end = g.history.findIndex(
        (h) => h.points && h.team === j && h.total === i,
      )
      if (end >= 0) {
        box(x - 11, y - 14, 22, 30, cream, 2)
        label(end + 1, x, y + 3, 21, navy)
        circle(x, y - 10, 2, '#8d7654')
      } else circle(x, y - 8, 2, '#f2bf6855')
    }
    const x = j ? 969 : 16,
      ink = j ? navy : 'white'
    box(x - 4, 6, 303, 104, navy, 9)
    box(x - 1, 9, 297, 67, teams[j], 7)
    label(
      (j ? 'YEL ' : 'RED ') + g.scores[j],
      x + 8,
      44,
      g.scores[j] >= 10 ? 41 : 49,
      ink,
      'Arial',
      'left',
      900,
    )
    if (g.hammer === j) {
      box(x + 167, 26, 115, 34, '#ffda80', 6)
      label('HAMMER', x + 224, 44, 20, navy)
    }
    const n = g.count + (g.phase === 'run' ? 1 : 0)
    const left = 4 - (j === g.hammer ? Math.floor(n / 2) : Math.ceil(n / 2))
    for (let i = 0; i < 4; i++) {
      const u = x + 35 + i * 37
      if (i < left) stone({ x: u, y: 91, team: j }, 0.61)
      else circle(u, 91, 8, '#758ca0')
    }
    label('STONES', x + 233, 92, 14, '#afc2d0')
  }
  box(801, 5, 158, 106, navy, 14)
  const protectedGuards = g.count < 2
  label(g.end === 5 ? 'EXTRA' : 'END', 880, protectedGuards ? 24 : 28,
    24, gold, 'Arial', 'center', 900)
  label(g.end === 5 ? '5' : g.end + '/4', 880, protectedGuards ? 59 : 73,
    protectedGuards ? 43 : 50, cream, 'Arial', 'center', 900)
  if (protectedGuards) {
    box(846, 82, 68, 21, gold, 10)
    label('FGZ', 880, 93, 16, navy)
  }
}
function panel(g) {
  const start = g.phase === 'start'
  c.save()
  c.shadowColor = '#0c233e77'
  c.shadowBlur = 28
  c.shadowOffsetY = 10
  box(32, 143, 480, 526, navy, 20)
  c.restore()
  c.strokeStyle = gold
  c.lineWidth = 1.5
  c.beginPath()
  c.roundRect(43, 154, 458, 504, 14)
  c.stroke()
  label('N O R T H W I N D    C U R L I N G    C L U B', 272, 186, 15, gold)
  if (start) {
    for (const side of [-1, 1]) {
      line(272 - side * 30, 262, 272 + side * 30, 207, gold, 5)
      c.save()
      c.translate(272 + side * 30, 207)
      c.rotate(side * 0.8)
      box(-13, -5, 26, 10, cream, 2)
      c.restore()
    }
    stone({ x: 272, y: 250, team: 0 }, 0.95)
    label('Pebble & Granite', 272, 309, 51, cream, 'Georgia')
    line(79, 351, 465, 351, '#b49560')
    ;[
      ['AIM', 'Move the mouse'],
      ['THROW', 'Hold to set weight • Release'],
      ['SWEEP', 'Space or hold mouse'],
    ].forEach(([key, desc], i) => {
      label(key, 75, 381 + i * 35, 16, gold, 'Arial', 'left')
      label(desc, 166, 381 + i * 35, 19, cream, 'Arial', 'left', 500)
    })
    label('Q / E or right-click turns the handle', 272, 485, 17, '#bdd2df')
    label(
      (g.hammer ? 'Yellow' : 'Red') + ' won the flip and holds hammer',
      272,
      522,
      19,
      gold,
    )
    label('FGZ protects opposing guards for two throws', 272, 550, 16, cream)
  } else {
    label('FINAL  •  SHEET 4', 272, 238, 20, cream)
    const [r, y] = g.scores
    label(
      (r === y ? 'DRAW' : r > y ? 'RED WINS' : 'YEL WINS') + ' ' + r + '–' + y,
      272,
      299,
      43,
      cream,
      'Georgia',
    )
    const cols = ['END', ...g.history.map((_, i) => i + 1), 'TOT']
    cols.forEach((v, i) => {
      const x = 100 + (i * 340) / (cols.length - 1)
      label(v, x, 366, 17, gold)
      for (let j = 0; j < 2; j++)
        label(
          i === 0
            ? j
              ? 'YEL'
              : 'RED'
            : i === cols.length - 1
              ? g.scores[j]
              : g.history[i - 1].team === j
                ? g.history[i - 1].points
                : 0,
          x,
          408 + j * 44,
          23,
          i ? cream : teams[j],
        )
    })
    line(73, 385, 470, 385, gold)
    if (g.lastMeasure)
      label('LAST MEASURE   •   ' + g.lastMeasure, 272, 524, 19, gold)
  }
  box(75, 579, 394, 60, teams[0], 10)
  label(start ? 'PLAY' : 'REMATCH', 272, 610, 27, 'white')
}
export function hud(g) {
  board(g)
  if (['start', 'end'].includes(g.phase)) return panel(g)
  const turn =
    (g.phase === 'run' ? g.shot.turn : g.turn) > 0 ? '↻ IN-TURN' : '↺ OUT-TURN'
  if (g.phase === 'weight') {
    box(209, 564, 862, 89, navy, 18)
    for (let i = 0; i < 7; i++)
      label(
        calls[i],
        280 + 120 * i,
        590,
        17,
        Math.round(g.power) === i ? gold : cream,
      )
    box(280, 616, 720, 10, '#496273', 5)
    box(280, 616, g.power * 120, 10, teams[0], 5)
    box(278 + gauge(g.x) * 120, 608, 4, 26, gold)
    return
  }
  let msg =
    g.phase === 'aim'
      ? 'RED  •  ' + calls[Math.round(gauge(g.x))] + '  ·  ' + turn
      : g.phase === 'think'
        ? 'YELLOW   •   AIMING'
        : g.notice
  if (g.phase === 'run') msg = g.shot.call + '   ·   ' + turn
  const showBar = g.sweeping || g.impact
  const extra = g.impact ? 32 : 0
  box(386 - extra, 607, 508 + 2 * extra, 54, navy, 27)
  label(msg, 640 - (showBar ? 107 : 0), 635, 21, cream)
  if (showBar) {
    const fill = g.impact ? gauge(g.shot.depth) / (calls.length - 1) : g.live.energy
    label('·', 665 + extra, 635, 21, cream)
    label('WEIGHT', 712 + extra, 635, 15, gold)
    box(756 + extra, 630, 115, 9, '#4c6271', 5)
    box(756 + extra, 630, 115 * fill, 9, gold, 5)
  }
}
