// Sheet dimensions in world pixels, delivery calls and ice constants.
export const T = 1780,
  H = 1050,
  B = T + 225,
  R = 20,
  W = 260,
  mid = 412,
  dt = 1 / 120
export const rings = [225, 150, 75, 19],
  ice = '#dce8f0',
  granite = '#3a3d42',
  teams = ['#df233d', '#ffbf19']
export const calls = [
  'GUARD',
  'TOP 12',
  'TEE',
  'BACK 12',
  'HACK',
  'CONTROL',
  'PEEL',
]
export const depths = [1270, 1555, T, 1950, 2260, 3000, 4100]
export const drag = 155,
  curl = 14500,
  bounce = 0.88
