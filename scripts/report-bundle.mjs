import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json'))
const initial = new Set()
const deferred = new Set()

function collect(key, group) {
  if (group.has(key)) return
  group.add(key)
  for (const dependency of manifest[key].imports ?? []) collect(dependency, group)
}

for (const [key, entry] of Object.entries(manifest)) {
  if (entry.isEntry) collect(key, initial)
  if (entry.isDynamicEntry) collect(key, deferred)
}

console.log('| JavaScript | Bytes | Bytes gzip |\n| --- | ---: | ---: |')
for (const [label, keys] of [['Inicial', initial], ['3D diferido (sin duplicar inicial)', [...deferred].filter((key) => !initial.has(key))]]) {
  const files = [...new Set([...keys].map((key) => manifest[key].file))].map((file) => readFileSync(`dist/${file}`))
  console.log(`| ${label} | ${files.reduce((total, file) => total + file.length, 0)} | ${files.reduce((total, file) => total + gzipSync(file).length, 0)} |`)
}
