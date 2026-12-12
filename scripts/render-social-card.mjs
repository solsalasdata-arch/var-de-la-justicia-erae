import { chromium } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const source = new URL('./social-card.svg', import.meta.url)
const target = (locale) => new URL(`../public/var-justicia-social${locale === 'es' ? '' : `-${locale}`}.png`, import.meta.url)
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(source.href)
  await page.screenshot({ path: fileURLToPath(target('es')) })
  for (const [locale, messages] of [
    ['en', ['LEGAL VAR ROOM', 'JUSTICE', 'VAR', 'Who referees when', 'the algorithm decides?', 'ERAE · AI AND CRIMINAL JUSTICE']],
    ['pt', ['SALA VAR JURÍDICA', 'O VAR', 'DA JUSTIÇA', 'Quem arbitra quando', 'o algoritmo decide?', 'ERAE · IA E JUSTIÇA PENAL']],
  ]) {
    await page.locator('text').evaluateAll((nodes, copy) => {
      nodes.forEach((node, index) => { node.textContent = copy[index] })
    }, messages)
    await page.screenshot({ path: fileURLToPath(target(locale)) })
  }
} finally {
  await browser.close()
}
