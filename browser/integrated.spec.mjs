import { expect, test } from '@playwright/test';

test('a fictional story and private community choices survive reload', async ({ page }, info) => {
  test.skip(!['desktop-1280', 'mobile-390'].includes(info.project.name), 'Focused integrated journey at desktop and phone width.');
  await page.goto('/game.html');
  const moveIn = page.getByRole('button', { name: 'Move in' });
  if (info.project.name === 'mobile-390') await moveIn.tap();
  else await moveIn.click();
  await expect(page.locator('#world')).toHaveAttribute('data-renderer', 'three');
  await page.getByRole('button', { name: 'Phone' }).click();
  await page.getByRole('button', { name: 'Stories' }).click();
  await page.getByRole('button', { name: 'Begin The clocktower note' }).click();
  await expect(page.getByText('A folded note predicts a meeting')).toBeVisible();
  await page.getByRole('button', { name: /Inspect A note with a time written twice/ }).click();
  await expect(page.getByText('Clue found: A note with a time written twice')).toBeVisible();
  await page.screenshot({ path: info.outputPath('story-investigation.png') });
  await page.getByRole('button', { name: 'Communities' }).click();
  await expect(page.getByText('Virtual Plotfolk communities share in-game goals.')).toBeVisible();
  await page.getByRole('button', { name: 'Enable discoverable' }).click();
  await expect(page.getByRole('button', { name: 'Disable discoverable' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Phone' }).click();
  await page.getByRole('button', { name: 'Stories' }).click();
  await expect(page.getByText('Clue found: A note with a time written twice')).toBeVisible();
  await page.getByRole('button', { name: 'Communities' }).click();
  await expect(page.getByRole('button', { name: 'Disable discoverable' })).toBeVisible();
});
