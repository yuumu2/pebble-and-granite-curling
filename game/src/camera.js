// Follow the active delivery with a horizontal easing pan.
export function pan(g, dt) {
  const target = ['aim', 'weight', 'think'].includes(g.phase)
    ? -110
    : g.phase === 'run'
      ? Math.min(848, Math.max(-110, g.live.x - 395))
      : 848
  g.cam += (target - g.cam) * (1 - Math.exp(-dt * 6))
}
