import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'

const headers = Object.fromEntries(JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url))).headers[0].headers
  .map(({ key, value }) => [key, value]))

test.beforeEach(async ({ page }) => {
  await page.route('**/', async (route) => {
    const response = await route.fetch()
    await route.fulfill({ response, headers: { ...response.headers(), ...headers } })
  })
})

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 950 }]) {
  test(`lectura por teclado sin WebGL a ${viewport.width}px`, async ({ page }) => {
    const errors = []
    const external = []
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.startsWith('webgl') ? null : getContext.call(this, type, ...args)
      }
      window.addEventListener('securitypolicyviolation', (event) => console.error(event.violatedDirective))
    })
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
    page.on('request', (request) => {
      if (new URL(request.url()).hostname !== '127.0.0.1') external.push(request.url())
    })
    await page.goto('/#caso')
    await expect(page).toHaveURL(/#caso$/)
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
    await expect(page.getByRole('button', { name: 'Iniciar relato' })).toBeVisible()
    const reveal = page.getByRole('button', { name: 'Ver todo' })
    await reveal.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: 'Repetir el partido' })).toBeFocused()
    await expect(page.getByRole('heading', { name: 'Mateo sigue el proceso en libertad' })).toBeVisible()
    if (await page.getByRole('button', { name: 'Abrir menú' }).isVisible()) {
      await page.getByRole('button', { name: 'Abrir menú' }).click()
    }
    await page.getByRole('link', { name: 'Balanza 3D' }).click()
    const scale = page.getByRole('img', { name: /Balanza de la justicia/ })
    await expect(scale).toBeVisible()
    await page.getByRole('button', { name: 'Sin el dato erróneo' }).focus()
    await page.keyboard.press('Enter')
    await expect(scale).toHaveAccessibleName(/Puntaje activo 0,58/)
    await expect(page.locator('canvas')).toHaveCount(0)
    await expect(page.getByText(/Arrastrá para girar/)).toHaveCount(0)
    expect(external).toEqual([])
    expect(errors).toEqual([])
  })
}

test.describe('WebGL', () => {
  test('carga la pelota a pedido y recupera ambas vistas 2D si se pierde el contexto', async ({ page }) => {
    test.setTimeout(90_000)
    const sceneReadyTimeout = 30_000
    const loaded = []
    page.on('request', (request) => loaded.push(request.url()))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Ver pelota en 3D' })).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(0)
    expect(loaded.some((url) => /\/BallScene-|\/SceneLifecycle-/.test(url))).toBe(false)
    await page.evaluate(() => document.fonts.ready)
    const figure = page.locator('#inicio figure').filter({ has: page.locator('img') })
    const initialHeight = (await figure.boundingBox()).height
    await page.getByRole('button', { name: 'Ver pelota en 3D' }).click()
    const ballReady = page.getByRole('status').filter({ hasText: 'Pelota 3D lista.' })
    const ballFallback = page.getByRole('status').filter({ hasText: 'Se muestra la imagen estática.' })
    const ballState = ballReady.or(ballFallback)
    await expect(ballState).toBeAttached({ timeout: sceneReadyTimeout })
    expect(await ballState.textContent(), 'SwiftShader debe renderizar la pelota antes de simular la pérdida del contexto').toBe('Pelota 3D lista.')
    await expect(page.getByRole('button', { name: 'Volver a la imagen' })).toBeVisible()
    expect((await figure.boundingBox()).height).toBeCloseTo(initialHeight)
    await page.getByRole('button', { name: 'Modo oscuro' }).click()
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
    await expect(page.getByRole('button', { name: 'Volver a la imagen' })).toBeVisible()
    const rotateBall = page.getByRole('button', { name: 'Girar pelota a la derecha' })
    await rotateBall.press('Enter')
    await expect(page.locator('#inicio output')).toHaveText('Ángulo: 90°')
    await expect(rotateBall).toBeFocused()
    const prize = page.getByText(/^1\.er Premio/)
    await expect.poll(async () => {
      const button = await rotateBall.boundingBox()
      const badge = await prize.boundingBox()
      return badge.y - (button.y + button.height)
    }).toBeGreaterThan(5)
    await page.locator('#inicio canvas').dispatchEvent('webglcontextlost')
    await expect(page.getByRole('button', { name: 'Pelota 3D no disponible' })).toBeVisible()
    await expect(page.locator('#inicio img')).toHaveCSS('opacity', '1')

    await page.getByRole('link', { name: 'Balanza 3D' }).click()
    await expect(page.getByText(/Arrastrá para girar/)).toBeVisible({ timeout: sceneReadyTimeout })
    const rotateScale = page.getByRole('button', { name: 'Girar balanza a la izquierda' })
    await rotateScale.scrollIntoViewIfNeeded()
    const rotateBox = await rotateScale.boundingBox()
    const scaleCanvas = page.locator('#balanza canvas')
    await expect.poll(() => scaleCanvas.evaluate((canvas, y) => {
      const { left } = canvas.getBoundingClientRect()
      return document.elementFromPoint(left + 24, y) === canvas
    }, rotateBox.y + rotateBox.height / 2)).toBe(true)
    await rotateScale.click()
    await expect(page.locator('#balanza output')).toHaveText('Ángulo: −30°')
    await page.locator('#balanza canvas').dispatchEvent('webglcontextlost')
    await expect(page.getByText(/Arrastrá para girar/)).toHaveCount(0)
    await expect(page.locator('#balanza canvas')).toHaveCount(0)
    await page.getByRole('button', { name: 'Sin el dato erróneo' }).click()
    await expect(page.getByRole('img', { name: /Balanza de la justicia/ })).toHaveAccessibleName(/Puntaje activo 0,58/)
  })
})

test('del caso de Mateo a una ficha ERAE imprimible en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    window.print = () => { document.body.dataset.printRequested = 'true' }
  })
  await page.goto('/#caso')
  await page.getByRole('button', { name: 'Ver todo' }).press('Enter')
  await page.getByRole('link', { name: 'Probar qué pasa al quitar variables' }).press('Enter')
  await expect(page).toHaveURL(/#balanza$/)
  await page.getByRole('button', { name: 'Sin el dato erróneo' }).press('Enter')
  await expect(page.getByRole('img', { name: /Balanza de la justicia/ })).toHaveAccessibleName(/Puntaje activo 0,58/)
  await page.getByRole('link', { name: 'Ir a la mesa de revisión' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'Mesa de revisión' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Iniciar revisión guiada' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Revisabilidad Técnica' })).toBeFocused()
  await page.getByRole('checkbox', { name: 'Identificación de la herramienta y su finalidad' }).press('Space')
  await page.getByRole('button', { name: 'Siguiente dimensión' }).press('Enter')
  await page.getByRole('button', { name: 'Siguiente dimensión' }).press('Enter')
  await page.getByRole('button', { name: 'Ver ficha de revisión' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'Ficha de revisión' })).toBeFocused()
  const sheet = page.getByRole('article', { name: 'Ficha de revisión' })
  await expect(sheet.getByText('Marcado: Identificación de la herramienta y su finalidad')).toBeVisible()
  await page.getByRole('button', { name: 'Modo oscuro' }).click()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('#balanza')).toBeVisible()
  await expect(sheet).toBeVisible()
  await page.emulateMedia({ media: 'screen' })
  await sheet.getByRole('button', { name: 'Imprimir o guardar PDF' }).press('Enter')
  await expect(page.locator('body')).toHaveAttribute('data-print-requested', 'true')
  await page.emulateMedia({ media: 'print' })
  await expect(sheet).toBeVisible()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(page.getByRole('heading', { name: 'Mesa de revisión', includeHidden: true })).toBeHidden()
  await expect(page.locator('#balanza')).toBeHidden()
  await expect(sheet.getByRole('button', { name: 'Imprimir o guardar PDF', includeHidden: true })).toBeHidden()
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
  await expect(page.locator('#balanza')).toBeVisible()
  await expect(sheet).toBeVisible()
})
