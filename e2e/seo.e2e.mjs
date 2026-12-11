import { expect, test } from '@playwright/test'

test.use({ javaScriptEnabled: false })

test('publica metadatos coherentes e imagen social sin ejecutar React', async ({ page, request }) => {
  await page.goto('/')
  const canonical = 'https://var-de-la-justicia-erae.vercel.app/'
  const title = await page.title()
  const description = await page.locator('meta[name="description"]').getAttribute('content')
  expect(title).toContain('El VAR de la Justicia')
  expect(description).toContain('caso ficticio de Mateo')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical)
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical)
  for (const selector of ['[property="og:title"]', '[name="twitter:title"]']) {
    await expect(page.locator(`meta${selector}`)).toHaveAttribute('content', title)
  }
  for (const selector of ['[property="og:description"]', '[name="twitter:description"]']) {
    await expect(page.locator(`meta${selector}`)).toHaveAttribute('content', description)
  }
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
  expect(schema).toMatchObject({ '@type': 'WebPage', url: canonical, name: title, description })
  const image = new URL(await page.locator('meta[property="og:image"]').getAttribute('content'))
  expect(image.origin).toBe(new URL(canonical).origin)
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', image.href)
  expect(schema.primaryImageOfPage.contentUrl).toBe(image.href)
  const response = await request.get(image.pathname)
  expect(response.ok()).toBe(true)
  expect(response.headers()['content-type']).toMatch(/^image\/png\b/)
  const png = await response.body()
  expect(png.readUInt32BE(16)).toBe(1200)
  expect(png.readUInt32BE(20)).toBe(630)

  const robots = await request.get('/robots.txt')
  expect(robots.ok()).toBe(true)
  expect(await robots.text()).toContain(`Sitemap: ${canonical}sitemap.xml`)
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBe(true)
  expect(await sitemap.text()).toContain(`<loc>${canonical}</loc>`)
})
