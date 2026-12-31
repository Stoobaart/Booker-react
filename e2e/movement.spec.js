import { test, expect, seedSave, continueGame, arrivedAtStationSave, barrierReleasedSave, dismissSpeech, readSave } from './fixtures';

const framePosition = (page) =>
  page.locator('#player-container').evaluate((el) => ({ left: el.offsetLeft, top: el.offsetTop }));

const clickWalkArea = async (page, fx, fy) => {
  const box = await page.locator('#walk-area').boundingBox();
  await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
};

for (const viewport of [
  { width: 1920, height: 980 },
  { width: 1280, height: 900 }, // scaled down and letterboxed
]) {
  test(`Frank walks towards the click at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await seedSave(page, arrivedAtStationSave);
    await page.goto('/great-portland-street');

    const start = await framePosition(page);
    await clickWalkArea(page, 0.1, 0.5);

    await expect.poll(async () => (await framePosition(page)).left, { timeout: 15_000 }).toBeLessThan(start.left - 200);
    await expect(page.locator('#player-sprite')).toHaveClass(/left/);
  });
}

test("Frank's position is saved and restored on Continue", async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  await page.goto('/great-portland-street');

  await clickWalkArea(page, 0.2, 0.5);
  let last;
  await expect.poll(async () => {
    const now = await framePosition(page);
    const settled = last && now.left === last.left && now.top === last.top;
    last = now;
    return settled;
  }, { intervals: [500], timeout: 15_000 }).toBe(true);

  await page.getByRole('button', { name: 'Inventory' }).click(); // any Redux change triggers a save
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('booker-save')).game.playerPosition);
  expect(saved.x).toBe(`${last.left}px`);

  await page.goto('/');
  await page.getByRole('button', { name: 'CONTINUE' }).click();
  await page.locator('.logo_overlay').click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect.poll(async () => (await framePosition(page)).left).toBe(last.left);
});

test('Frank is drawn as one crisp frame, scaled for depth without a transform', async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  await page.goto('/great-portland-street');

  const container = page.locator('#player-container');
  const depthScale = Number(await container.evaluate((el) => el.style.getPropertyValue('--depth-scale')));
  expect(depthScale).toBeGreaterThan(0.7);
  await expect(container).toHaveCSS('transform', 'none');

  const frame = await page.locator('.player-frame').boundingBox();
  const box = await container.boundingBox();
  expect(frame.width).toBeCloseTo(232 * depthScale, 0);
  expect(frame.height).toBeCloseTo(424 * depthScale, 0);
  expect(frame.y + frame.height).toBeCloseTo(box.y + box.height, 0);
  expect(frame.x + frame.width / 2).toBeCloseTo(box.x + box.width / 2, 0);

  const sprite = page.locator('#player-sprite');
  await expect(sprite).toHaveClass('standing left');
  await expect(sprite).toHaveCSS('animation-name', 'frank-breathe');
  await expect(sprite).toHaveCSS('image-rendering', 'pixelated');
});

test('Frank turns to the camera and fidgets after standing still', async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  await page.clock.install();
  await page.goto('/great-portland-street');

  const sprite = page.locator('#player-sprite');
  await expect(sprite).toHaveClass('standing left');

  await page.clock.fastForward(16_000);
  await expect(sprite).toHaveClass(/down/);

  await clickWalkArea(page, 0.1, 0.5);
  await expect(sprite).toHaveClass('walk left');
});

test('New Game starts from scratch even when an old game is still in memory', async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  await continueGame(page);
  await expect(page).toHaveURL(/\/great-portland-street$/);

  // Delete the save only after leaving the scene: its mount-time dispatch would write it straight back
  await page.goBack();
  const enter = page.getByRole('button', { name: 'CONTINUE' });
  await expect(enter).toBeVisible();
  await page.evaluate(() => localStorage.clear());
  await enter.click();
  await page.locator('.logo_overlay').click();
  await page.getByRole('button', { name: 'New Game' }).click();

  await expect(page).toHaveURL(/\/great-portland-street$/);
  await expect(page.locator('.underground-train')).toHaveCount(1);
});

test('with a save, New Game sits beside Continue and asks before replacing it', async ({ page }) => {
  await seedSave(page, barrierReleasedSave);
  await page.getByRole('button', { name: 'CONTINUE' }).click();
  await page.locator('.logo_overlay').click();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();

  await page.getByRole('button', { name: 'New Game' }).click();
  await expect(page.getByRole('alertdialog')).toContainText('Your saved game will be lost.');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
  expect((await readSave(page)).game.storyProgress.barrierReleased).toBe(true);

  await page.getByRole('button', { name: 'New Game' }).click();
  await page.getByRole('button', { name: 'Start new game' }).click();
  await expect(page).toHaveURL(/\/great-portland-street$/);
  await expect(page.locator('.underground-train')).toHaveCount(1);
  await expect.poll(async () => (await readSave(page))?.game.storyProgress.barrierReleased).toBe(false);
});

test("the start screen's buttons take no clicks for a moment after the logo is skipped, and the title stays put for New Game's question", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, barrierReleasedSave);
  await page.getByRole('button', { name: 'CONTINUE' }).click();
  await page.locator('.logo_overlay').click();
  const continueButton = page.getByRole('button', { name: 'Continue' });
  const box = await continueButton.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(300);
  await expect(page).toHaveURL(/\/$/);

  const titleTop = () => page.locator('.start-screen .title').evaluate((el) => el.getBoundingClientRect().top);
  await page.waitForTimeout(2000);
  const before = await titleTop();
  await page.getByRole('button', { name: 'New Game' }).click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  expect(await titleTop()).toBe(before);

  await page.getByRole('button', { name: 'Cancel' }).click();
  await continueButton.click();
  await expect(page).toHaveURL(/\/great-portland-street$/);
});

test("Frank's size matches where his feet are after walking to an exit", async ({ page }) => {
  await seedSave(page, barrierReleasedSave);
  await page.goto('/great-portland-street');
  await page.locator('#to-ticket-hall').click();

  const { height, expected } = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const sprite = document.getElementById('player-sprite');
        new MutationObserver(() => {
          if (!sprite.classList.contains('standing')) return;
          const frame = document.querySelector('.player-frame').getBoundingClientRect();
          const walkArea = document.getElementById('walk-area').getBoundingClientRect();
          const depth = Math.max(0, Math.min(frame.bottom - walkArea.top, walkArea.height)) / walkArea.height;
          // 424px is his full height
          resolve({ height: frame.height, expected: 424 * (0.7 + 0.7 * depth) });
        }).observe(sprite, { attributes: true, attributeFilter: ['class'] });
      }),
  );

  expect(Math.abs(height - expected)).toBeLessThan(2);
  await expect(page).toHaveURL(/\/great-portland-street-ticket-hall$/);
});

test('the way back to the platform is clickable down both sides and along the bottom of the ticket hall', async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  // low on each side, over the walk area, and on the strip along the bottom
  for (const [x, y] of [[100, 900], [1800, 900], [960, 960]]) {
    await page.goto('/great-portland-street-ticket-hall');
    await page.mouse.click(x, y);
    await expect(page).toHaveURL(/\/great-portland-street$/, { timeout: 15_000 });
  }
});

test('the platform, ticket hall and street connect in order', async ({ page }) => {
  await seedSave(page, barrierReleasedSave);
  await page.goto('/great-portland-street');

  await page.locator('#to-ticket-hall').click();
  await expect(page).toHaveURL(/\/great-portland-street-ticket-hall$/, { timeout: 15_000 });
  await page.locator('#to-platform').click();
  await expect(page).toHaveURL(/\/great-portland-street$/, { timeout: 15_000 });
  await page.locator('#to-ticket-hall').click();
  await expect(page).toHaveURL(/\/great-portland-street-ticket-hall$/, { timeout: 15_000 });
  await page.locator('#to-platform-left').click();
  await expect(page).toHaveURL(/\/great-portland-street$/, { timeout: 15_000 });

  await page.locator('#to-ticket-hall').click();
  await expect(page).toHaveURL(/\/great-portland-street-ticket-hall$/, { timeout: 15_000 });
  await page.locator('#to-street').click();
  await expect(page).toHaveURL(/\/great-portland-street-exterior$/, { timeout: 15_000 });
  await dismissSpeech(page);
  await page.locator('#to-underground').click();
  await expect(page).toHaveURL(/\/great-portland-street-ticket-hall$/, { timeout: 15_000 });
  await expect(page.locator('#player-container')).toHaveCSS('top', '204px');
});

test('Frank\'s footsteps keep time with his walk and stop when he arrives', async ({ page }) => {
  await page.addInitScript(() => {
    window.__steps = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('footstep')) {
        window.__footsteps = this;
        window.__steps.push(performance.now());
      }
      return play.call(this);
    };
  });
  await seedSave(page, arrivedAtStationSave);
  await page.goto('/great-portland-street-ticket-hall');

  await page.mouse.click(1700, 900);
  await page.waitForTimeout(2000);
  const steps = await page.evaluate(() => window.__steps);
  expect(steps.length).toBeGreaterThanOrEqual(3);
  for (let i = 1; i < steps.length; i++) {
    expect(steps[i] - steps[i - 1]).toBeGreaterThan(540);
    expect(steps[i] - steps[i - 1]).toBeLessThan(660);
  }

  await expect.poll(async () => {
    const before = await page.evaluate(() => window.__steps.length);
    await page.waitForTimeout(800);
    return (await page.evaluate(() => window.__steps.length)) === before;
  }, { timeout: 20_000 }).toBe(true);
  expect(await page.evaluate(() => window.__footsteps.paused)).toBe(true);
});

test('the middle ticket gate is already open once Derek has let Frank through', async ({ page }) => {
  await seedSave(page, barrierReleasedSave);
  await page.goto('/great-portland-street-ticket-hall');

  const gate = page.locator('#ticket-gate');
  await expect(gate).toHaveClass(/ticket-gate--open(\s|$)/);
  await expect(gate).toHaveCSS('background-position-x', '-660px');
});

test('the ticket hall pillars cover Frank only while he is behind them', async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  await page.goto('/great-portland-street-ticket-hall');
  const pillar = page.locator('#occluder-right-pillar');

  await expect(pillar).not.toHaveClass(/occluder--over-player/);
  await expect(page.locator('#occluder-left-pillar')).toHaveCSS('visibility', 'hidden');
  // Derek stands behind the right one, so it's always drawn, over him
  await expect(pillar).toHaveCSS('visibility', 'visible');
  await expect(pillar).toHaveCSS('z-index', '2');
  const drawnAfterDerek = await page.evaluate(() => {
    const derek = document.querySelector('[data-id="station-worker"]');
    const pillarEl = document.getElementById('occluder-right-pillar');
    return Boolean(derek.compareDocumentPosition(pillarEl) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(drawnAfterDerek).toBe(true);

  await page.mouse.click(1250, 640);
  await expect(pillar).toHaveClass(/occluder--over-player/, { timeout: 15_000 });
  await expect(pillar).toHaveCSS('z-index', '4');

  await page.mouse.click(1250, 800);
  await expect(pillar).not.toHaveClass(/occluder--over-player/, { timeout: 15_000 });
});

test("Frank can't stand inside a pillar: clicking its base stops him at its edge", async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  await page.goto('/great-portland-street-ticket-hall');

  // Inside the right pillar's footprint (y 685-762), nearer its front
  await page.mouse.click(1300, 740);
  const feetY = () => page.locator('#player-container').evaluate((el) => el.offsetTop + el.offsetHeight);
  await expect.poll(feetY, { timeout: 15_000 }).toBe(763);
});

test('coming down from the ticket hall, Frank steps off the stairs before crossing the platform', async ({ page }) => {
  await seedSave(page, arrivedAtStationSave);
  await page.goto('/great-portland-street-ticket-hall');
  await page.locator('#to-platform-left').click();
  await expect(page).toHaveURL(/\/great-portland-street$/, { timeout: 15_000 });
  await expect(page.locator('#player-container')).toHaveCSS('top', '320px');

  await page.evaluate(() => {
    window.__feet = [];
    const el = document.getElementById('player-container');
    const sample = () => {
      const style = getComputedStyle(el);
      window.__feet.push([parseFloat(style.left) + el.offsetWidth / 2, parseFloat(style.top) + el.offsetHeight]);
      requestAnimationFrame(sample);
    };
    sample();
  });
  await clickWalkArea(page, 0.6, 0.5);
  await expect.poll(() => page.evaluate(() => window.__feet.at(-1)[0]), { timeout: 15_000 }).toBeGreaterThan(1100);

  // Never over the wall to the right of the stairs, above the platform's back edge
  const overWall = await page.evaluate(() => window.__feet.filter(([x, y]) => x > 240 && y < 770));
  expect(overWall).toEqual([]);
});
