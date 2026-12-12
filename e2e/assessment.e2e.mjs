import { expect, test } from '@playwright/test'

for (const [path, section, check, wrong, right, teacher] of [
  ['/', 'Autoevaluación', 'Comprobar respuesta', 'Todavía no.', 'Respuesta correcta.', 'Modo docente'],
  ['/en/', 'Self-assessment', 'Check answer', 'Not quite.', 'Correct answer.', 'Teaching mode'],
  ['/pt/', 'Autoavaliação', 'Verificar resposta', 'Ainda não.', 'Resposta correta.', 'Modo docente'],
]) {
  test(`gives local assessment feedback on ${path}`, async ({ page }) => {
    await page.goto(path + '#autoevaluacion')
    const nav = page.getByRole('navigation').first()
    await expect.poll(() => nav.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
    const quiz = page.getByRole('region', { name: section })
    const questions = quiz.getByRole('group')
    await expect(questions).toHaveCount(6)
    const first = questions.first()
    const submit = first.getByRole('button', { name: check })
    await expect(submit).toBeDisabled()
    await first.getByRole('radio').nth(1).press('Space')
    await submit.press('Enter')
    await expect(first.getByRole('status')).toContainText(wrong)
    await first.getByRole('radio').first().press('Space')
    await submit.press('Enter')
    await expect(first.getByRole('status')).toContainText(right)
    await nav.getByRole('button', { name: teacher }).press('Space')
    await expect.poll(() => nav.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
    await expect(quiz.getByRole('complementary')).toBeVisible()
  })
}

test('reveals feedback below the viewport without moving keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#autoevaluacion')
  const question = page.getByRole('region', { name: 'Autoevaluación' }).getByRole('group').last()
  await question.getByRole('radio').first().press('Space')
  const submit = question.getByRole('button', { name: 'Comprobar respuesta' })
  await submit.focus()
  await submit.evaluate((button) => window.scrollBy({
    top: button.getBoundingClientRect().bottom - window.innerHeight + 2,
    behavior: 'instant',
  }))
  await submit.press('Enter')
  await expect(question.getByRole('status')).toBeInViewport({ ratio: 1 })
  await expect(submit).toBeFocused()
})
