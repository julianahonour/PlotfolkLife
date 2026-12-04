import { expect, test } from '@playwright/test';

test('open the post, create a character, enter the café, work and reload', async ({ page }, info) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Switchyard Stories/ })).toBeVisible();
  await page.getByRole('button', { name: 'Enter the city' }).click();
  await expect(page.getByRole('heading', { name: 'Make yourself at home' })).toBeVisible();
  await page.getByLabel('Nickname').selectOption('1');
  await page.screenshot({ path: info.outputPath('onboarding.png') });
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#world')).toHaveAttribute('data-renderer', 'native');
  await expect(page.locator('#place')).toHaveText('Juniper Square');
  await page.screenshot({ path: info.outputPath('city.png') });

  // Screen and key controls hold movement continuously; both use the same collision system.
  async function move(key, label, duration) {
    if (info.project.name === 'desktop') {
      await page.keyboard.down(key);
      await page.waitForTimeout(duration);
      await page.keyboard.up(key);
      return;
    }
    const box = await page.getByRole('button', { name: label }).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(duration);
    await page.mouse.up();
  }
  await move('a', 'Move west', 2380);
  await move('w', 'Move north', 1780);
  await page.getByRole('button', { name: /Enter Sunbeam Café/ }).click();
  await expect(page.locator('#place')).toHaveText('Sunbeam Café');
  await move('w', 'Move north', 810);
  await page.getByRole('button', { name: /Use Service counter/ }).click();
  await page.getByRole('button', { name: /Take café shift/ }).click();
  const order = (await page.getByText('Today’s order:', { exact: false }).textContent()).split(': ')[1].split(' → ');
  await page.waitForTimeout(700);
  for (const ingredient of order) await page.getByRole('button', { name: ingredient, exact: true }).click();
  await expect(page.locator('#balance')).toHaveText('48 LC');
  await page.reload();
  await expect(page.locator('#balance')).toHaveText('48 LC');
  await expect(page.locator('#character')).toContainText('Bex');
  expect(errors).toEqual([]);
});

test('compatibility view preserves a playable save', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...options) {
      if (type.startsWith('webgl')) return null;
      return getContext.call(this, type, ...options);
    };
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/game.html');
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#world')).toHaveAttribute('data-renderer', 'compatibility');
  await page.getByRole('button', { name: 'Phone' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByText('Reduced motion enabled')).toBeVisible();
  await page.reload();
  await expect(page.locator('#balance')).toHaveText('32 LC');
});
