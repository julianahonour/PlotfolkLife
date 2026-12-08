import { expect, test } from '@playwright/test';

test('a fictional story and private community choices survive reload', async ({ page }, info) => {
  test.setTimeout(120000);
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

for (const venue of [
  { id: 'arcade', name: 'Meme Arcade', object: 'Arcade console', district: 'Meme and Gaming District', action: 'Open arcade activities' },
  { id: 'commons', name: 'Community Commons', object: 'Garden table', district: 'Community District', action: 'Open virtual communities' },
]) test(`${venue.name} has a reachable interior and usable district activity`, async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'Focused 3D venue journey; viewport suite covers the shared controls.');
  test.setTimeout(120000);
  await page.goto('/game.html');
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#world')).toHaveAttribute('data-renderer', 'three');
  const marker = page.locator(`#map [data-site="${venue.id}"]`);
  await marker.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: `Enter ${venue.name}` })).toBeVisible({ timeout: 30000 });
  await page.getByRole('button', { name: `Enter ${venue.name}` }).click();
  await expect(page.locator('#place')).toHaveText(venue.name);
  await page.keyboard.down('w');
  try { await expect(page.getByRole('button', { name: `Use ${venue.object}` })).toBeVisible({ timeout: 30000 }); }
  finally { await page.keyboard.up('w'); }
  await page.getByRole('button', { name: `Use ${venue.object}` }).click();
  await expect(page.getByText(`${venue.district} · Fictional city location`)).toBeVisible();
  await page.getByRole('button', { name: venue.action }).click();
  await expect(page.getByRole('heading', { name: 'Your phone' })).toBeVisible();
  await page.screenshot({ path: info.outputPath(`${venue.id}-interior.png`) });
});
