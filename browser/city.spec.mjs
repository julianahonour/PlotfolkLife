import { expect, test } from '@playwright/test';

const primaryRenderer = process.env.PLOTFOLK_BROWSER_BUILD === '1' ? 'three' : 'native';

test('open the post, create a character, enter the café, work and reload', async ({ page }, info) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Plotfolk Life/ })).toBeVisible();
  await page.getByRole('button', { name: 'Enter the city' }).click();
  await expect(page.getByRole('heading', { name: 'Make yourself at home' })).toBeVisible();
  await page.getByLabel('Nickname').selectOption('1');
  await page.screenshot({ path: info.outputPath('onboarding.png') });
  await page.getByRole('button', { name: 'Move in' }).click();
  await expect(page.locator('#world')).toHaveAttribute('data-renderer', primaryRenderer);
  await expect(page.locator('#place')).toHaveText('Juniper Square');
  await page.screenshot({ path: info.outputPath('city.png') });

  const touch = !info.project.name.startsWith('desktop');
  const cdp = touch ? await page.context().newCDPSession(page) : null;
  const mapDot = page.locator('.map-dot');
  const position = axis => mapDot.evaluate((dot, key) => parseFloat(dot.style[key]), axis);

  async function hold(key, axis, intended, duration) {
    if (touch) {
      const stick = await page.locator('#joystick').boundingBox();
      const horizontal = key === 'a' ? -.38 : 0;
      const vertical = key === 'w' ? -.38 : 0;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{
        x: stick.x + stick.width / 2, y: stick.y + stick.height / 2,
      }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{
        x: stick.x + stick.width * (.5 + horizontal), y: stick.y + stick.height * (.5 + vertical),
      }] });
    } else {
      await page.keyboard.down(key);
    }
    try {
      if (axis) await expect.poll(() => position(axis)).toBeLessThanOrEqual(intended);
      else await page.waitForTimeout(duration);
    } finally {
      if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      else await page.keyboard.up(key);
    }
  }
  // Navigation to an exact doorway uses a bounded route; held input is checked
  // separately so slow software-rendered frames cannot overshoot the entrance.
  const cafeMarker = page.locator('#map [data-site="cafe"]');
  if (touch) await cafeMarker.tap();
  else {
    await cafeMarker.focus();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByRole('button', { name: /Enter Sunbeam Café/ })).toBeVisible();
  await page.getByRole('button', { name: /Enter Sunbeam Café/ }).click();
  await expect(page.locator('#place')).toHaveText('Sunbeam Café');
  await hold('w', null, null, 840);
  await page.getByRole('button', { name: /Use Service counter/ }).click();
  await page.getByRole('button', { name: /Take café shift/ }).click();
  const order = (await page.getByText('Today’s order:', { exact: false }).textContent()).split(': ')[1].split(' → ');
  await page.waitForTimeout(700);
  for (const ingredient of order) await page.getByRole('button', { name: ingredient, exact: true }).click();
  await expect(page.locator('#balance')).toHaveText('48 LC');
  await page.getByRole('button', { name: 'Close panel' }).click();
  if (touch) await page.getByRole('button', { name: 'Inventory' }).tap();
  else await page.keyboard.press('i');
  await expect(page.getByText('Your pockets are empty.')).toBeVisible();
  await page.getByRole('button', { name: 'Close panel' }).click();
  await page.screenshot({ path: info.outputPath('cafe-interior.png') });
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


test('touch gestures walk, rotate and zoom without scrolling', async ({ page }, info) => {
  test.skip(info.project.name.startsWith('desktop'), 'Uses Chromium touch input');
  await page.goto('/game.html');
  await page.getByRole('button', { name: 'Move in' }).tap();
  const world = page.locator('#world');
  await expect(world).toHaveAttribute('data-renderer', primaryRenderer);
  const bounds = await world.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  async function send(type, points) {
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([fractionX, fractionY], id) => ({
      x: bounds.x + bounds.width * fractionX, y: bounds.y + bounds.height * fractionY, id,
    })) });
  }
  const mapDot = page.locator('.map-dot');
  const start = await mapDot.getAttribute('style');
  await send('touchStart', [[.5, .76]]);
  await send('touchEnd', []);
  await expect(mapDot).not.toHaveAttribute('style', start);
  const label = page.locator('#world-labels span').first();
  await expect(label).toHaveAttribute('style', /translate/);
  const beforeTurn = await label.getAttribute('style');
  await send('touchStart', [[.52, .54]]);
  await send('touchMove', [[.72, .54]]);
  await send('touchEnd', []);
  await expect(label).not.toHaveAttribute('style', beforeTurn);
  const beforePinch = await label.getAttribute('style');
  await send('touchStart', [[.42, .48], [.58, .48]]);
  await send('touchMove', [[.32, .48], [.68, .48]]);
  await send('touchEnd', []);
  await expect(label).not.toHaveAttribute('style', beforePinch);
  expect(await page.evaluate(() => [scrollX, scrollY])).toEqual([0, 0]);
});

test('WebGL loss preserves progress and graphics can be retried', async ({ page }) => {
  await page.goto('/game.html');
  await page.getByRole('button', { name: 'Move in' }).click();
  const canvas = page.locator('#world');
  await expect(canvas).toHaveAttribute('data-renderer', primaryRenderer);
  const lost = await canvas.evaluate((element, renderer) => {
    const context = element.getContext(renderer === 'three' ? 'webgl2' : 'webgl');
    const extension = context?.getExtension('WEBGL_lose_context');
    extension?.loseContext();
    return !!extension;
  }, primaryRenderer);
  expect(lost).toBe(true);
  await expect(canvas).toHaveAttribute('data-renderer', 'compatibility');
  await expect(page.locator('#balance')).toHaveText('32 LC');
  await page.getByRole('button', { name: 'Phone' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Retry 3D graphics' }).click();
  await expect(canvas).toHaveAttribute('data-renderer', primaryRenderer);
});
