import { test, expect, continueGame, dismissSpeech, readSave, seedSave, barrierReleasedSave, arrivedAtStationSave } from './fixtures';

const atTheFlatSave = {
  ...barrierReleasedSave,
  game: {
    ...barrierReleasedSave.game,
    currentScene: 'victims-flat-kitchen',
    storyProgress: { ...barrierReleasedSave.game.storyProgress, leftStation: true },
  },
};

const savedNotes = async (page) => (await readSave(page))?.investigation?.discoveredNoteIds;

const inspectHotspot = async (page, name) => {
  await page.getByRole('button', { name, exact: true }).click();
  await page.getByRole('button', { name: `Inspect ${name}` }).click();
};

test("inspecting something in the flat notes it once he's said his piece, and the note stays when he leaves the room", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, atTheFlatSave);
  await page.goto('/victims-flat-kitchen');

  await inspectHotspot(page, 'The calendar');
  await expect(page.locator('.talk-overlay')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#player-sprite')).toHaveClass(/right/);
  // Noted once he's said what he makes of it, not before
  const toast = page.getByRole('status');
  await expect(page.getByText('Note added')).toHaveCount(0);
  await dismissSpeech(page);
  await expect(toast).toContainText('Note added');
  await expect(toast).toContainText('Upcoming family commitments');
  await expect.poll(() => savedNotes(page)).toEqual(['flat-kitchen-calendar']);

  await page.locator('#to-hallway').click();
  await expect(page).toHaveURL(/\/victims-flat-hallway$/, { timeout: 20_000 });
  await page.locator('#to-kitchen').click();
  await expect(page).toHaveURL(/\/victims-flat-kitchen$/, { timeout: 20_000 });
  await expect(toast).toHaveCount(0, { timeout: 10_000 });

  await inspectHotspot(page, 'The calendar');
  await expect(page.locator('.talk-overlay')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Note added')).toHaveCount(0);
  await dismissSpeech(page);
  expect(await savedNotes(page)).toEqual(['flat-kitchen-calendar']);

  await page.getByRole('button', { name: 'Notebook' }).click();
  const notebook = page.getByRole('dialog', { name: 'Notebook' });
  await expect(notebook.getByRole('tab', { name: "The victim's flat" })).toHaveAttribute('aria-selected', 'true');
  await expect(notebook.getByRole('heading', { name: 'Kitchen' })).toBeVisible();
  await expect(notebook.locator('.notebook__note')).toHaveCount(1);
  await expect(notebook).toContainText('Upcoming family commitments');
});

test('the notes found survive Continue, and the inventory is untouched by them', async ({ page }) => {
  await seedSave(page, {
    ...atTheFlatSave,
    investigation: { discoveredNoteIds: ['flat-kitchen-cupboards', 'newspaper-sacked-tube-worker'] },
  });

  for (let i = 0; i < 2; i++) {
    await continueGame(page);
    await expect(page).toHaveURL(/\/victims-flat-kitchen$/);
    await page.getByRole('button', { name: 'Notebook' }).click();
    const notebook = page.getByRole('dialog', { name: 'Notebook' });
    await expect(notebook).toContainText('Cheap food items');
    await notebook.getByRole('tab', { name: 'Great Portland St' }).click();
    await expect(notebook).toContainText('Sacked Tube worker');
    await notebook.getByRole('button', { name: 'X' }).click();
      await expect(page.getByText('Note added')).toHaveCount(0);
  }

  await page.getByRole('button', { name: 'Inventory' }).click();
  await expect(page.locator('.inventory-overlay')).toContainText('Your inventory is empty');
  await expect.poll(() => savedNotes(page)).toEqual(['flat-kitchen-cupboards', 'newspaper-sacked-tube-worker']);
  expect((await readSave(page)).inventory.items).toEqual([]);
});

test("the notebook stays the same height whichever tab is open", async ({ page }) => {
  await seedSave(page, {
    ...atTheFlatSave,
    investigation: { discoveredNoteIds: ['flat-hallway-bills', 'flat-kitchen-calendar', 'flat-bedroom-computer'] },
  });
  await page.goto('/victims-flat-kitchen');

  await page.getByRole('button', { name: 'Notebook' }).click();
  const notebook = page.getByRole('dialog', { name: 'Notebook' });
  const { height } = await notebook.boundingBox();
  await notebook.getByRole('tab', { name: 'General' }).click();
  await expect(notebook).toContainText('Nothing noted down yet');
  expect((await notebook.boundingBox()).height).toBe(height);
});

test('reading the newspaper notes the sacked Tube worker', async ({ page }) => {
  // A laptop's window, where the icons and the toast under them are bigger
  await page.setViewportSize({ width: 1440, height: 735 });
  await seedSave(page, arrivedAtStationSave);
  await page.goto('/great-portland-street');

  await page.getByAltText('Newspaper').click({ timeout: 20_000 });
  await page.locator('.interaction-menu .interaction-btn').first().click();
  await expect(page.locator('.game-modal')).toBeVisible({ timeout: 15_000 });
  const article = page.getByRole('button', { name: /tube worker sacked/i });
  expect(await article.evaluate((el) => getComputedStyle(el).cursor)).toContain('cursor-hand');
  await article.click();
  await expect(page.locator('.talk-overlay')).toContainText('That happened in this station.');
  await expect(page.locator('.note-toast')).toHaveCount(0);
  await dismissSpeech(page);
  await expect(page.locator('.note-toast')).toContainText('Sacked Tube worker');
  await expect(page.locator('.notebook-button')).toBeHidden();
  // The toast stays clear of the paper's close button
  await page.locator('.game-modal__close').click({ timeout: 2_000 });
  await expect(page.locator('.notebook-button')).toBeVisible();
  await expect.poll(() => savedNotes(page)).toEqual(['newspaper-sacked-tube-worker']);
  expect((await readSave(page)).inventory.items).toEqual([]);
});

test("Escape closes the newspaper, but not while Frank's talking over it", async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  await page.goto('/great-portland-street');
  await page.getByAltText('Newspaper').click({ timeout: 20_000 });
  await page.locator('.interaction-menu .interaction-btn').first().click();
  await expect(page.locator('.game-modal')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: /tube worker sacked/i }).click();
  await expect(page.locator('.talk-overlay')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.game-modal')).toBeVisible();
  await dismissSpeech(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('.game-modal')).toHaveCount(0);
});

test('being turned back at the ticket barrier notes the blocker, once', async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  await page.goto('/great-portland-street-ticket-hall');

  await page.locator('#to-street').click();
  await dismissSpeech(page);
  await expect.poll(() => savedNotes(page)).toEqual(['ticket-barrier-rejected']);

  await page.locator('#to-street').click();
  await dismissSpeech(page);
  expect(await savedNotes(page)).toEqual(['ticket-barrier-rejected']);
  await expect(page).toHaveURL(/\/great-portland-street-ticket-hall$/);
});

test("the victim's flat gets a case notes tab, announced, only once Frank reaches its hallway", async ({ page }) => {
  await seedSave(page, barrierReleasedSave);
  await page.goto('/great-portland-street');
  await page.getByRole('button', { name: 'Notebook' }).click();
  await expect(page.getByRole('tab')).toHaveText(['Great Portland St', 'General']);
  await page.locator('.notebook__close').click();

  await page.goto('/victims-flat-hallway');
  const toast = page.getByRole('status');
  await expect(toast).toContainText('New case notes');
  await expect(toast).toContainText("The victim's flat");
  await toast.getByRole('button').click();
  await expect(page.getByRole('tab', { name: "The victim's flat" })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab')).toHaveText(['Great Portland St', "The victim's flat", 'General']);
  await expect.poll(async () => (await readSave(page)).investigation.openedInvestigationIds)
    .toEqual(['great-portland-street', 'victims-flat']);
  await page.locator('.notebook__close').click();

  await continueGame(page);
  await expect(page).toHaveURL(/\/victims-flat-hallway$/, { timeout: 15_000 });
  await expect(page.getByRole('status')).toHaveCount(0);
  await page.getByRole('button', { name: 'Notebook' }).click();
  await expect(page.getByRole('tab')).toHaveText(['Great Portland St', "The victim's flat", 'General']);
});

