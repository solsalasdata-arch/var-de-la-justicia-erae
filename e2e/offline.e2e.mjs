import { expect, test } from '@playwright/test'

test('installs the offline worker and opens all locales without a network', async ({ page, context }) => {
  await page.goto('/')
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest-es.webmanifest')
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  await context.setOffline(true)
  for (const [path, lang, manifest] of [
    ['/', 'es-AR', 'es'], ['/en/', 'en', 'en'], ['/pt/', 'pt-BR', 'pt'],
  ]) {
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', `/manifest-${manifest}.webmanifest`)
    const config = await page.evaluate(async () => (await fetch(document.querySelector('link[rel="manifest"]').href)).json())
    expect(config).toMatchObject({ lang, start_url: path, display: 'standalone' })
    expect(config.icons.map(({ sizes }) => sizes)).toEqual(['192x192', '512x512'])
  }
})
