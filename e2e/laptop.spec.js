import { test, expect, seedSave, barrierReleasedSave, readSave } from './fixtures';

const laptopUnlockedSave = {
  ...barrierReleasedSave,
  game: {
    ...barrierReleasedSave.game,
    currentScene: 'victims-flat-living-room',
    storyProgress: { ...barrierReleasedSave.game.storyProgress, leftStation: true, samNameRevealed: true, laptopUnlocked: true },
  },
};

test.beforeEach(async ({ page }) => {
  await seedSave(page, laptopUnlockedSave);
  await page.goto('/victims-flat-living-room');
  await page.locator('[data-hotspot="laptop"] .hotspot__area').click({ timeout: 20_000 });
  await page.locator('[data-menu-for="laptop"] .inspect-icon').click();
  await expect(page.locator('.laptop')).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Wayfarer' }).click();
});

test("the laptop's browser searches to no connection, opens pages from the history, goes back and forward, and Escape closes it", async ({ page }) => {
  const address = page.locator('.laptop__address');
  const back = page.getByRole('button', { name: 'Back' });
  const forward = page.getByRole('button', { name: 'Forward' });

  await page.getByLabel('Search the web').fill('halden group');
  await page.getByLabel('Search the web').press('Enter');
  await expect(page.getByText('No connection')).toBeVisible();
  await page.getByRole('button', { name: 'Open History' }).click();

  const entry = page.locator('[data-visit-id="how-was-it-taken"]');
  expect(await entry.evaluate((el) => getComputedStyle(el).cursor)).toContain('cursor-hand');
  await entry.click();
  await expect(page.getByText('The Capital Post')).toBeVisible();
  await expect(address).toHaveText('capitalpost.co.uk/companies/how-was-it-taken');
  await expect.poll(async () => (await readSave(page)).investigation.discoveredNoteIds)
    .toEqual(['flat-living-room-browser-history', 'flat-laptop-theft-no-hack']);
  await expect(page.locator('.note-toast')).toBeVisible();

  await back.click();
  await expect(address).toHaveText('wayfarer://history');
  await back.click();
  await expect(address).toHaveText(/^wayfarer:\/\/search/);
  await forward.click();
  await forward.click();
  await expect(address).toHaveText('capitalpost.co.uk/companies/how-was-it-taken');
  await expect(forward).toBeDisabled();

  await page.keyboard.press('Escape');
  await expect(page.locator('.game-modal')).toHaveCount(0);
});

test('Escape closes the laptop while typing in its search box too', async ({ page }) => {
  await page.getByLabel('Search the web').fill('something');
  await page.keyboard.press('Escape');
  await expect(page.locator('.game-modal')).toHaveCount(0);
});
