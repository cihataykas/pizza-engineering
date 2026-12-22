// The last step of `npm run build`: writes the pages of src/pages.ts, the sitemap and robots.txt into dist/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
const { makePages } = await server.ssrLoadModule('/src/pages.ts')
const files = await makePages(readFileSync('dist/index.html', 'utf8'))
await server.close()
for (const [name, text] of files) {
  const file = join('dist', name)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}
process.stdout.write(`${files.size} pages\n`)
