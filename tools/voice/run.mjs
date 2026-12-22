// `npm run voice` makes the English voice, `npm run voice -- tr` the Turkish one: it sends every line of every episode to Python.
import { spawnSync } from 'node:child_process'
import { cpus } from 'node:os'
import process from 'node:process'
import { createServer } from 'vite'

const lang = process.argv[2] ?? 'en'
const tool = { en: 'generate.py', tr: 'turkish.py' }[lang]
if (!tool) {
  process.stderr.write(`There is no voice for "${lang}". Use en or tr.\n`)
  process.exit(1)
}

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
const { playlist } = await server.ssrLoadModule('/src/episodes/catalog.ts')
const lines = playlist.flatMap(({ path, episode }) =>
  episode.script.cues.map((cue) => ({ path, id: cue.id, seconds: cue.end - cue.start, text: cue.text[lang] })),
)
await server.close()

// An Intel copy of uv on an Apple chip would pick an Intel Python, and PyTorch and MLX no longer support that.
const appleChip = process.platform === 'darwin' && cpus()[0]?.model.includes('Apple')
const python = appleChip ? ['--python', `cpython-${lang === 'en' ? '3.10' : '3.12'}-macos-aarch64`] : []

const { status, error } = spawnSync('uv', ['run', ...python, '--script', `tools/voice/${tool}`], {
  input: JSON.stringify(lines),
  stdio: ['pipe', 'inherit', 'inherit'],
})
if (error) process.stderr.write(`Could not start uv: ${error.message}\n`)
process.exit(status ?? 1)
