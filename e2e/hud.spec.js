import { test, expect, seedSave, arrivedAtStationSave, barrierReleasedSave, dismissSpeech } from './fixtures';

// Already been outside, so Frank doesn't stop to talk on the way out of the station
const leftStationSave = {
  ...barrierReleasedSave,
  game: { ...barrierReleasedSave.game, storyProgress: { ...barrierReleasedSave.game.storyProgress, leftStation: true } },
};

const cssVar = (page, name) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);

test('the HUD buttons go while Frank is talking, and come back after', async ({ page }) => {
  await seedSave(page, leftStationSave);
  await page.goto('/great-portland-street-exterior');
  const notebook = page.getByRole('button', { name: 'Notebook' });
  await expect(notebook).toBeVisible();

  // The wrong way: he says so
  await page.mouse.click(1650, 640);
  await expect(page.locator('.talk-overlay')).toContainText("As much as I'd like", { timeout: 15_000 });
  for (const name of ['Notebook', 'Inventory', 'Deductions', 'Full screen']) {
    await expect(page.getByRole('button', { name })).toBeHidden();
  }

  await dismissSpeech(page);
  await expect(notebook).toBeVisible();
});

test("the HUD buttons stay away the whole time a chat is open, its options box included", async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  await page.goto('/great-portland-street-ticket-hall');
  const notebook = page.getByRole('button', { name: 'Notebook' });
  await expect(notebook).toBeVisible();

  await page.locator('[data-id="station-worker"]').click();
  await page.getByRole('button', { name: 'Talk to Station worker' }).click();
  await expect(page.locator('.npc-dialogue')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('.npc-dialogue-portraits__speech')).toHaveCount(0);
  for (const name of ['Notebook', 'Inventory', 'Deductions', 'Full screen']) {
    await expect(page.getByRole('button', { name })).toBeHidden();
  }

  await page.locator('.npc-dialogue__close').click();
  await expect(page.locator('.npc-dialogue-overlay')).toHaveCount(0);
  await expect(notebook).toBeVisible();
});

test('on a desktop the HUD buttons are drawn half as big again as the icons', async ({ page }) => {
  await seedSave(page, leftStationSave);
  await page.goto('/great-portland-street-exterior');
  expect(await cssVar(page, '--hud-icon-scale')).toBe('2');
  expect(await cssVar(page, '--hud-button-scale')).toBe('3');
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });

  test('the HUD buttons are no bigger than the icon scale', async ({ page }) => {
    await seedSave(page, leftStationSave);
    await page.goto('/great-portland-street-exterior');
    const icon = await cssVar(page, '--hud-icon-scale');
    expect(Number(icon)).toBeGreaterThan(2);
    expect(await cssVar(page, '--hud-button-scale')).toBe(icon);
  });
});
