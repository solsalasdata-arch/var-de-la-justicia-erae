import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { LocaleContext, useTranslation } from './i18n'
import messages from './messages.en'
import { readTeacherMode, teacherKey } from './teacher'

function Example() {
  const t = useTranslation()
  return <p>{t('El algoritmo marca {0} / 1,00 — riesgo elevado', '0.89')}</p>
}

test('localizes a message with a changing score', () => {
  render(<LocaleContext.Provider value={{ locale: 'en', messages }}><Example /></LocaleContext.Provider>)
  expect(screen.getByText('The algorithm signals 0.89 / 1.00 — high risk')).toBeTruthy()
})

test('restores teaching mode only when explicitly enabled', () => {
  try {
    localStorage.removeItem(teacherKey)
    expect(readTeacherMode()).toBe(false)
    localStorage.setItem(teacherKey, 'on')
    expect(readTeacherMode()).toBe(true)
    localStorage.setItem(teacherKey, 'off')
    expect(readTeacherMode()).toBe(false)
  } finally {
    localStorage.removeItem(teacherKey)
  }
})
