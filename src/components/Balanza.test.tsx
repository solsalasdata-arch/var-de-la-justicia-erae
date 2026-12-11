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
