import { test, expect, continueGame, readSave, seedSave, arrivedAtStationSave, barrierReleasedSave } from './fixtures';

// Only the save puts the item in the inventory, so a duplicate would come from Continue
test('an item in the save survives Continue without duplicating', async ({ page }) => {
  const travelcard = { id: 'travelcard-1', name: 'Travelcard', description: 'A zone 1 travelcard', sprite: 'travelcard.png', quantity: 1 };
  await seedSave(page, { ...arrivedAtStationSave, inventory: { items: [travelcard] } });

  for (let i = 0; i < 2; i++) {
    await continueGame(page);
    await expect(page).toHaveURL(/\/great-portland-street$/);
    await page.getByRole('button', { name: 'Inventory' }).click();
    const box = page.getByRole('dialog', { name: 'Inventory' });
    await expect(box.locator('.inventory-item')).toHaveCount(1);
    await expect(box.getByRole('button', { name: 'Travelcard' })).toBeVisible();
    await expect(box.locator('.evidence-box__tag')).toContainText('Travelcard x1');
    await box.getByRole('button', { name: 'X' }).click();
    await expect(box).toHaveCount(0);
  }

  await expect.poll(async () => (await readSave(page))?.inventory.items).toEqual([travelcard]);
});

test('inspecting the newspaper opens the newspaper modal', async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  await page.goto('/great-portland-street');

  await page.getByAltText('Newspaper').click({ timeout: 20_000 });
  await page.locator('.interaction-menu .interaction-btn').first().click();

  const modal = page.locator('.game-modal');
  await expect(modal).toBeVisible({ timeout: 15_000 });
  await expect(modal).toContainText('TUBE WORKER SACKED FOR LETTING STRANDED PASSENGERS GO');
  await expect(modal).toContainText('Clive Hargreaves');
  await modal.getByRole('button', { name: '✕' }).click();
  await expect(modal).toBeHidden();

  // on the paving, not the bench
  const feetY = await page.locator('#player-container').evaluate((el) => el.offsetTop + el.offsetHeight);
  expect(feetY).toBeGreaterThan(770);
});

test("left open on going Back to the title screen, the box shuts there, and doesn't play closing once the game starts", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, barrierReleasedSave);
  await continueGame(page);
  await expect(page).toHaveURL(/great-portland-street$/, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Inventory' }).click();
  await expect(page.locator('.evidence-box')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('.inventory-overlay')).toHaveCount(0);

  const menu = page.getByRole('button', { name: 'Continue', exact: true });
  if (!(await menu.isVisible())) {
    await page.getByRole('button', { name: 'CONTINUE' }).click();
    await page.locator('.logo_overlay').click();
  }
  await menu.click();
  await expect(page).toHaveURL(/great-portland-street$/, { timeout: 20_000 });
  for (let i = 0; i < 6; i++) {
    await expect(page.locator('.inventory-overlay')).toHaveCount(0);
    await page.waitForTimeout(250);
  }
});
