import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import Balanza from './Balanza'

vi.mock('../hooks/useMediaFlags', () => ({
  hasWebGL: () => false,
  useInView: () => ({ ref: null, inView: false, seen: false }),
  useReducedMotion: () => true,
}))

afterEach(cleanup)

it('deja revisar el desglose y sustraer el puntaje sin WebGL', () => {
  const score = (value: string) => screen.getByRole('img', { name: new RegExp(`Puntaje activo ${value}`) })
  render(<Balanza />)
  expect(score('0,89')).toBeTruthy()
  expect(screen.getByText('35%')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Sin el dato erróneo' }))
  expect(score('0,58')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Prueba de sustracción' }))
  expect(score('0,00')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Puntaje completo' }))
  expect(score('0,89')).toBeTruthy()
})

it('permite quitar y volver a incluir una variable individual sin WebGL', () => {
  render(<Balanza />)
  const factor = screen.getByRole('button', { name: /Código postal \/ territorio/ })
  const scale = screen.getByRole('img', { name: /Balanza de la justicia/ })
  fireEvent.click(factor)
  expect(factor.getAttribute('aria-pressed')).toBe('false')
  expect(scale.getAttribute('aria-label')).toContain('0,67')
  fireEvent.click(factor)
  expect(factor.getAttribute('aria-pressed')).toBe('true')
  expect(scale.getAttribute('aria-label')).toContain('0,89')
})
