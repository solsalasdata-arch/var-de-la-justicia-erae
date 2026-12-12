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

test('publica metadatos ingleses y alternativos recíprocos sin JavaScript', async ({ page, request }) => {
  const es = 'https://var-de-la-justicia-erae.vercel.app/'
  const en = `${es}en/`
  const pt = `${es}pt/`
  for (const [path, url] of [['/', es], ['/pt/', pt], ['/en/', en]]) {
    await page.goto(path)
    await expect(page.locator('link[hreflang="es"]')).toHaveAttribute('href', es)
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', en)
    await expect(page.locator('link[hreflang="pt"]')).toHaveAttribute('href', pt)
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', es)
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
    expect(schema).toMatchObject({ '@context': 'https://schema.org', '@type': 'WebPage', url })
    expect((await page.title()).length).toBeLessThanOrEqual(60)
    const description = await page.locator('meta[name="description"]').getAttribute('content')
    expect(description.length).toBeGreaterThanOrEqual(120)
    expect(description.length).toBeLessThanOrEqual(160)
  }
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page).toHaveTitle('El VAR de la Justicia · AI and criminal justice')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', en)
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', en)
  const description = await page.locator('meta[name="description"]').getAttribute('content')
  expect(description).toContain('Mateo’s fictional case')
  for (const selector of ['meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    await expect(page.locator(selector)).toHaveAttribute('content', description)
  }
  const image = new URL(await page.locator('meta[property="og:image"]').getAttribute('content'))
  expect(image.href).toBe(`${es}var-justicia-social-en.png`)
  const res = await request.get(image.pathname)
  expect(res.ok()).toBe(true)
  const png = await res.body()
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
  expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>${en}</loc>`)
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"')
  const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)]
  expect(entries).toHaveLength(3)
  for (const entry of entries) {
    for (const [language, href] of [['es', es], ['en', en], ['pt', pt], ['x-default', es]]) {
      expect(entry[1]).toContain(`<xhtml:link rel="alternate" hreflang="${language}" href="${href}" />`)
    }
  }
})
