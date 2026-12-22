// `npm run voice`: sends every English line of every episode to generate.py.
import { spawnSync } from 'node:child_process'
import { cpus } from 'node:os'
import process from 'node:process'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
const { playlist } = await server.ssrLoadModule('/src/episodes/catalog.ts')
const lines = playlist.flatMap(({ path, episode }) =>
  episode.script.cues.map((cue) => ({ path, id: cue.id, seconds: cue.end - cue.start, text: cue.text.en })),
)
await server.close()

// An Intel copy of uv on an Apple chip would pick an Intel Python, and PyTorch no longer supports that.
const appleChip = process.platform === 'darwin' && cpus()[0]?.model.includes('Apple')
const python = appleChip ? ['--python', 'cpython-3.10-macos-aarch64'] : []

const { status, error } = spawnSync('uv', ['run', ...python, '--script', 'tools/voice/generate.py'], {
  input: JSON.stringify(lines),
  stdio: ['pipe', 'inherit', 'inherit'],
})
if (error) process.stderr.write(`Could not start uv: ${error.message}\n`)
process.exit(status ?? 1)
