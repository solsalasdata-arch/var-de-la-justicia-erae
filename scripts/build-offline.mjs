import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = new URL('../dist/', import.meta.url)
const pages = new Map(['/', '/en/', '/pt/'].map((path) => [path.slice(1) + 'index.html', path]))
const files = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => relative(fileURLToPath(dist), resolve(entry.parentPath, entry.name)).split(sep).join('/'))
  .filter((path) => !path.startsWith('.vite/') && path !== 'offline.js')
  .sort()
const version = createHash('sha256')
for (const path of files) {
  version.update(path).update(await readFile(new URL(path, dist)))
}
const worker = await readFile(new URL('./offline-worker.js', import.meta.url), 'utf8')
version.update(worker)
const resources = files.map((path) => pages.get(path) ?? '/' + path)
await writeFile(new URL('offline.js', dist), `const cacheName = "erae-offline-${version.digest('hex').slice(0, 16)}"\nconst paths = new Set(${JSON.stringify(resources)})\n${worker}`)
