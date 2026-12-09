import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('the arcade hides the pattern, validates player input and records the role outcome', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'Focused physical arcade and interactive memory round.');
  test.setTimeout(120000);
  await page.goto('/game.html');
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#world')).toHaveAttribute('data-renderer', 'three');
  // Select the role via the authoritative API, then exercise the actual
  // street navigation, interior and cabinet interaction with Chromium.
  for (const action of [{ type: 'enter', site: 'hall' }, { type: 'role-select', role: 'gamer' }, { type: 'leave' }]) {
    const response = await page.request.post('/api/action', { data: { ...action, key: randomUUID() } });
    expect(response.ok()).toBe(true);
  }
  await page.reload();
  await expect(page.locator('#world')).toHaveAttribute('data-renderer', 'three');
  await page.getByRole('button', { name: 'Walk to Meme Arcade' }).click();
  await page.getByRole('button', { name: /Enter Meme Arcade/ }).click({ timeout: 30000 });
  await page.keyboard.down('w');
  try { await expect(page.getByRole('button', { name: /Use Arcade console/ })).toBeVisible({ timeout: 20000 }); }
  finally { await page.keyboard.up('w'); }
  await page.getByRole('button', { name: /Use Arcade console/ }).click();
  await page.getByRole('button', { name: 'Open arcade activities' }).click();
  const clue = page.getByText(/^Memorize:/);
  const sequence = (await clue.textContent()).slice(10, -1).split(', ');
  await page.getByRole('button', { name: 'Hide sequence and play' }).click();
  await expect(clue).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Complete role activity' })).toBeDisabled();
  for (const color of sequence) await page.getByRole('button', { name: color, exact: true }).click();
  await page.getByRole('button', { name: 'Complete role activity' }).click();
  await expect(page.getByText('Completed today. Return tomorrow for another challenge.')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Phone', exact: true }).click();
  await page.getByRole('button', { name: 'Roles', exact: true }).click();
  await expect(page.getByText('Completed today. Return tomorrow for another challenge.')).toBeVisible();
});
