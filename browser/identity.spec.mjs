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
  await page.getByRole('combobox', { name: 'Hair', exact: true }).selectOption({ label: 'Twin coils' }, { timeout: 5000 });
  await page.getByRole('combobox', { name: 'Face', exact: true }).selectOption({ label: 'Freckles' }, { timeout: 5000 });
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
  await turn.click();
  await turn.click();
  await page.screenshot({ path: info.outputPath('avatar-studio.png') });
  const saved = page.waitForResponse(response => response.url().endsWith('/api/action') && response.ok());
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#character')).toContainText('Zia Yew');
  expect((await (await saved).json()).player).toMatchObject({ name: 'Zia Yew', hair: 4, face: 2, accessory: 1, outfit: '#345b7a' });
  const restored = page.waitForResponse(response => response.url().endsWith('/api/init') && response.ok());
  await page.reload();
  expect((await (await restored).json()).player).toMatchObject({ name: 'Zia Yew', hair: 4, face: 2, accessory: 1 });
});

test('the apartment wardrobe changes the saved player without recreating them', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'Focused physical route to the apartment wardrobe.');
  test.setTimeout(120000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Enter the city' }).click();
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#world')).toHaveAttribute('data-renderer', 'three');
  await page.getByRole('button', { name: 'Walk to Juniper Apartments' }).click();
  await page.getByRole('button', { name: /Enter Juniper Apartments/ }).click({ timeout: 30000 });
  await expect(page.locator('#place')).toHaveText('Juniper Apartments');
  await page.keyboard.down('a');
  try { await expect(page.getByRole('button', { name: /Use Wardrobe mirror/ })).toBeVisible({ timeout: 20000 }); }
  finally { await page.keyboard.up('a'); }
  await page.getByRole('button', { name: /Use Wardrobe mirror/ }).click();
  await expect(page.getByText('The city pin unlocks at 30 experience.')).toBeVisible();
  await page.getByRole('combobox', { name: 'Hair', exact: true }).selectOption({ label: 'Side sweep' });
  const response = page.waitForResponse(result => result.url().endsWith('/api/action') && result.ok());
  await page.getByRole('button', { name: 'Save outfit' }).click();
  expect((await (await response).json()).player).toMatchObject({ name: 'Ari', inside: 'home', hair: 3, cash: 32 });
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('Civic Hall credit appears only in private reality and can be repaid', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'Focused physical route to the Civic Hall credit desk.');
  test.setTimeout(120000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Enter the city' }).click();
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#world')).toHaveAttribute('data-renderer', 'three');
  await page.getByRole('button', { name: 'Walk to Civic Hall' }).click();
  await page.getByRole('button', { name: /Enter Civic Hall/ }).click({ timeout: 30000 });
  await expect(page.locator('#place')).toHaveText('Civic Hall');
  await page.keyboard.down('w');
  try { await expect(page.getByRole('button', { name: /Use Ballot box/ })).toBeVisible({ timeout: 20000 }); }
  finally { await page.keyboard.up('w'); }
  await page.getByRole('button', { name: /Use Ballot box/ }).click();
  await page.getByRole('button', { name: /Borrow 20 LC/ }).click();
  await expect(page.getByText(/Private credit agreement: 22 LC left/)).toBeVisible();
  await expect(page.locator('#balance')).toHaveText('52 LC');
  await page.getByRole('button', { name: /Clear balance/ }).click();
  await expect(page.getByText(/Your last agreement is paid/)).toBeVisible();
  await expect(page.locator('#balance')).toHaveText('30 LC');
  await page.reload();
  await page.getByRole('button', { name: 'Phone', exact: true }).click();
  await page.getByRole('button', { name: 'Persona', exact: true }).click();
  await expect(page.getByText('Your last private credit agreement is paid.')).toBeVisible();
});
