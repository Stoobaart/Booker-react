import { test, expect, seedSave, barrierReleasedSave } from './fixtures.js';

const onStreetSave = {
  ...barrierReleasedSave,
  game: {
    ...barrierReleasedSave.game,
    storyProgress: { ...barrierReleasedSave.game.storyProgress, leftStation: true },
  },
};

test('people walk along the street, in front of Frank or behind him by where their feet are', async ({ page }) => {
  await seedSave(page, onStreetSave);
  await page.goto('/residential-street');

  const walker = page.locator('.pedestrian').first();
  await expect(walker).toBeVisible();
  const left = () => walker.evaluate((el) => el.getBoundingClientRect().left);
  const from = await left();
  await expect.poll(left).not.toBe(from);

  // At the back of the pavement, by the railings, he's behind everyone walking along it
  await page.mouse.click(1620, 566);
  await expect(page.locator('.pedestrian:not(.pedestrian--over-player)')).toHaveCount(0, { timeout: 10_000 });

  // At the front, by the kerb, he's in front of them all
  await page.mouse.click(1620, 688);
  await expect(page.locator('.pedestrian--over-player')).toHaveCount(0, { timeout: 10_000 });
});

test('a passer-by drifting up or down the pavement is in front of Frank exactly while their feet are lower', async ({ page }) => {
  await seedSave(page, onStreetSave);
  await page.goto('/residential-street');

  // Someone whose feet are now well above or below where their walk ends (top is its end, the box where they are)
  const drift = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.pedestrian')]
        .map((el) => ({ now: el.getBoundingClientRect().bottom, end: parseFloat(el.style.top) }))
        .find(({ now, end }) => Math.abs(end - now) > 30),
    );
  await expect.poll(drift, { timeout: 30_000 }).toBeTruthy();
  const { now, end } = await drift();

  // Frank stands between the two, so they cross his line partway along
  await page.mouse.click(1620, Math.round(now + (end - now) / 3));
  await page.waitForTimeout(1500);

  const mismatches = [];
  for (let i = 0; i < 30; i++) {
    mismatches.push(
      ...(await page.evaluate(() => {
        const frank = document.querySelector('#player-container .player-frame').getBoundingClientRect().bottom;
        return [...document.querySelectorAll('.pedestrian')]
          .map((el) => ({ feet: el.getBoundingClientRect().bottom, inFront: el.classList.contains('pedestrian--over-player') }))
          // a frame either side of the line can be either
          .filter(({ feet }) => Math.abs(feet - frank) > 3)
          .filter(({ feet, inFront }) => inFront !== feet > frank)
          .map(({ feet }) => ({ frank, feet }));
      })),
    );
    await page.waitForTimeout(100);
  }
  expect(mismatches).toEqual([]);
});
