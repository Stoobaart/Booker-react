import { test, expect, startNewGame } from './fixtures';

const isFullscreen = (page) => page.evaluate(() => document.fullscreenElement !== null);

test('CONTINUE takes the game fullscreen, and the HUD button takes it out and back', async ({ page }) => {
  await startNewGame(page);
  await expect.poll(() => isFullscreen(page)).toBe(true);

  await page.getByRole('button', { name: 'Leave full screen' }).click();
  await expect.poll(() => isFullscreen(page)).toBe(false);

  await page.getByRole('button', { name: 'Full screen' }).click();
  await expect.poll(() => isFullscreen(page)).toBe(true);
});

test('the page offers the game as an app, with its icons', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await (await request.get(href)).json();
  expect(manifest.display).toBe('fullscreen');
  for (const icon of manifest.icons) {
    const response = await request.get(new URL(icon.src, new URL(href, page.url())).href);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('image/png');
  }
});
