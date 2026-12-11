import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json'))
const initial = new Set()
const deferred = new Set()
const english = new Set()
const byFile = new Map(Object.entries(manifest).map(([key, entry]) => [`/${entry.file}`, key]))

function collect(key, group) {
  if (group.has(key)) return
  group.add(key)
  for (const dependency of manifest[key].imports ?? []) collect(dependency, group)
}

for (const path of ['dist/index.html', 'dist/en/index.html']) {
  const html = readFileSync(path, 'utf8')
  for (const [, file] of html.matchAll(/<script type="module"[^>]* src="([^"]+)"/g)) {
    const key = byFile.get(file)
    if (!key) throw new Error(`Missing bundle manifest entry for ${file}`)
    collect(key, initial)
  }
}
if (!initial.size) throw new Error('Missing initial JavaScript')

for (const [key, entry] of Object.entries(manifest)) {
  if (key === 'src/messages.en.ts') collect(key, english)
  else if (entry.isDynamicEntry) collect(key, deferred)
}

console.log('| JavaScript | Bytes | Bytes gzip |\n| --- | ---: | ---: |')
for (const [label, keys] of [
  ['Inicial compartido', initial],
  ['Diccionario inglés', [...english].filter((key) => !initial.has(key))],
  ['3D diferido (sin duplicar inicial)', [...deferred].filter((key) => !initial.has(key))],
]) {
  const files = [...new Set([...keys].map((key) => manifest[key].file))].map((file) => readFileSync(`dist/${file}`))
  console.log(`| ${label} | ${files.reduce((total, file) => total + file.length, 0)} | ${files.reduce((total, file) => total + gzipSync(file).length, 0)} |`)
}
