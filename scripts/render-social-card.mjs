import { chromium } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const source = new URL('./social-card.svg', import.meta.url)
const target = (locale) => new URL(`../public/var-justicia-social${locale === 'en' ? '-en' : ''}.png`, import.meta.url)
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(source.href)
  await page.screenshot({ path: fileURLToPath(target('es')) })
  await page.locator('text').evaluateAll((nodes, messages) => {
    nodes.forEach((node, index) => { node.textContent = messages[index] })
  }, ['LEGAL VAR ROOM', 'JUSTICE', 'VAR', 'Who referees when', 'the algorithm decides?', 'ERAE · AI AND CRIMINAL JUSTICE'])
  await page.screenshot({ path: fileURLToPath(target('en')) })
} finally {
  await browser.close()
}
