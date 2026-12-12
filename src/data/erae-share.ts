import { pillars } from './erae'

export const reviewAnchor = 'revision-erae'
const prefix = `#${reviewAnchor}?checks=v1.`
const keys = pillars.flatMap(({ id, checks }) => checks.map((_, i) => `${id}-${i}`))

export function readChecklist(hash: string): Record<string, boolean> | null {
  if (!hash.startsWith(prefix)) return null
  const bits = hash.slice(prefix.length)
  if (bits.length !== keys.length || /[^01]/.test(bits)) return null
  return Object.fromEntries(keys.flatMap((key, i) => bits[i] === '1' ? [[key, true]] : []))
}

export function checklistHash(checked: Record<string, boolean>) {
  return prefix + keys.map((key) => checked[key] ? '1' : '0').join('')
}
