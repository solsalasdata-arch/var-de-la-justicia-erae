import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { pillars } from '../data/erae'
import Erae from './Erae'

afterEach(cleanup)

it('permite recorrer los precedentes con el teclado y muestra la fuente de la selección', async () => {
  const user = userEvent.setup()
  render(<Erae />)
  fireEvent.click(screen.getByRole('button', { name: /Jurisprudencia comparada/ }))
  screen.getByRole('radio', { name: /State v. Loomis/ }).focus()
  await user.keyboard('{ArrowDown}')
  expect((screen.getByRole('radio', { name: /Ewert v. Canada/ }) as HTMLInputElement).checked).toBe(true)
  expect(screen.getByRole('link', { name: 'Fuente oficial: Ewert v. Canada' }).getAttribute('href')).toBe(
    'https://www.scc-csc.ca/cases-dossiers/search-recherche/37233/',
  )
})

it('solo completa la revisión al marcar los tres pilares y conserva el foco al reiniciar', async () => {
  const user = userEvent.setup()
  render(<Erae />)
  for (const pillar of pillars) {
    fireEvent.click(screen.getAllByRole('button', { name: /^(Auditar con|Ocultar) checklist$/ })[pillars.indexOf(pillar)])
    for (const check of pillar.checks) fireEvent.click(screen.getByRole('checkbox', { name: check }))
  }
  expect(screen.queryByText(/Revisabilidad efectiva: el resultado/)).not.toBeNull()
  const reset = screen.getByRole('button', { name: 'Reiniciar' })
  reset.focus()
  await user.keyboard('{Enter}')
  expect(screen.queryByText(/Revisabilidad incompleta: el puntaje/)).not.toBeNull()
  expect(screen.queryByRole('button', { name: 'Reiniciar' })).toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Estado de la revisión' }))
})

it('comparte las marcas entre modos y lleva el foco al paso y a la ficha', async () => {
  const user = userEvent.setup()
  render(<Erae />)
  const criterion = pillars[0].checks[0]
  await user.click(screen.getAllByRole('button', { name: 'Auditar con checklist' })[0])
  await user.click(screen.getByRole('checkbox', { name: criterion }))
  await user.click(screen.getByRole('button', { name: 'Iniciar revisión guiada' }))
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: pillars[0].title }))
  expect(screen.getByRole('checkbox', { name: criterion }).getAttribute('aria-checked')).toBe('true')
  expect(screen.queryByRole('checkbox', { name: pillars[1].checks[0] })).toBeNull()
  await user.click(screen.getByRole('button', { name: 'Siguiente dimensión' }))
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: pillars[1].title }))
  await user.click(screen.getByRole('button', { name: 'Siguiente dimensión' }))
  await user.click(screen.getByRole('button', { name: 'Ver ficha de revisión' }))
  const heading = screen.getByRole('heading', { name: 'Ficha de revisión' })
  expect(document.activeElement).toBe(heading)
  const sheet = within(screen.getByRole('article', { name: 'Ficha de revisión' }))
  expect(sheet.getByText('Marcado:').parentElement?.textContent).toContain(criterion)
  expect(sheet.getAllByText('Por verificar:')).toHaveLength(pillars.flatMap((pillar) => pillar.checks).length - 1)
  await user.click(screen.getByRole('button', { name: 'Paso anterior' }))
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: pillars[2].title }))
  await user.click(screen.getByRole('button', { name: 'Volver a la revisión libre' }))
  expect(screen.getByRole('checkbox', { name: criterion }).getAttribute('aria-checked')).toBe('true')
})
