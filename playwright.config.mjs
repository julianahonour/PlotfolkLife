import { defineConfig } from '@playwright/test';

const desktop = (width, height) => ({ name: 'desktop-' + width, use: { viewport: { width, height } } });
const touch = (name, width, height) => ({
  name,
  use: { viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
});

export default defineConfig({
  testDir: './browser',
  use: { browserName: 'chromium', baseURL: 'http://127.0.0.1:4173', trace: 'retain-on-failure', launchOptions: { args: ['--enable-unsafe-swiftshader'] } },
  webServer: { command: 'npm run dev', url: 'http://127.0.0.1:4173/api/health', reuseExistingServer: false },
  projects: [
    desktop(1280, 720), desktop(1440, 900), desktop(1920, 1080),
    touch('mobile-360', 360, 800), touch('mobile-390', 390, 844), touch('mobile-412', 412, 915),
    touch('tablet-768', 768, 1024), touch('tablet', 820, 1180), touch('mobile-landscape', 844, 390),
  ],
});
