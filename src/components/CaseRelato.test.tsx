import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CaseRelato from './CaseRelato'

const controls = () => within(screen.getByRole('group', { name: 'Controles del relato' }))
const press = (name: string) => fireEvent.click(controls().getByRole('button', { name }))
const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const plays = () => within(screen.getByRole('list', { name: 'Relato minuto a minuto' })).getAllByRole('article')

describe('Relato de Mateo', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('arranca solo cuando se pide y permite pausar y reanudar', () => {
    render(<CaseRelato />)
    tick(20_000)
    expect(plays()).toHaveLength(1)
    press('Iniciar relato')
    tick(4200)
    expect(plays()).toHaveLength(2)
    press('Pausar')
    tick(20_000)
    expect(plays()).toHaveLength(2)
    press('Reanudar')
    tick(4200)
    expect(plays()).toHaveLength(3)
  })

  it('el avance manual pausa la reproducción y no activa la sustracción', () => {
    render(<CaseRelato />)
    press('Iniciar relato')
    for (let i = 0; i < 5; i++) press('Siguiente jugada')
    const toggle = screen.getByRole('switch', { name: 'Sustraer puntaje algorítmico del expediente' })
    tick(20_000)
    expect(plays()).toHaveLength(6)
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-checked')).toBe('true')
    fireEvent.click(toggle)
    tick(20_000)
    expect(toggle.getAttribute('aria-checked')).toBe('false')
  })

  it('ver todo no cambia el interruptor y repetir vuelve al inicio en pausa', () => {
    render(<CaseRelato />)
    const showAll = controls().getByRole('button', { name: 'Ver todo' })
    showAll.focus()
    press('Ver todo')
    expect(plays()).toHaveLength(8)
    expect(document.activeElement).toBe(controls().getByRole('button', { name: 'Repetir el partido' }))
    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe('false')
    press('Repetir el partido')
    tick(20_000)
    expect(plays()).toHaveLength(1)
    expect(controls().queryByRole('button', { name: 'Iniciar relato' })).not.toBeNull()
  })

  it('mantiene el foco al avanzar con Enter y lo pasa a repetir en la última jugada', async () => {
    vi.useRealTimers()
    const user = userEvent.setup()
    render(<CaseRelato />)
    await user.tab()
    await user.tab()
    const next = controls().getByRole('button', { name: 'Siguiente jugada' })
    expect(document.activeElement).toBe(next)

    for (let i = 0; i < 6; i++) await user.keyboard('{Enter}')
    expect(plays()).toHaveLength(7)
    expect(document.activeElement).toBe(next)

    await user.keyboard('{Enter}')
    expect(plays()).toHaveLength(8)
    expect(document.activeElement).toBe(controls().getByRole('button', { name: 'Repetir el partido' }))
  })
})
