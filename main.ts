// Assemble the offline contest submission beside its generated dossier.
import {
  cpSync,
  mkdirSync,
  writeFileSync,
  existsSync,
  readdirSync,
  readFileSync,
  lstatSync,
} from 'node:fs'
import { resolve } from 'node:path'
import {
  buildDossier,
  DossierError,
  INDEX_HTML_MAX_BYTES,
} from './vendor/makefun-game.ts'

const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output')
const limits = {
  game_max_files: 993,
  game_path_max_bytes: 1000,
  game_max_bytes: 48 * 1024 ** 2,
  screenshots: { max_bytes: 256 * 1024, max: 4 },
  text_max_bytes: 160 * 1024,
}

function assemble(directory: string) {
  mkdirSync(directory, { recursive: true })
  for (const folder of ['game', 'screenshots']) {
    const source = resolve(import.meta.dirname, folder)
    const target = resolve(directory, folder)
    if (existsSync(source))
      cpSync(source, target, { recursive: true, verbatimSymlinks: true })
    else mkdirSync(target, { recursive: true })
  }
  const dossier = buildDossier(directory, limits)
  writeFileSync(resolve(directory, 'dossier.json'), dossier)
}

// Collect independent diagnostics after the official validator stops.
function diagnostics(directory: string) {
  const issues: string[] = []
  function check(name: string, actual: number, limit: number, unit = 'bytes') {
    if (actual > limit)
      issues.push(name + ' exceeds ' + limit + ' ' + unit + ' (' + actual + ')')
  }
  const game = resolve(directory, 'game')
  const paths = readdirSync(game, { recursive: true, encoding: 'utf8' }).sort()
  check('game/', paths.length, limits.game_max_files, 'entries')
  let bytes = 0
  let index = false
  for (const path of paths) {
    const item = lstatSync(resolve(game, path))
    check(
      'game/' + path,
      Buffer.byteLength(path),
      limits.game_path_max_bytes,
      'path bytes',
    )
    if (item.isDirectory()) continue
    if (!item.isFile()) issues.push('Unsupported game entry ' + path)
    else bytes += item.size
    if (path === 'index.html' && item.isFile()) {
      index = true
      check(path, item.size, INDEX_HTML_MAX_BYTES)
    }
  }
  if (!index) issues.push('Missing game/index.html')
  check('game/', bytes, limits.game_max_bytes)
  const images = readdirSync(resolve(directory, 'screenshots'), {
    withFileTypes: true,
  }).filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
  if (!images.length) issues.push('Missing cover image')
  check('screenshots/', images.length, limits.screenshots.max, 'images')
  for (const image of images) {
    const name = image.name
    check(
      name,
      lstatSync(resolve(image.parentPath, name)).size,
      limits.screenshots.max_bytes,
    )
    if (!/^[a-z0-9_][a-z0-9_.-]{0,127}$/i.test(name))
      issues.push('Invalid screenshot name ' + name)
    const header = readFileSync(resolve(image.parentPath, name)).toString(
      'hex',
      0,
      8,
    )
    if (!header.startsWith('ffd8ff') && header !== '89504e470d0a1a0a')
      issues.push('Expected PNG or JPEG in ' + name)
  }
  return issues.sort()
}

try {
  assemble(destination)
} catch (error) {
  if (!(error instanceof DossierError)) throw error
  console.error('Submission refused:', error.message)
  process.exitCode = 1
  try {
    for (const problem of diagnostics(destination))
      console.error('  ' + problem)
  } catch (failure) {
    console.error('Additional inspection failed', failure)
  }
}
