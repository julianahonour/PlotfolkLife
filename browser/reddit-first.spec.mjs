import { expect, test } from '@playwright/test';

test('fictional identity, Story Workshop and community response stay in the 3D game', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'Focused story journey; the city suite covers all eight layouts.');
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Enter the city' }).click();
  await page.getByLabel('Nickname').selectOption('1');
  await page.getByLabel('Surname').selectOption('1');
  await expect(page.locator('.avatar-preview')).toBeVisible();
  await expect.poll(() => page.locator('.avatar-preview').evaluate(canvas => canvas.toDataURL().length)).toBeGreaterThan(500);
  await page.screenshot({ path: info.outputPath('identity-preview.png') });
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#character')).toContainText('Bex Ash');
  const marker = page.locator('#map [data-site="press"]');
  await marker.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: /Enter City Chronicle/ })).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: /Enter City Chronicle/ }).click();
  await page.keyboard.down('w');
  try { await expect(page.getByRole('button', { name: /Use News desk/ })).toBeVisible({ timeout: 20_000 }); }
  finally { await page.keyboard.up('w'); }
  await page.getByRole('button', { name: /Use News desk/ }).click();
  await page.getByRole('button', { name: 'Enter the Story Workshop' }).click();
  await expect(page.getByText('Fictional gameplay · Open fiction')).toBeVisible();
  await page.screenshot({ path: info.outputPath('story-workshop.png') });
  await page.getByRole('button', { name: 'Publish fictional story' }).click();
  const newestStory = page.locator('#panel-body article').first();
  await expect(newestStory.getByRole('heading', { name: /A new friendship became a quiet romance/ })).toBeVisible();
  await newestStory.getByRole('button', { name: 'Send in-world response' }).click();
  await expect(page.getByText('Your response was recorded.')).toBeVisible();
  await page.getByRole('button', { name: 'Profile' }).click();
  await page.getByLabel('New first name').selectOption('Quinn');
  await page.getByLabel('New surname').selectOption('Quill');
  await page.getByRole('button', { name: 'Rename character' }).click();
  await expect(page.locator('#character')).toContainText('Quinn Quill');
  await page.reload();
  await expect(page.locator('#character')).toContainText('Quinn Quill');
  expect(errors).toEqual([]);
});
