import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

if (!process.argv[2]) throw new Error('Pass an output directory for the local gameplay footage.');
const output = resolve(process.argv[2]);
await mkdir(output, { recursive: true });
const baseURL = 'http://127.0.0.1:4202';
const server = spawn(process.execPath, ['src/local.mjs'], {
  env: { ...process.env, THREADVILLE_PORT: '4202', PLOTFOLK_BROWSER_BUILD: '1', PLOTFOLK_LOCAL_SAVE: resolve(output, 'capture-save.json') },
  stdio: 'inherit',
});
let browser;
const manifest = [];
try {
  let healthy = false;
  for (let attempt = 0; attempt < 60 && !healthy; attempt++) {
    healthy = await fetch(baseURL + '/api/health').then(response => response.ok, () => false);
    if (!healthy) await delay(250);
  }
  if (!healthy) throw new Error('The isolated capture server did not start.');
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const viewport = { width: 1280, height: 720 };
  const desktop = await browser.newContext({ baseURL, viewport, recordVideo: { dir: output, size: viewport } });
  const portrait = { width: 390, height: 844 };
  const mobile = await browser.newContext({ baseURL, viewport: portrait, isMobile: true, hasTouch: true,
    recordVideo: { dir: output, size: portrait } });
  const press = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' }).click({ timeout: 25000 });
  async function turnAndWalk(page, key, milliseconds) {
    await page.keyboard.down(key);
    try { await delay(milliseconds); }
    finally { await page.keyboard.up(key); }
  }
  async function create(page, name = 'Ari') {
    await page.goto('/game.html');
    await page.getByRole('combobox', { name: 'Nickname' }).selectOption({ label: name });
    await press(page, 'Move in');
    await page.locator('#world[data-renderer=three]').waitFor({ timeout: 25000 });
  }
  async function capture(context, name, perform, hold = 3600) {
    const page = await context.newPage();
    try {
      await perform(page);
      await delay(hold);
      const video = page.video();
      await page.close();
      await video.saveAs(resolve(output, name + '.webm'));
      manifest.push({ id: name, footage: name + '.webm', holdMs: hold });
      await writeFile(resolve(output, 'capture-manifest.json'), JSON.stringify(manifest, null, 2));
    } finally {
      if (!page.isClosed()) await page.close();
    }
  }
  async function load(page) {
    await page.goto('/game.html');
    await page.locator('#world[data-renderer=three]').waitFor({ timeout: 25000 });
  }
  async function street(page) {
    if (await page.locator('#place').textContent() === 'Juniper Square') return;
    await page.keyboard.down('s');
    try { await page.getByRole('button', { name: /Exit to Street/ }).waitFor({ timeout: 20000 }); }
    finally { await page.keyboard.up('s'); }
    await press(page, /Exit to Street/);
    await page.getByText('Juniper Square', { exact: true }).waitFor({ timeout: 20000 });
  }
  async function venue(page, name, object) {
    await street(page);
    await press(page, `Walk to ${name}`);
    await press(page, new RegExp(`Enter ${name}`));
    await page.keyboard.down('w');
    try { await page.getByRole('button', { name: new RegExp(`Use ${object}`) }).waitFor({ timeout: 25000 }); }
    finally { await page.keyboard.up('w'); }
    await press(page, new RegExp(`Use ${object}`));
  }
  async function phone(page, tab) { await press(page, 'Phone'); await press(page, tab); }
  await capture(desktop, 'identity', async page => {
    await page.goto('/game.html');
    const pick = (name, label) => page.getByRole('combobox', { name, exact: true }).selectOption({ label });
    await pick('Nickname', 'Zia');
    await pick('Surname', 'Yew');
    await pick('Hair', 'Twin coils');
    await pick('Outfit', 'Harbor');
    await pick('Accessory', 'Bandana');
    await press(page, 'Turn character');
    await delay(1400);
    await press(page, 'Turn character');
    await delay(1300);
    await press(page, 'Move in');
    await page.locator('#world[data-renderer=three]').waitFor();
  }, 1800);
  await capture(desktop, 'street', async page => {
    await load(page);
    await turnAndWalk(page, 'd', 750);
    await turnAndWalk(page, 'w', 650);
    const canvas = await page.locator('#world').boundingBox();
    await page.mouse.move(canvas.width * .53, canvas.height * .52);
    await page.mouse.down();
    await page.mouse.move(canvas.width * .69, canvas.height * .52, { steps: 14 });
    await page.mouse.up();
  }, 2800);
  await capture(desktop, 'persona', async page => {
    await load(page);
    await venue(page, 'Corner Market', 'Shop counter');
    await press(page, 'Visit the Persona Booth');
    await page.getByRole('combobox', { name: 'Public claim' }).selectOption('wealthy');
    await page.getByRole('combobox', { name: 'Framing' }).selectOption('aspirational');
    await delay(1400);
    await press(page, 'Update public persona');
    await page.getByText('Private fictional reality', { exact: true }).waitFor();
  }, 4300);
  await capture(desktop, 'workshop', async page => {
    await load(page);
    await venue(page, 'City Chronicle', 'News desk');
    await press(page, 'Enter the Story Workshop');
    await page.getByRole('combobox', { name: 'Category' }).selectOption('mystery');
    await delay(1300);
    await press(page, 'Publish fictional story');
    await page.locator('article').first().waitFor();
  }, 4100);
  await capture(desktop, 'evidence', async page => {
    await load(page);
    await street(page);
    await phone(page, 'Stories');
    await press(page, /Begin The clocktower note/i);
    await delay(1000);
    await press(page, /Inspect A note with a time written twice/i);
    await page.getByText(/Clue found: A note/).waitFor();
  }, 4000);
  await capture(desktop, 'neighbor', async page => {
    await load(page);
    await press(page, 'Walk to Sunbeam Café');
    await press(page, /Enter Sunbeam Café/);
    await page.keyboard.down('a');
    try { await page.getByRole('button', { name: /Talk with Nia/ }).waitFor({ timeout: 25000 }); }
    finally { await page.keyboard.up('a'); }
    await press(page, /Talk with Nia/);
    await delay(1400);
    await press(page, 'Ask about the quiet table');
    await page.getByText(/already talked today/).waitFor();
  }, 3800);
  await capture(desktop, 'club', async page => {
    await load(page);
    await street(page);
    await press(page, 'Walk to Civic Hall');
    await press(page, /Enter Civic Hall/);
    await phone(page, 'Communities');
    await press(page, 'Start Mystery Circle');
    await page.getByText('Your role: organizer.').waitFor();
    await page.getByRole('heading', { name: 'Mystery Circle', exact: true }).scrollIntoViewIfNeeded();
  }, 5200);
  await capture(mobile, 'mobile', async page => {
    await create(page, 'Wren');
    const stick = await page.locator('#joystick').boundingBox();
    const session = await page.context().newCDPSession(page);
    const point = { x: stick.x + stick.width / 2, y: stick.y + stick.height / 2 };
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...point, y: stick.y + 6 }] });
    await delay(1500);
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await phone(page, 'Today');
    await page.getByRole('heading', { name: /This UTC week/ }).scrollIntoViewIfNeeded();
  }, 4200);
  await desktop.close();
  await mobile.close();
} finally {
  try { await browser?.close(); }
  finally { server.kill('SIGTERM'); }
}
