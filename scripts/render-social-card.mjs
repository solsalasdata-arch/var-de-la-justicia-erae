import { chromium } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const source = new URL('./social-card.svg', import.meta.url)
const target = new URL('../public/var-justicia-social.png', import.meta.url)
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(source.href)
  await page.screenshot({ path: fileURLToPath(target) })
} finally {
  await browser.close()
}
