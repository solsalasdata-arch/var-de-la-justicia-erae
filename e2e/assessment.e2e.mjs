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
