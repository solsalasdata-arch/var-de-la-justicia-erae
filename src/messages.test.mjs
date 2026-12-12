import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import ts from 'typescript'
import { expect, test } from 'vitest'
import { defenseFacts, mateoProfile, prosecutionGrounds, scoreFactors, technicalGaps } from './data/caso'
import { norms, pillars, precedents } from './data/erae'
import { questions } from './data/assessment'
import en from './messages.en'
import pt from './messages.pt'

test.each([['en', en], ['pt', pt]])('the %s catalog covers Spanish source keys without orphan keys or changed placeholders', (_, messages) => {
  const literals = new Set()
  const required = new Set([
    ...questions.flatMap(({ prompt, options, feedback }) => [prompt, ...options, feedback]),
    ...defenseFacts,
    ...mateoProfile.flatMap(({ k, v }) => [k, v]),
    ...technicalGaps.flatMap(({ k, v }) => [k, v]),
    ...prosecutionGrounds.map(({ label }) => label),
    ...scoreFactors.flatMap(({ label, shortLabel, detail }) => [label, shortLabel, detail]),
    ...pillars.flatMap(({ title, tagline, summary, checks, question }) => [title, title.replace('Revisabilidad ', ''), tagline, summary, ...checks, question]),
    ...precedents.flatMap(({ court, topic, summary, takeaway }) => [court, topic, summary, takeaway]),
    ...norms.flatMap(({ id, detail }) => id === 'cn18' ? [] : [detail]),
    ...norms.filter(({ id }) => id === 'ley27785').map(({ scope }) => scope),
  ])
  for (const file of readdirSync('src', { recursive: true }).map(String)) {
    if (!/\.tsx?$/.test(file) || file.includes('.test.') || /^messages\.[a-z]+\.ts$/.test(file)) continue
    const source = ts.createSourceFile(file, readFileSync(resolve('src', file), 'utf8'), ts.ScriptTarget.Latest, true)
    const visit = (node) => {
      if (ts.isStringLiteralLike(node)) literals.add(node.text)
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 't') {
        const [key] = node.arguments
        if (key && ts.isStringLiteralLike(key)) required.add(key.text)
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  const placeholders = (text) => [...new Set(text.match(/\{\d+\}/g))].sort()
  expect({
    missing: [...required].filter((key) => !Object.prototype.hasOwnProperty.call(messages, key)),
    extra: Object.keys(messages).filter((key) => !literals.has(key)),
    invalid: Object.entries(messages).filter(([key, value]) => !value.trim() || placeholders(key).join() !== placeholders(value).join()).map(([key]) => key),
  }).toEqual({ missing: [], extra: [], invalid: [] })
})
