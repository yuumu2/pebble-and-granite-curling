// Generate slide rumble, contact clack and brush hiss on first interaction.
let ctx, slide, hiss
function noise(freq) {
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    amp = ctx.createGain()
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = b.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  src.buffer = b
  src.loop = true
  filter.type = 'bandpass'
  filter.frequency.value = freq
  amp.gain.value = 0
  src.connect(filter).connect(amp).connect(ctx.destination)
  src.start()
  return amp.gain
}
export function init() {
  if (!ctx) {
    ctx = new AudioContext()
    slide = noise(180)
    hiss = noise(4800)
  }
  ctx.resume()
}
export function sound(v, sweep) {
  if (ctx) {
    slide.setTargetAtTime(v / 3100, ctx.currentTime, 0.05)
    hiss.setTargetAtTime(sweep ? 0.07 : 0, ctx.currentTime, 0.025)
  }
}
export function clack() {
  if (ctx) {
    const o = ctx.createOscillator(),
      a = ctx.createGain(),
      t = ctx.currentTime
    o.type = 'triangle'
    o.frequency.value = 920
    o.frequency.exponentialRampToValueAtTime(240, t + 0.05)
    a.gain.value = 0.3
    a.gain.exponentialRampToValueAtTime(0.001, t + 0.09)
    o.connect(a).connect(ctx.destination)
    o.start()
    o.stop(t + 0.1)
  }
}
