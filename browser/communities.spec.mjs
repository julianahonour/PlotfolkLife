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

test('two local players use private club invitations and transfer leadership', async ({ page, context, browser }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'Focused two-session club permissions journey.');
  test.setTimeout(120000);
  const guestContext = await browser.newContext({ baseURL: info.project.use.baseURL });
  const guest = await guestContext.newPage();
  try {
    await moveIn(guest, 'Bex');
    await communities(guest);
    await guest.getByRole('button', { name: 'Enable discoverable', exact: true }).click();
    await expect(guest.getByRole('button', { name: 'Disable discoverable', exact: true })).toBeVisible();
    await moveIn(page, 'Ari');
    await page.getByRole('button', { name: 'Walk to Civic Hall' }).click();
    await page.getByRole('button', { name: /Enter Civic Hall/ }).click({ timeout: 30000 });
    await communities(page);
    await page.getByRole('combobox', { name: 'Membership for Mystery Circle' }).selectOption('invite');
    await page.getByRole('button', { name: 'Start Mystery Circle' }).click();
    const club = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Mystery Circle', exact: true }) }).last();
    await expect(club.getByText('Your role: organizer.')).toBeVisible();
    await club.getByRole('combobox', { name: 'Invite a neighbor to Mystery Circle' }).selectOption({ label: 'Bex' });
    await club.getByRole('button', { name: 'Send club invitation' }).click();
    await expect(page.getByText('Club invitation sent.')).toBeVisible();
    await guest.reload();
    await communities(guest);
    await guest.getByRole('button', { name: 'Join invited Mystery Circle' }).click();
    await expect(guest.getByText('Your role: member.')).toBeVisible();
    await page.reload();
    await communities(page);
    await club.getByRole('button', { name: 'Transfer leadership to Bex' }).click();
    await expect(page.getByText('Bex will become organizer of Mystery Circle. You will become a steward.')).toBeVisible();
    await page.getByRole('button', { name: 'Confirm transfer' }).click();
    await expect(club.getByText('Your role: steward.')).toBeVisible();
    await guest.reload();
    await communities(guest);
    await expect(guest.getByText('Your role: organizer.')).toBeVisible();
    expect(context).not.toBe(guestContext);
  } finally {
    await guestContext.close();
  }
});
