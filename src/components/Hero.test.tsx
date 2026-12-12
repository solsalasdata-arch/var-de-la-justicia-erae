import { useEffect } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import Hero from './Hero'

vi.mock('../hooks/useMediaFlags', () => ({
  hasWebGL: () => true,
  useInView: () => ({ ref: null, inView: true }),
  useReducedMotion: () => false,
}))

vi.mock('./three/BallScene', () => ({
  default: function Scene({ spin, onReady }: { spin: boolean; onReady: () => void }) {
    useEffect(onReady, [onReady])
    return <div>{spin ? 'Giro automático' : 'Sin giro automático'}</div>
  },
}))

afterEach(cleanup)

it('mantiene pausado el giro automático al volver a 0° y lo reinicia al reabrir la escena', async () => {
  render(<Hero />)
  const open = () => fireEvent.click(screen.getByRole('button', { name: 'Ver pelota en 3D' }))
  open()
  expect(await screen.findByText('Giro automático')).toBeTruthy()

  fireEvent.click(await screen.findByRole('button', { name: 'Girar pelota a la derecha' }))
  expect(screen.getByText('Ángulo: 90°')).toBeTruthy()
  expect(screen.getByText('Sin giro automático')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Girar pelota a la izquierda' }))
  expect(screen.getByText('Ángulo: 0°')).toBeTruthy()
  expect(screen.getByText('Sin giro automático')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Volver a la imagen' }))
  open()
  expect(await screen.findByText('Giro automático')).toBeTruthy()
})
