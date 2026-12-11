import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import Prologue from './Prologue'

vi.mock('../data/caso', () => ({
  displayedScore: '0,58',
  fullScore: { total: 58 },
}))

afterEach(cleanup)

it('dibuja una sola barra destacada con la altura del puntaje mostrado', () => {
  const { container } = render(<Prologue />)

  expect(screen.getByText('0,58 / 1,00')).toBeTruthy()
  const highlighted = container.querySelectorAll<HTMLElement>('[aria-hidden="true"] > .animate-blink.bg-alert')
  expect(highlighted).toHaveLength(1)
  expect(highlighted[0].style.height).toBe('58%')
})
