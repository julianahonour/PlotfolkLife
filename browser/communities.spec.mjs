import { expect, test } from '@playwright/test';

async function moveIn(page, name) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Enter the city' }).click();
  await page.getByRole('combobox', { name: 'Nickname' }).selectOption({ label: name });
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#world')).toHaveAttribute('data-renderer', 'three');
}

async function communities(page) {
  await page.getByRole('button', { name: 'Phone', exact: true }).click();
  await page.getByRole('button', { name: 'Communities', exact: true }).click();
}

async function resume(page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue your life', exact: true }).click({ timeout: 15000 });
  await communities(page);
}

test('two local players use private club invitations and transfer leadership', async ({ page, browser, context }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'Focused two-session club permissions journey.');
  // Multiple independent save resumes can exceed two minutes in software WebGL.
  test.setTimeout(180000);
  const guestContext = await browser.newContext({ baseURL: info.project.use.baseURL });
  let guest = await guestContext.newPage();
  try {
    await moveIn(guest, 'Bex');
    await communities(guest);
    await guest.getByRole('button', { name: 'Enable discoverable', exact: true }).click();
    await expect(guest.getByRole('button', { name: 'Disable discoverable', exact: true })).toBeVisible();
    await guest.close();
    await moveIn(page, 'Ari');
    await page.getByRole('button', { name: 'Walk to Civic Hall' }).click();
    await page.getByRole('button', { name: /Enter Civic Hall/ }).click({ timeout: 30000 });
    await communities(page);
    await page.getByRole('combobox', { name: 'Membership for Mystery Circle' }).selectOption('invite');
    await page.getByRole('button', { name: 'Start Mystery Circle' }).click();
    let club = page.locator('.feed-story').filter({ hasText: 'Mystery Circle' });
    await expect(club.getByText('Your role: organizer.')).toBeVisible();
    await expect(club.getByRole('option', { name: 'Bex', exact: true })).toHaveCount(1);
    await club.getByRole('button', { name: 'Send club invitation' }).click();
    await expect(page.getByText('Club invitation sent.')).toBeVisible();
    await page.close();
    guest = await guestContext.newPage();
    await resume(guest);
    await guest.getByRole('button', { name: 'Join invited Mystery Circle' }).click();
    await expect(guest.getByText('Your role: member.')).toBeVisible();
    await guest.close();
    const host = await context.newPage();
    await resume(host);
    club = host.locator('.feed-story').filter({ hasText: 'Mystery Circle' });
    await club.getByRole('button', { name: 'Transfer leadership to Bex' }).click();
    await expect(host.getByText('Bex will become organizer of Mystery Circle. You will become a steward.')).toBeVisible();
    await host.getByRole('button', { name: 'Confirm transfer' }).press('Enter');
    await expect(club.getByText('Your role: steward.')).toBeVisible();
    await host.close();
    guest = await guestContext.newPage();
    await resume(guest);
    await expect(guest.getByText('Your role: organizer.')).toBeVisible();
  } finally {
    await guestContext.close();
  }
});
