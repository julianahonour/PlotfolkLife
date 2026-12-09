import { expect, test } from '@playwright/test';

test('Nia is a physical NPC and a private conversation survives reload', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'Focused physical NPC conversation and private notebook.');
  test.setTimeout(120000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Enter the city' }).click();
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#world')).toHaveAttribute('data-renderer', 'three');
  await page.getByRole('button', { name: 'Walk to Sunbeam Café' }).click();
  await page.getByRole('button', { name: /Enter Sunbeam Café/ }).click({ timeout: 30000 });
  await expect(page.locator('#place')).toHaveText('Sunbeam Café');
  await expect(page.getByText('Nia (NPC)', { exact: true })).toBeVisible();
  await page.keyboard.down('a');
  try { await expect(page.getByRole('button', { name: /Talk with Nia/ })).toBeVisible({ timeout: 20000 }); }
  finally { await page.keyboard.up('a'); }
  await page.getByRole('button', { name: /Talk with Nia/ }).click();
  await page.getByRole('button', { name: 'Ask about the quiet table' }).click();
  await expect(page.getByText(/You’ve already talked today/)).toBeVisible();
  await page.screenshot({ path: info.outputPath('nia-conversation.png') });
  await page.reload();
  await page.getByRole('button', { name: 'Phone', exact: true }).click();
  await page.getByRole('button', { name: 'Neighbors' }).click();
  await expect(page.getByText('Trust 6. Rapport 2.')).toBeVisible();
  await expect(page.getByText(/\d{4}-\d{2}-\d{2}: Ask about the quiet table/)).toBeVisible();
});
