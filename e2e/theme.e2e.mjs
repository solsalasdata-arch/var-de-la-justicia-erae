import { expect, test } from '@playwright/test'

test.use({ serviceWorkers: 'block' })

test('the built theme CSS avoids modern-only color functions', async ({ page }) => {
  await page.goto('/')
  const stylesheets = await page.locator('link[rel="stylesheet"]').evaluateAll((links) => links.map((link) => link.href))
  expect(stylesheets.length).toBeGreaterThan(0)
  for (const url of stylesheets) {
    const response = await page.request.get(url)
    expect(response.ok()).toBeTruthy()
    expect(await response.text()).not.toMatch(/light-dark\(|rgb\(\s*from\b/i)
  }
})

for (const [path, label] of [['/', 'Modo oscuro'], ['/en/', 'Dark mode'], ['/pt/', 'Modo escuro']]) {
  test(`uses the system theme and persists manual selection on ${path}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(path)
    const root = page.locator('html')
    const toggle = page.getByRole('button', { name: label })
    await expect(root).toHaveCSS('color-scheme', 'dark')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await toggle.press('Space')
    await expect(root).toHaveCSS('color-scheme', 'light')
    const body = page.locator('body')
    const lightBackground = await body.evaluate((element) => getComputedStyle(element).backgroundColor)
    await page.reload()
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await expect(root).toHaveCSS('color-scheme', 'light')
    await toggle.click()
    await expect(body).not.toHaveCSS('background-color', lightBackground)
    await page.emulateMedia({ media: 'print' })
    await expect(root).toHaveCSS('color-scheme', 'light')
    await expect(body).toHaveCSS('background-color', lightBackground)

    await page.emulateMedia({ media: 'screen', colorScheme: 'light' })
    await page.route(/\/assets\/.*\.js$/, (route) => route.abort())
    await page.reload()
    await expect(root).toHaveAttribute('data-theme', 'dark')
    await expect(root).toHaveCSS('color-scheme', 'dark')
  })
}
