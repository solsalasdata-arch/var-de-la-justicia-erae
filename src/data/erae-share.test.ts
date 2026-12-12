import { expect, test } from 'vitest'
import { checklistHash, readChecklist } from './erae-share'

test('preserves checked criteria while excluding unknown keys', () => {
  expect(readChecklist(checklistHash({ 'tecnica-0': true, 'judicial-4': true, other: true })))
    .toEqual({ 'tecnica-0': true, 'judicial-4': true })
  expect(readChecklist(checklistHash({}))).toEqual({})
})

test('rejects unknown versions, malformed flags and incorrect lengths', () => {
  const hash = checklistHash({})
  for (const invalid of ['', '#erae', '#revision-erae?checks=v1.111', hash + '0', hash.replace('v1.', 'v2.'), hash.slice(0, -1) + 'x']) {
    expect(readChecklist(invalid)).toBeNull()
  }
})
