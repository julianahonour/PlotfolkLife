import { expect, test } from '@playwright/test';

const sizes = new Set(['desktop-1920', 'desktop-1440', 'desktop-1280', 'tablet-768', 'mobile-390']);

test('expanded character options render, turn and save', async ({ page }, info) => {
  test.skip(!sizes.has(info.project.name), 'Avatar studio motion and layout are sampled at the five design widths.');
  await page.goto('/');
  await page.getByRole('button', { name: 'Enter the city' }).click();
  const preview = page.getByRole('img', { name: 'Live 3D preview of your fictional character' });
  const turn = page.getByRole('button', { name: 'Turn character' });
  await expect(turn).toBeEnabled();
  const frame = () => preview.evaluate(canvas => canvas.toDataURL());
  const before = await frame();
  await page.getByLabel('Nickname').selectOption({ label: 'Zia' });
  await page.getByLabel('Surname').selectOption({ label: 'Yew' });
  await page.getByLabel('Hair', { exact: true }).selectOption({ label: 'Twin coils' });
  await page.getByLabel('Face', { exact: true }).selectOption({ label: 'Freckles' });
  await page.getByLabel('Accessory').selectOption({ label: 'Round glasses' });
  await page.getByLabel('Outfit').selectOption({ label: 'Harbor' });
  expect(await frame()).not.toBe(before);
  // Capture intermediate rendered frames inside the browser to avoid
  // depending on the timing of Playwright round trips.
  const turns = await turn.evaluate(async control => {
    const canvas = control.parentElement.querySelector('canvas');
    const frames = [canvas.toDataURL()];
    control.click();
    const stop = performance.now() + 450;
    while (performance.now() < stop) {
      await new Promise(requestAnimationFrame);
      frames.push(canvas.toDataURL());
    }
    return new Set(frames).size;
  });
  expect(turns).toBeGreaterThan(2);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await turn.evaluate(control => {
    const canvas = control.parentElement.querySelector('canvas');
    const previous = canvas.toDataURL();
    control.click();
    return canvas.toDataURL() !== previous;
  })).toBe(true);
  await page.screenshot({ path: info.outputPath('avatar-studio.png') });
  const saved = page.waitForResponse(response => response.url().endsWith('/api/action') && response.ok());
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#character')).toContainText('Zia Yew');
  expect((await (await saved).json()).player).toMatchObject({ name: 'Zia Yew', hair: 4, face: 2, accessory: 1, outfit: '#345b7a' });
  const restored = page.waitForResponse(response => response.url().endsWith('/api/init') && response.ok());
  await page.reload();
  expect((await (await restored).json()).player).toMatchObject({ name: 'Zia Yew', hair: 4, face: 2, accessory: 1 });
});
