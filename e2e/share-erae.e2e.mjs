import { expect, test } from '@playwright/test'

test('keeps edited marks when returning to a shared review with Back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#revision-erae?checks=v1.100000000000000')
  await page.getByRole('button', { name: 'Auditar con checklist' }).first().click()
  const criterion = page.getByRole('checkbox', { name: 'Identificación de la herramienta y su finalidad' })
  await expect(criterion).toBeChecked()
  await criterion.uncheck()
  await page.getByRole('link', { name: 'Caso Mateo', exact: true }).first().click()
  await expect(page).toHaveURL(/#caso$/)
  await page.goBack()
  await expect(page.locator('#revision-erae')).toBeInViewport()
  await expect(criterion).not.toBeChecked()
})

test('copies and restores an ERAE snapshot across languages', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await page.getByRole('button', { name: 'Auditar con checklist' }).first().click()
  const criterion = page.getByRole('checkbox', { name: 'Identificación de la herramienta y su finalidad' })
  await criterion.click()
  await page.getByRole('button', { name: 'Copiar enlace' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Enlace copiado.' })).toBeVisible()
  const copied = new URL(await page.evaluate(() => navigator.clipboard.readText()))
  expect(copied.pathname).toBe('/')
  expect(copied.hash).toBe('#revision-erae?checks=v1.100000000000000')
  copied.pathname = '/pt/'
  await page.goto(copied.href)
  await expect(page.locator('#revision-erae')).toBeInViewport()
  await page.getByRole('button', { name: 'Auditar com a lista de verificação' }).first().click()
  await expect(page.getByRole('checkbox', { name: 'Identificação da ferramenta e de sua finalidade' })).toBeChecked()

  await page.goto('/pt/#revision-erae?checks=v1.111')
  await expect(page.getByRole('checkbox', { name: 'Identificação da ferramenta e de sua finalidade' })).toBeChecked()
  await page.reload()
  await page.getByRole('button', { name: 'Auditar com a lista de verificação' }).first().click()
  await expect(page.getByRole('checkbox', { name: 'Identificação da ferramenta e de sua finalidade' })).not.toBeChecked()
})

test('offers a selectable checklist link when the clipboard is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await page.goto('/pt/')
  await page.getByRole('button', { name: 'Copiar link' }).click()
  const link = page.getByRole('textbox', { name: 'Não foi possível copiar automaticamente. Copie este link:' })
  await expect(link).toHaveValue(/\/pt\/#revision-erae\?checks=v1\.0{15}$/)
  await link.focus()
  expect(await link.evaluate((input) => [input.selectionStart, input.selectionEnd])).toEqual([0, (await link.inputValue()).length])
})
