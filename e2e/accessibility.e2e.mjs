import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const [path, teacherLabel] of [['/', 'Modo docente'], ['/en/', 'Teaching mode'], ['/pt/', 'Modo docente']]) {
  for (const width of [390, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test(`axe: ${path} at ${width}px in ${colorScheme}, default and teaching mode with definition open`, async ({ page }) => {
        await page.emulateMedia({ colorScheme })
        await page.setViewportSize({ width, height: 844 })
        await page.goto(path)
        await page.evaluate(() => document.fonts.ready)
        const audit = async (state) => {
          const { violations } = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze()
          const details = violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })) }))
          console.log(`axe ${path} ${width}px ${colorScheme} ${state}: ${violations.length}`)
          expect.soft(details, state).toEqual([])
        }
        await audit('default')
        await page.getByRole('button', { name: teacherLabel }).click()
        await audit('teaching mode')
        await page.locator('button[popovertarget]').first().click()
        await expect(page.locator(':popover-open')).toBeVisible()
        await audit('teaching mode and open definition')
      })
    }
  }
}

test('el foco no queda detrás de la navegación fija', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const term = page.locator('button[popovertarget]').first()
  await expect(term).toHaveCSS('min-height', '24px')
  await term.evaluate((button) => {
    window.scrollBy({ top: button.getBoundingClientRect().top - 12, behavior: 'instant' })
    button.focus()
  })
  const nav = page.getByRole('navigation').first()
  await expect.poll(async () => (await term.boundingBox()).y - (await nav.boundingBox()).height).toBeGreaterThanOrEqual(0)
})
